import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Check, CookingPot, LoaderCircle, Printer, RotateCcw } from 'lucide-react'
import { useStore } from '@/context/store'
import { checkPrinter, sendKot } from '@/features/orders/printer'
import type { KitchenOrderTicket, KitchenTicketStatus, Order } from '@/types'
import { Button, Input } from '@/components/common/ui'
import { SmartImage } from '@/components/common/SmartImage'
import { fmtDateTime } from '@/utils/format'

type TicketEntry = { order: Order; ticket: KitchenOrderTicket }

const statusText: Record<KitchenTicketStatus, string> = {
  'pending-print': 'Pending Print', printed: 'Printed', 'print-failed': 'Print Failed',
  preparing: 'Preparing', ready: 'Ready', cancelled: 'Cancelled',
}

function ticketStatus(ticket: KitchenOrderTicket, order: Order): KitchenTicketStatus {
  if (ticket.printStatus === 'failed') return 'print-failed'
  if (order.status === 'cancelled') return 'cancelled'
  if (order.status === 'ready' || order.status === 'delivered') return 'ready'
  if (ticket.status === 'ready' || ticket.status === 'cancelled') return ticket.status
  if (order.status === 'received' || order.status === 'confirmed') return 'pending-print'
  return 'preparing'
}

function KitchenTicketCard({ entry, canReprint, canMarkReady, canOverride }: { entry: TicketEntry; canReprint: boolean; canMarkReady: boolean; canOverride: boolean }) {
  const settings = useStore((s) => s.settings)
  const tables = useStore((s) => s.tables)
  const startPrint = useStore((s) => s.startKotAttempt)
  const updatePrint = useStore((s) => s.updateKotAttempt)
  const toast = useStore((s) => s.toast)
  const markReady = useStore((s) => s.markOrderReady)
  const markStationReady = useStore((s) => s.markKitchenStationReady)
  const setPreparationMinutes = useStore((s) => s.setPreparationMinutes)
  const [printing, setPrinting] = useState(false)
  const [clock, setClock] = useState(Date.now())
  const [override, setOverride] = useState('')
  useEffect(() => { const timer = window.setInterval(() => setClock(Date.now()), 1000); return () => window.clearInterval(timer) }, [])
  const { order, ticket } = entry
  const status = ticketStatus(ticket, order)
  const items = ticket.items ?? order.items
  const tableNumber = ticket.tableNumber ?? tables.find((table) => table.id === order.tableId)?.number
  const latestAttempt = ticket.attempts.at(-1)
  const failed = latestAttempt?.status === 'failed' || ticket.printStatus === 'failed'
  const reprintCount = ticket.attempts.filter((attempt) => attempt.action !== 'initial').length
  const printStatus = ticket.printStatus === 'printing' || printing
    ? (latestAttempt?.action === 'reprint' || latestAttempt?.action === 'retry' ? 'Reprinting' : 'Printing...')
    : latestAttempt?.status === 'failed' ? 'Print Failed'
      : latestAttempt?.status === 'printed' ? `${latestAttempt.action === 'initial' ? 'Printed' : 'Reprint Successful'}${latestAttempt.dispatchStatus ? ' · spooler accepted' : ''}`
        : 'Pending Print'
  const remainingSeconds = order.expectedReadyAt ? Math.ceil((Date.parse(order.expectedReadyAt) - clock) / 1000) : undefined
  const overdue = remainingSeconds !== undefined && remainingSeconds < 0 && order.status !== 'ready' && order.status !== 'delivered'
  const countdown = remainingSeconds === undefined ? 'Timer unavailable' : remainingSeconds <= 0 ? `OVERDUE ${Math.floor(Math.abs(remainingSeconds) / 60)}m ${Math.abs(remainingSeconds) % 60}s` : `${String(Math.floor(remainingSeconds / 60)).padStart(2, '0')}:${String(remainingSeconds % 60).padStart(2, '0')}`

  const retry = async () => {
    if (!canReprint || printing || ticket.printStatus === 'printing') return
    setPrinting(true)
    const action = failed ? 'retry' : 'reprint'
    const dispatch = startPrint(order.id, action, ticket.id, settings.kitchenPrinterId)
    const dispatchedTicket = dispatch?.kot?.id === ticket.id ? dispatch.kot : dispatch?.kotHistory?.find((t) => t.id === ticket.id)
    const attempt = dispatchedTicket?.attempts.at(-1)
    if (!dispatch || !dispatchedTicket || !attempt) { setPrinting(false); return }
    try {
      const result = await sendKot({ ...dispatch, kot: dispatchedTicket }, settings, action, ticket.tableNumber ?? tableNumber)
      updatePrint(order.id, attempt.id, 'printed', undefined, result.printerName, result.dispatchStatus)
      toast(`${ticket.number} ${action === 'retry' ? 'printed' : 'reprinted'}`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Printer dispatch failed'
      updatePrint(order.id, attempt.id, 'failed', message)
      toast(`Printing failed: ${message}`, 'bad')
    } finally { setPrinting(false) }
  }

  return (
    <article className={`flex h-full w-full flex-col overflow-hidden rounded-2xl border bg-white text-black shadow-card ${overdue ? 'border-red-500 ring-2 ring-red-200' : 'border-[#d6d3d1]'}`}>
      <div className="border-b border-dashed border-black px-5 py-4 text-center font-mono">
        <div className="flex items-center justify-center gap-2 font-sans text-sm font-bold uppercase tracking-wide"><CookingPot size={18} />{settings.name}</div>
        <div className="mt-2 text-xl font-black">KOT {ticket.number}</div>
        <div className="mt-1 flex flex-wrap justify-center gap-x-3 text-xs"><span>Order: <b>{order.id}</b></span><span>{fmtDateTime(ticket.createdAt)}</span></div>
        {order.expectedReadyAt && <div className={`mt-3 rounded-xl p-3 text-left font-sans ${overdue ? 'bg-red-50 text-red-800' : remainingSeconds !== undefined && remainingSeconds < 180 ? 'bg-orange-50 text-orange-800' : 'bg-green-50 text-green-800'}`}><div className="flex items-center justify-between gap-3 text-xs"><span>Expected ready: <b>{new Date(order.expectedReadyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</b></span><span>Estimate: {order.preparationMinutes} min</span></div><div className="mt-1 flex items-center gap-2 text-lg font-black">{overdue && <AlertTriangle size={18} />}{countdown}</div>{order.actualReadyAt && <div className="mt-1 text-xs font-semibold">Ready at {fmtDateTime(order.actualReadyAt)}</div>}{overdue && <div className="text-[11px] font-bold">TIME COMPLETED · Awaiting kitchen confirmation</div>}</div>}
        <div className="mt-1 text-xs font-bold uppercase">{(ticket.orderType ?? order.type).replace('-', ' ')}{tableNumber !== undefined ? ` · Table ${tableNumber}` : ''}</div>
      </div>

      <div className="flex-1 space-y-4 px-5 py-4 font-mono text-sm">
        {items.map((item) => (
          <section key={`${ticket.id}-${item.id}`} className="border-b border-dashed border-gray-400 pb-3 last:border-0">
            <div className="flex items-start gap-3">
              <SmartImage src={item.image} alt={item.name} className="h-24 w-24 shrink-0 rounded-xl border border-line bg-peach object-cover" emojiClass="hidden" />
              <div className="min-w-0 flex-1">
                <div className="flex gap-3 text-base font-black"><span>{item.qty} ×</span><span>{item.name}</span></div>
                {item.details.length > 0 && <ul className="mt-1 space-y-0.5 pl-5 text-xs">{item.details.map((detail, index) => <li key={`${detail}-${index}`}>• {detail}</li>)}</ul>}
                {item.note && <p className="mt-2 border-l-2 border-black pl-2 text-xs font-bold">{/allerg(?:y|ies)\s*:/i.test(item.note) ? 'ALLERGY: ' : 'INSTRUCTIONS: '}{item.note}</p>}
              </div>
            </div>
          </section>
        ))}
        {ticket.notes && <p className="border-t border-dashed border-black pt-3 text-xs font-bold">{/allerg(?:y|ies)\s*:/i.test(ticket.notes) ? 'ORDER ALLERGY: ' : 'ORDER INSTRUCTIONS: '}{ticket.notes}</p>}
        {order.kitchenStations && order.kitchenStations.length > 0 && <div className="rounded-xl border border-line p-3 font-sans"><b className="text-xs">Station progress</b>{order.kitchenStations.map((station) => <div key={station.id} className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-gray-soft px-2.5 py-2"><span className="text-xs"><b>{station.name}</b><span className="ml-1 text-muted">· {station.preparationMinutes} min</span>{station.readyAt && <span className="ml-1 text-ok">· ready</span>}</span>{canMarkReady && !station.readyAt && order.status !== 'ready' && <Button size="xs" variant="success" onClick={() => { if (markStationReady(order.id, station.id)) toast(`${station.name} marked ready`) }}>Station Ready</Button>}</div>)}{order.status !== 'ready' && <p className="mt-2 text-[10px] text-muted">The complete order is marked ready after every station confirms.</p>}</div>}
        {ticket.attempts.length > 0 && <div className="border-t border-dashed border-gray-300 pt-2 text-xs text-gray-600"><b>Print history{reprintCount > 0 ? ` · ${reprintCount} reprint${reprintCount === 1 ? '' : 's'}` : ''}</b>{ticket.attempts.map((attempt) => <div key={attempt.id}>{fmtDateTime(attempt.at)} · {attempt.action === 'initial' ? 'Original print' : attempt.action === 'retry' ? 'Retry' : 'Reprint'} · {attempt.status}{attempt.dispatchStatus ? ` (${attempt.dispatchStatus.replace('-', ' ')})` : ''}{attempt.printerName || attempt.printerId ? ` · ${attempt.printerName || attempt.printerId}` : ''}{attempt.message ? ` · ${attempt.message}` : ''}</div>)}</div>}
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-2 border-t-2 border-black px-5 py-3 font-sans text-xs">
        <div><div><b>Received:</b> {fmtDateTime(ticket.receivedAt ?? ticket.createdAt)}</div><div className="mt-1"><b>Print status:</b> {printStatus}</div></div>
        <span className={`rounded-full px-3 py-1 font-bold ${status === 'print-failed' ? 'bg-red-100 text-red-800' : status === 'ready' ? 'bg-green-100 text-green-800' : status === 'cancelled' ? 'bg-gray-200 text-gray-700' : status === 'pending-print' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>{statusText[status]}</span>
        {failed && <div className="w-full rounded-md bg-red-50 p-2 text-red-800"><b>Printer dispatch failed.</b> {latestAttempt?.message}</div>}
        {canReprint && <Button size="sm" variant={failed ? 'primary' : 'secondary'} className={failed ? 'bg-orange-600 hover:bg-orange-700' : ''} disabled={printing || ticket.printStatus === 'printing'} onClick={retry}>{printing || ticket.printStatus === 'printing' ? <><LoaderCircle size={14} className="animate-spin" /> Printing...</> : <><RotateCcw size={14} /> {failed ? 'Retry Print' : 'Reprint KOT'}</>}</Button>}
        {canOverride && order.status !== 'ready' && order.expectedReadyAt && <div className="flex w-full items-center gap-2"><label className="text-[11px] font-semibold">Override estimate</label><Input type="number" min={1} max={240} value={override} onChange={(e) => setOverride(e.target.value)} placeholder={String(order.preparationMinutes ?? '')} className="h-8 w-20"/><Button size="sm" variant="secondary" disabled={!override} onClick={() => { setPreparationMinutes(order.id, Number(override)); setOverride('') }}>Apply</Button></div>}
        {canMarkReady && (!order.kitchenStations?.length) && order.status !== 'ready' && order.status !== 'delivered' && order.status !== 'cancelled' && <Button className="w-full" variant="success" onClick={() => { if (markReady(order.id)) toast(`${ticket.number} marked ready`); else toast('This order is already complete', 'warn') }}><Check size={16} /> MARK AS READY</Button>}
      </footer>
    </article>
  )
}

export default function Kitchen() {
  const orders = useStore((s) => s.orders)
  const settings = useStore((s) => s.settings)
  const role = useStore((s) => s.role)
  const addDeadlineNotification = useStore((s) => s.addDeadlineNotification)
  const [connected, setConnected] = useState(false)
  const [message, setMessage] = useState('Checking printer connection...')

  useEffect(() => {
    let active = true
    const refresh = async () => {
      try {
        const health = await checkPrinter(settings)
        if (active) { setConnected(health.printerConnected); setMessage(health.message) }
      } catch (error) {
        if (active) { setConnected(false); setMessage(error instanceof Error ? error.message : 'Printing service is unavailable.') }
      }
    }
    void refresh()
    const timer = window.setInterval(refresh, 15000)
    return () => { active = false; window.clearInterval(timer) }
  }, [settings])

  useEffect(() => {
    const syncOrders = (event: StorageEvent) => {
      if (event.key === 'dineflow-state-v1') void useStore.persist.rehydrate()
    }
    window.addEventListener('storage', syncOrders)
    return () => window.removeEventListener('storage', syncOrders)
  }, [])

  const tickets: TicketEntry[] = orders.flatMap((order) => [
    ...(order.kotHistory ?? []).map((ticket) => ({ order, ticket })),
    ...(order.kot ? [{ order, ticket: order.kot }] : []),
  ]).sort((a, b) => new Date(b.ticket.receivedAt ?? b.ticket.createdAt).getTime() - new Date(a.ticket.receivedAt ?? a.ticket.createdAt).getTime())
  const canReprint = role === 'owner' || role === 'manager' || role === 'cashier' || role === 'kitchen'
  const canConfigurePrinter = role === 'owner' || role === 'manager'
  const canMarkReady = role === 'kitchen' || role === 'manager' || role === 'owner'

  useEffect(() => {
    const checkDeadlines = () => orders.forEach((order) => addDeadlineNotification(order.id))
    checkDeadlines()
    const timer = window.setInterval(checkDeadlines, 1000)
    return () => window.clearInterval(timer)
  }, [orders, addDeadlineNotification])

  return (
    <div className="mx-auto max-w-7xl">
      <header className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold">DineFlow Kitchen</h1><p className="mt-1 text-sm text-muted">Live kitchen tickets and physical printer dispatch status.</p></div>
        <div className="flex items-center gap-2 rounded-xl border border-line bg-white px-3 py-2 text-sm"><span className={`h-2.5 w-2.5 rounded-full ${connected ? 'bg-ok' : 'bg-bad'}`} /><Printer size={15} /><span className="font-semibold">Printer {connected ? 'Connected' : 'Disconnected'}</span></div>
      </header>
      {!connected && canConfigurePrinter && <div className="mb-4 rounded-xl bg-white p-3 text-sm text-muted">{message} <Link className="ml-1 font-semibold text-brand hover:underline" to="/admin/settings">Open printer settings</Link></div>}
      <section aria-label="Kitchen order tickets" className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {tickets.map((entry) => <KitchenTicketCard key={entry.ticket.id} entry={entry} canReprint={canReprint} canMarkReady={canMarkReady} canOverride={canConfigurePrinter} />)}
        {tickets.length === 0 && <div className="rounded-2xl border border-dashed border-line bg-white p-10 text-center text-sm text-muted">No kitchen tickets yet. Orders sent from POS will appear here automatically.</div>}
      </section>
    </div>
  )
}
