import type {
  ActivityLog, Banner, CartItem, Coupon, Customer, Expense, Order, OrderStatus,
  PurchaseOrder, Reservation, RestaurantTable, Review, Settings, Staff, Supplier,
} from '@/types'
import { dayKey } from '@/utils/format'
import { products, ingredients } from './catalog'

const at = (daysAgo: number, h: number, m: number) => {
  const d = new Date()
  d.setDate(d.getDate() - daysAgo)
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}
const ago = (minutes: number) => new Date(Date.now() - minutes * 60000).toISOString()
const todayKey = () => dayKey(new Date())

export const settings: Settings = {
  name: 'DineFlow Bistro',
  phone: '+92 42 3577 1100',
  email: 'hello@dineflowbistro.pk',
  address: '14-B, MM Alam Road, Gulberg III, Lahore',
  taxRate: 8,
  deliveryFee: 150,
  freeDeliveryAbove: 2500,
  hours: 'Mon–Sun · 12:00 PM – 1:00 AM',
  kitchenPrinterUrl: 'http://localhost:9100',
  kitchenPrinterId: '',
  kitchenPaperWidth: '80mm',
  autoPrintKot: true,
  autoDetectPrinter: true,
  prepMinutesByCategory: { pizza: 15, burgers: 8, pasta: 10, sandwiches: 5, wraps: 8, sides: 5, beverages: 3, desserts: 5, combos: 15 },
}

export const staff: Staff[] = [
  { id: 'st-1', name: 'Ahmed Raza', role: 'owner', phone: '0300-4411220', email: 'ahmed@dineflowbistro.pk', shift: 'Evening', active: true, salary: 0, joined: '2022-03-01' },
  { id: 'st-2', name: 'Sana Malik', role: 'manager', phone: '0321-8800912', email: 'sana@dineflowbistro.pk', shift: 'Morning', active: true, salary: 120000, joined: '2022-06-15' },
  { id: 'st-3', name: 'Bilal Hussain', role: 'cashier', phone: '0333-2201876', email: 'bilal@dineflowbistro.pk', shift: 'Evening', active: true, salary: 55000, joined: '2023-01-10' },
  { id: 'st-4', name: 'Chef Imran Qureshi', role: 'kitchen', phone: '0345-6612034', email: 'imran@dineflowbistro.pk', shift: 'Evening', active: true, salary: 95000, joined: '2022-04-02' },
  { id: 'st-5', name: 'Hamza Tariq', role: 'waiter', phone: '0310-9087712', email: 'hamza@dineflowbistro.pk', shift: 'Evening', active: true, salary: 42000, joined: '2023-08-21' },
  { id: 'st-6', name: 'Usman Ghani', role: 'rider', phone: '0302-7745190', email: 'usman@dineflowbistro.pk', shift: 'Night', active: true, salary: 38000, joined: '2024-02-12' },
  { id: 'st-7', name: 'Ayesha Noor', role: 'waiter', phone: '0344-1129087', email: 'ayesha@dineflowbistro.pk', shift: 'Morning', active: true, salary: 42000, joined: '2024-05-05' },
]

export const suppliers: Supplier[] = [
  { id: 'sup-1', name: 'Al-Barkat Meat & Poultry', contact: 'Rashid Mehmood', phone: '0300-7788123', email: 'orders@albarkat.pk', category: 'Meat & Poultry', balance: 142000 },
  { id: 'sup-2', name: 'Dairyland Distributors', contact: 'Nadia Farooq', phone: '0321-4455007', email: 'sales@dairyland.pk', category: 'Dairy', balance: 68000 },
  { id: 'sup-3', name: 'Metro Grocery Wholesale', contact: 'Kamran Ali', phone: '0333-6612009', email: 'kamran@metrowholesale.pk', category: 'Dry goods & Sauces', balance: 0 },
  { id: 'sup-4', name: 'Sabzi Mandi Fresh Produce', contact: 'Haji Akram', phone: '0345-9987120', email: 'akram@freshproduce.pk', category: 'Vegetables', balance: 23500 },
  { id: 'sup-5', name: 'Golden Crust Bakers', contact: 'Zainab Iqbal', phone: '0310-5543218', email: 'orders@goldencrust.pk', category: 'Bakery', balance: 31000 },
]

