import type { Order, Settings } from '@/types'
import { money } from '@/utils/format'

export interface KotPayload {
  printerId?: string
  paperWidth: '58mm' | '80mm'
  jobId: string
  content: string
  order: Order
}

const serviceUrl = (settings: Settings) => (settings.kitchenPrinterUrl?.trim() || 'http://localhost:9100').replace(/\/$/, '')

async function serviceFetch<T>(settings: Settings, path: string, init?: RequestInit): Promise<T> {
  let response: Response
  try {
    response = await fetch(`${serviceUrl(settings)}${path}`, { ...init, signal: AbortSignal.timeout(15000) })
  } catch (error) {
    throw new Error(error instanceof Error && error.name === 'TimeoutError' ? 'Printing service timed out.' : 'Cannot reach the local printing service. Start the service and check its URL.')
  }
  const result = await response.json().catch(() => ({})) as T & { message?: string }
  if (!response.ok) throw new Error(result.message || `Printing service returned ${response.status}`)
  return result
}

export async function checkPrinter(settings: Settings) {
  const params = new URLSearchParams()
  if (settings.kitchenPrinterId && settings.autoDetectPrinter === false) params.set('printerId', settings.kitchenPrinterId)
  return serviceFetch<{ success: boolean; service?: string; printerConnected: boolean; status?: string; printerName?: string; selectedPrinterId?: string; message: string }>(settings, `/api/printers/status${params.size ? `?${params}` : ''}`)
}

export async function getPrinters(settings: Settings) {
  return serviceFetch<{ printers: { id: string; name: string; driverName?: string; portName?: string; type: 'usb' | 'lan'; connectionType?: string; isDefault?: boolean; offline?: boolean; status?: string; printerStatus?: number; detectedErrorState?: number }[]; selectedPrinterId?: string; selectedPrinter?: { id: string; name: string; driverName?: string; portName?: string }; selectionRequired?: boolean; autoDetect?: boolean; lastSuccessfulPrint?: { createdAt?: string; printerName?: string } }>(settings, '/api/printers')
}

export async function autoDetectPrinter(settings: Settings) {
  return serviceFetch<{ success: boolean; selectedPrinterId: string; printerConnected: boolean; printerName?: string; status: string; message: string; selectedPrinter?: { id: string; name: string; driverName?: string; portName?: string }; selectionRequired?: boolean }>(settings, '/api/printers/auto-detect', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ printerId: settings.kitchenPrinterId, autoDetect: settings.autoDetectPrinter !== false }),
  })
}

export async function selectKitchenPrinter(settings: Settings) {
  return serviceFetch<{ success: boolean; selectedPrinterId: string; printerConnected: boolean; status: string; printerName: string; message: string }>(settings, '/api/printers/select', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ printerId: settings.kitchenPrinterId, paperWidth: settings.kitchenPaperWidth ?? '80mm', autoDetect: settings.autoDetectPrinter !== false }),
  })
}

export async function sendKot(order: Order, settings: Settings, action: 'initial' | 'retry' | 'reprint', tableNumber?: number) {
  let printerId = settings.kitchenPrinterId
  if (settings.autoDetectPrinter !== false) {
    const detection = await autoDetectPrinter(settings)
    if (!detection.printerConnected || !detection.selectedPrinterId) throw new Error(detection.message || 'No available kitchen printer was detected.')
    printerId = detection.selectedPrinterId
  }
  const ticket = order.kot
  const items = ticket?.items ?? order.items
  const orderType = ticket?.orderType ?? order.type
  const notes = ticket?.notes ?? order.notes
  const lines = [settings.name, `KOT ${ticket?.number}`, `Order ${order.id}`, new Date(ticket?.createdAt ?? order.createdAt).toLocaleString(), `Type: ${orderType.replace('-', ' ')}`]
  if (order.tableId) lines.push(`Table: ${ticket?.tableNumber ?? tableNumber ?? order.tableId}`)
  lines.push('--------------------------------', ...items.flatMap((item) => [
    `${item.qty} x ${item.name}`,
    ...item.details.map((d) => `  ${d}`),
    ...(item.note ? [/(allerg(?:y|ies))\s*:/i.test(item.note) ? `  Allergy note: ${item.note}` : `  Preparation instructions: ${item.note}`] : []),
  ]))
  if (notes) lines.push(/allerg(?:y|ies)\s*:/i.test(notes) ? `Order allergy note: ${notes}` : `Order instructions: ${notes}`)
  const attemptId = ticket?.attempts.at(-1)?.id
  const payload: KotPayload = { printerId: printerId || undefined, paperWidth: settings.kitchenPaperWidth ?? '80mm', jobId: attemptId || `${order.kot?.id}-${action}-${order.kot?.attempts.length}`, content: lines.join('\n'), order }
  const result = await serviceFetch<{ success?: boolean; status?: string; dispatchStatus?: 'spooler-accepted' | 'transport-accepted'; message?: string; printerName?: string }>(settings, '/api/print/kot', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload),
  })
  if (result.success !== true || result.status !== 'printed') throw new Error(result.message || 'Printing service did not confirm a successful print.')
  return { printerName: result.printerName || printerId || 'Configured kitchen printer', dispatchStatus: result.dispatchStatus }
}

