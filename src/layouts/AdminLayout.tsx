import { useEffect, useState } from 'react'
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom'
import {
  BarChart3, Boxes, CalendarDays, ChefHat, ClipboardList, Contact, CookingPot, Globe, LayoutDashboard, Layers,
  Megaphone, Menu as MenuIcon, Receipt, ScrollText, Settings, ShoppingCart, Store, Truck, Users, UtensilsCrossed, Wallet, Wand2, X,
  Armchair, Bell, LogOut, RotateCcw,
} from 'lucide-react'
import { useStore } from '@/context/store'
import { ACCESS, ROLE_LABEL, can, homeFor } from '@/features/permissions'
import { Button } from '@/components/common/ui'
import { Toaster } from '@/components/common/Toaster'
import { cx } from '@/utils/format'

const NAV: { key: string; to: string; label: string; icon: React.ReactNode; group: string }[] = [
  { key: 'dashboard', to: '/admin/dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18} />, group: 'Operations' },
  { key: 'orders', to: '/admin/orders', label: 'Orders', icon: <ClipboardList size={18} />, group: 'Operations' },
  { key: 'pos', to: '/admin/pos', label: 'POS', icon: <Receipt size={18} />, group: 'Operations' },
  { key: 'tables', to: '/admin/tables', label: 'Tables', icon: <Armchair size={18} />, group: 'Operations' },
  { key: 'reservations', to: '/admin/reservations', label: 'Reservations', icon: <CalendarDays size={18} />, group: 'Operations' },
  { key: 'kitchen', to: '/admin/kitchen', label: 'Kitchen', icon: <ChefHat size={18} />, group: 'Operations' },
  { key: 'products', to: '/admin/products', label: 'Products', icon: <UtensilsCrossed size={18} />, group: 'Menu' },
  { key: 'categories', to: '/admin/categories', label: 'Categories', icon: <Layers size={18} />, group: 'Menu' },
  { key: 'customizations', to: '/admin/customizations', label: 'Customizations', icon: <Wand2 size={18} />, group: 'Menu' },
  { key: 'inventory', to: '/admin/inventory', label: 'Inventory', icon: <Boxes size={18} />, group: 'Supply' },
  { key: 'suppliers', to: '/admin/suppliers', label: 'Suppliers', icon: <Truck size={18} />, group: 'Supply' },
  { key: 'purchases', to: '/admin/purchases', label: 'Purchases', icon: <ShoppingCart size={18} />, group: 'Supply' },
  { key: 'customers', to: '/admin/customers', label: 'Customers', icon: <Contact size={18} />, group: 'Business' },
  { key: 'staff', to: '/admin/staff', label: 'Staff', icon: <Users size={18} />, group: 'Business' },
  { key: 'expenses', to: '/admin/expenses', label: 'Expenses', icon: <Wallet size={18} />, group: 'Business' },
  { key: 'reports', to: '/admin/reports', label: 'Reports', icon: <BarChart3 size={18} />, group: 'Business' },
  { key: 'marketing', to: '/admin/marketing', label: 'Marketing', icon: <Megaphone size={18} />, group: 'Business' },
  { key: 'settings', to: '/admin/settings', label: 'Settings', icon: <Settings size={18} />, group: 'Business' },
]

function Sidebar({ onNavigate }: { onNavigate?: () => void }) {
  const role = useStore((s) => s.role)
  const items = NAV.filter((n) => can(role, n.key))
  const groups = [...new Set(items.map((i) => i.group))]
  return (
    <div className="flex h-full flex-col bg-white">
      <Link to="/admin" onClick={onNavigate} className="flex h-16 items-center gap-2.5 border-b border-line px-5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><CookingPot size={19} /></span>
        <span className="font-display text-[17px] font-bold">Dine<span className="text-brand">Flow</span></span>
      </Link>
      <nav className="scroll-thin flex-1 space-y-4 overflow-y-auto px-3 py-4">
        {groups.map((g) => (
          <div key={g}>
            <div className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[.12em] text-[#aaa]">{g}</div>
            {items.filter((i) => i.group === g).map((n) => (
              <NavLink key={n.key} to={n.to} onClick={onNavigate} className={({ isActive }) => cx('flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-semibold transition-colors', isActive ? 'bg-brand text-white shadow-sm' : 'text-[#555] hover:bg-peach hover:text-brand')}>
                {n.icon}{n.label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <div className="border-t border-line p-3">
        <Link to="/" className="flex items-center gap-3 rounded-xl px-3 py-2 text-[13.5px] font-semibold text-[#555] hover:bg-peach hover:text-brand"><Globe size={18} /> View online store</Link>
      </div>
    </div>
  )
}

export function AdminLayout() {
  const role = useStore((s) => s.role)
  const resetDemo = useStore((s) => s.resetDemo)
  const staff = useStore((s) => s.staff)
  const settings = useStore((s) => s.settings)
  const notifications = useStore((s) => s.notifications)
  const markNotificationRead = useStore((s) => s.markNotificationRead)
  const [open, setOpen] = useState(false)
  const [noticeOpen, setNoticeOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const staffId = sessionStorage.getItem('dineflow-demo-staff-id') ?? undefined
  const myNotifications = notifications.filter((n) => n.role === role && (!n.staffId || n.staffId === staffId))
  const unreadCount = myNotifications.filter((n) => !n.readAt).length
  useEffect(() => {
    const checkDeadlines = () => {
      const state = useStore.getState()
      for (const order of state.orders) if (order.expectedReadyAt) state.addDeadlineNotification(order.id)
    }
    checkDeadlines()
    const timer = window.setInterval(checkDeadlines, 1000)
    const syncStore = (event: StorageEvent) => { if (event.key === 'dineflow-state-v1') void useStore.persist.rehydrate() }
    window.addEventListener('storage', syncStore)
    return () => { window.clearInterval(timer); window.removeEventListener('storage', syncStore) }
  }, [])
  const signOut = () => {
    sessionStorage.removeItem('dineflow-demo-auth')
    sessionStorage.removeItem('dineflow-demo-staff-id')
    navigate('/admin/login', { replace: true })
  }

  const module = pathname.split('/')[2]
  const known = module && ACCESS[module] !== undefined
  const allowed = !known || can(role, module)
  const person = staff.find((s) => s.role === role) ?? staff[0]
  const kitchenFull = module === 'kitchen' || module === 'pos'

  if (sessionStorage.getItem('dineflow-demo-auth') !== 'signed-in') return <Navigate to="/admin/login" replace />
  if (pathname === '/admin' || pathname === '/admin/') return <Navigate to={`/admin/${homeFor(role)}`} replace />

  if (role === 'kitchen') return (
    <div className="min-h-screen bg-[#fbf7f3]">
      <header className="flex h-14 items-center justify-end border-b border-line bg-white px-4 sm:px-8">
        <Button variant="secondary" size="sm" onClick={signOut}><LogOut size={15} /> Sign out</Button>
      </header>
      <main className="min-h-[calc(100vh-3.5rem)] p-5 sm:p-8">
        {allowed ? <Outlet /> : <div className="mx-auto mt-20 max-w-md text-center"><h1 className="font-display text-xl font-semibold">Kitchen Staff workspace</h1><p className="mt-2 text-sm text-muted">Kitchen Staff can view live tickets and printer status in the Kitchen display.</p><Link to="/admin/kitchen" className="mt-4 inline-flex rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">Open Kitchen display</Link></div>}
      </main>
      <Toaster />
    </div>
  )

  return (
    <div className="flex h-full bg-[#fbf7f3]">
      <aside className="hidden w-[232px] shrink-0 border-r border-line lg:block"><Sidebar /></aside>
      {open && (
        <div className="fixed inset-0 z-[90] lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="absolute inset-y-0 left-0 w-[250px] shadow-pop"><Sidebar onNavigate={() => setOpen(false)} /></div>
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-16 shrink-0 items-center gap-3 border-b border-line bg-white px-4">
          <button className="grid h-10 w-10 place-items-center rounded-xl hover:bg-gray-soft lg:hidden" onClick={() => setOpen(!open)} aria-label="Toggle navigation">{open ? <X size={20} /> : <MenuIcon size={20} />}</button>
          <div className="hidden items-center gap-2 text-sm font-semibold text-[#555] sm:flex"><Store size={16} className="text-brand" />{settings.name}</div>
          <div className="ml-auto flex items-center gap-2 sm:gap-3">
            <div className="relative">
              <button aria-label={`Notifications, ${unreadCount} unread`} onClick={() => setNoticeOpen(!noticeOpen)} className="relative grid h-9 w-9 place-items-center rounded-xl border border-line text-muted hover:border-brand hover:text-brand"><Bell size={17} />{unreadCount > 0 && <span className="absolute -right-1 -top-1 grid h-4 min-w-4 place-items-center rounded-full bg-brand px-1 text-[9px] font-bold text-white">{unreadCount}</span>}</button>
              {noticeOpen && <div className="absolute right-0 top-11 z-50 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-line bg-white p-2 shadow-pop"><div className="px-2 py-1.5 text-sm font-bold">Notifications</div><div className="max-h-80 overflow-y-auto">{myNotifications.length ? myNotifications.map((notice) => <button key={notice.id} onClick={() => { markNotificationRead(notice.id); setNoticeOpen(false); navigate(role === 'waiter' ? '/admin/pos#ready-orders' : `/admin/orders?orderId=${encodeURIComponent(notice.orderId)}`) }} className={`block w-full rounded-lg px-2 py-2 text-left hover:bg-peach ${notice.readAt ? 'opacity-70' : 'bg-[#fff8f1]'}`}><span className="block text-xs font-bold">{notice.title} · {notice.kotNumber ?? notice.orderId}</span><span className="mt-0.5 block text-[11px] text-muted">{notice.message}</span><span className="mt-1 block text-[10px] text-muted">{new Date(notice.createdAt).toLocaleString()}</span></button>) : <p className="px-2 py-4 text-xs text-muted">No notifications yet.</p>}</div></div>}
            </div>
            <Button variant="secondary" size="sm" onClick={signOut}><LogOut size={15} /> <span className="hidden sm:inline">Sign out</span></Button>
            <button onClick={() => { if (confirm('Reset all demo data to defaults? This clears orders, stock changes and settings you edited.')) resetDemo() }} title="Reset demo data" className="grid h-9 w-9 place-items-center rounded-xl border border-line text-muted hover:border-brand hover:text-brand"><RotateCcw size={16} /></button>
            <div className="hidden items-center gap-2 sm:flex">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-peach text-sm font-bold text-brand">{person.name[0]}</span>
              <div className="leading-tight"><div className="text-[13px] font-semibold">{person.name}</div><div className="text-[11px] text-muted">{ROLE_LABEL[role]}</div></div>
            </div>
          </div>
        </header>
        <main className={cx('scroll-thin min-h-0 flex-1 overflow-y-auto', module === 'pos' ? 'p-3 sm:p-4 lg:overflow-hidden' : kitchenFull ? 'p-3 sm:p-4' : 'p-4 sm:p-6')}>
          {allowed ? <Outlet /> : (
            <div className="mx-auto mt-16 max-w-md rounded-2xl border border-line bg-white p-8 text-center shadow-card">
              <ScrollText className="mx-auto text-brand" size={34} />
              <h2 className="mt-3 font-display text-xl font-semibold">Not available for {ROLE_LABEL[role]}</h2>
              <p className="mt-1 text-sm text-muted">This module is restricted for the selected demo role. Switch role in the top bar to see other views.</p>
              <Link to={`/admin/${homeFor(role)}`} className="mt-5 inline-block rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-white">Go to my workspace</Link>
            </div>
          )}
        </main>
      </div>
      <Toaster />
    </div>
  )
}

