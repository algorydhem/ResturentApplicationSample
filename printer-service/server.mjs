import http from 'node:http'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'

const root = path.dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.DINEFLOW_PRINTER_PORT || 9100)
const host = process.env.DINEFLOW_PRINTER_HOST || '127.0.0.1'
const dataDir = process.env.DINEFLOW_PRINTER_DATA || path.join(os.homedir(), '.dineflow-printer')
const jobsFile = path.join(dataDir, 'jobs.json')
const configFile = path.join(dataDir, 'config.json')
const runningJobs = new Map()
let jobs = {}
let printerSettings = {}
await mkdir(dataDir, { recursive: true })
try { jobs = JSON.parse(await readFile(jobsFile, 'utf8')) } catch { jobs = {} }
try { printerSettings = JSON.parse(await readFile(configFile, 'utf8')) } catch { printerSettings = {} }
let repairedJobs = false
for (const [id, job] of Object.entries(jobs)) {
  if (job.status === 'pending' || job.status === 'printing') {
    jobs[id] = { ...job, success: false, status: 'retry-required', jobId: id, message: 'Service restarted before dispatch confirmation. Check the printer before retrying; this uncertain job was not resubmitted.' }
    repairedJobs = true
  }
}
if (repairedJobs) {
  const tmp = `${jobsFile}.${randomUUID()}.tmp`
  await writeFile(tmp, JSON.stringify(jobs, null, 2), 'utf8')
  await rename(tmp, jobsFile)
}

function json(res, code, value) {
  res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type' })
  res.end(JSON.stringify(value))
}

async function body(req) {
  let raw = ''
  for await (const chunk of req) { raw += chunk; if (raw.length > 1_000_000) throw new Error('Request too large') }
  return raw ? JSON.parse(raw) : {}
}

async function saveJobs() {
  const temp = `${jobsFile}.${randomUUID()}.tmp`
  await writeFile(temp, JSON.stringify(jobs, null, 2), 'utf8')
  await rename(temp, jobsFile)
}

async function savePrinterSettings() {
  const temp = `${configFile}.${randomUUID()}.tmp`
  await writeFile(temp, JSON.stringify(printerSettings, null, 2), 'utf8')
  await rename(temp, configFile)
}

function printerConfig(id) {
  const value = String(id || '').trim()
  if (value.startsWith('tcp://')) {
    const match = /^tcp:\/\/([^/:]+)(?::(\d+))?$/.exec(value)
    if (!match) throw new Error('LAN printer must use tcp://HOST or tcp://HOST:PORT.')
    return { type: 'lan', host: match[1], port: Number(match[2] || 9100), id: value }
  }
  return { type: 'usb', name: value, id: value }
}

function escpos(content, width) {
  const columns = width === '58mm' ? 32 : 48
  const lines = String(content || '').split(/\r?\n/)
  const out = [0x1b, 0x40]
  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i].normalize('NFKD').replace(/[\u0300-\u036f]/g, '')
    const centered = i === 0 || /^KOT\s/i.test(raw)
    const bold = centered || /^\s*\d+\s*x\s/i.test(raw)
    out.push(0x1b, 0x61, centered ? 1 : 0)
    if (bold) out.push(0x1b, 0x45, 1)
    let line = raw.replace(/[^\x20-\x7e]/g, '?')
    while (line.length > columns) {
      let splitAt = line.lastIndexOf(' ', columns)
      if (splitAt < 1) splitAt = columns
      out.push(...Buffer.from(line.slice(0, splitAt), 'ascii'), 0x0a)
      line = line.slice(splitAt).trimStart()
    }
    out.push(...Buffer.from(line, 'ascii'), 0x0a)
    if (bold) out.push(0x1b, 0x45, 0)
  }
  out.push(0x1b, 0x64, 4, 0x1d, 0x56, 0)
  return Buffer.from(out)
}

