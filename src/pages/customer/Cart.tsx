import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingBag, Tag, X } from 'lucide-react'
import { useStore } from '@/context/store'
import { computeTotals } from '@/features/orders/logic'
import { Button, Card, EmptyState, Input } from '@/components/common/ui'
import { CartLine } from '@/components/customer/CartLine'
import { TotalsBlock } from '@/components/customer/OrderSummary'

export default function Cart() {
  const cart = useStore((s) => s.cart)
  const setQty = useStore((s) => s.setCartQty)
  const remove = useStore((s) => s.removeFromCart)
  const clear = useStore((s) => s.clearCart)
  const couponCode = useStore((s) => s.couponCode)
  const coupons = useStore((s) => s.coupons)
  const apply = useStore((s) => s.applyCoupon)
  const removeCoupon = useStore((s) => s.removeCoupon)
  const settings = useStore((s) => s.settings)
  const nav = useNavigate()
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null)

  if (cart.length === 0)
    return (
      <div className="mx-auto max-w-2xl px-4 py-16">
        <EmptyState icon={<ShoppingBag size={26} />} title="Your cart is empty" text="Add a few favourites from the menu or design your own meal in the Food Studio." action={<div className="flex gap-2"><Link to="/menu"><Button>Browse menu</Button></Link><Link to="/food-studio"><Button variant="secondary">Food Studio</Button></Link></div>} />
      </div>
    )

  const coupon = coupons.find((c) => c.code === couponCode)
  // Delivery is the online default; checkout can switch to pickup which removes the fee.
  const totals = computeTotals(cart, settings, { type: 'delivery', coupon })

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!code.trim()) return
    const r = apply(code)
    setMsg({ ok: r.ok, text: r.message })
    if (r.ok) setCode('')
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-end justify-between">
        <h1 className="font-display text-3xl font-semibold">Your Cart</h1>
        <button onClick={clear} className="text-sm font-semibold text-muted hover:text-bad">Clear cart</button>
      </div>
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Card className="divide-y divide-line">
          {cart.map((it) => (
            <div key={it.id} className="p-4 sm:p-5">
              <CartLine item={it} onQty={(q) => setQty(it.id, q)} onRemove={() => remove(it.id)} />
            </div>
          ))}
        </Card>
        <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <Card className="p-5">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold"><Tag size={16} className="text-brand" /> Coupon code</h3>
            {couponCode ? (
              <div className="flex items-center justify-between rounded-xl bg-[#e3f6ed] px-3 py-2.5 text-sm font-semibold text-[#16744d]">
                {couponCode} applied
                <button onClick={() => { removeCoupon(); setMsg(null) }} aria-label="Remove coupon"><X size={16} /></button>
              </div>
            ) : (
              <form onSubmit={submit} className="flex gap-2">
                <Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="e.g. WELCOME10" />
                <Button type="submit" variant="secondary">Apply</Button>
              </form>
            )}
            {msg && <p className={`mt-2 text-xs font-medium ${msg.ok ? 'text-ok' : 'text-bad'}`}>{msg.text}</p>}
            <p className="mt-2 text-[11px] text-muted">Try WELCOME10, FLAT200, FREEDEL or FEAST15.</p>
          </Card>
          <Card className="p-5">
            <h3 className="mb-3 text-sm font-semibold">Order summary</h3>
            <TotalsBlock t={totals} couponCode={couponCode} />
            <p className="mt-2 text-[11px] text-muted">Delivery charges shown for delivery orders; choose pickup at checkout to remove them.</p>
            <Button size="lg" className="mt-4 w-full" onClick={() => nav('/checkout')}>Proceed to Checkout</Button>
            <Link to="/menu" className="mt-2 block text-center text-sm font-semibold text-brand hover:underline">Continue shopping</Link>
          </Card>
        </div>
      </div>
    </div>
  )
}