export const customers: Customer[] = [
  { id: 'cu-1', name: 'Ali Khan', phone: '0300-1234567', email: 'ali.khan@example.com', address: 'House 21, Street 4, DHA Phase 5, Lahore', points: 420, joined: '2025-02-11', favourite: 'Double Smash Beef Burger' },
  { id: 'cu-2', name: 'Fatima Zahra', phone: '0321-9876543', email: 'fatima.z@example.com', address: 'Flat 7B, Gulberg Heights, Lahore', points: 760, joined: '2024-11-03', favourite: 'Creamy Chicken Alfredo' },
  { id: 'cu-3', name: 'Hassan Mirza', phone: '0333-5551234', email: 'hassan.m@example.com', address: '45-C, Model Town, Lahore', points: 180, joined: '2025-08-19', favourite: 'Chicken Fajita Pizza' },
  { id: 'cu-4', name: 'Maryam Sheikh', phone: '0345-2223344', email: 'maryam.s@example.com', address: '12, Johar Town Block F, Lahore', points: 95, joined: '2026-01-27', favourite: 'Oreo Milkshake' },
  { id: 'cu-5', name: 'Zain Abbas', phone: '0312-8765432', email: 'zain.abbas@example.com', address: 'Askari 10, Sector B, Lahore', points: 540, joined: '2025-05-30', favourite: 'Crispy Zinger Burger' },
]

export const coupons: Coupon[] = [
  { id: 'cp-1', code: 'WELCOME10', description: '10% off your first order (up to Rs. 500)', type: 'percent', value: 10, minOrder: 800, maxDiscount: 500, active: true, expires: '2027-12-31', used: 38 },
  { id: 'cp-2', code: 'FLAT200', description: 'Rs. 200 off orders above Rs. 1,800', type: 'flat', value: 200, minOrder: 1800, active: true, expires: '2027-06-30', used: 21 },
  { id: 'cp-3', code: 'FREEDEL', description: 'Free delivery on any order above Rs. 700', type: 'freedelivery', value: 0, minOrder: 700, active: true, expires: '2027-03-31', used: 54 },
  { id: 'cp-4', code: 'FEAST15', description: '15% off big orders (up to Rs. 900)', type: 'percent', value: 15, minOrder: 3000, maxDiscount: 900, active: true, expires: '2027-09-30', used: 9 },
  { id: 'cp-5', code: 'WINTER25', description: 'Winter special — 25% off (expired demo)', type: 'percent', value: 25, minOrder: 1000, maxDiscount: 700, active: false, expires: '2026-01-31', used: 77 },
]

export const reviews: Review[] = [
  { id: 'rv-1', name: 'Ali Khan', rating: 5, text: 'The burger builder is genius — watching the patties stack up is half the fun. Arrived hot and exactly as I built it.', date: '2026-12-02' },
  { id: 'rv-2', name: 'Fatima Zahra', rating: 5, text: 'Best alfredo in Gulberg. Half-and-half pizza for the kids was a lifesaver for our family dinner.', date: '2026-11-28' },
  { id: 'rv-3', name: 'Hassan Mirza', rating: 4, text: 'Great fajita pizza and quick delivery. Order tracking is a really nice touch.', date: '2026-11-19' },
  { id: 'rv-4', name: 'Maryam Sheikh', rating: 5, text: 'Lava cake and Oreo shake — heaven. Service on the table was friendly and fast.', date: '2026-12-08' },
]

export const banners: Banner[] = [
  { id: 'bn-1', title: 'Winter Feast — 15% off orders above Rs. 3,000', subtitle: 'Use code FEAST15 at checkout', active: true },
  { id: 'bn-2', title: 'Free delivery on orders above Rs. 700', subtitle: 'Use code FREEDEL', active: true },
  { id: 'bn-3', title: 'New: Build-Your-Own Pasta', subtitle: 'Pick your pasta, sauce and toppings', active: false },
]

