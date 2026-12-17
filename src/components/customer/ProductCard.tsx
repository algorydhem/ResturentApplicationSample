import { Link, useNavigate } from 'react-router-dom'
import { Plus, Settings2, Star } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Category, Product } from '@/types'
import { useStore } from '@/context/store'
import { buildCartItem, isSellable, stockLeft } from '@/features/cart/utils'
import { Badge } from '@/components/common/ui'
import { SmartImage } from '@/components/common/SmartImage'
import { money } from '@/utils/format'

export function ProductCard({ product, category }: { product: Product; category?: Category }) {
  const addToCart = useStore((s) => s.addToCart)
  const toast = useStore((s) => s.toast)
  const nav = useNavigate()
  const sellable = isSellable(product)
  const left = stockLeft(product)
  const target = product.builder ? `/food-studio/${product.builder}` : `/product/${product.id}`

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3 }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-card transition-shadow hover:shadow-pop"
    >
      <Link to={target} className="relative block aspect-[4/3] overflow-hidden bg-peach">
        <SmartImage src={product.image} alt={product.name} emoji={category?.emoji} className="h-full w-full transition-transform duration-500 group-hover:scale-105" />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.bestSeller && <Badge tone="orange" className="bg-brand text-white">★ Best Seller</Badge>}
          {product.builder && <Badge tone="blue">Customizable</Badge>}
        </div>
        {!sellable && (
          <div className="absolute inset-0 grid place-items-center bg-white/70 text-sm font-semibold text-bad">Sold out</div>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <Link to={target} className="font-display text-[15px] font-semibold leading-tight hover:text-brand">{product.name}</Link>
          <span className="flex shrink-0 items-center gap-0.5 text-xs font-semibold"><Star size={13} className="fill-warn text-warn" />{product.rating.toFixed(1)}</span>
        </div>
        <p className="mt-1.5 line-clamp-2 text-[13px] leading-snug text-muted">{product.description}</p>
        <div className="mt-2 flex items-center gap-2 text-[11px]">
          <span className={`h-1.5 w-1.5 rounded-full ${sellable ? 'bg-ok' : 'bg-bad'}`} />
          <span className="text-muted">{sellable ? (left !== Infinity && left < 15 ? `Only ${left} left` : 'Available') : 'Unavailable'}</span>
          <span className="text-muted">· {product.reviews} reviews</span>
        </div>
        <div className="mt-auto flex items-end justify-between pt-3">
          <div>
            {product.builder && <div className="text-[10px] uppercase tracking-wide text-muted">Starts at</div>}
            <div className="font-display text-lg font-semibold text-brand">{money(product.price)}</div>
          </div>
          <div className="flex gap-1.5">
            {(product.builder || product.sizes.length > 1 || product.addons.length > 0) && (
              <button
                onClick={() => nav(target)}
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-line px-2.5 text-xs font-semibold text-ink transition hover:border-brand hover:text-brand"
              >
                <Settings2 size={14} /> Customize
              </button>
            )}
            {!product.builder && (
              <button
                disabled={!sellable}
                onClick={() => {
                  addToCart(buildCartItem(product))
                  toast(`${product.name} added to cart`)
                }}
                className="inline-flex h-9 items-center gap-1 rounded-lg bg-brand px-3 text-xs font-semibold text-white transition hover:bg-brand-dark disabled:bg-[#f3c9a2]"
              >
                <Plus size={14} /> Add
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  )
}
