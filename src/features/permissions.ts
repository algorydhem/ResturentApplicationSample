import type { Role } from '@/types'

export const ROLE_LABEL: Record<Role, string> = {
  owner: 'Owner',
  manager: 'Manager',
  cashier: 'Cashier',
  kitchen: 'Kitchen Staff',
  waiter: 'Waiter',
  rider: 'Delivery Rider',
}

/** Demo-only, frontend-enforced permissions (a real product would enforce these on the server). */
export const ACCESS: Record<string, Role[]> = {
  dashboard: ['owner', 'manager'],
  orders: ['owner', 'manager', 'cashier', 'waiter', 'rider'],
  pos: ['owner', 'manager', 'cashier', 'waiter'],
  tables: ['owner', 'manager', 'cashier', 'waiter'],
  reservations: ['owner', 'manager', 'cashier', 'waiter'],
  kitchen: ['owner', 'manager', 'cashier', 'kitchen'],
  products: ['owner', 'manager'],
  categories: ['owner', 'manager'],
  customizations: ['owner', 'manager'],
  inventory: ['owner', 'manager'],
  suppliers: ['owner', 'manager'],
  purchases: ['owner', 'manager'],
  customers: ['owner', 'manager', 'cashier'],
  staff: ['owner', 'manager'],
  expenses: ['owner', 'manager'],
  reports: ['owner', 'manager'],
  marketing: ['owner', 'manager'],
  settings: ['owner', 'manager'],
}

export const can = (role: Role, module: string) => (ACCESS[module] ?? []).includes(role)

export const homeFor = (role: Role) =>
  role === 'kitchen' ? 'kitchen' : role === 'cashier' || role === 'waiter' ? 'pos' : role === 'rider' ? 'orders' : 'dashboard'
