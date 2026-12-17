import type { Category, Expense, Order, Product } from '@/types'
import { sampleHistory, type DailyRecord } from '@/data/seed'
import { dayKey } from '@/utils/format'

/**
 * Financial definitions (kept explicit so revenue is never presented as profit):
 *   Gross sales   = sum of item prices
 *   Net sales     = gross sales − discounts
 *   Revenue       = net sales + delivery fees   (sales tax is collected for the government, not revenue)
 *   COGS          = raw-ingredient / finished-goods cost of items sold
 *   Gross profit  = revenue − COGS
 *   Net profit    = gross profit − operating expenses (rent, salaries, utilities, marketing …)
 */
export interface Finance {
  orders: number
  gross: number
  discounts: number
  netSales: number
  delivery: number
  tax: number
  revenue: number
  cogs: number
  grossProfit: number
  opex: number
  netProfit: number
  aov: number
}

export const HISTORY: DailyRecord[] = sampleHistory()

export function liveRecords(orders: Order[]): DailyRecord[] {
  const map = new Map<string, DailyRecord>()
  for (const o of orders) {
    if (o.status === 'cancelled') continue
    const k = dayKey(o.createdAt)
    const r = map.get(k) ?? { date: k, orders: 0, gross: 0, discount: 0, tax: 0, delivery: 0, cogs: 0 }
    r.orders += 1
    r.gross += o.subtotal
    r.discount += o.discount
    r.tax += o.tax
    r.delivery += o.deliveryFee
    r.cogs += o.cogs
    map.set(k, r)
  }
  return [...map.values()]
}

export function mergedRecords(orders: Order[]): DailyRecord[] {
  const live = liveRecords(orders)
  const byDate = new Map<string, DailyRecord>()
  for (const r of [...HISTORY, ...live]) {
    const cur = byDate.get(r.date)
    if (!cur) byDate.set(r.date, { ...r })
    else {
      cur.orders += r.orders
      cur.gross += r.gross
      cur.discount += r.discount
      cur.tax += r.tax
      cur.delivery += r.delivery
      cur.cogs += r.cogs
    }
  }
  return [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export function summarizeRecords(records: DailyRecord[], expenses: Expense[], from: string, to: string): Finance {
  const rs = records.filter((r) => r.date >= from && r.date <= to)
  const sum = (f: (r: DailyRecord) => number) => rs.reduce((s, r) => s + f(r), 0)
  const orders = sum((r) => r.orders)
  const gross = sum((r) => r.gross)
  const discounts = sum((r) => r.discount)
  const delivery = sum((r) => r.delivery)
  const tax = sum((r) => r.tax)
  const cogs = sum((r) => r.cogs)
  const netSales = gross - discounts
  const revenue = netSales + delivery
  const grossProfit = revenue - cogs
  const opex = expenses.filter((e) => e.date >= from && e.date <= to).reduce((s, e) => s + e.amount, 0)
  return {
    orders, gross, discounts, netSales, delivery, tax, revenue, cogs, grossProfit, opex,
    netProfit: grossProfit - opex,
    aov: orders ? Math.round(revenue / orders) : 0,
  }
}

/** Operating expenses accrued per day for charts: spreads each period's recurring cost evenly. */
export const rangeFor = (days: number) => {
  const to = new Date()
  const from = new Date()
  from.setDate(from.getDate() - (days - 1))
  return { from: dayKey(from), to: dayKey(to) }
}

export function categoryRevenue(orders: Order[], products: Product[], categories: Category[]) {
  const map = new Map<string, number>()
  for (const o of orders) {
    if (o.status === 'cancelled') continue
    for (const it of o.items) {
      const cat = products.find((p) => p.id === it.productId)?.categoryId ?? 'other'
      map.set(cat, (map.get(cat) ?? 0) + it.unitPrice * it.qty)
    }
  }
  return categories
    .map((c) => ({ id: c.id, name: c.name, revenue: map.get(c.id) ?? 0, orders: 0 }))
    .filter((c) => c.revenue > 0)
    .sort((a, b) => b.revenue - a.revenue)
}

export function productPerformance(orders: Order[]) {
  const map = new Map<string, { name: string; qty: number; revenue: number }>()
  for (const o of orders) {
    if (o.status === 'cancelled') continue
    for (const it of o.items) {
      const cur = map.get(it.productId) ?? { name: it.name, qty: 0, revenue: 0 }
      cur.qty += it.qty
      cur.revenue += it.qty * it.unitPrice
      map.set(it.productId, cur)
    }
  }
  return [...map.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.qty - a.qty)
}

export function paymentSplit(orders: Order[]) {
  const label: Record<string, string> = {
    cod: 'Cash on Delivery', 'pay-at-restaurant': 'Pay at Restaurant', card: 'Card', cash: 'Cash (POS)', online: 'Online',
  }
  const map = new Map<string, number>()
  for (const o of orders) {
    if (o.status === 'cancelled') continue
    map.set(o.payment, (map.get(o.payment) ?? 0) + o.total)
  }
  return [...map.entries()].map(([k, v]) => ({ name: label[k] ?? k, value: Math.round(v) }))
}
