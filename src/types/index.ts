export type BuilderKind = 'pizza' | 'burger' | 'pasta'

export interface Category {
  id: string
  name: string
  emoji: string
  image: string
}

export interface RecipeLine {
  ingredientId: string
  qty: number
}

export interface SizeOption {
  id: string
  name: string
  delta: number
}

export interface AddonOption {
  id: string
  name: string
  price: number
  recipe?: RecipeLine[]
}

export interface Product {
  id: string
  name: string
  categoryId: string
  description: string
  price: number
  image: string
  rating: number
  reviews: number
  available: boolean
  bestSeller: boolean
  featured: boolean
  ingredients: string[]
  sizes: SizeOption[]
  addons: AddonOption[]
  recipe: RecipeLine[]
  builder?: BuilderKind
  /** finished-goods stock (e.g. bottled drinks, desserts). undefined = made to order */
  finishedStock?: number
  /** cost per unit for finished goods that have no raw-ingredient recipe */
  unitCost?: number
}

export interface Ingredient {
  id: string
  name: string
  sku: string
  stock: number
  unit: string
  cost: number
  minStock: number
  supplierId: string
  expiry: string
}

export interface StockMovement {
  id: string
  ingredientId: string
  type: 'purchase' | 'sale' | 'adjustment' | 'waste'
  qty: number
  note: string
  at: string
}

/* ---------- Customization engine ---------- */

export interface CustomOption {
  id: string
  name: string
  price: number
  enabled: boolean
  inStock: boolean
  recipe: RecipeLine[]
  /** visual key understood by the builder previews */
  visual?: string
  /** selecting this adds one extra unit to the recipe of the given group (e.g. Extra Patty → patty group) */
  scalesGroup?: string
}

export interface CustomGroup {
  id: string
  builder: BuilderKind
  name: string
  type: 'single' | 'multiple'
  required: boolean
  min: number
  max: number
  options: CustomOption[]
  halfable?: boolean
  /** recipe of this group is multiplied by the numeric visual of the selection in this other group (e.g. patty × quantity) */
  scaleBy?: string
}

export interface BuilderConfig {
  kind: BuilderKind
  productId: string
  title: string
  basePrice: number
  groups: CustomGroup[]
}

export type Selections = Record<string, string[]>

export interface CartItem {
  id: string
  productId: string
  name: string
  image: string
  unitPrice: number
  qty: number
  /** human readable lines, shown in cart, kitchen and tracking */
  details: string[]
  builder?: BuilderKind
  selections?: Selections
  halves?: { left: Selections; right: Selections } | null
  sizeId?: string
  addonIds?: string[]
  recipe: RecipeLine[]
  note?: string
}

/* ---------- Orders ---------- */

export type OrderStatus =
  | 'received'
  | 'confirmed'
  | 'preparing'
  | 'cooking'
  | 'quality'
  | 'ready'
  | 'delivered'
  | 'cancelled'

export type OrderType = 'dine-in' | 'takeaway' | 'delivery' | 'table-service' | 'pickup'
export type PaymentMethod = 'cod' | 'pay-at-restaurant' | 'card' | 'cash' | 'online'

export interface Order {
  id: string
  source: 'online' | 'pos'
  type: OrderType
  customerId?: string
  customerName: string
  phone: string
  address?: string
  items: CartItem[]
  subtotal: number
  discount: number
  tax: number
  deliveryFee: number
  total: number
  couponCode?: string
  payment: PaymentMethod
  paid: boolean
  status: OrderStatus
  tableId?: string
  notes?: string
  priority: boolean
  createdAt: string
  etaMinutes: number
  inventoryDeducted: boolean
  cogs: number
  history: { status: OrderStatus; at: string }[]
  kot?: KitchenOrderTicket
  kotHistory?: KitchenOrderTicket[]
  kitchenReceivedAt?: string
  preparationMinutes?: number
  expectedReadyAt?: string
  actualReadyAt?: string
  assignedWaiterId?: string
  collectedAt?: string
  servedAt?: string
  kitchenStations?: { id: string; name: string; itemIds: string[]; preparationMinutes: number; expectedReadyAt: string; readyAt?: string }[]
}