function sendLan(config, bytes) {
  return new Promise((resolve, reject) => {
    const socket = net.createConnection({ host: config.host, port: config.port })
    const timer = setTimeout(() => socket.destroy(new Error('Timed out connecting to LAN printer.')), 8000)
    socket.once('error', (error) => { clearTimeout(timer); reject(new Error(`LAN printer ${config.host}:${config.port}: ${error.message}`)) })
    socket.once('connect', () => {
      clearTimeout(timer)
      socket.end(bytes, (error) => error ? reject(error) : resolve())
    })
  })
}

function sendUsb(config, bytes) {
  if (!config.name) throw new Error('Select a Windows printer queue or enter a LAN printer address.')
  return new Promise((resolve, reject) => {
    const tempFile = path.join(dataDir, `kot-${process.pid}-${Date.now()}.bin`)
    writeFile(tempFile, bytes).then(() => {
      const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'print-raw.ps1'), '-PrinterName', config.name, '-FilePath', tempFile], { windowsHide: true })
      let errorText = ''
      child.stderr.on('data', (chunk) => { errorText += chunk.toString() })
      child.on('error', reject)
      child.on('close', async (code) => {
        try { await import('node:fs/promises').then(({ unlink }) => unlink(tempFile)) } catch { /* cleanup best effort */ }
        if (code === 0) resolve()
        else reject(new Error(errorText.trim() || `Windows spooler rejected the job (exit ${code}).`))
      })
    }).catch(reject)
  })
}

async function dispatch(printerId, bytes) {
  const config = printerConfig(printerId)
  if (config.type === 'lan') return sendLan(config, bytes)
  return sendUsb(config, bytes)
}

function sendWindowsDriver(config, content, paperWidth) {
  if (process.platform !== 'win32') throw new Error('Windows printer queues are supported by the Windows service only.')
  if (!config.name) throw new Error('Select an installed Windows printer queue.')
  return new Promise(async (resolve, reject) => {
    const tempFile = path.join(dataDir, `kot-${process.pid}-${Date.now()}.txt`)
    try {
      await writeFile(tempFile, String(content || ''), 'utf8')
      const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-File', path.join(root, 'print-driver.ps1'), '-PrinterName', config.name, '-FilePath', tempFile, '-PaperWidth', paperWidth], { windowsHide: true })
      let errorText = ''
      child.stderr.on('data', (chunk) => { errorText += chunk.toString() })
      child.on('error', reject)
      child.on('close', async (code) => {
        try { await import('node:fs/promises').then(({ unlink }) => unlink(tempFile)) } catch { /* cleanup best effort */ }
        if (code === 0) resolve()
        else reject(new Error(errorText.trim() || `Windows printer driver rejected the job (exit ${code}).`))
      })
    } catch (error) { reject(error) }
  })
}

function powershell(script) {
  return new Promise((resolve, reject) => {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', script], { windowsHide: true })
    let stdout = ''; let stderr = ''
    child.stdout.on('data', (chunk) => { stdout += chunk.toString() })
    child.stderr.on('data', (chunk) => { stderr += chunk.toString() })
    child.on('error', reject)
    child.on('close', (code) => code === 0 ? resolve(stdout) : reject(new Error(stderr.trim() || 'Windows printer query failed.')))
  })
}

async function listPrinters() {
  if (process.platform !== 'win32') return []
  const script = "Get-CimInstance Win32_Printer | Select-Object Name,DriverName,PortName,Default,WorkOffline,PrinterStatus,DetectedErrorState,PrinterState | ConvertTo-Json -Compress"
  const raw = await powershell(script)
  const values = raw.trim() ? JSON.parse(raw) : []
  return (Array.isArray(values) ? values : [values]).map((p) => {
    const errorState = Number(p.DetectedErrorState)
    const offline = !!p.WorkOffline || [4,5,6,7,8,9,10,11,12,13,14].includes(errorState) || [6,7].includes(Number(p.PrinterStatus))
    const networkPort = /^(WSD|IP_|TCP|\\\\|HTTP)/i.test(String(p.PortName || ''))
    return { id: p.Name, name: p.Name, driverName: p.DriverName, portName: p.PortName, type: 'usb', connectionType: networkPort ? 'network' : 'windows-queue', isDefault: !!p.Default, offline, status: offline ? 'offline' : 'available', printerStatus: p.PrinterStatus, detectedErrorState: p.DetectedErrorState }
  })
}

