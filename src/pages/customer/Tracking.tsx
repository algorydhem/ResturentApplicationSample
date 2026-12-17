import { useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { CheckCircle2, Clock, MapPin, PackageSearch, Phone } from 'lucide-react'
import { useStore } from '@/context/store'
import { statusLabel } from '@/features/orders/logic'
import { Badge, Button, Card, EmptyState, Input } from '@/components/common/ui'
import { CartLine } from '@/components/customer/CartLine'
import { Timeline } from '@/components/customer/Timeline'
import { TotalsBlock } from '@/components/customer/OrderSummary'
import { fmtDateTime } from '@/utils/format'

function OrderView({ id }: { id: string }) {
  const order = useStore((s) => s.orders.find((o) => o.id.toLowerCase() === id.toLowerCase()))
  const settings = useStore((s) => s.settings)
  const photo = useStore((s) => s.kitchenPhotos[id])
  if (!order)
    return <EmptyState icon={<PackageSearch size={26} />} title="Order not found" text={`We couldn't find an order with ID “${id}”. Check the number and try again.`} />

  const remaining = order.status === 'delivered' ? 0 : order.status === 'cancelled' ? 0 : Math.max(5, order.etaMinutes - Math.round((Date.now() - new Date(order.createdAt).getTime()) / 60000))
  const tone = order.status === 'cancelled' ? 'red' : order.status === 'delivered' ? 'green' : 'orange'

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <Card className="p-5">
        <div className="flex items-start justify-between">
          <div><div className="text-xs text-muted">Order number</div><div className="font-display text-xl font-semibold">{order.id}</div></div>
          <Badge tone={tone}>{order.status === 'cancelled' ? 'Cancelled' : statusLabel(order.status, order.type)}</Badge>
        </div>
        <div className="mt-4 rounded-xl bg-peach p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-brand-dark"><Clock size={16} /> {order.status === 'delivered' ? 'Order completed' : order.status === 'cancelled' ? 'Order cancelled' : `Estimated ${order.type === 'delivery' ? 'delivery' : 'ready'} in ~${remaining} min`}</div>
          <p className="mt-0.5 text-xs text-[#8a5a2b]">Demo estimate · updates when the kitchen moves your order.</p>
        </div>
        <div className="mt-5"><Timeline order={order} /></div>
        {photo && <img src={photo} alt="Your dish from the kitchen" className="mt-5 aspect-video w-full rounded-xl object-cover" />}
      </Card>

      <div className="space-y-5">
        <Card className="p-5">
          <h3 className="mb-3 font-semibold">Items</h3>
          <div className="space-y-4 divide-y divide-line [&>*]:pt-4 [&>*:first-child]:pt-0">
            {order.items.map((i) => <CartLine key={i.id} item={i} compact />)}
          </div>
          <div className="mt-4 border-t border-line pt-4"><TotalsBlock t={order} couponCode={order.couponCode} /></div>
        </Card>
        <div className="grid gap-5 sm:grid-cols-2">
          <Card className="p-5 text-sm">
            <h3 className="mb-2 font-semibold">Order details</h3>
            <dl className="space-y-1.5 text-[13px]">
              <div className="flex justify-between"><dt className="text-muted">Placed</dt><dd>{fmtDateTime(order.createdAt)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Type</dt><dd className="capitalize">{order.type.replace('-', ' ')}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Payment</dt><dd>{order.paid ? 'Paid' : 'Due'} · {order.payment.replace(/-/g, ' ')}</dd></div>
              {order.address && <div className="flex justify-between gap-4"><dt className="shrink-0 text-muted">Address</dt><dd className="text-right">{order.address}</dd></div>}
              {order.notes && <div className="flex justify-between gap-4"><dt className="shrink-0 text-muted">Notes</dt><dd className="text-right">{order.notes}</dd></div>}
            </dl>
          </Card>
          <Card className="p-5 text-sm">
            <h3 className="mb-2 font-semibold">{settings.name}</h3>
            <ul className="space-y-2 text-[13px] text-[#555]">
              <li className="flex gap-2"><MapPin size={15} className="mt-0.5 shrink-0 text-brand" />{settings.address}</li>
              <li className="flex gap-2"><Phone size={15} className="mt-0.5 shrink-0 text-brand" />{settings.phone}</li>
              <li className="flex gap-2"><Clock size={15} className="mt-0.5 shrink-0 text-brand" />{settings.hours}</li>
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default function Tracking() {
  const [params] = useSearchParams()
  const last = useStore((s) => s.lastOrderId)
  const nav = useNavigate()
  const id = params.get('id') ?? last ?? ''
  const [input, setInput] = useState(id)

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-semibold">Track your order</h1>
      <form onSubmit={(e) => { e.preventDefault(); if (input.trim()) nav(`/track-order?id=${encodeURIComponent(input.trim())}`) }} className="my-5 flex max-w-lg gap-2">
        <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Enter order number, e.g. DF-1006" aria-label="Order number" />
        <Button type="submit">Track</Button>
      </form>
      {id ? <OrderView id={id} /> : <EmptyState icon={<PackageSearch size={26} />} title="Enter an order number" text="Place an order, or try DF-1006 or DF-1007 from the demo data." action={<Link to="/my-orders"><Button variant="secondary">View my orders</Button></Link>} />}
    </div>
  )
}

export function Confirmation() {
  const { id = '' } = useParams()
  const order = useStore((s) => s.orders.find((o) => o.id === id))
  if (!order) return <div className="mx-auto max-w-xl px-4 py-20"><EmptyState title="Order not found" action={<Link to="/menu"><Button>Back to menu</Button></Link>} /></div>
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 text-center sm:px-6">
      <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e3f6ed] text-ok"><CheckCircle2 size={44} /></div>
      <h1 className="mt-5 font-display text-3xl font-bold">Order placed!</h1>
      <p className="mt-2 text-[#555]">Thank you, {order.customerName}. Your order has been sent to our kitchen.</p>
      <Card className="mt-7 p-6 text-left">
        <div className="flex items-center justify-between"><div><div className="text-xs text-muted">Order number</div><div className="font-display text-2xl font-semibold text-brand">{order.id}</div></div><Badge tone="orange">{statusLabel(order.status, order.type)}</Badge></div>
        <div className="mt-4 space-y-3 border-t border-line pt-4">{order.items.map((i) => <CartLine key={i.id} item={i} compact />)}</div>
        <div className="mt-4 border-t border-line pt-4"><TotalsBlock t={order} couponCode={order.couponCode} /></div>
        <p className="mt-3 text-xs text-muted">{order.paid ? 'Paid by card (simulation).' : order.type === 'delivery' ? 'Pay in cash when your order arrives.' : 'Pay at the restaurant when you pick up.'} Estimated {order.type === 'delivery' ? 'delivery' : 'pickup'} in about {order.etaMinutes} minutes.</p>
      </Card>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Link to={`/track-order?id=${order.id}`}><Button size="lg">Track my order</Button></Link>
        <Link to="/menu"><Button size="lg" variant="secondary">Order more</Button></Link>
      </div>
    </div>
  )
}
