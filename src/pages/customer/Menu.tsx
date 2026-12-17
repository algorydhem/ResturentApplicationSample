import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { SlidersHorizontal, UtensilsCrossed } from 'lucide-react'
import { useStore } from '@/context/store'
import { isSellable } from '@/features/cart/utils'
import { EmptyState, Select, SearchInput, Switch } from '@/components/common/ui'
import { ProductCard } from '@/components/customer/ProductCard'
import { cx, money } from '@/utils/format'

type Sort = 'popular' | 'price-asc' | 'price-desc' | 'rating'

export default function Menu() {
  const { category } = useParams()
  const [params, setParams] = useSearchParams()
  const nav = useNavigate()
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)

  const q = params.get('q') ?? ''
  const [sort, setSort] = useState<Sort>('popular')
  const [maxPrice, setMaxPrice] = useState(4000)
  const [onlyAvailable, setOnlyAvailable] = useState(false)

  const list = useMemo(() => {
    let l = products.filter((p) => (category ? p.categoryId === category : true))
    if (q) l = l.filter((p) => (p.name + p.description + p.ingredients.join(' ')).toLowerCase().includes(q.toLowerCase()))
    l = l.filter((p) => p.price <= maxPrice)
    if (onlyAvailable) l = l.filter(isSellable)
    return [...l].sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'rating') return b.rating - a.rating
      return Number(b.bestSeller) - Number(a.bestSeller) || b.reviews - a.reviews
    })
  }, [products, category, q, sort, maxPrice, onlyAvailable])

  const current = categories.find((c) => c.id === category)

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-semibold">{current ? current.name : 'Our Menu'}</h1>
        <p className="mt-1 text-sm text-muted">{list.length} dish{list.length === 1 ? '' : 'es'}{q && <> matching “{q}”</>}</p>
      </div>

      <div className="scroll-thin -mx-4 mb-5 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:px-0">
        <Link to="/menu" className={cx('shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold', !category ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand hover:text-brand')}>All</Link>
        {categories.map((c) => (
          <Link key={c.id} to={`/menu/${c.id}`} className={cx('shrink-0 rounded-full border px-4 py-2 text-[13px] font-semibold', category === c.id ? 'border-brand bg-brand text-white' : 'border-line bg-white hover:border-brand hover:text-brand')}>
            {c.emoji} {c.name}
          </Link>
        ))}
      </div>

      <div className="mb-6 grid gap-3 rounded-2xl border border-line bg-white p-4 shadow-card md:grid-cols-[1.4fr_1fr_1.2fr_auto] md:items-end">
        <SearchInput value={q} onChange={(v) => setParams(v ? { q: v } : {}, { replace: true })} placeholder="Search dishes or ingredients" />
        <label className="block">
          <span className="mb-1.5 block text-xs font-semibold text-[#555]">Sort by</span>
          <Select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="popular">Most popular</option>
            <option value="rating">Top rated</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
          </Select>
        </label>
        <label className="block">
          <span className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#555]"><span className="flex items-center gap-1"><SlidersHorizontal size={13} /> Max price</span><span className="text-brand">{money(maxPrice)}</span></span>
          <input type="range" min={100} max={4000} step={50} value={maxPrice} onChange={(e) => setMaxPrice(Number(e.target.value))} className="h-10 w-full accent-[#F47B0B]" aria-label="Maximum price" />
        </label>
        <div className="flex items-center gap-2 pb-2.5"><Switch checked={onlyAvailable} onChange={setOnlyAvailable} label="Available only" /><span className="text-xs font-semibold">Available only</span></div>
      </div>

      {list.length === 0 ? (
        <EmptyState icon={<UtensilsCrossed />} title="No dishes found" text="Try a different search term, category or a higher price limit." action={<button onClick={() => { nav('/menu'); setMaxPrice(4000); setOnlyAvailable(false) }} className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">Clear filters</button>} />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => <ProductCard key={p.id} product={p} category={categories.find((c) => c.id === p.categoryId)} />)}
        </div>
      )}
    </div>
  )
}
