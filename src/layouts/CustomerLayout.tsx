import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { Clock, LayoutDashboard, Mail, MapPin, Menu as MenuIcon, Phone, Search, ShoppingBag, User, UtensilsCrossed, X } from 'lucide-react'
import { useStore } from '@/context/store'
import { Toaster } from '@/components/common/Toaster'
import { cx } from '@/utils/format'

export function Logo({ light = false }: { light?: boolean }) {
  const name = useStore((s) => s.settings.name)
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white shadow-sm"><UtensilsCrossed size={19} /></span>
      <span className="leading-none">
        <span className={cx('font-display text-[17px] font-bold tracking-tight', light ? 'text-white' : 'text-ink')}>Dine<span className="text-brand">Flow</span></span>
        <span className={cx('block text-[10px] font-medium uppercase tracking-[.14em]', light ? 'text-white/60' : 'text-muted')}>{name.replace('DineFlow ', '')}</span>
      </span>
    </Link>
  )
}

const links = [
  { to: '/menu', label: 'Menu' },
  { to: '/food-studio', label: 'Food Studio' },
  { to: '/offers', label: 'Offers' },
  { to: '/reservations', label: 'Reservations' },
  { to: '/track-order', label: 'Track Order' },
]

function Header() {
  const cartCount = useStore((s) => s.cart.reduce((n, i) => n + i.qty, 0))
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    nav(`/menu?q=${encodeURIComponent(q.trim())}`)
    setOpen(false)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto flex h-[68px] max-w-7xl items-center gap-4 px-4 sm:px-6">
        <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-gray-soft lg:hidden" onClick={() => setOpen(!open)} aria-label="Menu">
          {open ? <X size={20} /> : <MenuIcon size={20} />}
        </button>
        <Logo />
        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={({ isActive }) => cx('rounded-lg px-3 py-2 text-sm font-semibold transition-colors', isActive || (l.to !== '/' && pathname.startsWith(l.to)) ? 'bg-peach text-brand' : 'text-[#444] hover:text-brand')}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <form onSubmit={submit} className="relative ml-auto hidden max-w-xs flex-1 md:block">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search burgers, pizza, pasta…" className="h-10 w-full rounded-full border border-line bg-gray-soft pl-9 pr-4 text-sm outline-none focus:border-brand focus:bg-white focus:ring-4 focus:ring-peach" />
        </form>
        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <Link to="/my-account" aria-label="My account" className="grid h-10 w-10 place-items-center rounded-xl hover:bg-gray-soft"><User size={20} /></Link>
          <Link to="/admin" className="hidden h-10 items-center gap-1.5 rounded-xl border border-line px-3 text-[13px] font-semibold hover:border-brand hover:text-brand sm:inline-flex"><LayoutDashboard size={16} /> Staff Portal</Link>
          <Link to="/cart" aria-label="Cart" className="relative inline-flex h-10 items-center gap-2 rounded-xl bg-brand px-3.5 text-sm font-semibold text-white hover:bg-brand-dark">
            <ShoppingBag size={18} />
            <span className="hidden sm:inline">Cart</span>
            {cartCount > 0 && <span className="grid h-5 min-w-5 place-items-center rounded-full bg-white px-1 text-[11px] font-bold text-brand">{cartCount}</span>}
          </Link>
        </div>
      </div>
      {open && (
        <div className="border-t border-line bg-white px-4 pb-4 pt-3 lg:hidden">
          <form onSubmit={submit} className="relative mb-3">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#999]" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search the menu" className="h-10 w-full rounded-full border border-line bg-gray-soft pl-9 pr-4 text-sm outline-none" />
          </form>
          <div className="grid gap-1">
            {[{ to: '/', label: 'Home' }, ...links, { to: '/my-orders', label: 'My Orders' }, { to: '/admin', label: 'Staff Portal' }].map((l) => (
              <NavLink key={l.to} to={l.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-semibold hover:bg-peach hover:text-brand">{l.label}</NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  const s = useStore((st) => st.settings)
  return (
    <footer className="mt-16 border-t border-line bg-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-xs text-sm text-muted">Fresh food, made your way. Dine in, take away or get it delivered across Lahore.</p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Explore</h4>
          <ul className="space-y-2 text-sm text-muted">
            {links.map((l) => <li key={l.to}><Link className="hover:text-brand" to={l.to}>{l.label}</Link></li>)}
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Account</h4>
          <ul className="space-y-2 text-sm text-muted">
            <li><Link className="hover:text-brand" to="/my-account">My Account</Link></li>
            <li><Link className="hover:text-brand" to="/my-orders">My Orders</Link></li>
            <li><Link className="hover:text-brand" to="/cart">Cart</Link></li>
            <li><Link className="hover:text-brand" to="/admin">Staff Portal</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold">Visit us</h4>
          <ul className="space-y-2.5 text-sm text-muted">
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-brand" />{s.address}</li>
            <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-brand" />{s.phone}</li>
            <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-brand" />{s.email}</li>
            <li className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-brand" />{s.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-line py-4 text-center text-xs text-muted">© 2026 DineFlow Bistro — demo restaurant. Frontend-only demonstration; payments are simulated.</div>
    </footer>
  )
}

export function CustomerLayout() {
  return (
    <div className="flex min-h-full flex-col bg-warm">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
      <Toaster />
    </div>
  )
}