export interface StaffNotification {
  id: string
  kind: 'deadline' | 'ready'
  role: Role
  staffId?: string
  orderId: string
  kotNumber?: string
  title: string
  message: string
  createdAt: string
  readAt?: string
}

export type KitchenTicketStatus = 'pending-print' | 'printed' | 'print-failed' | 'preparing' | 'ready' | 'cancelled'

export interface KitchenOrderTicket {
  id: string
  number: string
  createdAt: string
  printStatus: 'pending' | 'printing' | 'printed' | 'failed'
  status?: KitchenTicketStatus
  receivedAt?: string
  items?: CartItem[]
  orderType?: OrderType
  tableNumber?: number
  notes?: string
  attempts: { id: string; at: string; action: 'initial' | 'retry' | 'reprint'; status: 'pending' | 'printed' | 'failed'; printerId?: string; printerName?: string; dispatchStatus?: 'spooler-accepted' | 'transport-accepted'; message?: string }[]
}

/* ---------- Tables / reservations ---------- */

export type TableStatus = 'available' | 'occupied' | 'reserved' | 'cleaning'

export interface RestaurantTable {
  id: string
  number: number
  capacity: number
  status: TableStatus
  orderId?: string
  waiterId?: string
  mergedWith?: string[]
  mergedInto?: string
  x: number
  y: number
}

export interface Reservation {
  id: string
  name: string
  phone: string
  date: string
  time: string
  guests: number
  tableId: string
  status: 'pending' | 'confirmed' | 'seated' | 'completed' | 'cancelled'
  notes?: string
}

/* ---------- People & business ---------- */

export type Role = 'owner' | 'manager' | 'cashier' | 'kitchen' | 'waiter' | 'rider'

export interface Staff {
  id: string
  name: string
  role: Role
  phone: string
  email: string
  shift: 'Morning' | 'Evening' | 'Night'
  active: boolean
  salary: number
  joined: string
}

export interface ActivityLog {
  id: string
  text: string
  at: string
  kind: 'order' | 'inventory' | 'table' | 'staff' | 'system' | 'finance'
}

export interface Supplier {
  id: string
  name: string
  contact: string
  phone: string
  email: string
  category: string
  balance: number
}

export interface PurchaseOrder {
  id: string
  supplierId: string
  ingredientId: string
  qty: number
  unitCost: number
  total: number
  at: string
  status: 'received' | 'pending'
}

export interface Customer {
  id: string
  name: string
  phone: string
  email: string
  address: string
  points: number
  joined: string
  favourite?: string
}

export interface Coupon {
  id: string
  code: string
  description: string
  type: 'percent' | 'flat' | 'freedelivery'
  value: number
  minOrder: number
  maxDiscount?: number
  active: boolean
  expires: string
  used: number
}

export interface Expense {
  id: string
  title: string
  category: 'Rent' | 'Utilities' | 'Salaries' | 'Marketing' | 'Maintenance' | 'Other'
  amount: number
  date: string
}

export interface Review {
  id: string
  name: string
  rating: number
  text: string
  productId?: string
  date: string
}

export interface Banner {
  id: string
  title: string
  subtitle: string
  active: boolean
}

export interface Settings {
  name: string
  phone: string
  email: string
  address: string
  taxRate: number
  deliveryFee: number
  freeDeliveryAbove: number
  hours: string
  kitchenPrinterUrl?: string
  kitchenPrinterId?: string
  kitchenPaperWidth?: '58mm' | '80mm'
  autoPrintKot?: boolean
  autoDetectPrinter?: boolean
  prepMinutesByCategory?: Record<string, number>
}
