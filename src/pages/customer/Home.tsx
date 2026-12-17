import { Link } from 'react-router-dom'
import { ArrowRight, Clock, Flame, MapPin, Phone, Quote, Star, Tag, Truck, Wand2 } from 'lucide-react'
import { motion } from 'framer-motion'
import { useStore } from '@/context/store'
import { IMG } from '@/data/images'
import { Button, Badge } from '@/components/common/ui'
import { SmartImage } from '@/components/common/SmartImage'
import { ProductCard } from '@/components/customer/ProductCard'

function SectionTitle({ title, sub, to }: { title: string; sub?: string; to?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-display text-2xl font-semibold sm:text-[28px]">{title}</h2>
        {sub && <p className="mt-1 text-sm text-muted">{sub}</p>}
      </div>
      {to && <Link to={to} className="hidden items-center gap-1 text-sm font-semibold text-brand hover:underline sm:inline-flex">View all <ArrowRight size={15} /></Link>}
    </div>
  )
}

export default function Home() {
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)
  const coupons = useStore((s) => s.coupons)
  const reviews = useStore((s) => s.reviews)
  const banners = useStore((s) => s.banners).filter((b) => b.active)
  const settings = useStore((s) => s.settings)

  const featured = products.filter((p) => p.featured).slice(0, 4)
  const best = products.filter((p) => p.bestSeller).slice(0, 8)
  const activeCoupons = coupons.filter((c) => c.active).slice(0, 3)
  return (
    <div>
      {banners[0] && (
        <div className="bg-brand text-center text-[13px] font-semibold text-white">
          <div className="mx-auto flex max-w-7xl items-center justify-center gap-2 px-4 py-2"><Tag size={14} /> {banners[0].title} — <span className="underline decoration-white/50">{banners[0].subtitle}</span></div>
        </div>
      )}

      {/* hero */}
      <section className="relative overflow-hidden bg-gradient-to-b from-peach to-warm">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-4 py-10 sm:px-6 lg:grid-cols-2 lg:py-16">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Badge tone="orange" className="mb-4"><Flame size={12} /> Freshly made in Lahore since 2022</Badge>
            <h1 className="font-display text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl lg:text-[56px]">
              Delicious Moments, <span className="text-brand">Made Your Way.</span>
            </h1>
            <p className="mt-4 max-w-lg text-base text-[#555] sm:text-lg">
              Explore our menu, discover your favorites, or customize your own meal with our interactive food studio.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link to="/menu"><Button size="lg">Explore Menu <ArrowRight size={18} /></Button></Link>
              <Link to="/food-studio"><Button size="lg" variant="secondary"><Wand2 size={18} /> Build Your Own Meal</Button></Link>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-8 gap-y-3 text-sm text-[#555]">
              <span className="flex items-center gap-2"><Truck size={18} className="text-brand" /> Delivery in 30–40 min</span>
              <span className="flex items-center gap-2"><Star size={18} className="text-brand" /> 4.8 average rating</span>
              <span className="flex items-center gap-2"><Clock size={18} className="text-brand" /> Open until 1 AM</span>
            </div>
          </motion.div>
          <motion.div initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6, delay: 0.1 }} className="relative">
            <div className="relative mx-auto aspect-[4/3] max-w-[560px] overflow-hidden rounded-[2rem] shadow-pop">
              <SmartImage src={IMG.hero} alt="Fresh wood-fired pizza" emoji="🍕" emojiClass="text-[120px]" className="h-full w-full" />
            </div>
            <div className="absolute -bottom-5 -left-3 flex items-center gap-3 rounded-2xl border border-line bg-white p-3 pr-5 shadow-pop sm:-left-8">
              <SmartImage src={IMG.heroBurger} alt="Burger" emoji="🍔" className="h-14 w-14 rounded-xl" />
              <div><div className="text-xs text-muted">Customer favourite</div><div className="text-sm font-semibold">Crispy Zinger Burger</div></div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* categories */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <SectionTitle title="Browse by category" sub="Everything on our menu, one tap away." to="/menu" />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {categories.map((c) => (
            <Link key={c.id} to={`/menu/${c.id}`} className="group flex flex-col items-center gap-2 rounded-2xl border border-line bg-white p-3 text-center shadow-card transition hover:-translate-y-0.5 hover:border-brand">
              <SmartImage src={c.image} alt={c.name} emoji={c.emoji} className="h-16 w-16 rounded-full transition-transform group-hover:scale-105" />
              <span className="text-[13px] font-semibold leading-tight">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* featured */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6">
        <SectionTitle title="Featured dishes" sub="Hand-picked by Chef Imran." to="/menu" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((p) => <ProductCard key={p.id} product={p} category={categories.find((c) => c.id === p.categoryId)} />)}
        </div>
      </section>

      {/* food studio promo */}
      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6">
        <div className="grid items-center gap-6 overflow-hidden rounded-3xl bg-peach p-6 sm:p-10 lg:grid-cols-2">
          <div>
            <Badge tone="orange" className="mb-3 bg-white"><Wand2 size={12} /> Food Studio</Badge>
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl">Don't just order it.<br />Design it.</h2>
            <p className="mt-3 max-w-md text-[#555]">Build your own pizza, burger or pasta and watch every ingredient land on the plate in real time. Half-and-half pizzas, triple patties, extra cheese — your rules.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link to="/food-studio/pizza"><Button>🍕 Pizza</Button></Link>
              <Link to="/food-studio/burger"><Button variant="secondary">🍔 Burger</Button></Link>
              <Link to="/food-studio/pasta"><Button variant="secondary">🍝 Pasta</Button></Link>
            </div>
          </div>
          <div className="mx-auto w-full max-w-[500px]">
            <div className="relative overflow-hidden rounded-3xl shadow-pop">
              <SmartImage src={IMG.pizza5} alt="Freshly baked pizza topped with cheese and vegetables" className="aspect-[4/3] w-full" />
              <div className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-brand shadow-card">Fresh from our oven</div>
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-5 pb-5 pt-16 text-white"><div className="font-display text-xl font-bold">Your recipe. Your pizza.</div><div className="mt-1 text-sm text-white/85">Choose the crust, cheese and toppings you love.</div></div>
            </div>
          </div>
        </div>
      </section>

      {/* best sellers */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <SectionTitle title="Best sellers" sub="What Lahore keeps coming back for." to="/menu" />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {best.map((p) => <ProductCard key={p.id} product={p} category={categories.find((c) => c.id === p.categoryId)} />)}
        </div>
      </section>

      {/* offers */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <SectionTitle title="Special offers" sub="Copy a code and apply it at checkout." to="/offers" />
        <div className="grid gap-4 md:grid-cols-3">
          {activeCoupons.map((c) => (
            <div key={c.id} className="relative overflow-hidden rounded-2xl border border-dashed border-brand bg-white p-5">
              <div className="absolute -right-6 -top-6 h-20 w-20 rounded-full bg-peach" />
              <Tag className="relative text-brand" size={20} />
              <div className="relative mt-3 font-display text-xl font-bold tracking-wide text-brand">{c.code}</div>
              <p className="relative mt-1 text-sm text-[#555]">{c.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* testimonials */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <SectionTitle title="What our guests say" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {reviews.slice(0, 4).map((r) => (
            <div key={r.id} className="rounded-2xl border border-line bg-white p-5 shadow-card">
              <Quote size={22} className="text-brand/40" />
              <p className="mt-2 text-sm leading-relaxed text-[#444]">{r.text}</p>
              <div className="mt-4 flex items-center justify-between">
                <span className="text-sm font-semibold">{r.name}</span>
                <span className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={13} className="fill-warn text-warn" />)}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* hours & contact */}
      <section className="mx-auto max-w-7xl px-4 pt-16 sm:px-6">
        <div className="grid overflow-hidden rounded-3xl border border-line bg-white shadow-card md:grid-cols-2">
          <SmartImage src={IMG.restaurant} alt="Restaurant interior" emoji="🍽️" className="h-56 w-full md:h-full" />
          <div className="p-6 sm:p-8">
            <h2 className="font-display text-2xl font-semibold">Come hungry. Stay a while.</h2>
            <ul className="mt-5 space-y-4 text-sm">
              <li className="flex gap-3"><Clock className="mt-0.5 shrink-0 text-brand" size={18} /><div><div className="font-semibold">Opening hours</div><div className="text-muted">{settings.hours}</div></div></li>
              <li className="flex gap-3"><MapPin className="mt-0.5 shrink-0 text-brand" size={18} /><div><div className="font-semibold">Address</div><div className="text-muted">{settings.address}</div></div></li>
              <li className="flex gap-3"><Phone className="mt-0.5 shrink-0 text-brand" size={18} /><div><div className="font-semibold">Call us</div><div className="text-muted">{settings.phone}</div></div></li>
            </ul>
            <Link to="/reservations" className="mt-6 inline-block"><Button>Reserve a table</Button></Link>
          </div>
        </div>
      </section>
    </div>
  )
}
