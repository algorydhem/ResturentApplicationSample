import type {
  CartItem, Coupon, Ingredient, Order, OrderStatus, OrderType, Product, RecipeLine, Settings,
} from '@/types'

export interface Totals {
  subtotal: number
  discount: number
  tax: number
  deliveryFee: number
  total: number
}

export function validateCoupon(
  coupons: Coupon[],
  code: string,
  subtotal: number,
): { ok: true; coupon: Coupon } | { ok: false; reason: string } {
  const c = coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase())
  if (!c) return { ok: false, reason: 'Coupon code not found.' }
  if (!c.active) return { ok: false, reason: 'This coupon is no longer active.' }
  if (new Date(c.expires).getTime() < Date.now()) return { ok: false, reason: 'This coupon has expired.' }
  if (subtotal < c.minOrder) return { ok: false, reason: `Add items worth Rs. ${c.minOrder - subtotal} more to use this coupon (min Rs. ${c.minOrder}).` }
  return { ok: true, coupon: c }
}

export function couponDiscount(c: Coupon | undefined, subtotal: number) {
  if (!c) return 0
  if (c.type === 'flat') return Math.min(c.value, subtotal)
  if (c.type === 'percent') {
    const raw = (subtotal * c.value) / 100
    return Math.round(c.maxDiscount ? Math.min(raw, c.maxDiscount) : raw)
  }
  return 0
}

export function computeTotals(
  items: CartItem[],
  settings: Settings,
  opts: { type: OrderType; coupon?: Coupon; manualDiscount?: number },
): Totals {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
  const couponDisc = couponDiscount(opts.coupon, subtotal)
  const discount = Math.min(subtotal, couponDisc + (opts.manualDiscount ?? 0))
  const taxable = subtotal - discount
  const tax = Math.round(taxable * (settings.taxRate / 100))
  const isDelivery = opts.type === 'delivery'
  const freeDelivery = opts.coupon?.type === 'freedelivery' || taxable >= settings.freeDeliveryAbove
  const deliveryFee = isDelivery && items.length > 0 && !freeDelivery ? settings.deliveryFee : 0
  return { subtotal, discount, tax, deliveryFee, total: taxable + tax + deliveryFee }
}

export function cogsOf(items: CartItem[], ingredients: Ingredient[], products: Product[]) {
  return items.reduce((sum, it) => {
    const p = products.find((x) => x.id === it.productId)
    const raw = it.recipe.reduce((s, r) => {
      const ing = ingredients.find((i) => i.id === r.ingredientId)
      return s + (ing ? ing.cost * r.qty : 0)
    }, 0)
    return sum + (raw + (p?.unitCost ?? 0)) * it.qty
  }, 0)
}

/** Total raw-ingredient requirement for an order, plus finished-goods units. */
export function consumption(order: Order, products: Product[]) {
  const raw = new Map<string, number>()
  const finished = new Map<string, number>()
  for (const it of order.items) {
    for (const r of it.recipe) raw.set(r.ingredientId, (raw.get(r.ingredientId) ?? 0) + r.qty * it.qty)
    const p = products.find((x) => x.id === it.productId)
    if (p && p.finishedStock !== undefined) finished.set(p.id, (finished.get(p.id) ?? 0) + it.qty)
  }
  return { raw: [...raw.entries()].map(([ingredientId, qty]): RecipeLine => ({ ingredientId, qty })), finished }
}

/* ---------------- status flow ---------------- */

export const STATUS_FLOW: OrderStatus[] = ['received', 'confirmed', 'preparing', 'cooking', 'quality', 'ready', 'delivered']

export const STATUS_LABEL: Record<OrderStatus, string> = {
  received: 'Pending',
  confirmed: 'Order Confirmed',
  preparing: 'Preparing Ingredients',
  cooking: 'Cooking',
  quality: 'Quality Check',
  ready: 'Ready',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
}

export function statusLabel(s: OrderStatus, type: OrderType) {
  if (s === 'ready') return type === 'delivery' ? 'Out for Delivery' : type === 'dine-in' || type === 'table-service' ? 'Ready to Serve' : 'Ready for Pickup'
  if (s === 'delivered') return type === 'delivery' ? 'Delivered' : type === 'dine-in' || type === 'table-service' ? 'Served' : 'Picked Up'
  return STATUS_LABEL[s]
}

export const nextStatus = (s: OrderStatus): OrderStatus | null => {
  const i = STATUS_FLOW.indexOf(s)
  return i >= 0 && i < STATUS_FLOW.length - 1 ? STATUS_FLOW[i + 1] : null
}

export type KitchenColumn = 'new' | 'preparing' | 'cooking' | 'ready'

export const kitchenColumn = (s: OrderStatus): KitchenColumn | null => {
  if (s === 'received') return 'new'
  if (s === 'confirmed' || s === 'preparing') return 'preparing'
  if (s === 'cooking' || s === 'quality') return 'cooking'
  if (s === 'ready') return 'ready'
  return null
}

export const kitchenAction: Partial<Record<OrderStatus, { label: string; to: OrderStatus }>> = {
  received: { label: 'Accept Order', to: 'confirmed' },
  confirmed: { label: 'Start Preparation', to: 'preparing' },
  preparing: { label: 'Mark Cooking', to: 'cooking' },
  cooking: { label: 'Quality Check', to: 'quality' },
  quality: { label: 'Mark Ready', to: 'ready' },
  ready: { label: 'Complete Order', to: 'delivered' },
}

export const isOpen = (o: Order) => o.status !== 'delivered' && o.status !== 'cancelled'