export const tables: RestaurantTable[] = [
  { id: 't-1', number: 1, capacity: 2, status: 'available', x: 6, y: 8 },
  { id: 't-2', number: 2, capacity: 2, status: 'available', x: 28, y: 8 },
  { id: 't-3', number: 3, capacity: 4, status: 'occupied', waiterId: 'st-5', x: 52, y: 8 },
  { id: 't-4', number: 4, capacity: 4, status: 'available', x: 76, y: 8 },
  { id: 't-5', number: 5, capacity: 4, status: 'reserved', x: 6, y: 44 },
  { id: 't-6', number: 6, capacity: 6, status: 'occupied', waiterId: 'st-7', x: 34, y: 44 },
  { id: 't-7', number: 7, capacity: 6, status: 'cleaning', x: 62, y: 44 },
  { id: 't-8', number: 8, capacity: 8, status: 'available', x: 10, y: 76 },
  { id: 't-9', number: 9, capacity: 8, status: 'available', x: 46, y: 76 },
  { id: 't-10', number: 10, capacity: 2, status: 'available', x: 80, y: 76 },
]

const dTomorrow = () => {
  const d = new Date()
  d.setDate(d.getDate() + 1)
  return dayKey(d)
}

export const reservations: Reservation[] = [
  { id: 'rs-1', name: 'Nida Rehman', phone: '0300-9087765', date: todayKey(), time: '20:00', guests: 4, tableId: 't-5', status: 'confirmed', notes: 'Birthday — bring a candle' },
  { id: 'rs-2', name: 'Faisal Chaudhry', phone: '0322-4410987', date: todayKey(), time: '21:30', guests: 6, tableId: 't-9', status: 'pending' },
  { id: 'rs-3', name: 'Sara Ahmed', phone: '0333-7765100', date: dTomorrow(), time: '19:30', guests: 2, tableId: 't-1', status: 'confirmed' },
  { id: 'rs-4', name: 'Kashif Javed', phone: '0345-1209988', date: dTomorrow(), time: '20:30', guests: 8, tableId: 't-8', status: 'pending', notes: 'Corporate dinner' },
]

export const expenses: Expense[] = [
  { id: 'ex-1', title: 'Shop rent — December', category: 'Rent', amount: 350000, date: at(10, 9, 0).slice(0, 10) },
  { id: 'ex-2', title: 'Electricity & gas bill', category: 'Utilities', amount: 118000, date: at(7, 11, 0).slice(0, 10) },
  { id: 'ex-3', title: 'Staff salaries — November', category: 'Salaries', amount: 646000, date: at(14, 15, 0).slice(0, 10) },
  { id: 'ex-4', title: 'Instagram & Foodpanda promotions', category: 'Marketing', amount: 80000, date: at(5, 12, 0).slice(0, 10) },
  { id: 'ex-5', title: 'Oven & fryer servicing', category: 'Maintenance', amount: 36000, date: at(3, 16, 0).slice(0, 10) },
  { id: 'ex-6', title: 'Packaging supplies', category: 'Other', amount: 24500, date: at(2, 14, 0).slice(0, 10) },
]

export const purchases: PurchaseOrder[] = [
  { id: 'po-1', supplierId: 'sup-1', ingredientId: 'ing-chicken', qty: 60, unitCost: 715, total: 42900, at: at(4, 10, 0), status: 'received' },
  { id: 'po-2', supplierId: 'sup-2', ingredientId: 'ing-cheese', qty: 40, unitCost: 1640, total: 65600, at: at(3, 10, 30), status: 'received' },
  { id: 'po-3', supplierId: 'sup-4', ingredientId: 'ing-mushroom', qty: 10, unitCost: 640, total: 6400, at: ago(210), status: 'pending' },
]

/* ---------------- sample orders ---------------- */

function item(productId: string, qty = 1, sizeId?: string): CartItem {
  const p = products.find((x) => x.id === productId)!
  const size = p.sizes.find((s) => s.id === sizeId) ?? p.sizes[0]
  return {
    id: `ci-${productId}-${size.id}`,
    productId,
    name: p.name,
    image: p.image,
    unitPrice: p.price + size.delta,
    qty,
    details: p.sizes.length > 1 ? [`Size: ${size.name}`] : [],
    sizeId: size.id,
    addonIds: [],
    recipe: p.recipe,
  }
}

