import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Gift, Package, Star, User } from 'lucide-react'
import { useStore } from '@/context/store'
import { statusLabel } from '@/features/orders/logic'
import { Badge, Button, Card, EmptyState, Field, Input, Select, Textarea } from '@/components/common/ui'
import { fmtDateTime, money, uid } from '@/utils/format'

export function MyAccount() {
  const customers = useStore((s) => s.customers)
  const currentId = useStore((s) => s.currentCustomerId)
  const orders = useStore((s) => s.orders)
  const saveCustomer = useStore((s) => s.saveCustomer)
  const toast = useStore((s) => s.toast)
  const addReview = useStore((s) => s.addReview)
  const reviews = useStore((s) => s.reviews)
  const me = customers.find((c) => c.id === currentId) ?? customers[0]
  const [form, setForm] = useState(me)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')

  const mine = orders.filter((o) => o.customerId === me.id)
  const spent = mine.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0)

  const switchTo = (id: string) => {
    useStore.setState({ currentCustomerId: id })
    setForm(customers.find((c) => c.id === id)!)
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <h1 className="font-display text-3xl font-semibold">My Account</h1>
        <label className="flex items-center gap-2 text-xs font-semibold text-muted">Demo: sign in as
          <Select value={me.id} onChange={(e) => switchTo(e.target.value)} className="h-9 w-44">
            {customers.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </Select>
        </label>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="flex items-center gap-4 p-5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-peach text-brand"><Gift /></span><div><div className="text-xs text-muted">Loyalty points</div><div className="font-display text-2xl font-semibold">{me.points}</div></div></Card>
        <Card className="flex items-center gap-4 p-5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-peach text-brand"><Package /></span><div><div className="text-xs text-muted">Orders</div><div className="font-display text-2xl font-semibold">{mine.length}</div></div></Card>
        <Card className="flex items-center gap-4 p-5"><span className="grid h-12 w-12 place-items-center rounded-xl bg-peach text-brand"><User /></span><div><div className="text-xs text-muted">Total spent</div><div className="font-display text-2xl font-semibold">{money(spent)}</div></div></Card>
      </div>
      <p className="mt-2 text-xs text-muted">Earn 1 point for every Rs. 100 spent on completed orders. Demo sign-in only — there is no real authentication.</p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Profile</h2>
          <div className="space-y-3">
            <Field label="Name"><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
            <Field label="Phone"><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></Field>
            <Field label="Email"><Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
            <Field label="Default address"><Textarea value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="min-h-[64px]" /></Field>
            <Button onClick={() => { saveCustomer(form); toast('Profile saved') }}>Save changes</Button>
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-4 font-semibold">Leave a review</h2>
          <div className="mb-3 flex gap-1">{[1, 2, 3, 4, 5].map((n) => <button key={n} onClick={() => setRating(n)} aria-label={`${n} stars`}><Star size={26} className={n <= rating ? 'fill-warn text-warn' : 'text-[#ddd]'} /></button>)}</div>
          <Textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Tell us about your experience" />
          <Button className="mt-3" disabled={text.trim().length < 5} onClick={() => { addReview({ id: uid('rv'), name: me.name, rating, text: text.trim(), date: new Date().toISOString().slice(0, 10) }); setText(''); toast('Thanks for your review!') }}>Submit review</Button>
          <p className="mt-3 text-xs text-muted">{reviews.length} guest reviews shown on the homepage.</p>
        </Card>
      </div>
      <div className="mt-6 text-sm"><Link to="/my-orders" className="font-semibold text-brand hover:underline">View my order history →</Link></div>
    </div>
  )
}

export function MyOrders() {
  const orders = useStore((s) => s.orders)
  const currentId = useStore((s) => s.currentCustomerId)
  const customers = useStore((s) => s.customers)
  const me = customers.find((c) => c.id === currentId)
  const addToCart = useStore((s) => s.addToCart)
  const toast = useStore((s) => s.toast)
  const mine = orders.filter((o) => o.customerId === currentId)

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-semibold">My Orders</h1>
      <p className="mb-6 text-sm text-muted">Signed in as {me?.name}. Switch demo customers in My Account.</p>
      {mine.length === 0 ? (
        <EmptyState icon={<Package size={26} />} title="No orders yet" text="Your orders will appear here after checkout." action={<Link to="/menu"><Button>Browse menu</Button></Link>} />
      ) : (
        <div className="space-y-4">
          {mine.map((o) => (
            <Card key={o.id} className="p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div><div className="font-display text-lg font-semibold">{o.id}</div><div className="text-xs text-muted">{fmtDateTime(o.createdAt)} · <span className="capitalize">{o.type.replace('-', ' ')}</span></div></div>
                <div className="flex items-center gap-3"><Badge tone={o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'red' : 'orange'}>{o.status === 'cancelled' ? 'Cancelled' : statusLabel(o.status, o.type)}</Badge><span className="font-semibold tabular-nums">{money(o.total)}</span></div>
              </div>
              <ul className="mt-3 text-sm text-[#555]">{o.items.map((i) => <li key={i.id}>{i.qty} × {i.name}</li>)}</ul>
              <div className="mt-4 flex gap-2">
                <Link to={`/track-order?id=${o.id}`}><Button size="sm">Track</Button></Link>
                <Button size="sm" variant="secondary" onClick={() => { o.items.forEach((i) => addToCart({ ...i, id: uid('ci') })); toast('Items added to your cart') }}>Reorder</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
