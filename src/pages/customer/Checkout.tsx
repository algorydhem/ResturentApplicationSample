import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Banknote, CreditCard, Store, Truck, ShoppingBag } from 'lucide-react'
import { useStore } from '@/context/store'
import { computeTotals } from '@/features/orders/logic'
import type { PaymentMethod } from '@/types'
import { Button, Card, EmptyState, Field, Input, Textarea } from '@/components/common/ui'
import { CartLine } from '@/components/customer/CartLine'
import { TotalsBlock } from '@/components/customer/OrderSummary'
import { cx } from '@/utils/format'

const methods: { id: PaymentMethod; label: string; sub: string; icon: React.ReactNode }[] = [
  { id: 'cod', label: 'Cash on Delivery', sub: 'Pay the rider when food arrives', icon: <Banknote size={18} /> },
  { id: 'pay-at-restaurant', label: 'Pay at Restaurant', sub: 'Pay when you pick up', icon: <Store size={18} /> },
  { id: 'card', label: 'Card Payment', sub: 'Simulation only — no real charge', icon: <CreditCard size={18} /> },
]

export default function Checkout() {
  const cart = useStore((s) => s.cart)
  const settings = useStore((s) => s.settings)
  const coupons = useStore((s) => s.coupons)
  const couponCode = useStore((s) => s.couponCode)
  const customers = useStore((s) => s.customers)
  const currentId = useStore((s) => s.currentCustomerId)
  const createOrder = useStore((s) => s.createOrder)
  const clearCart = useStore((s) => s.clearCart)
  const toast = useStore((s) => s.toast)
  const nav = useNavigate()
  const me = customers.find((c) => c.id === currentId)

  const [name, setName] = useState(me?.name ?? '')
  const [phone, setPhone] = useState(me?.phone ?? '')
  const [address, setAddress] = useState(me?.address ?? '')
  const [mode, setMode] = useState<'delivery' | 'pickup'>('delivery')
  const [payment, setPayment] = useState<PaymentMethod>('cod')
  const [notes, setNotes] = useState('')
  const [card, setCard] = useState({ number: '4242 4242 4242 4242', exp: '12/28', cvc: '123' })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)

  if (cart.length === 0)
    return <div className="mx-auto max-w-2xl px-4 py-16"><EmptyState icon={<ShoppingBag />} title="Nothing to check out" text="Your cart is empty." action={<Link to="/menu"><Button>Browse menu</Button></Link>} /></div>

  const coupon = coupons.find((c) => c.code === couponCode)
  const totals = computeTotals(cart, settings, { type: mode, coupon })

  const pickMode = (m: 'delivery' | 'pickup') => {
    setMode(m)
    if (m === 'pickup' && payment === 'cod') setPayment('pay-at-restaurant')
    if (m === 'delivery' && payment === 'pay-at-restaurant') setPayment('cod')
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (name.trim().length < 2) e.name = 'Please enter your name'
    if (!/^[0-9+\-\s]{10,16}$/.test(phone.trim())) e.phone = 'Enter a valid phone number'
    if (mode === 'delivery' && address.trim().length < 8) e.address = 'Enter a full delivery address'
    if (payment === 'card') {
      if (card.number.replace(/\s/g, '').length < 12) e.card = 'Enter a card number (demo: any 12+ digits)'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const place = () => {
    if (!validate()) {
      toast('Please fix the highlighted fields', 'warn')
      return
    }
    setBusy(true)
    setTimeout(() => {
      const order = createOrder({
        source: 'online',
        type: mode,
        customerId: me && me.name === name ? me.id : undefined,
        customerName: name.trim(),
        phone: phone.trim(),
        address: mode === 'delivery' ? address.trim() : undefined,
        items: cart,
        couponCode: couponCode || undefined,
        payment,
        paid: payment === 'card',
        notes: notes.trim() || undefined,
      })
      clearCart()
      setBusy(false)
      nav(`/order-confirmation/${order.id}`)
    }, payment === 'card' ? 900 : 300)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="mb-6 font-display text-3xl font-semibold">Checkout</h1>
      <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
        <div className="space-y-5">
          <Card className="p-5">
            <h2 className="mb-4 font-semibold">How would you like your order?</h2>
            <div className="grid grid-cols-2 gap-3">
              {([['delivery', 'Delivery', `Rs. ${settings.deliveryFee} fee · free above Rs. ${settings.freeDeliveryAbove}`, <Truck key="t" size={20} />], ['pickup', 'Pickup', 'Ready in about 25 min', <Store key="s" size={20} />]] as const).map(([id, label, sub, icon]) => (
                <button key={id} onClick={() => pickMode(id)} aria-pressed={mode === id} className={cx('flex items-center gap-3 rounded-xl border p-3.5 text-left', mode === id ? 'border-brand bg-peach ring-2 ring-brand/25' : 'border-line hover:border-brand/60')}>
                  <span className="text-brand">{icon}</span>
                  <span><span className="block text-sm font-semibold">{label}</span><span className="text-xs text-muted">{sub}</span></span>
                </button>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold">Your details</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Full name"><Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Khan" aria-invalid={!!errors.name} />{errors.name && <p className="mt-1 text-xs text-bad">{errors.name}</p>}</Field>
              <Field label="Phone number"><Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="0300-1234567" aria-invalid={!!errors.phone} />{errors.phone && <p className="mt-1 text-xs text-bad">{errors.phone}</p>}</Field>
              {mode === 'delivery' && (
                <Field label="Delivery address" className="sm:col-span-2"><Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder="House, street, area, city" className="min-h-[70px]" />{errors.address && <p className="mt-1 text-xs text-bad">{errors.address}</p>}</Field>
              )}
              <Field label="Special instructions" className="sm:col-span-2"><Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Allergies, gate code, extra napkins…" className="min-h-[70px]" /></Field>
            </div>
          </Card>

          <Card className="p-5">
            <h2 className="mb-4 font-semibold">Payment method</h2>
            <div className="grid gap-3 sm:grid-cols-3">
              {methods.filter((m) => !(m.id === 'cod' && mode === 'pickup') && !(m.id === 'pay-at-restaurant' && mode === 'delivery')).map((m) => (
                <button key={m.id} onClick={() => setPayment(m.id)} aria-pressed={payment === m.id} className={cx('rounded-xl border p-3.5 text-left', payment === m.id ? 'border-brand bg-peach ring-2 ring-brand/25' : 'border-line hover:border-brand/60')}>
                  <span className="text-brand">{m.icon}</span>
                  <span className="mt-1.5 block text-sm font-semibold">{m.label}</span>
                  <span className="text-xs text-muted">{m.sub}</span>
                </button>
              ))}
            </div>
            {payment === 'card' && (
              <div className="mt-4 rounded-xl bg-gray-soft p-4">
                <p className="mb-3 text-xs font-medium text-[#946a07]">⚠ Demo simulation — no real card is processed or stored. Any number works.</p>
                <div className="grid gap-3 sm:grid-cols-3">
                  <Field label="Card number" className="sm:col-span-3"><Input value={card.number} onChange={(e) => setCard({ ...card, number: e.target.value })} inputMode="numeric" />{errors.card && <p className="mt-1 text-xs text-bad">{errors.card}</p>}</Field>
                  <Field label="Expiry"><Input value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value })} /></Field>
                  <Field label="CVC"><Input value={card.cvc} onChange={(e) => setCard({ ...card, cvc: e.target.value })} /></Field>
                </div>
              </div>
            )}
          </Card>
        </div>

        <Card className="p-5 lg:sticky lg:top-24 lg:self-start">
          <h2 className="mb-4 font-semibold">Order summary</h2>
          <div className="scroll-thin max-h-[300px] space-y-4 overflow-y-auto pr-1">
            {cart.map((i) => <CartLine key={i.id} item={i} compact />)}
          </div>
          <div className="mt-4 border-t border-line pt-4"><TotalsBlock t={totals} couponCode={couponCode} /></div>
          <Button size="lg" className="mt-4 w-full" onClick={place} disabled={busy}>{busy ? 'Processing…' : payment === 'card' ? 'Pay & Place Order' : 'Place Order'}</Button>
          <Link to="/cart" className="mt-2 block text-center text-sm font-semibold text-muted hover:text-brand">Back to cart</Link>
        </Card>
      </div>
    </div>
  )
}
