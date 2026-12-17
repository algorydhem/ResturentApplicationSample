import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Armchair, Banknote, Bike, CreditCard, Percent, Plus, SlidersHorizontal, Receipt as ReceiptIcon, Send, ShoppingBag, Smartphone, Trash2, User, UtensilsCrossed, Wand2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { CartItem, OrderType, PaymentMethod, Product } from '@/types'
import { buildCartItem, isSellable } from '@/features/cart/utils'
import { computeTotals, validateCoupon } from '@/features/orders/logic'
import { Button, Input, SearchInput, Select, Stepper } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { SmartImage } from '@/components/common/SmartImage'
import { BuilderStudio } from '@/components/food-builder/BuilderStudio'
import { Receipt } from '@/components/pos/Receipt'
import { cx, money, uid } from '@/utils/format'
import { sendKot } from '@/features/orders/printer'

const TYPES: { id: OrderType; label: string; icon: React.ReactNode }[] = [
  { id: 'dine-in', label: 'Dine In', icon: <UtensilsCrossed size={15} /> },
  { id: 'takeaway', label: 'Takeaway', icon: <ShoppingBag size={15} /> },
  { id: 'delivery', label: 'Delivery', icon: <Bike size={15} /> },
  { id: 'table-service', label: 'Table Service', icon: <Armchair size={15} /> },
]

function OptionsModal({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (i: CartItem) => void }) {
  const [sizeId, setSizeId] = useState(product.sizes[0]?.id)
  const [addons, setAddons] = useState<string[]>([])
  const [note, setNote] = useState('')
  const item = buildCartItem(product, { sizeId, addonIds: addons, note })
  return (
    <Modal open onClose={onClose} title={product.name} width="max-w-md" footer={<Button onClick={() => onAdd(item)}>Add · {money(item.unitPrice)}</Button>}>
      <div className="space-y-4">
        {product.sizes.length > 1 && (
          <div><div className="mb-2 text-sm font-semibold">Size</div><div className="grid grid-cols-2 gap-2">{product.sizes.map((s) => <button key={s.id} onClick={() => setSizeId(s.id)} className={cx('rounded-xl border p-2.5 text-left text-[13px]', sizeId === s.id ? 'border-brand bg-peach ring-2 ring-brand/25' : 'border-line')}><b>{s.name}</b><div className="text-xs text-muted">{s.delta ? `+ ${money(s.delta)}` : 'Base'}</div></button>)}</div></div>
        )}
        {product.addons.length > 0 && (
          <div><div className="mb-2 text-sm font-semibold">Add-ons</div><div className="grid gap-2">{product.addons.map((a) => { const on = addons.includes(a.id); return <button key={a.id} onClick={() => setAddons(on ? addons.filter((x) => x !== a.id) : [...addons, a.id])} className={cx('flex justify-between rounded-xl border p-2.5 text-[13px]', on ? 'border-brand bg-peach' : 'border-line')}><b>{a.name}</b><span className="text-muted">+ {money(a.price)}</span></button> })}</div></div>
        )}
        <Input placeholder="Kitchen note (e.g. no onion)" value={note} onChange={(e) => setNote(e.target.value)} />
      </div>
    </Modal>
  )
}