function cogsOf(items: CartItem[]) {
  return items.reduce((sum, it) => {
    const p = products.find((x) => x.id === it.productId)
    const raw = it.recipe.reduce((s, r) => {
      const ing = ingredients.find((i) => i.id === r.ingredientId)
      return s + (ing ? ing.cost * r.qty : 0)
    }, 0)
    return sum + (raw + (p?.unitCost ?? 0)) * it.qty
  }, 0)
}

function mk(
  n: number,
  source: Order['source'],
  type: Order['type'],
  customer: { id?: string; name: string; phone: string; address?: string },
  items: CartItem[],
  status: OrderStatus,
  when: string,
  extra: Partial<Order> = {},
): Order {
  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.qty, 0)
  const discount = extra.discount ?? 0
  const tax = Math.round((subtotal - discount) * (settings.taxRate / 100))
  const deliveryFee = type === 'delivery' && subtotal - discount < settings.freeDeliveryAbove ? settings.deliveryFee : 0
  const done = status === 'delivered'
  return {
    id: `DF-${1000 + n}`,
    source,
    type,
    customerId: customer.id,
    customerName: customer.name,
    phone: customer.phone,
    address: customer.address,
    items,
    subtotal,
    discount,
    tax,
    deliveryFee,
    total: subtotal - discount + tax + deliveryFee,
    payment: type === 'delivery' ? 'cod' : source === 'pos' ? 'cash' : 'pay-at-restaurant',
    paid: done,
    status,
    priority: false,
    createdAt: when,
    etaMinutes: 35,
    inventoryDeducted: ['ready', 'delivered'].includes(status),
    cogs: cogsOf(items),
    history: [{ status: 'received', at: when }],
    ...extra,
  }
}

const customBurger: CartItem = {
  id: 'ci-cb-1', productId: 'p-custom-burger', name: 'Build-Your-Own Burger', image: products.find((p) => p.id === 'p-custom-burger')!.image,
  unitPrice: 770, qty: 1, builder: 'burger',
  details: ['Bun: Brioche', 'Patty: Chicken · Double', 'Cheese: Cheddar', 'Veg: Lettuce, Tomato (No Onion)', 'Sauce: BBQ', 'Extras: Extra Cheese'],
  recipe: [{ ingredientId: 'ing-buns', qty: 1 }, { ingredientId: 'ing-chickpatty', qty: 2 }, { ingredientId: 'ing-cheddar', qty: 2 }, { ingredientId: 'ing-lettuce', qty: 0.02 }, { ingredientId: 'ing-tomato', qty: 0.03 }, { ingredientId: 'ing-bbq', qty: 0.02 }],
}
const customPizza: CartItem = {
  id: 'ci-cp-1', productId: 'p-custom-pizza', name: 'Build-Your-Own Pizza', image: products.find((p) => p.id === 'p-custom-pizza')!.image,
  unitPrice: 1960, qty: 1, builder: 'pizza',
  details: ['Size: Large (13")', 'Crust: Cheese Burst', 'Sauce: Tomato', 'Cheese: Mozzarella, Extra Cheese', 'Protein: Chicken', 'Veg: Mushrooms'],
  recipe: [{ ingredientId: 'ing-flour', qty: 0.38 }, { ingredientId: 'ing-cheese', qty: 0.32 }, { ingredientId: 'ing-pizzasauce', qty: 0.08 }, { ingredientId: 'ing-chicken', qty: 0.1 }, { ingredientId: 'ing-mushroom', qty: 0.04 }],
}

