import { lazy, Suspense } from 'react'
import { Link, Navigate, createBrowserRouter, RouterProvider } from 'react-router-dom'
import { CustomerLayout } from '@/layouts/CustomerLayout'
import { AdminLayout } from '@/layouts/AdminLayout'
import Home from '@/pages/customer/Home'
import Menu from '@/pages/customer/Menu'
import Product from '@/pages/customer/Product'
import { FoodStudioBuilder, FoodStudioHome } from '@/pages/customer/FoodStudio'
import Cart from '@/pages/customer/Cart'
import Checkout from '@/pages/customer/Checkout'
import Tracking, { Confirmation } from '@/pages/customer/Tracking'
import { MyAccount, MyOrders } from '@/pages/customer/Account'
import Offers from '@/pages/customer/Offers'
import Reservations from '@/pages/customer/Reservations'
import Login from '@/pages/admin/Login'

const lazyPage = (f: () => Promise<{ default: React.ComponentType }>) => {
  const C = lazy(f)
  return (
    <Suspense fallback={<div className="grid h-64 place-items-center text-sm text-muted">Loading…</div>}>
      <C />
    </Suspense>
  )
}

function NotFound() {
  return (
    <div className="grid min-h-[60vh] place-items-center px-4 text-center">
      <div>
        <div className="font-display text-6xl font-bold text-brand">404</div>
        <h1 className="mt-2 font-display text-2xl font-semibold">Page not found</h1>
        <p className="mt-1 text-sm text-muted">The page you're looking for doesn't exist.</p>
        <div className="mt-5 flex justify-center gap-3">
          <Link to="/" className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-white">Go home</Link>
          <Link to="/admin" className="rounded-xl border border-line px-5 py-2.5 text-sm font-semibold">Staff portal</Link>
        </div>
      </div>
    </div>
  )
}

const router = createBrowserRouter([
  { path: '/admin/login', element: <Login /> },
  {
    element: <CustomerLayout />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/menu', element: <Menu /> },
      { path: '/menu/:category', element: <Menu /> },
      { path: '/product/:id', element: <Product /> },
      { path: '/food-studio', element: <FoodStudioHome /> },
      { path: '/food-studio/:kind', element: <FoodStudioBuilder /> },
      { path: '/cart', element: <Cart /> },
      { path: '/checkout', element: <Checkout /> },
      { path: '/order-confirmation/:id', element: <Confirmation /> },
      { path: '/track-order', element: <Tracking /> },
      { path: '/my-account', element: <MyAccount /> },
      { path: '/my-orders', element: <MyOrders /> },
      { path: '/offers', element: <Offers /> },
      { path: '/reservations', element: <Reservations /> },
      { path: '*', element: <NotFound /> },
    ],
  },
  {
    path: '/admin',
    element: <AdminLayout />,
    children: [
      { index: true, element: <Navigate to="dashboard" replace /> },
      { path: 'dashboard', element: lazyPage(() => import('@/pages/admin/Dashboard')) },
      { path: 'orders', element: lazyPage(() => import('@/pages/admin/Orders')) },
      { path: 'pos', element: lazyPage(() => import('@/pages/admin/POS')) },
      { path: 'tables', element: lazyPage(() => import('@/pages/admin/Tables')) },
      { path: 'reservations', element: lazyPage(() => import('@/pages/admin/AdminReservations')) },
      { path: 'kitchen', element: lazyPage(() => import('@/pages/admin/Kitchen')) },
      { path: 'products', element: lazyPage(() => import('@/pages/admin/Products')) },
      { path: 'categories', element: lazyPage(() => import('@/pages/admin/Categories')) },
      { path: 'customizations', element: lazyPage(() => import('@/pages/admin/Customizations')) },
      { path: 'inventory', element: lazyPage(() => import('@/pages/admin/Inventory')) },
      { path: 'suppliers', element: lazyPage(() => import('@/pages/admin/Suppliers')) },
      { path: 'purchases', element: lazyPage(() => import('@/pages/admin/Purchases')) },
      { path: 'customers', element: lazyPage(() => import('@/pages/admin/Customers')) },
      { path: 'staff', element: lazyPage(() => import('@/pages/admin/Staff')) },
      { path: 'expenses', element: lazyPage(() => import('@/pages/admin/Expenses')) },
      { path: 'reports', element: lazyPage(() => import('@/pages/admin/Reports')) },
      { path: 'marketing', element: lazyPage(() => import('@/pages/admin/Marketing')) },
      { path: 'settings', element: lazyPage(() => import('@/pages/admin/Settings')) },
      { path: '*', element: <NotFound /> },
    ],
  },
])

export function AppRoutes() {
  return <RouterProvider router={router} />
}
