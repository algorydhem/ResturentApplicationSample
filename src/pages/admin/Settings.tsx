import { useEffect, useState } from 'react'
import { RotateCcw, Printer } from 'lucide-react'
import { useStore } from '@/context/store'
import { Button, Card, Field, Input, PageHeader } from '@/components/common/ui'
import { getPrinters, selectKitchenPrinter, testPrinter } from '@/features/orders/printer'

export default function SettingsPage() {
  const settings = useStore((s) => s.settings)
  const categories = useStore((s) => s.categories)
  const save = useStore((s) => s.saveSettings)
  const reset = useStore((s) => s.resetDemo)
  const toast = useStore((s) => s.toast)
  const [f, setF] = useState({ ...settings, kitchenPrinterUrl: settings.kitchenPrinterUrl || 'http://localhost:9100', prepMinutesByCategory: settings.prepMinutesByCategory ?? { pizza: 15, burgers: 8, pasta: 10, sandwiches: 5, wraps: 8, sides: 5, beverages: 3, desserts: 5, combos: 15 } })
  const [err, setErr] = useState('')
  const [printerState, setPrinterState] = useState('Not checked')
  const [printerChoices, setPrinterChoices] = useState<{ id: string; name: string; driverName?: string; portName?: string; type: 'usb' | 'lan'; connectionType?: string; isDefault?: boolean; offline?: boolean }[]>([])
  const [printerDetails, setPrinterDetails] = useState('')
  const [lastSuccessfulPrint, setLastSuccessfulPrint] = useState('Not yet printed')

  const submit = async () => {
    if (f.name.trim().length < 2) return setErr('Enter the restaurant name')
    if (f.taxRate < 0 || f.taxRate > 50) return setErr('Tax rate must be between 0 and 50')
    if (f.deliveryFee < 0 || f.freeDeliveryAbove < 0) return setErr('Amounts cannot be negative')
    save(f); setErr(''); toast('Settings saved')
    try { const result = await selectKitchenPrinter({ ...f, autoDetectPrinter: f.autoDetectPrinter !== false }); setPrinterState(result.message) }
    catch (e) { setPrinterState(`Settings saved · printing service unavailable: ${e instanceof Error ? e.message : 'connection failed'}`) }
  }

  const refreshPrinters = async (notify = true) => {
    try {
      const list = await getPrinters(f)
      setPrinterChoices(list.printers)
      const known = (id?: string) => !!id && list.printers.some((printer) => printer.id === id && !printer.offline)
      const selected = f.kitchenPrinterId?.startsWith('tcp://') ? f.kitchenPrinterId
        : known(f.kitchenPrinterId) ? f.kitchenPrinterId
          : list.selectedPrinterId ?? ''
      const next = { ...f, kitchenPrinterId: selected }
      setF(next)
      if (selected) {
        const result = await selectKitchenPrinter(next)
        const selectedQueue = list.printers.find((printer) => printer.id === selected)
        setPrinterState(result.message)
        setPrinterDetails(selectedQueue ? `${selectedQueue.name} · ${selectedQueue.driverName || 'Driver unavailable'} · Port ${selectedQueue.portName || 'unknown'} · ${selectedQueue.connectionType || 'Windows queue'}` : selected)
      } else {
        setPrinterDetails('')
        setPrinterState(list.selectionRequired ? 'Multiple compatible thermal printers found. Choose the kitchen printer once below.' : list.printers.length ? 'No compatible thermal printer selected. Choose a kitchen thermal queue below.' : 'No Windows printers detected. Install the printer driver, then refresh.')
      }
      if (list.lastSuccessfulPrint?.createdAt) setLastSuccessfulPrint(`${list.lastSuccessfulPrint.printerName || 'Printer'} · ${new Date(list.lastSuccessfulPrint.createdAt).toLocaleString()}`)
      if (notify) toast(list.printers.length ? `${list.printers.length} Windows printer(s) detected` : 'No Windows printers detected', list.printers.length ? 'ok' : 'warn')
    } catch (e) {
      const message = e instanceof Error ? e.message : 'Cannot connect to local printing service'
      setPrinterState(`Disconnected · ${message}`); if (notify) toast(message, 'warn')
    }
  }

  useEffect(() => { void refreshPrinters(false); const timer = window.setInterval(() => void refreshPrinters(false), 15000); return () => window.clearInterval(timer) }, [f.kitchenPrinterUrl, f.kitchenPrinterId, f.autoDetectPrinter])

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" subtitle="Restaurant profile, ordering rules, and kitchen printer." />
      <Card className="p-6"><div className="grid gap-4 sm:grid-cols-2">
        <Field label="Restaurant name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></Field>
        <Field label="Phone"><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></Field>
        <Field label="Email"><Input value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></Field>
        <Field label="Opening hours"><Input value={f.hours} onChange={(e) => setF({ ...f, hours: e.target.value })} /></Field>
        <Field label="Address" className="sm:col-span-2"><Input value={f.address} onChange={(e) => setF({ ...f, address: e.target.value })} /></Field>
        <Field label="Sales tax (%)"><Input type="number" min={0} value={f.taxRate} onChange={(e) => setF({ ...f, taxRate: Number(e.target.value) })} /></Field>
        <Field label="Delivery fee (PKR)"><Input type="number" min={0} value={f.deliveryFee} onChange={(e) => setF({ ...f, deliveryFee: Number(e.target.value) })} /></Field>
        <Field label="Free delivery above (PKR)"><Input type="number" min={0} value={f.freeDeliveryAbove} onChange={(e) => setF({ ...f, freeDeliveryAbove: Number(e.target.value) })} /></Field>
        {err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}
        <div className="sm:col-span-2"><Button onClick={submit}>Save settings</Button></div>
      </div></Card>
      <Card className="mt-5 p-6">
        <h2 className="font-semibold">Kitchen preparation estimates</h2>
        <p className="mt-1 text-sm text-muted">Estimated station time per item. Products in the same category are treated as sequential workload; separate categories can prepare in parallel. Saved with restaurant settings.</p>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">{categories.map((category) => <Field key={category.id} label={`${category.name} (minutes per item)`}><Input type="number" min={1} max={240} value={f.prepMinutesByCategory?.[category.id] ?? 7} onChange={(e) => setF({ ...f, prepMinutesByCategory: { ...f.prepMinutesByCategory, [category.id]: Math.max(1, Number(e.target.value)) } })} /></Field>)}</div>
        <Button className="mt-4" onClick={submit}>Save preparation times</Button>
      </Card>
      <Card className="mt-5 p-6">
        <h2 className="flex items-center gap-2 font-semibold"><Printer size={17} /> Kitchen printer</h2>
        <p className="mt-1 text-sm text-muted">Automatic detection uses the Windows printer queue and driver. DineFlow reports when Windows accepts a job; the spooler cannot confirm that paper physically exited the printer.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <Field label="Local printing service URL" hint="Default: http://localhost:9100"><Input value={f.kitchenPrinterUrl ?? ''} onChange={(e) => setF({ ...f, kitchenPrinterUrl: e.target.value })} placeholder="http://localhost:9100" /></Field>
          <Field label="Kitchen thermal printer" hint="Auto-detected queues are selected automatically when there is a clear compatible choice."><select className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm" value={f.kitchenPrinterId?.startsWith('tcp://') ? '__lan' : f.kitchenPrinterId ?? ''} onChange={(e) => setF({ ...f, kitchenPrinterId: e.target.value === '__lan' ? (f.kitchenPrinterId?.startsWith('tcp://') ? f.kitchenPrinterId : 'tcp://') : e.target.value })}><option value="">Automatic / choose once if prompted</option>{printerChoices.filter((p) => /bc[\s-]?87ac|black\s*copper|thermal|receipt|pos[-\s]?printer|esc\s*\/\s*pos/i.test(`${p.name} ${p.driverName ?? ''}`)).map((p) => <option key={p.id} value={p.id}>{p.name} · {p.driverName || 'Unknown driver'} · {p.portName || 'Unknown port'}{p.isDefault ? ' (default)' : ''}{p.offline ? ' (offline)' : ''}</option>)}<option value="__lan">LAN printer (TCP)</option></select></Field>
          {f.kitchenPrinterId?.startsWith('tcp://') && <Field label="LAN printer address" hint="Use tcp://192.168.1.50:9100"><Input value={f.kitchenPrinterId} onChange={(e) => setF({ ...f, kitchenPrinterId: e.target.value })} placeholder="tcp://192.168.1.50:9100" /></Field>}
          <Field label="Paper width"><select className="h-10 w-full rounded-xl border border-line bg-white px-3 text-sm" value={f.kitchenPaperWidth ?? '80mm'} onChange={(e) => setF({ ...f, kitchenPaperWidth: e.target.value as '58mm' | '80mm' })}><option>80mm</option><option>58mm</option></select></Field>
          <label className="flex items-center gap-2 self-center text-sm"><input type="checkbox" checked={f.autoDetectPrinter !== false} onChange={(e) => setF({ ...f, autoDetectPrinter: e.target.checked })} /> Automatically detect and select compatible printer</label>
          <label className="flex items-center gap-2 self-center text-sm"><input type="checkbox" checked={f.autoPrintKot ?? true} onChange={(e) => setF({ ...f, autoPrintKot: e.target.checked })} /> Automatically print when cashier sends to Kitchen</label>
          <div className="rounded-xl bg-[#fff8f1] p-3 text-xs text-ink sm:col-span-2"><b>Detected printer:</b> {printerDetails || 'None selected'}<br /><b>Last successful dispatch:</b> {lastSuccessfulPrint}<br /><b>Service / status:</b> {printerState}</div>
          <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><Button variant="secondary" onClick={() => void refreshPrinters()}><Printer size={15} /> Refresh Detection</Button><Button variant="secondary" onClick={async () => { try { await testPrinter(f); setPrinterState("Windows spooler accepted the test job"); toast("Test job sent to printer") } catch (e) { const message = e instanceof Error ? e.message : "Printer test failed"; setPrinterState(`Failed · ${message}`); toast(message, "warn") } }}>Test Print</Button><Button onClick={() => void submit()}>Save settings</Button></div>
        </div>
      </Card>
      <Card className="mt-5 p-6">
        <h2 className="font-semibold">Demo data</h2>
        <p className="mt-1 text-sm text-muted">All data lives in this browser's localStorage — there is no server. Resetting restores the original demo orders, stock, tables and settings.</p>
        <Button variant="danger" className="mt-4" onClick={() => { if (confirm('Reset all demo data? Orders, stock changes and edits will be lost.')) reset() }}><RotateCcw size={16} /> Reset demo data</Button>
      </Card>
    </div>
  )
}