export const orders: Order[] = [
  mk(1, 'online', 'delivery', { id: 'cu-1', name: 'Ali Khan', phone: '0300-1234567', address: 'House 21, Street 4, DHA Phase 5, Lahore' }, [item('p-smash', 2), item('p-fries', 1, 'lrg')], 'delivered', at(2, 20, 5)),
  mk(2, 'pos', 'dine-in', { name: 'Walk-in Guest', phone: '—' }, [item('p-fajita', 1, 'l'), item('p-lemonade', 2), item('p-lava', 1)], 'delivered', at(2, 21, 40), { tableId: 't-4' }),
  mk(3, 'online', 'delivery', { id: 'cu-2', name: 'Fatima Zahra', phone: '0321-9876543', address: 'Flat 7B, Gulberg Heights, Lahore' }, [item('p-alfredo', 2), item('p-wings', 1), item('p-shake', 2)], 'delivered', at(1, 19, 15), { couponCode: 'FLAT200', discount: 200 }),
  mk(4, 'pos', 'takeaway', { name: 'Walk-in Guest', phone: '—' }, [item('p-zinger', 3), item('p-cola', 3)], 'delivered', at(1, 20, 30)),
  mk(5, 'online', 'pickup', { id: 'cu-3', name: 'Hassan Mirza', phone: '0333-5551234' }, [item('p-combo-family', 1)], 'delivered', at(1, 21, 10), { couponCode: 'FEAST15', discount: 494 }),
  mk(6, 'online', 'delivery', { id: 'cu-5', name: 'Zain Abbas', phone: '0312-8765432', address: 'Askari 10, Sector B, Lahore' }, [customBurger, item('p-fries', 1)], 'ready', ago(46), { priority: true, notes: 'Please ring the bell, no plastic cutlery.' }),
  mk(7, 'online', 'delivery', { id: 'cu-4', name: 'Maryam Sheikh', phone: '0345-2223344', address: '12, Johar Town Block F, Lahore' }, [customPizza, item('p-icecream', 1)], 'cooking', ago(31), { notes: 'Half the cheese burst crust cut into squares, please.' }),
  mk(8, 'pos', 'dine-in', { name: 'Table 3 guests', phone: '—' }, [item('p-pepperoni', 1, 'l'), item('p-cola', 2), item('p-cheesefries', 1)], 'preparing', ago(19), { tableId: 't-3' }),
  mk(9, 'pos', 'dine-in', { name: 'Table 6 guests', phone: '—' }, [item('p-lasagna', 2), item('p-lemonade', 2), item('p-donut', 1)], 'confirmed', ago(9), { tableId: 't-6' }),
  mk(10, 'online', 'delivery', { id: 'cu-1', name: 'Ali Khan', phone: '0300-1234567', address: 'House 21, Street 4, DHA Phase 5, Lahore' }, [item('p-bbq', 1, 'm'), item('p-zingerwrap', 2)], 'received', ago(3)),
]

// Table orders that are still open
tables.find((t) => t.id === 't-3')!.orderId = 'DF-1008'
tables.find((t) => t.id === 't-6')!.orderId = 'DF-1009'

export const activity: ActivityLog[] = [
  { id: 'ac-1', text: 'Order DF-1010 received from Ali Khan', at: ago(3), kind: 'order' },
  { id: 'ac-2', text: 'Table 6 opened by Ayesha Noor', at: ago(9), kind: 'table' },
  { id: 'ac-3', text: 'Low stock: Mushrooms below minimum level', at: ago(95), kind: 'inventory' },
  { id: 'ac-4', text: 'Purchase PO-3 (Mushrooms) placed with Sabzi Mandi Fresh Produce', at: ago(210), kind: 'inventory' },
  { id: 'ac-5', text: 'Expense recorded: Packaging supplies — Rs. 24,500', at: at(2, 14, 0), kind: 'finance' },
]

/* ----- deterministic sample history (clearly labelled as sample data in the UI) ----- */
export interface DailyRecord {
  date: string
  orders: number
  gross: number
  discount: number
  tax: number
  delivery: number
  cogs: number
}

function mulberry(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function sampleHistory(): DailyRecord[] {
  const rnd = mulberry(20260101)
  const out: DailyRecord[] = []
  for (let back = 60; back >= 1; back--) {
    const d = new Date()
    d.setDate(d.getDate() - back)
    const dow = d.getDay()
    const weekend = dow === 5 || dow === 6 || dow === 0
    const orders = Math.round((weekend ? 78 : 52) * (0.85 + rnd() * 0.3))
    const aov = 1180 + rnd() * 380
    const gross = Math.round(orders * aov)
    const discount = Math.round(gross * (0.03 + rnd() * 0.03))
    const net = gross - discount
    out.push({
      date: dayKey(d),
      orders,
      gross,
      discount,
      tax: Math.round(net * 0.08),
      delivery: Math.round(orders * 0.38 * 110),
      cogs: Math.round(net * (0.31 + rnd() * 0.05)),
    })
  }
  return out
}