export async function sendCustomerReceipt(order: Order, settings: Settings, tableNumber?: number) {
  let printerId = settings.kitchenPrinterId
  if (settings.autoDetectPrinter !== false) {
    const detection = await autoDetectPrinter(settings)
    if (!detection.printerConnected || !detection.selectedPrinterId) throw new Error(detection.message || 'No available thermal printer was detected.')
    printerId = detection.selectedPrinterId
  }

  const lines = [
    settings.name,
    settings.address,
    settings.phone,
    '================================',
    `ORDER: ${order.id}`,
    `DATE: ${new Date(order.createdAt).toLocaleString()}`,
    `TYPE: ${order.type.replace('-', ' ').toUpperCase()}`,
    ...(order.tableId ? [`TABLE: ${tableNumber ?? order.tableId}`] : []),
    `CUSTOMER: ${order.customerName}`,
    ...(order.phone ? [`PHONE: ${order.phone}`] : []),
    '--------------------------------',
    ...order.items.flatMap((item) => [
      `${item.qty} x ${item.name}  ${money(item.unitPrice * item.qty)}`,
      ...item.details.map((detail) => `  ${detail}`),
      ...(item.note ? [`  Note: ${item.note}`] : []),
    ]),
    '--------------------------------',
    `Subtotal: ${money(order.subtotal)}`,
    ...(order.discount > 0 ? [`Discount: -${money(order.discount)}`] : []),
    ...(order.deliveryFee > 0 ? [`Delivery: ${money(order.deliveryFee)}`] : []),
    `Tax: ${money(order.tax)}`,
    `TOTAL: ${money(order.total)}`,
    `PAYMENT: ${order.paid ? 'PAID' : 'DUE'} · ${order.payment.replace(/-/g, ' ')}`,
    '================================',
    'Thank you for dining with us!',
  ].filter(Boolean)
  const jobId = `receipt-${order.id}-${Date.now()}`
  const result = await serviceFetch<{ success?: boolean; status?: string; dispatchStatus?: string; message?: string; printerName?: string }>(settings, '/api/print/receipt', {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ printerId: printerId || undefined, paperWidth: settings.kitchenPaperWidth ?? '80mm', jobId, content: lines.join('\n'), order, documentType: 'receipt' }),
  })
  if (result.success !== true || result.status !== 'printed') throw new Error(result.message || 'Printer service did not confirm receipt dispatch.')
  return { printerName: result.printerName || printerId || 'Configured thermal printer', dispatchStatus: result.dispatchStatus }
}

export async function testPrinter(settings: Settings) {
  let printerId = settings.kitchenPrinterId
  if (settings.autoDetectPrinter !== false) {
    const detection = await autoDetectPrinter(settings)
    if (!detection.printerConnected || !detection.selectedPrinterId) throw new Error(detection.message || 'No available kitchen printer was detected.')
    printerId = detection.selectedPrinterId
  }
  const result = await serviceFetch<{ success?: boolean; message?: string }>(settings, '/api/printers/test', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ printerId, paperWidth: settings.kitchenPaperWidth ?? '80mm' }) })
  if (!result.success) throw new Error('Printing service did not confirm the test print.')
}