async function detectSelectedPrinter() {
  const printers = await listPrinters()
  if (printerSettings.printerId?.startsWith('tcp://')) {
    return { printers, selectedPrinterId: printerSettings.printerId, selectedPrinter: { id: printerSettings.printerId, name: printerSettings.printerId, type: 'lan', status: 'configured' }, selectionRequired: false, autoDetect: printerSettings.autoDetect !== false }
  }
  const configured = printers.find((p) => p.id === printerSettings.printerId && !p.offline)
  if (!configured && printerSettings.printerId) {
    printerSettings.printerId = ''
  }
  if (!configured && !printerSettings.printerId && printerSettings.autoDetect !== false) {
    const available = printers.filter((p) => !p.offline)
    const compatible = available.filter((p) => /bc[\s-]?87ac|black\s*copper|thermal|receipt|pos[-\s]?printer|esc\s*\/\s*pos/i.test(`${p.name} ${p.driverName || ''}`))
    const model = compatible.find((p) => /bc[\s-]?87ac/i.test(`${p.name} ${p.driverName || ''}`))
    const windowsDefault = compatible.find((p) => p.isDefault)
    const candidate = model || (compatible.length === 1 ? compatible[0] : windowsDefault)
    if (candidate) printerSettings.printerId = candidate.id
  }
  if (configured && printerSettings.printerId !== configured.id) printerSettings.printerId = configured.id
  const lastSuccessfulPrint = Object.values(jobs).filter((job) => job.success).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0]
  await savePrinterSettings()
  const selected = printers.find((p) => p.id === printerSettings.printerId)
  const compatibleCount = printers.filter((p) => !p.offline && /bc[\s-]?87ac|black\s*copper|thermal|receipt|pos[-\s]?printer|esc\s*\/\s*pos/i.test(`${p.name} ${p.driverName || ''}`)).length
  const selectionRequired = !printerSettings.printerId && compatibleCount > 1
  return { printers, selectedPrinterId: printerSettings.printerId || '', selectedPrinter: selected, selectionRequired, autoDetect: printerSettings.autoDetect !== false, lastSuccessfulPrint }
}

