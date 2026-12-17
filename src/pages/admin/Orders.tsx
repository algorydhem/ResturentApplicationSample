import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Download, Eye } from 'lucide-react'
import { useStore } from '@/context/store'
import { STATUS_FLOW, isOpen, statusLabel } from '@/features/orders/logic'
import type { Order, OrderStatus } from '@/types'
import { Badge, Button, Card, DataTable, PageHeader, SearchInput, Select, Tabs } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { Receipt } from '@/components/pos/Receipt'
import { CartLine } from '@/components/customer/CartLine'
import { TotalsBlock } from '@/components/customer/OrderSummary'
import { downloadCsv } from '@/utils/csv'
import { fmtDateTime, fmtTime, money } from '@/utils/format'
import { sendKot } from '@/features/orders/printer'

type Filter = 'all' | 'open' | 'delivered' | 'cancelled' | 'online' | 'pos'

export const statusTone = (s: OrderStatus) => (s === 'delivered' ? 'green' : s === 'cancelled' ? 'red' : s === 'received' ? 'yellow' : 'orange') as 'green' | 'red' | 'yellow' | 'orange'

export default function Orders() {
  const orders = useStore((s) => s.orders)
  const setStatus = useStore((s) => s.setOrderStatus)
  const cancel = useStore((s) => s.cancelOrder)
  const pay = useStore((s) => s.payOrder)
  const accept = useStore((s) => s.acceptOrder)
  const startPrint = useStore((s) => s.startKotAttempt)
  const updatePrint = useStore((s) => s.updateKotAttempt)
  const settings = useStore((s) => s.settings)
  const role = useStore((s) => s.role)
  const tables = useStore((s) => s.tables)
  const toast = useStore((s) => s.toast)
  const [filter, setFilter] = useState<Filter>('all')
  const [q, setQ] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)
  const [tab, setTab] = useState<'details' | 'receipt'>('details')
  const [searchParams, setSearchParams] = useSearchParams()
  useEffect(() => {
    const orderId = searchParams.get('orderId')
    if (orderId && orders.some((order) => order.id === orderId)) { setOpenId(orderId); setTab('details') }
  }, [searchParams, orders])

  const rows = useMemo(() => orders.filter((o) => {
    if (filter === 'open' && !isOpen(o)) return false
    if (filter === 'delivered' && o.status !== 'delivered') return false
    if (filter === 'cancelled' && o.status !== 'cancelled') return false
    if (filter === 'online' && o.source !== 'online') return false
    if (filter === 'pos' && o.source !== 'pos') return false
    return !q || (o.id + o.customerName + o.phone).toLowerCase().includes(q.toLowerCase())
  }), [orders, filter, q])

  const sel: Order | undefined = orders.find((o) => o.id === openId)
  const canManagePrinter = role === 'owner' || role === 'manager'
  const count = (f: Filter) => orders.filter((o) => (f === 'open' ? isOpen(o) : f === 'delivered' ? o.status === 'delivered' : f === 'cancelled' ? o.status === 'cancelled' : f === 'online' ? o.source === 'online' : f === 'pos' ? o.source === 'pos' : true)).length

  const exportCsv = () => {
    downloadCsv('dineflow-orders.csv', [['Order', 'Date', 'Source', 'Type', 'Customer', 'Status', 'Payment', 'Paid', 'Subtotal', 'Discount', 'Tax', 'Delivery', 'Total'], ...rows.map((o) => [o.id, o.createdAt, o.source, o.type, o.customerName, o.status, o.payment, o.paid ? 'yes' : 'no', o.subtotal, o.discount, o.tax, o.deliveryFee, o.total])])
    toast('Orders exported to CSV', 'info')
  }

  const dispatch = async (order: Order, action: 'initial' | 'retry' | 'reprint') => {
    const accepted = action === 'initial' && order.status === 'received' ? accept(order.id) : undefined
    if (action === 'initial' && order.status === 'received' && settings.autoPrintKot === false) {
      if (accepted) toast(`${accepted.kot?.number} generated. Automatic printing is off; use Print KOT when ready.`, 'info')
      return
    }
    const prepared = action === 'initial' ? startPrint(accepted?.id ?? order.id, 'initial') : startPrint(order.id, action)
    if (!prepared?.kot) return
    const attempt = prepared.kot.attempts.at(-1)!
    try {
      await sendKot(prepared, settings, action, tables.find((t) => t.id === prepared.tableId)?.number)
      updatePrint(order.id, attempt.id, 'printed')
      toast(`${prepared.kot.number} printed; order is Preparing`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Printer dispatch failed'
      updatePrint(order.id, attempt.id, 'failed', message)
      toast(`KOT printing failed: ${message}`, 'bad')
    }
  }

  return (
    <div>
      <PageHeader title="Orders" subtitle={`${orders.length} orders · online and POS in one place`} actions={<Button variant="secondary" onClick={exportCsv}><Download size={16} /> Export CSV</Button>} />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <Tabs<Filter> value={filter} onChange={setFilter} tabs={(['all', 'open', 'delivered', 'cancelled', 'online', 'pos'] as Filter[]).map((f) => ({ id: f, label: f === 'pos' ? 'POS' : f[0].toUpperCase() + f.slice(1), count: count(f) }))} />
        <SearchInput value={q} onChange={setQ} placeholder="Search order, customer, phone" className="ml-auto w-full sm:w-72" />
      </div>
      <Card>
        <DataTable rowKey={(o) => o.id} rows={rows} empty="No orders match these filters." onRowClick={(o) => { setOpenId(o.id); setTab('details') }} columns={[
          { key: 'id', header: 'Order', render: (o) => <span className="font-semibold">{o.id}</span> },
          { key: 'src', header: 'Source', render: (o) => <Badge tone={o.source === 'pos' ? 'blue' : 'gray'}>{o.source === 'pos' ? 'POS' : 'Online'}</Badge> },
          { key: 'c', header: 'Customer', render: (o) => <div><div className="font-medium">{o.customerName}</div><div className="text-[11px] text-muted">{o.items.reduce((n, i) => n + i.qty, 0)} items · <span className="capitalize">{o.type.replace('-', ' ')}</span></div></div> },
          { key: 'time', header: 'Placed', render: (o) => <span className="text-muted">{fmtTime(o.createdAt)}</span> },
          { key: 'st', header: 'Status', render: (o) => <Badge tone={statusTone(o.status)}>{o.status === 'cancelled' ? 'Cancelled' : statusLabel(o.status, o.type)}</Badge> },
          { key: 'pd', header: 'Payment', render: (o) => <Badge tone={o.paid ? 'green' : 'yellow'}>{o.paid ? 'Paid' : 'Due'}</Badge> },
          { key: 'tot', header: 'Total', align: 'right', render: (o) => <b className="tabular-nums">{money(o.total)}</b> },
          { key: 'act', header: '', align: 'right', render: (o) => <button aria-label={`View ${o.id}`} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-peach hover:text-brand"><Eye size={16} /></button> },
        ]} />
      </Card>

      <Modal open={!!sel} onClose={() => { setOpenId(null); if (searchParams.has('orderId')) setSearchParams({}) }} title={sel ? `Order ${sel.id}` : ''} width="max-w-2xl"
        footer={sel && isOpen(sel) ? (<>{role !== 'waiter' && <Button variant="danger" onClick={() => { cancel(sel.id); toast(`Order ${sel.id} cancelled`, 'warn') }}>Cancel order</Button>}{role !== 'waiter' && !sel.paid && <Button variant="secondary" onClick={() => { pay(sel.id, sel.payment === 'card' ? 'card' : 'cash'); toast('Payment recorded') }}>Mark paid</Button>}</>) : undefined}>
        {sel && (
          <div>
            <Tabs<'details' | 'receipt'> value={tab} onChange={setTab} tabs={[{ id: 'details', label: 'Details' }, { id: 'receipt', label: 'Receipt' }]} className="mb-4" />
            {tab === 'receipt' ? <Receipt order={sel} /> : (
              <div className="space-y-5">
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="block"><span className="mb-1.5 block text-xs font-semibold text-[#555]">Status</span>
                    <Select value={sel.status === 'cancelled' ? 'cancelled' : sel.status} disabled={sel.status === 'cancelled' || sel.status === 'received'} onChange={(e) => { setStatus(sel.id, e.target.value as OrderStatus); toast(`Order ${sel.id} → ${statusLabel(e.target.value as OrderStatus, sel.type)}`) }}>
                      {STATUS_FLOW.map((s) => <option key={s} value={s}>{statusLabel(s, sel.type)}</option>)}
                      {sel.status === 'cancelled' && <option value="cancelled">Cancelled</option>}
                    </Select>
                  </label>
                  <div className="text-[13px]"><div className="text-xs font-semibold text-[#555]">Customer</div><div className="mt-2">{sel.customerName} · {sel.phone}</div>{sel.address && <div className="text-muted">{sel.address}</div>}</div>
                </div>
                <div className="text-xs text-muted">Placed {fmtDateTime(sel.createdAt)} · inventory {sel.inventoryDeducted ? 'deducted' : 'not yet deducted'}</div>
                {sel.status === 'received' && <Button onClick={() => dispatch(sel, 'initial')}>Accept Order</Button>}
                {sel.kot && <div className="rounded-xl border border-line p-3 text-sm"><div className="flex flex-wrap items-center justify-between gap-2"><div><b>{sel.kot.number}</b> · Print status: <b className={sel.kot.printStatus === 'printed' ? 'text-ok' : sel.kot.printStatus === 'failed' ? 'text-bad' : 'text-warn'}>{sel.kot.printStatus}</b></div>{canManagePrinter && <div className="flex gap-2">{sel.kot.printStatus === 'pending' && <Button size="sm" onClick={() => dispatch(sel, 'initial')}>Print KOT</Button>}{sel.kot.printStatus === 'failed' && <Button size="sm" onClick={() => dispatch(sel, 'retry')}>Retry Printing</Button>}{sel.kot.printStatus !== 'printing' && sel.kot.printStatus !== 'pending' && <Button size="sm" variant="secondary" onClick={() => dispatch(sel, 'reprint')}>Reprint</Button>}</div>}</div>{canManagePrinter && sel.kot.attempts.map((a) => <div key={a.id} className="mt-1 text-xs text-muted">{a.action} · {fmtDateTime(a.at)} · {a.status}{a.message ? ` · ${a.message}` : ''}</div>)}</div>}
                {sel.notes && <div className="rounded-xl bg-peach p-3 text-sm"><b>Instructions:</b> {sel.notes}</div>}
                <div className="space-y-4">{sel.items.map((i) => <CartLine key={i.id} item={i} compact />)}</div>
                <div className="border-t border-line pt-4"><TotalsBlock t={sel} couponCode={sel.couponCode} /></div>
              </div>
            )}
          </div>
        )}
      </Modal>
    </div>
  )
}
