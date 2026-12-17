import { useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { ChevronLeft, Check, Star } from 'lucide-react'
import { useStore } from '@/context/store'
import { buildCartItem, isSellable, stockLeft } from '@/features/cart/utils'
import { Badge, Button, Stepper, Textarea } from '@/components/common/ui'
import { SmartImage } from '@/components/common/SmartImage'
import { ProductCard } from '@/components/customer/ProductCard'
import { cx, money } from '@/utils/format'

export default function Product() {
  const { id } = useParams()
  const product = useStore((s) => s.products.find((p) => p.id === id))
  const categories = useStore((s) => s.categories)
  const all = useStore((s) => s.products)
  const addToCart = useStore((s) => s.addToCart)
  const toast = useStore((s) => s.toast)
  const nav = useNavigate()

  const [sizeId, setSizeId] = useState<string | undefined>(undefined)
  const [addons, setAddons] = useState<string[]>([])
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')

  if (!product) return <div className="mx-auto max-w-xl px-4 py-20 text-center"><h1 className="font-display text-2xl font-semibold">Dish not found</h1><Link to="/menu" className="mt-4 inline-block text-brand underline">Back to menu</Link></div>
  if (product.builder) return <Navigate to={`/food-studio/${product.builder}`} replace />

  const category = categories.find((c) => c.id === product.categoryId)
  const size = product.sizes.find((s) => s.id === sizeId) ?? product.sizes[0]
  const item = buildCartItem(product, { sizeId: size.id, addonIds: addons, qty, note })
  const sellable = isSellable(product)
  const left = stockLeft(product)
  const related = all.filter((p) => p.categoryId === product.categoryId && p.id !== product.id).slice(0, 4)

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
      <Link to={`/menu/${product.categoryId}`} className="mb-4 inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-brand"><ChevronLeft size={16} /> Back to {category?.name ?? 'menu'}</Link>
      <div className="grid gap-8 lg:grid-cols-2">
        <div className="overflow-hidden rounded-3xl border border-line bg-peach shadow-card">
          <SmartImage src={product.image} alt={product.name} emoji={category?.emoji} className="aspect-[4/3] w-full" />
        </div>
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="gray">{category?.name}</Badge>
            {product.bestSeller && <Badge tone="orange">★ Best Seller</Badge>}
            <Badge tone={sellable ? 'green' : 'red'}>{sellable ? (left !== Infinity && left < 15 ? `Only ${left} left` : 'Available') : 'Sold out'}</Badge>
          </div>
          <h1 className="mt-3 font-display text-3xl font-bold">{product.name}</h1>
          <div className="mt-2 flex items-center gap-2 text-sm"><Star size={16} className="fill-warn text-warn" /><b>{product.rating.toFixed(1)}</b><span className="text-muted">({product.reviews} reviews)</span></div>
          <p className="mt-4 text-[15px] leading-relaxed text-[#555]">{product.description}</p>

          <div className="mt-5">
            <h3 className="mb-2 text-sm font-semibold">Ingredients</h3>
            <div className="flex flex-wrap gap-2">{product.ingredients.map((i) => <span key={i} className="rounded-full bg-gray-soft px-3 py-1 text-xs font-medium">{i}</span>)}</div>
          </div>

          {product.sizes.length > 1 && (
            <div className="mt-5">
              <h3 className="mb-2 text-sm font-semibold">Choose size</h3>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {product.sizes.map((s) => (
                  <button key={s.id} onClick={() => setSizeId(s.id)} aria-pressed={size.id === s.id} className={cx('rounded-xl border px-3 py-2.5 text-left', size.id === s.id ? 'border-brand bg-peach ring-2 ring-brand/25' : 'border-line bg-white hover:border-brand/60')}>
                    <div className="text-[13px] font-semibold">{s.name}</div>
                    <div className="text-xs text-muted">{s.delta ? `+ ${money(s.delta)}` : 'Base price'}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {product.addons.length > 0 && (
            <div className="mt-5">
              <h3 className="mb-2 text-sm font-semibold">Add-ons</h3>
              <div className="grid gap-2 sm:grid-cols-2">
                {product.addons.map((a) => {
                  const on = addons.includes(a.id)
                  return (
                    <button key={a.id} onClick={() => setAddons(on ? addons.filter((x) => x !== a.id) : [...addons, a.id])} aria-pressed={on} className={cx('flex items-center justify-between rounded-xl border px-3 py-2.5 text-left', on ? 'border-brand bg-peach' : 'border-line bg-white hover:border-brand/60')}>
                      <span className="flex items-center gap-2 text-[13px] font-semibold"><span className={cx('grid h-4 w-4 place-items-center rounded border', on ? 'border-brand bg-brand text-white' : 'border-[#ccc]')}>{on && <Check size={11} strokeWidth={3} />}</span>{a.name}</span>
                      <span className="text-xs text-muted">+ {money(a.price)}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          )}

          <Textarea className="mt-5 min-h-[64px]" placeholder="Special instructions (e.g. no onion)" value={note} onChange={(e) => setNote(e.target.value)} />

          <div className="mt-6 flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4 shadow-card">
            <Stepper value={qty} onChange={setQty} min={1} max={Math.min(20, left === Infinity ? 20 : Math.max(1, left))} />
            <div className="mr-auto">
              <div className="text-[11px] text-muted">Total</div>
              <div className="font-display text-2xl font-semibold text-brand tabular-nums">{money(item.unitPrice * qty)}</div>
            </div>
            <Button size="lg" disabled={!sellable} onClick={() => { addToCart(item); toast(`${product.name} added to cart`) }}>Add to Cart</Button>
            <Button size="lg" variant="secondary" disabled={!sellable} onClick={() => { addToCart(item); nav('/cart') }}>Buy now</Button>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <div className="mt-14">
          <h2 className="mb-5 font-display text-xl font-semibold">You may also like</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {related.map((p) => <ProductCard key={p.id} product={p} category={category} />)}
          </div>
        </div>
      )}
    </div>
  )
}