async function printerHealth(id) {
  if (!id) return { printerConnected: false, status: 'not-selected', printerName: '', message: 'No kitchen printer selected.' }
  const config = printerConfig(id)
  if (config.type === 'lan') {
    await new Promise((resolve, reject) => {
      const socket = net.createConnection({ host: config.host, port: config.port })
      const timer = setTimeout(() => socket.destroy(new Error('Connection timed out.')), 3000)
      socket.once('connect', () => { clearTimeout(timer); socket.destroy(); resolve() })
      socket.once('error', (error) => { clearTimeout(timer); reject(error) })
    })
    return { printerConnected: true, status: 'available', printerName: config.id, message: `LAN printer reachable at ${config.host}:${config.port}.` }
  }
  if (process.platform !== 'win32') throw new Error('USB printer queues are supported by the Windows service only.')
  const { printers } = await detectSelectedPrinter()
  const printer = printers.find((p) => p.id === config.name)
  if (!printer) return { printerConnected: false, status: 'not-detected', printerName: config.name, message: `Printer Not Detected: Windows queue “${config.name}” was not found. Install its Windows driver, then refresh printers.` }
  if (printer.offline) return { printerConnected: false, status: 'offline', printerName: config.name, driverName: printer.driverName, portName: printer.portName, printerStatus: printer.printerStatus, detectedErrorState: printer.detectedErrorState, message: `Printer Offline: ${config.name} reports an offline or error state in Windows (printer status ${printer.printerStatus ?? 'unknown'}, error state ${printer.detectedErrorState ?? 'unknown'}).` }
  return { printerConnected: true, status: 'available', printerName: config.name, driverName: printer.driverName, portName: printer.portName, printerStatus: printer.printerStatus, detectedErrorState: printer.detectedErrorState, message: `${config.name} is installed and available in Windows.` }
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { json(res, 204, {}); return }
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`)
    if (req.method === 'GET' && url.pathname === '/health') {
      const id = url.searchParams.get('printerId') || printerSettings.printerId || ''
      let printer = { printerConnected: false, message: 'No printer selected.' }
      if (id) printer = await printerHealth(id)
      json(res, 200, { success: true, service: 'DineFlow Local Printer Service', ...printer })
      return
    }
    if (req.method === 'GET' && ['/printers', '/api/printers'].includes(url.pathname)) {
      const result = await detectSelectedPrinter()
      json(res, 200, { success: true, ...result }); return
    }
    if (req.method === 'GET' && url.pathname === '/api/printers/selected') {
      const result = await detectSelectedPrinter()
      json(res, 200, { success: true, selectedPrinterId: result.selectedPrinterId, printer: result.selectedPrinter, selectionRequired: result.selectionRequired, autoDetect: result.autoDetect }); return
    }
    if (req.method === 'GET' && url.pathname === '/api/print/jobs') {
      json(res, 200, { success: true, jobs: Object.values(jobs).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt))) }); return
    }
    if (req.method === 'POST' && url.pathname === '/api/printers/auto-detect') {
      const data = await body(req)
      if (data.printerId) printerSettings.printerId = String(data.printerId).trim()
      if (typeof data.autoDetect === 'boolean') printerSettings.autoDetect = data.autoDetect
      const result = await detectSelectedPrinter()
      const selectedPrinter = result.printers.find((p) => p.id === result.selectedPrinterId)
      const offlineThermal = !selectedPrinter && result.printers.find((p) => p.offline && /bc[\s-]?87ac|black\s*copper|thermal|receipt|pos[-\s]?printer|esc\s*\/\s*pos/i.test(`${p.name} ${p.driverName || ''}`))
      const unavailable = offlineThermal ? await printerHealth(offlineThermal.id) : { printerConnected: false, status: result.selectionRequired ? 'selection-required' : 'not-selected', message: result.selectionRequired ? 'More than one compatible thermal printer was found. Select the kitchen printer once in Settings.' : 'No compatible thermal printer is currently available.' }
      const health = selectedPrinter ? await printerHealth(selectedPrinter.id) : unavailable
      json(res, 200, { success: true, ...result, ...health }); return
    }
    if (req.method === 'GET' && url.pathname === '/api/printers/status') {
      let selectedPrinterId = url.searchParams.get('printerId') || printerSettings.printerId || ''
      let detection
      if (!selectedPrinterId && printerSettings.autoDetect !== false) {
        detection = await detectSelectedPrinter()
        selectedPrinterId = detection.selectedPrinterId
      }
      if (selectedPrinterId) {
        const printer = await printerHealth(selectedPrinterId)
        json(res, 200, { success: true, selectedPrinterId, ...printer }); return
      }
      const printers = detection?.printers || await listPrinters()
      const offlineThermal = printers.find((p) => p.offline && /bc[\s-]?87ac|black\s*copper|thermal|receipt|pos[-\s]?printer|esc\s*\/\s*pos/i.test(`${p.name} ${p.driverName || ''}`))
      const printer = offlineThermal ? await printerHealth(offlineThermal.id) : { printerConnected: false, status: detection?.selectionRequired ? 'selection-required' : 'not-selected', printerName: '', message: detection?.selectionRequired ? 'Multiple compatible thermal printers found. Select the kitchen printer once in Settings.' : 'No available compatible thermal printer is selected.' }
      json(res, 200, { success: true, selectedPrinterId: '', ...printer }); return
    }
    if (req.method === 'POST' && url.pathname === '/api/printers/select') {
      const data = await body(req)
      const printerId = String(data.printerId || '').trim()
      if (printerId && !printerId.startsWith('tcp://')) {
        const printers = await listPrinters()
        if (!printers.some((p) => p.id === printerId)) throw new Error(`Printer Not Detected: ${printerId}. Install its Windows printer driver and refresh the list.`)
      }
      if (printerId) printerConfig(printerId)
      printerSettings = { ...printerSettings, printerId, autoDetect: data.autoDetect !== false, paperWidth: data.paperWidth === '58mm' ? '58mm' : '80mm' }
      await savePrinterSettings()
      const status = await printerHealth(printerId)
      json(res, 200, { success: true, ...status, selectedPrinterId: printerId }); return
    }
    if (req.method === 'POST' && ['/test', '/api/printers/test', '/print', '/api/print/kot', '/api/print/receipt'].includes(url.pathname)) {
      const data = await body(req)
      const printerId = data.printerId || printerSettings.printerId
      if (!printerId) throw new Error('Printer Not Detected: select an installed Windows printer in DineFlow Settings.')
      const config = printerConfig(printerId)
      if (data.paperWidth !== '58mm' && data.paperWidth !== '80mm') throw new Error('paperWidth must be 58mm or 80mm.')
      const isTest = ['/test', '/api/printers/test'].includes(url.pathname)
      const documentType = url.pathname === '/api/print/receipt' ? 'receipt' : 'kot'
      const jobId = isTest ? `test-${randomUUID()}` : String(data.jobId || '')
      if (!jobId) throw new Error('jobId is required for print requests.')
      if (!isTest && !data.content) throw new Error('content is required for print requests.')
      if (runningJobs.has(jobId)) { json(res, 202, { success: false, status: 'pending', jobId, message: 'This print job is already being dispatched.' }); return }
      if (!isTest && jobs[jobId]) { json(res, jobs[jobId].success ? 200 : 502, { ...jobs[jobId], duplicate: true }); return }
      const content = isTest ? 'DINEFLOW KITCHEN\nTEST PRINT\nWindows printer driver dispatch confirmed.\nPaper width: ' + data.paperWidth : data.content
      const operation = (async () => {
        if (!isTest) {
          const attemptCount = Object.values(jobs).filter((job) => job.orderId === data.order?.id && job.documentType === documentType).length + 1
          jobs[jobId] = { success: false, status: 'printing', jobId, documentType, orderId: data.order?.id, kotNumber: documentType === 'kot' ? data.order?.kot?.number : undefined, createdAt: new Date().toISOString(), attemptCount, printerId, message: 'Dispatch in progress.' }
          await saveJobs()
        }
        const health = await printerHealth(printerId)
        if (!health.printerConnected) throw new Error(health.message)
        if (config.type === 'lan') await dispatch(config.id, escpos(content, data.paperWidth))
        else await sendWindowsDriver(config, content, data.paperWidth)
        const method = config.type === 'lan' ? 'escpos-tcp' : 'windows-driver'
        const message = config.type === 'lan' ? 'The configured LAN printer accepted the TCP print stream.' : 'Windows accepted the print job through the selected printer queue and driver.'
        const result = { success: true, status: 'printed', dispatchStatus: config.type === 'lan' ? 'transport-accepted' : 'spooler-accepted', jobId, documentType, orderId: data.order?.id, kotNumber: documentType === 'kot' ? data.order?.kot?.number : undefined, printerId, printerName: health.printerName, createdAt: jobs[jobId]?.createdAt ?? new Date().toISOString(), attemptCount: jobs[jobId]?.attemptCount ?? 1, method, message }
        if (!isTest) { jobs[jobId] = result; await saveJobs() }
        return result
      })()
      runningJobs.set(jobId, operation)
      try { json(res, 200, await operation) }
      catch (error) {
        const result = { ...jobs[jobId], success: false, status: 'failed', jobId, message: error instanceof Error ? error.message : 'Printer dispatch failed.' }
        if (!isTest) { jobs[jobId] = result; await saveJobs() }
        json(res, 502, result)
      } finally { runningJobs.delete(jobId) }
      return
    }
    json(res, 404, { success: false, message: 'Endpoint not found.' })
  } catch (error) {
    json(res, 400, { success: false, message: error instanceof Error ? error.message : 'Invalid request.' })
  }
})

server.listen(port, host, () => console.log(`DineFlow printer bridge listening at http://${host}:${port}`))