export default function POS() {
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)
  const customers = useStore((s) => s.customers)
  const tables = useStore((s) => s.tables)
  const orders = useStore((s) => s.orders)
  const settings = useStore((s) => s.settings)
  const role = useStore((s) => s.role)
  const coupons = useStore((s) => s.coupons)
  const createOrder = useStore((s) => s.createOrder)
  const addItemsToOrder = useStore((s) => s.addItemsToOrder)
  const acceptOrder = useStore((s) => s.acceptOrder)
  const startKotAttempt = useStore((s) => s.startKotAttempt)
  const updateKotAttempt = useStore((s) => s.updateKotAttempt)
  const payOrder = useStore((s) => s.payOrder)
  const collectOrder = useStore((s) => s.collectOrder)
  const serveOrder = useStore((s) => s.serveOrder)
  const toast = useStore((s) => s.toast)

  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const [lines, setLines] = useState<CartItem[]>([])
  const [params] = useSearchParams()
  const preTable = params.get('table') ?? ''
  const [type, setType] = useState<OrderType>('dine-in')
  const [tableId, setTableId] = useState(tables.some((t) => t.id === preTable) ? preTable : '')
  const [customerId, setCustomerId] = useState('')
  const [discType, setDiscType] = useState<'percent' | 'flat'>('percent')
  const [discVal, setDiscVal] = useState(0)
  const [code, setCode] = useState('')
  const [couponApplied, setCouponApplied] = useState('')
  const [options, setOptions] = useState<Product | null>(null)
  const [builder, setBuilder] = useState<'pizza' | 'burger' | 'pasta' | null>(null)
  const [payOpen, setPayOpen] = useState(false)
  const [method, setMethod] = useState<PaymentMethod>('cash')
  const [tendered, setTendered] = useState('')
  const [receiptId, setReceiptId] = useState<string | null>(null)
  const [settlingOrderId, setSettlingOrderId] = useState('')

  useEffect(() => {
    const syncOrders = (event: StorageEvent) => {
      if (event.key === 'dineflow-state-v1') void useStore.persist.rehydrate()
    }
    window.addEventListener('storage', syncOrders)
    return () => window.removeEventListener('storage', syncOrders)
  }, [])

  const needsTable = type === 'dine-in' || type === 'table-service'
  const tableOrder = needsTable && tableId ? orders.find((o) => o.id === tables.find((t) => t.id === tableId)?.orderId) : undefined
  const settlingOrder = role === 'cashier' && !tableOrder ? orders.find((o) => o.id === settlingOrderId && o.source === 'pos' && !o.paid && o.status !== 'cancelled') : undefined
  const activeOrder = tableOrder ?? settlingOrder
  const isWaiter = role === 'waiter'
  const isCashier = role === 'cashier'
  const waiterStaffId = sessionStorage.getItem('dineflow-demo-staff-id')
  const readyForWaiter = role === 'waiter' ? orders.filter((o) => o.status === 'ready' && !o.servedAt && (!o.assignedWaiterId || o.assignedWaiterId === waiterStaffId)) : []
  const customer = customers.find((c) => c.id === customerId)
  const coupon = coupons.find((c) => c.code === couponApplied)

  const list = useMemo(() => products.filter((p) => (cat === 'all' || p.categoryId === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase()))), [products, cat, q])

  const subtotal = lines.reduce((s, l) => s + l.unitPrice * l.qty, 0)
  const manual = discVal > 0 ? (discType === 'percent' ? Math.round(subtotal * Math.min(100, discVal) / 100) : Math.min(discVal, subtotal)) : 0
  const totals = computeTotals(lines, settings, { type, coupon, manualDiscount: manual })
  // When adding to a running table bill, the amount due is the whole order.
  const running = activeOrder ? activeOrder.total : 0
  const due = activeOrder ? running + (lines.length && activeOrder === tableOrder ? totals.total : 0) : totals.total

  const addLine = (item: CartItem) => {
    if (settlingOrderId) { toast('Clear the selected order before adding products', 'warn'); return }
    setLines((ls) => {
      if (!item.builder) {
        const key = (i: CartItem) => `${i.productId}|${i.sizeId}|${(i.addonIds ?? []).join(',')}|${i.note ?? ''}`
        const ex = ls.find((l) => !l.builder && key(l) === key(item))
        if (ex) return ls.map((l) => (l.id === ex.id ? { ...l, qty: l.qty + item.qty } : l))
      }
      return [...ls, item]
    })
  }

  const pick = (p: Product) => {
    if (settlingOrderId) return toast('Clear the selected order before adding products', 'warn')
    if (!isSellable(p)) return toast(`${p.name} is unavailable`, 'warn')
    if (p.builder) return setBuilder(p.builder)
    addLine(buildCartItem(p)) // quick add with defaults; the options button handles sizes and add-ons
  }
  const hasOptions = (p: Product) => !p.builder && (p.sizes.length > 1 || p.addons.length > 0)

  const reset = () => { setLines([]); setDiscVal(0); setCode(''); setCouponApplied(''); setCustomerId(''); setTableId(''); setTendered(''); setSettlingOrderId('') }

  const applyCode = () => {
    const r = validateCoupon(coupons, code, subtotal)
    if (!r.ok) return toast(r.reason, 'warn')
    setCouponApplied(r.coupon.code)
    toast(`${r.coupon.code} applied`)
  }

  const guard = () => {
    if (!lines.length && !activeOrder) { toast('Add at least one item first', 'warn'); return false }
    if (needsTable && !tableId && !settlingOrder) { toast('Select a table first', 'warn'); return false }
    if (type === 'delivery' && !customer) { toast('Select a customer with an address for delivery', 'warn'); return false }
    return true
  }

  const dispatchKot = async (orderId: string) => {
    const accepted = acceptOrder(orderId, lines)
    if (!accepted?.kot) return
    if (settings.autoPrintKot === false) {
      toast(`${accepted.kot.number} sent to Kitchen · printing is paused in Settings`, 'warn')
      return
    }
    const dispatch = startKotAttempt(orderId, 'initial')
    const attempt = dispatch?.kot?.attempts.at(-1)
    if (!dispatch?.kot || !attempt) return
    toast(`${dispatch.kot.number} sent to printer…`, 'info')
    try {
      const result = await sendKot(dispatch, settings, 'initial', dispatch.kot.tableNumber)
      updateKotAttempt(orderId, attempt.id, 'printed', undefined, result.printerName, result.dispatchStatus)
      toast(`${dispatch.kot.number} printed · Kitchen is preparing`, 'ok')
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Printer dispatch failed'
      updateKotAttempt(orderId, attempt.id, 'failed', message)
      toast(`${dispatch.kot.number} is on Kitchen screen, but printing failed: ${message}`, 'bad')
    }
  }

  const base = () => ({
    source: 'pos' as const, type,
    customerId: customer?.id,
    customerName: customer?.name ?? (needsTable && tableId ? `Table ${tables.find((t) => t.id === tableId)?.number} guests` : 'Walk-in Guest'),
    phone: customer?.phone ?? '—', address: type === 'delivery' ? customer?.address : undefined,
    items: lines, couponCode: couponApplied || undefined, manualDiscount: manual || undefined,
    tableId: needsTable ? tableId : undefined,
  })

  const sendToKitchen = () => {
    if (!guard() || !lines.length) return
    if (tableOrder) {
      addItemsToOrder(tableOrder.id, lines)
      void dispatchKot(tableOrder.id)
      toast(`Added to ${tableOrder.id} — sent to kitchen`)
    } else {
      const o = createOrder({ ...base(), payment: 'cash', paid: false })
      void dispatchKot(o.id)
      toast(`Order ${o.id} sent to kitchen`)
    }
    reset()
  }

  const confirmPay = () => {
    if (isWaiter) return toast('Waiters cannot take payment from POS', 'warn')
    if (!guard()) return
    const paid = Number(tendered || 0)
    if (method === 'cash' && tendered && paid < due) return toast('Cash tendered is less than the amount due', 'warn')
    let id: string
    if (activeOrder) {
      if (lines.length && tableOrder) addItemsToOrder(tableOrder.id, lines)
      payOrder(activeOrder.id, method)
      if (lines.length && tableOrder) void dispatchKot(tableOrder.id)
      id = activeOrder.id
    } else {
      const o = createOrder({ ...base(), payment: method, paid: true })
      id = o.id
    }
    setPayOpen(false)
    reset()
    setReceiptId(id)
    toast('Payment completed')
  }

  const receiptOrder = orders.find((o) => o.id === receiptId)
  const change = method === 'cash' && tendered ? Math.max(0, Number(tendered) - due) : 0

  return (
    <div className="grid h-full min-h-0 grid-cols-[minmax(0,1fr)] max-lg:h-auto gap-4 lg:grid-cols-[minmax(0,1fr)_380px]">
      {isWaiter && <section id="ready-orders" className="col-span-full rounded-2xl border border-brand/30 bg-white p-4 shadow-card"><div className="flex items-center justify-between gap-3"><div><h2 className="font-display text-lg font-bold">Ready for collection</h2><p className="text-xs text-muted">Orders assigned to you and unassigned ready orders.</p></div><span className="rounded-full bg-peach px-3 py-1 text-xs font-bold text-brand">{readyForWaiter.length} ready</span></div>{readyForWaiter.length ? <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">{readyForWaiter.map((order) => { const tableNo = tables.find((t) => t.id === order.tableId)?.number; return <article key={order.id} className="rounded-xl border border-line p-3"><div className="flex justify-between gap-2"><b>{order.kot?.number ?? order.id}</b>{tableNo && <b className="text-brand">Table {tableNo}</b>}</div><p className="mt-1 text-xs text-muted">{order.items.map((item) => `${item.qty}× ${item.name}`).join(', ')}</p><p className="mt-1 text-[11px] text-muted">Ready {order.actualReadyAt ? new Date(order.actualReadyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}</p>{!order.collectedAt ? <Button className="mt-3 w-full" onClick={() => { collectOrder(order.id); toast('Order collected from kitchen') }}><UtensilsCrossed size={15} /> Collect from Kitchen</Button> : <Button variant="success" className="mt-3 w-full" onClick={() => { serveOrder(order.id); toast('Order marked served') }}><Send size={15} /> Mark as Served</Button>}</article> })}</div> : <p className="mt-3 rounded-xl bg-gray-soft p-3 text-sm text-muted">No ready orders assigned to you right now.</p>}</section>}
      {/* catalogue */}
      <section className="flex min-h-0 min-w-0 flex-col max-lg:h-[560px]">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div><h1 className="font-display text-xl font-semibold">Welcome back 👋</h1><p className="text-xs text-muted">Tap an item to add it to the bill.</p></div>
          <SearchInput value={q} onChange={setQ} placeholder="Search items" className="ml-auto w-full sm:w-64" />
        </div>
        <div className="scroll-thin -mx-1 mb-3 flex gap-2 overflow-x-auto px-1 pb-1">
          {[{ id: 'all', name: 'All', emoji: '✨' }, ...categories].map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className={cx('shrink-0 rounded-full border px-3.5 py-1.5 text-[13px] font-semibold', cat === c.id ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand hover:text-brand')}>{c.emoji} {c.name}</button>
          ))}
        </div>
        <div className="scroll-thin grid min-h-0 flex-1 auto-rows-max grid-cols-2 content-start gap-3 overflow-y-auto pb-2 sm:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => {
            const ok = isSellable(p)
            return (
              <div key={p.id} className="group relative overflow-hidden rounded-2xl border border-line bg-white shadow-card transition hover:border-brand">
                <button onClick={() => pick(p)} disabled={!ok} aria-label={`Add ${p.name}`} className="block w-full text-left disabled:opacity-50">
                  <div className="relative h-28 overflow-hidden bg-peach">
                    <SmartImage src={p.image} alt={p.name} className="h-full w-full transition group-hover:scale-105" />
                    {p.builder && <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-brand"><Wand2 size={10} /> Build</span>}
                    {!ok && <span className="absolute inset-0 grid place-items-center bg-white/70 text-xs font-bold text-bad">Sold out</span>}
                  </div>
                  <div className="p-2.5">
                    <div className="line-clamp-1 text-[13px] font-semibold">{p.name}</div>
                    <div className="mt-1 flex items-center justify-between"><span className="text-[13px] font-bold text-brand">{money(p.price)}</span><span className="grid h-7 w-7 place-items-center rounded-lg bg-peach text-brand group-hover:bg-brand group-hover:text-white"><Plus size={15} /></span></div>
                  </div>
                </button>
                {ok && hasOptions(p) && (
                  <button onClick={() => setOptions(p)} aria-label={`Options for ${p.name}`} title="Size & add-ons" className="absolute right-2 top-2 grid h-7 w-7 place-items-center rounded-full bg-white/95 text-[#555] shadow hover:bg-brand hover:text-white"><SlidersHorizontal size={13} /></button>
                )}
              </div>
            )
          })}
          {list.length === 0 && <p className="col-span-full py-10 text-center text-sm text-muted">No items match.</p>}
        </div>
      </section>

      {/* billing */}
      <aside className="flex min-h-0 flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card lg:max-h-full">
        <div className="border-b border-line p-3">
          <div className="grid grid-cols-4 gap-1 rounded-xl bg-gray-soft p-1">
            {TYPES.map((t) => <button key={t.id} onClick={() => setType(t.id)} className={cx('flex flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-semibold', type === t.id ? 'bg-brand text-white shadow-sm' : 'text-[#555] hover:bg-white')}>{t.icon}{t.label}</button>)}
          </div>
          <div className="mt-2.5 grid grid-cols-2 gap-2">
            <label className="relative block"><User size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-muted" />
              <Select value={customerId} onChange={(e) => setCustomerId(e.target.value)} className="h-9 pl-8 text-[13px]" aria-label="Customer"><option value="">Walk-in guest</option>{customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></label>
            {needsTable ? (
              <Select value={tableId} onChange={(e) => setTableId(e.target.value)} className="h-9 text-[13px]" aria-label="Table"><option value="">Select table</option>{tables.filter((t) => !t.mergedInto).map((t) => <option key={t.id} value={t.id} disabled={t.status === 'cleaning' || (t.status === 'reserved')}>Table {t.number} · {t.status}</option>)}</Select>
            ) : <div className="grid place-items-center rounded-xl bg-gray-soft text-xs text-muted">No table needed</div>}
          </div>
          {tableOrder && <div className="mt-2 rounded-lg bg-peach px-3 py-1.5 text-xs font-medium text-brand-dark">Running bill {tableOrder.id}: {money(tableOrder.total)} — new items are added to it.</div>}
          {activeOrder?.expectedReadyAt && <div className="mt-2 rounded-lg bg-[#fff8f1] px-3 py-2 text-xs"><b>Kitchen: {activeOrder.status}</b><span className="ml-2 text-muted">Estimated ready {new Date(activeOrder.expectedReadyAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span></div>}
          {isCashier && !tableOrder && <label className="mt-2 block"><span className="mb-1 block text-xs font-semibold text-[#555]">Collect payment for an unpaid POS order</span><Select value={settlingOrderId} onChange={(e) => { if (lines.length) { toast('Clear the current bill before selecting an existing order', 'warn'); return } setSettlingOrderId(e.target.value) }} className="h-9 text-[13px]"><option value="">New order</option>{orders.filter((o) => o.source === 'pos' && !o.paid && o.status !== 'cancelled').map((o) => <option key={o.id} value={o.id}>{o.id} · {o.customerName} · {money(o.total)}</option>)}</Select>{settlingOrder && <div className="mt-1 text-xs text-muted">Existing {settlingOrder.type.replace('-', ' ')} order</div>}</label>}
        </div>

        <div className="scroll-thin min-h-[120px] flex-1 overflow-y-auto p-3">
          {lines.length === 0 ? (
            <div className="grid h-full place-items-center py-8 text-center text-sm text-muted"><div><ReceiptIcon className="mx-auto mb-2 text-[#ccc]" size={30} />Current order is empty</div></div>
          ) : (
            <ul className="space-y-3">
              {lines.map((l) => (
                <li key={l.id} className="flex gap-2.5">
                  <SmartImage src={l.image} alt={l.name} className="h-11 w-11 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-[13px]"><b className="leading-tight">{l.name}</b><b className="tabular-nums">{money(l.unitPrice * l.qty)}</b></div>
                    {l.details.length > 0 && <div className="line-clamp-2 text-[10.5px] text-muted">{l.details.join(' · ')}</div>}
                    <div className="mt-1 flex items-center gap-2"><Stepper size="sm" value={l.qty} min={1} onChange={(v) => setLines(lines.map((x) => (x.id === l.id ? { ...x, qty: v } : x)))} /><span className="text-[11px] text-muted">{money(l.unitPrice)} ea</span>
                      <button aria-label={`Remove ${l.name}`} onClick={() => setLines(lines.filter((x) => x.id !== l.id))} className="ml-auto grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="space-y-2 border-t border-line p-3">
          <div className="grid grid-cols-[1fr_auto] gap-2">
            <div className="flex gap-1.5"><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder={couponApplied ? `${couponApplied} applied` : 'Coupon'} className="h-9 text-[13px]" />
              {couponApplied ? <Button size="sm" variant="secondary" className="h-9" onClick={() => setCouponApplied('')}>Clear</Button> : <Button size="sm" variant="secondary" className="h-9" onClick={applyCode} disabled={!code}>Apply</Button>}</div>
            <div className="flex items-center gap-1"><Percent size={14} className="text-muted" />
              <Input type="number" min={0} value={discVal || ''} onChange={(e) => setDiscVal(Math.max(0, Number(e.target.value)))} placeholder="Disc." className="h-9 w-[64px] px-2 text-[13px]" aria-label="Manual discount" />
              <Select value={discType} onChange={(e) => setDiscType(e.target.value as 'percent' | 'flat')} className="h-9 w-[60px] px-1.5 text-xs" aria-label="Discount type"><option value="percent">%</option><option value="flat">Rs</option></Select></div>
          </div>
          <dl className="space-y-0.5 text-[13px]">
            <div className="flex justify-between"><dt className="text-muted">Subtotal</dt><dd className="tabular-nums">{money(totals.subtotal)}</dd></div>
            <div className="flex justify-between"><dt className="text-muted">Discount</dt><dd className="tabular-nums text-ok">{totals.discount ? `− ${money(totals.discount)}` : money(0)}</dd></div>
            {type === 'delivery' && <div className="flex justify-between"><dt className="text-muted">Delivery</dt><dd className="tabular-nums">{money(totals.deliveryFee)}</dd></div>}
            <div className="flex justify-between"><dt className="text-muted">Tax ({settings.taxRate}%)</dt><dd className="tabular-nums">{money(totals.tax)}</dd></div>
            {tableOrder && <div className="flex justify-between"><dt className="text-muted">Running bill</dt><dd className="tabular-nums">{money(running)}</dd></div>}
          </dl>
          <div className="flex items-center justify-between rounded-xl bg-peach px-3 py-2"><span className="text-sm font-semibold">Total due</span><span className="font-display text-xl font-bold text-brand tabular-nums">{money(due)}</span></div>
          <div className="grid grid-cols-[auto_1fr_1fr] gap-2">
            <Button variant="danger" onClick={reset} disabled={!lines.length && !settlingOrderId} aria-label="Clear order"><Trash2 size={16} /></Button>
            <Button variant="secondary" onClick={sendToKitchen} disabled={!lines.length || !!settlingOrder}><Send size={15} /> Send to Kitchen</Button>
            {!isWaiter && <Button onClick={() => { if (guard()) { setTendered(''); setPayOpen(true) } }}><Banknote size={16} /> Pay</Button>}
          </div>
        </div>
      </aside>

      {options && <OptionsModal product={options} onClose={() => setOptions(null)} onAdd={(i) => { addLine(i); setOptions(null) }} />}
      <Modal open={!!builder} onClose={() => setBuilder(null)} title="Customize item" width="max-w-6xl">
        {builder && <BuilderStudio key={builder} kind={builder} onAdd={(i) => { addLine({ ...i, id: uid('ci') }); setBuilder(null); toast(`${i.name} added`) }} />}
      </Modal>

      {!isWaiter && <Modal open={payOpen} onClose={() => setPayOpen(false)} title="Take payment" width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setPayOpen(false)}>Cancel</Button><Button variant="success" onClick={confirmPay}>Complete payment</Button></>}>
        <div className="text-center"><div className="text-xs text-muted">Amount due</div><div className="font-display text-3xl font-bold text-brand">{money(due)}</div></div>
        <div className="mt-4 grid grid-cols-3 gap-2">
          {([['cash', 'Cash', <Banknote key="a" size={18} />], ['card', 'Card', <CreditCard key="b" size={18} />], ['online', 'Wallet', <Smartphone key="c" size={18} />]] as const).map(([id, label, icon]) => (
            <button key={id} onClick={() => setMethod(id)} className={cx('flex flex-col items-center gap-1 rounded-xl border p-3 text-xs font-semibold', method === id ? 'border-brand bg-peach text-brand ring-2 ring-brand/25' : 'border-line')}>{icon}{label}</button>
          ))}
        </div>
        {method === 'cash' && (
          <div className="mt-4"><label className="mb-1.5 block text-xs font-semibold text-[#555]">Cash tendered</label>
            <Input type="number" value={tendered} onChange={(e) => setTendered(e.target.value)} placeholder={String(Math.ceil(due))} autoFocus />
            <div className="mt-2 flex flex-wrap gap-1.5">{[Math.ceil(due), Math.ceil(due / 500) * 500, Math.ceil(due / 1000) * 1000, Math.ceil(due / 1000) * 1000 + 1000].filter((v, i, a) => a.indexOf(v) === i).map((v) => <button key={v} onClick={() => setTendered(String(v))} className="rounded-lg bg-gray-soft px-2.5 py-1 text-xs font-semibold hover:bg-peach">{money(v)}</button>)}</div>
            {tendered && <div className="mt-3 flex justify-between rounded-xl bg-gray-soft px-3 py-2 text-sm"><span>Change</span><b>{money(change)}</b></div>}
          </div>
        )}
        {method !== 'cash' && <p className="mt-4 rounded-xl bg-gray-soft p-3 text-xs text-muted">Demo simulation — no terminal or wallet is contacted.</p>}
      </Modal>}

      <Modal open={!!receiptOrder} onClose={() => setReceiptId(null)} title="Payment complete" width="max-w-sm">{receiptOrder && <Receipt order={receiptOrder} />}</Modal>
    </div>
  )
}
