import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRightLeft, Combine, Plus, Receipt as ReceiptIcon, Sparkles, Users, X } from 'lucide-react'
import { useStore } from '@/context/store'
import type { PaymentMethod, RestaurantTable, TableStatus } from '@/types'
import { Badge, Button, Card, PageHeader, Select } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { CartLine } from '@/components/customer/CartLine'
import { TotalsBlock } from '@/components/customer/OrderSummary'
import { cx, money } from '@/utils/format'

export const TABLE_STYLE: Record<TableStatus, { label: string; tone: 'green' | 'red' | 'yellow' | 'blue'; box: string }> = {
  available: { label: 'Available', tone: 'green', box: 'border-[#9fdcc1] bg-[#effaf4]' },
  occupied: { label: 'Occupied', tone: 'red', box: 'border-[#f0b4b4] bg-[#fdf1f1]' },
  reserved: { label: 'Reserved', tone: 'yellow', box: 'border-[#f2d38a] bg-[#fdf7e6]' },
  cleaning: { label: 'Needs Cleaning', tone: 'blue', box: 'border-[#b4cdea] bg-[#eef4fb]' },
}

export default function Tables() {
  const tables = useStore((s) => s.tables)
  const orders = useStore((s) => s.orders)
  const staff = useStore((s) => s.staff)
  const role = useStore((s) => s.role)
  const reservations = useStore((s) => s.reservations)
  const openTable = useStore((s) => s.openTable)
  const assignWaiter = useStore((s) => s.assignWaiter)
  const transferTable = useStore((s) => s.transferTable)
  const mergeTables = useStore((s) => s.mergeTables)
  const closeTable = useStore((s) => s.closeTable)
  const markCleaned = useStore((s) => s.markCleaned)
  const upsertTable = useStore((s) => s.upsertTable)
  const toast = useStore((s) => s.toast)
  const nav = useNavigate()

  const [selId, setSelId] = useState<string | null>(null)
  const [mergeMode, setMergeMode] = useState(false)
  const [mergeSel, setMergeSel] = useState<string[]>([])
  const [transferOpen, setTransferOpen] = useState(false)
  const [transferTo, setTransferTo] = useState('')
  const [billOpen, setBillOpen] = useState(false)
  const [closeOpen, setCloseOpen] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>('cash')

  const waiters = staff.filter((s) => s.role === 'waiter' && s.active)
  const sel = tables.find((t) => t.id === selId)
  const order = sel ? orders.find((o) => o.id === sel.orderId) : undefined
  const resv = sel ? reservations.filter((r) => r.tableId === sel.id && ['pending', 'confirmed'].includes(r.status)) : []
  const counts = (['available', 'occupied', 'reserved', 'cleaning'] as TableStatus[]).map((s) => ({ s, n: tables.filter((t) => t.status === s && !t.mergedInto).length }))

  const click = (t: RestaurantTable) => {
    if (mergeMode) {
      if (t.status !== 'available') return toast('Only available tables can be merged', 'warn')
      setMergeSel((m) => (m.includes(t.id) ? m.filter((x) => x !== t.id) : [...m, t.id]))
    } else setSelId(t.id)
  }

  const doMerge = () => {
    if (mergeSel.length < 2) return toast('Select at least two available tables', 'warn')
    if (mergeTables(mergeSel)) { toast('Tables merged'); setSelId(mergeSel[0]) }
    setMergeMode(false); setMergeSel([])
  }

  const addTable = () => {
    const n = Math.max(0, ...tables.map((t) => t.number)) + 1
    upsertTable({ id: `t-${n}-${Date.now().toString(36)}`, number: n, capacity: 4, status: 'available', x: 6 + ((n * 17) % 70), y: 8 + ((n * 23) % 70) })
    toast(`Table ${n} added`)
  }

  return (
    <div>
      <PageHeader title="Tables" subtitle="Live floor plan — click a table to manage it." actions={<>
        <Button variant={mergeMode ? 'primary' : 'secondary'} onClick={() => { setMergeMode(!mergeMode); setMergeSel([]) }}><Combine size={16} /> {mergeMode ? 'Cancel merge' : 'Merge tables'}</Button>
        {mergeMode && <Button variant="success" onClick={doMerge} disabled={mergeSel.length < 2}>Merge {mergeSel.length || ''} selected</Button>}
        <Button variant="secondary" onClick={addTable}><Plus size={16} /> Add table</Button>
      </>} />
      <div className="mb-4 flex flex-wrap gap-2">{counts.map(({ s, n }) => <Badge key={s} tone={TABLE_STYLE[s].tone} className="px-3 py-1 text-xs">{TABLE_STYLE[s].label}: {n}</Badge>)}</div>
      {mergeMode && <div className="mb-4 rounded-xl bg-peach px-4 py-2.5 text-sm font-medium text-brand-dark">Merge mode: tap two or more <b>available</b> tables, then press “Merge selected”.</div>}

      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card className="p-3">
          <div className="relative h-[540px] overflow-hidden rounded-xl border border-line bg-[linear-gradient(#f4efe9_1px,transparent_1px),linear-gradient(90deg,#f4efe9_1px,transparent_1px)] bg-[length:28px_28px] bg-white">
            <div className="absolute right-3 top-3 rounded-lg bg-gray-soft px-3 py-1 text-[11px] font-semibold text-muted">Entrance ↓</div>
            {tables.filter((t) => !t.mergedInto).map((t) => {
              const o = orders.find((x) => x.id === t.orderId)
              const w = t.capacity >= 8 ? 168 : t.capacity >= 6 ? 146 : t.capacity >= 4 ? 128 : 100
              const chosen = selId === t.id || mergeSel.includes(t.id)
              const waiter = staff.find((s) => s.id === t.waiterId)
              return (
                <button key={t.id} onClick={() => click(t)} aria-label={`Table ${t.number}`} style={{ left: `${t.x}%`, top: `${t.y}%`, width: w, height: 92 }}
                  className={cx('absolute rounded-2xl border-2 p-2 text-left shadow-sm transition hover:shadow-pop', TABLE_STYLE[t.status].box, chosen && 'ring-4 ring-brand/40 !border-brand')}>
                  <div className="flex items-center justify-between"><span className="font-display text-lg font-bold">T{t.number}</span><span className="flex items-center gap-0.5 text-[11px] text-muted"><Users size={11} />{t.capacity}</span></div>
                  <div className="text-[10.5px] font-semibold uppercase tracking-wide text-[#666]">{TABLE_STYLE[t.status].label}</div>
                  {t.mergedWith && <div className="text-[10px] font-semibold text-brand">+{t.mergedWith.length} merged</div>}
                  {o && <div className="truncate text-[10.5px] font-semibold text-brand-dark">{o.id} · {money(o.total)}</div>}
                  {waiter && !o && <div className="truncate text-[10.5px] text-muted">{waiter.name}</div>}
                </button>
              )
            })}
          </div>
        </Card>

        <Card className="p-5 xl:sticky xl:top-0 xl:self-start">
          {!sel ? (
            <div className="py-12 text-center text-sm text-muted"><Sparkles className="mx-auto mb-2 text-brand" />Select a table on the floor plan.</div>
          ) : (
            <div>
              <div className="flex items-start justify-between">
                <div><h2 className="font-display text-xl font-semibold">Table {sel.number}</h2><div className="mt-1 flex items-center gap-2"><Badge tone={TABLE_STYLE[sel.status].tone}>{TABLE_STYLE[sel.status].label}</Badge><span className="text-xs text-muted">Seats {sel.capacity}</span></div></div>
                <button onClick={() => setSelId(null)} aria-label="Close panel" className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-gray-soft"><X size={16} /></button>
              </div>
              {sel.mergedWith && <p className="mt-2 text-xs font-medium text-brand">Merged with {sel.mergedWith.map((id) => `T${tables.find((t) => t.id === id)?.number}`).join(', ')}</p>}
              <label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold text-[#555]">Assigned waiter</span>
                <Select value={sel.waiterId ?? ''} onChange={(e) => { assignWaiter(sel.id, e.target.value); toast('Waiter assigned') }}><option value="">Unassigned</option>{waiters.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</Select></label>

              {resv.length > 0 && <div className="mt-4 rounded-xl bg-[#fdf7e6] p-3 text-xs">{resv.map((r) => <div key={r.id}><b>{r.time}</b> — {r.name} ({r.guests} guests) · {r.status}</div>)}</div>}

              {order && (
                <div className="mt-4 rounded-xl border border-line p-3">
                  <div className="flex items-center justify-between text-sm"><b>{order.id}</b><b className="text-brand tabular-nums">{money(order.total)}</b></div>
                  <ul className="mt-2 text-[12.5px] text-[#555]">{order.items.map((i) => <li key={i.id}>{i.qty} × {i.name}</li>)}</ul>
                </div>
              )}

              <div className="mt-5 grid gap-2">
                {sel.status === 'available' && <Button onClick={() => { openTable(sel.id, sel.waiterId); toast(`Table ${sel.number} opened`) }}>Open table</Button>}
                {sel.status === 'reserved' && <Button onClick={() => { openTable(sel.id, sel.waiterId); toast('Guests seated') }}>Seat guests / open table</Button>}
                {(sel.status === 'occupied' || sel.status === 'available' || sel.status === 'reserved') && <Button variant="secondary" onClick={() => nav(`/admin/pos?table=${sel.id}`)}><ReceiptIcon size={16} /> {order ? 'Add products in POS' : 'Assign order in POS'}</Button>}
                {sel.status === 'occupied' && order && <Button variant="secondary" onClick={() => setBillOpen(true)}>View running bill</Button>}
                {sel.status === 'occupied' && <Button variant="secondary" onClick={() => { setTransferTo(''); setTransferOpen(true) }}><ArrowRightLeft size={16} /> Transfer table</Button>}
                {sel.status === 'occupied' && role !== 'waiter' && <Button variant="success" onClick={() => setCloseOpen(true)}>Close table{order && !order.paid ? ' & take payment' : ''}</Button>}
                {sel.status === 'cleaning' && <Button onClick={() => { markCleaned(sel.id); toast(`Table ${sel.number} is clean and available`) }}><Sparkles size={16} /> Mark as cleaned</Button>}
                {order && <Link to="/admin/kitchen" className="text-center text-xs font-semibold text-brand hover:underline">View in kitchen display →</Link>}
              </div>
            </div>
          )}
        </Card>
      </div>

      <Modal open={transferOpen} onClose={() => setTransferOpen(false)} title={`Transfer Table ${sel?.number ?? ''}`} width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setTransferOpen(false)}>Cancel</Button><Button disabled={!transferTo} onClick={() => { if (sel && transferTable(sel.id, transferTo)) { toast('Table transferred'); setSelId(transferTo) } else toast('Target table is not available', 'warn'); setTransferOpen(false) }}>Transfer</Button></>}>
        <p className="mb-3 text-sm text-muted">Move the running order and waiter to another table. The old table will be marked for cleaning.</p>
        <Select value={transferTo} onChange={(e) => setTransferTo(e.target.value)}><option value="">Choose an available table</option>{tables.filter((t) => t.status === 'available' && t.id !== sel?.id && !t.mergedInto).map((t) => <option key={t.id} value={t.id}>Table {t.number} (seats {t.capacity})</option>)}</Select>
      </Modal>

      <Modal open={billOpen} onClose={() => setBillOpen(false)} title={`Running bill · Table ${sel?.number ?? ''}`}>
        {order && <div className="space-y-4">{order.items.map((i) => <CartLine key={i.id} item={i} compact />)}<div className="border-t border-line pt-3"><TotalsBlock t={order} couponCode={order.couponCode} /></div></div>}
      </Modal>

      <Modal open={closeOpen} onClose={() => setCloseOpen(false)} title={`Close Table ${sel?.number ?? ''}`} width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setCloseOpen(false)}>Cancel</Button><Button variant="success" onClick={() => { if (sel) { closeTable(sel.id, method); toast(`Table ${sel.number} closed — needs cleaning`) } setCloseOpen(false) }}>Confirm</Button></>}>
        {order && !order.paid ? (<><div className="text-center"><div className="text-xs text-muted">Amount due</div><div className="font-display text-3xl font-bold text-brand">{money(order.total)}</div></div>
          <label className="mt-4 block"><span className="mb-1.5 block text-xs font-semibold text-[#555]">Payment method</span><Select value={method} onChange={(e) => setMethod(e.target.value as PaymentMethod)}><option value="cash">Cash</option><option value="card">Card (simulated)</option><option value="online">Wallet (simulated)</option></Select></label></>) : <p className="text-sm text-muted">No unpaid bill. The table will be released and marked for cleaning.</p>}
      </Modal>
    </div>
  )
}
