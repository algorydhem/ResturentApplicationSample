import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import type {
  ActivityLog, Banner, CartItem, Category, Coupon, CustomGroup, CustomOption, Customer, Expense,
  Ingredient, Order, OrderStatus, OrderType, PaymentMethod, Product, PurchaseOrder, Reservation,
  RestaurantTable, Review, Role, Settings, Staff, StaffNotification, StockMovement, Supplier, TableStatus,
} from '@/types'
import { categories, customGroups, ingredients, products } from '@/data/catalog'
import * as seed from '@/data/seed'
import { cogsOf, computeTotals, consumption, validateCoupon } from '@/features/orders/logic'
import { orderNumber, uid } from '@/utils/format'

export interface Toast {
  id: string
  text: string
  tone: 'ok' | 'warn' | 'bad' | 'info'
}

export interface NewOrderInput {
  source: 'online' | 'pos'
  type: OrderType
  customerId?: string
  customerName: string
  phone: string
  address?: string
  items: CartItem[]
  couponCode?: string
  manualDiscount?: number
  payment: PaymentMethod
  paid: boolean
  tableId?: string
  notes?: string
  priority?: boolean
}

interface State {
  products: Product[]
  categories: Category[]
  ingredients: Ingredient[]
  movements: StockMovement[]
  groups: CustomGroup[]
  orders: Order[]
  tables: RestaurantTable[]
  reservations: Reservation[]
  staff: Staff[]
  suppliers: Supplier[]
  purchases: PurchaseOrder[]
  customers: Customer[]
  coupons: Coupon[]
  expenses: Expense[]
  reviews: Review[]
  banners: Banner[]
  settings: Settings
  activity: ActivityLog[]
  kitchenPhotos: Record<string, string>
  notifications: StaffNotification[]

  cart: CartItem[]
  couponCode: string
  role: Role
  currentCustomerId: string
  lastOrderId?: string
  toasts: Toast[]

  // ui helpers
  toast: (text: string, tone?: Toast['tone']) => void
  dismissToast: (id: string) => void
  log: (text: string, kind: ActivityLog['kind']) => void
  setRole: (r: Role) => void
  resetDemo: () => void

  // cart
  addToCart: (item: CartItem) => void
  setCartQty: (id: string, qty: number) => void
  removeFromCart: (id: string) => void
  clearCart: () => void
  applyCoupon: (code: string) => { ok: boolean; message: string }
  removeCoupon: () => void

  // orders
  createOrder: (input: NewOrderInput) => Order
  addItemsToOrder: (orderId: string, items: CartItem[]) => void
  setOrderStatus: (id: string, status: OrderStatus) => void
  addDeadlineNotification: (orderId: string) => void
  markOrderReady: (orderId: string) => boolean
  markKitchenStationReady: (orderId: string, stationId: string) => boolean
  setPreparationMinutes: (orderId: string, minutes: number) => void
  collectOrder: (orderId: string) => void
  serveOrder: (orderId: string) => void
  markNotificationRead: (id: string) => void
  acceptOrder: (id: string, ticketItems?: CartItem[]) => Order | undefined
  startKotAttempt: (id: string, action: 'initial' | 'retry' | 'reprint', ticketId?: string, printerId?: string) => Order | undefined
  updateKotAttempt: (id: string, attemptId: string, status: 'printed' | 'failed', message?: string, printerName?: string, dispatchStatus?: 'spooler-accepted' | 'transport-accepted') => void
  payOrder: (id: string, method: PaymentMethod) => void
  cancelOrder: (id: string) => void
  setKitchenPhoto: (orderId: string, dataUrl: string) => void

  // tables & reservations
  openTable: (tableId: string, waiterId?: string) => void
  setTableStatus: (tableId: string, status: TableStatus) => void
  assignWaiter: (tableId: string, waiterId: string) => void
  transferTable: (fromId: string, toId: string) => boolean
  mergeTables: (ids: string[]) => boolean
  closeTable: (tableId: string, method?: PaymentMethod) => boolean
  markCleaned: (tableId: string) => void
  upsertTable: (t: RestaurantTable) => void
  saveReservation: (r: Reservation) => void
  setReservationStatus: (id: string, status: Reservation['status']) => void
  deleteReservation: (id: string) => void

  // inventory
  saveIngredient: (i: Ingredient) => void
  deleteIngredient: (id: string) => void
  adjustStock: (id: string, delta: number, type: StockMovement['type'], note: string) => void
  recordPurchase: (p: Omit<PurchaseOrder, 'id' | 'total' | 'at'> & { receiveNow: boolean }) => void
  receivePurchase: (id: string) => void
  adjustFinished: (productId: string, delta: number) => void

  // catalog
  saveProduct: (p: Product) => void
  deleteProduct: (id: string) => void
  saveCategory: (c: Category) => void
  deleteCategory: (id: string) => void

  // customization admin
  saveGroup: (g: CustomGroup) => void
  deleteGroup: (id: string) => void
  updateOption: (groupId: string, optionId: string, patch: Partial<CustomOption>) => void
  addOption: (groupId: string, o: CustomOption) => void
  deleteOption: (groupId: string, optionId: string) => void

  // people / business
  saveStaff: (s: Staff) => void
  saveSupplier: (s: Supplier) => void
  deleteSupplier: (id: string) => void
  saveCustomer: (c: Customer) => void
  saveCoupon: (c: Coupon) => void
  deleteCoupon: (id: string) => void
  addExpense: (e: Expense) => void
  deleteExpense: (id: string) => void
  saveBanner: (b: Banner) => void
  addReview: (r: Review) => void
  saveSettings: (s: Settings) => void
}

const freshData = () => ({
  products: structuredClone(products),
  categories: structuredClone(categories),
  ingredients: structuredClone(ingredients),
  movements: [] as StockMovement[],
  groups: structuredClone(customGroups),
  orders: structuredClone(seed.orders),
  tables: structuredClone(seed.tables),
  reservations: structuredClone(seed.reservations),
  staff: structuredClone(seed.staff),
  suppliers: structuredClone(seed.suppliers),
  purchases: structuredClone(seed.purchases),
  customers: structuredClone(seed.customers),
  coupons: structuredClone(seed.coupons),
  expenses: structuredClone(seed.expenses),
  reviews: structuredClone(seed.reviews),
  banners: structuredClone(seed.banners),
  settings: structuredClone(seed.settings),
  activity: structuredClone(seed.activity),
  kitchenPhotos: {} as Record<string, string>,
})

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list]

const now = () => new Date().toISOString()

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...freshData(),
      notifications: [],
      cart: [],
      couponCode: '',
      role: 'owner',
      currentCustomerId: 'cu-1',
      lastOrderId: undefined,
      toasts: [],

      toast: (text, tone = 'ok') => {
        const id = uid('t')
        set((s) => ({ toasts: [...s.toasts, { id, text, tone }] }))
        setTimeout(() => get().dismissToast(id), 3200)
      },
      dismissToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
      log: (text, kind) =>
        set((s) => ({ activity: [{ id: uid('ac'), text, at: now(), kind }, ...s.activity].slice(0, 60) })),
      setRole: (role) => set({ role }),
      resetDemo: () => {
        set({ ...freshData(), cart: [], couponCode: '', lastOrderId: undefined })
        get().toast('Demo data reset to defaults', 'info')
      },

      /* ---------------- cart ---------------- */
      addToCart: (item) =>
        set((s) => {
          if (!item.builder) {
            const key = `${item.productId}|${item.sizeId}|${(item.addonIds ?? []).slice().sort().join(',')}`
            const existing = s.cart.find(
              (c) => !c.builder && `${c.productId}|${c.sizeId}|${(c.addonIds ?? []).slice().sort().join(',')}` === key,
            )
            if (existing)
              return { cart: s.cart.map((c) => (c.id === existing.id ? { ...c, qty: c.qty + item.qty } : c)) }
          }
          return { cart: [...s.cart, item] }
        }),
      setCartQty: (id, qty) =>
        set((s) => ({
          cart: qty <= 0 ? s.cart.filter((c) => c.id !== id) : s.cart.map((c) => (c.id === id ? { ...c, qty } : c)),
        })),
      removeFromCart: (id) => set((s) => ({ cart: s.cart.filter((c) => c.id !== id) })),
      clearCart: () => set({ cart: [], couponCode: '' }),
      applyCoupon: (code) => {
        const { cart, coupons } = get()
        const subtotal = cart.reduce((a, i) => a + i.unitPrice * i.qty, 0)
        const r = validateCoupon(coupons, code, subtotal)
        if (!r.ok) return { ok: false, message: r.reason }
        set({ couponCode: r.coupon.code })
        return { ok: true, message: `${r.coupon.code} applied — ${r.coupon.description}` }
      },
      removeCoupon: () => set({ couponCode: '' }),

      /* ---------------- orders ---------------- */
      createOrder: (input) => {
        const s = get()
        const coupon = input.couponCode
          ? s.coupons.find((c) => c.code.toLowerCase() === input.couponCode!.toLowerCase())
          : undefined
        const t = computeTotals(input.items, s.settings, { type: input.type, coupon, manualDiscount: input.manualDiscount })
        const stamp = now()
        const order: Order = {
          id: orderNumber(),
          source: input.source,
          type: input.type,
          customerId: input.customerId,
          customerName: input.customerName,
          phone: input.phone,
          address: input.address,
          items: input.items,
          ...t,
          couponCode: coupon?.code,
          payment: input.payment,
          paid: input.paid,
          status: 'received',
          tableId: input.tableId,
          notes: input.notes,
          priority: !!input.priority,
          createdAt: stamp,
          etaMinutes: input.type === 'delivery' ? 40 : 25,
          inventoryDeducted: false,
          cogs: cogsOf(input.items, s.ingredients, s.products),
          history: [{ status: 'received', at: stamp }],
          assignedWaiterId: input.tableId ? s.tables.find((table) => table.id === input.tableId)?.waiterId : undefined,
        }
        set((st) => ({
          orders: [order, ...st.orders],
          lastOrderId: input.source === 'online' ? order.id : st.lastOrderId,
          coupons: coupon ? st.coupons.map((c) => (c.id === coupon.id ? { ...c, used: c.used + 1 } : c)) : st.coupons,
          tables: input.tableId
            ? st.tables.map((tb) =>
                tb.id === input.tableId ? { ...tb, status: 'occupied', orderId: order.id } : tb,
              )
            : st.tables,
        }))
        s.log(`Order ${order.id} placed by ${order.customerName} (${input.source === 'pos' ? 'POS' : 'online'})`, 'order')
        // POS sales that are paid at the counter are completed sales: deduct stock now (once).
        if (input.source === 'pos' && input.paid) deductInventory(order.id)
        return order
      },

      addItemsToOrder: (orderId, items) => {
        const s = get()
        set((st) => ({
          orders: st.orders.map((o) => {
            if (o.id !== orderId) return o
            const merged = [...o.items, ...items]
            const coupon = o.couponCode ? st.coupons.find((c) => c.code === o.couponCode) : undefined
            const t = computeTotals(merged, st.settings, { type: o.type, coupon })
            return {
              ...o,
              items: merged,
              ...t,
              cogs: cogsOf(merged, st.ingredients, st.products),
              // Every kitchen send is a new pending ticket for the updated item snapshot.
              status: 'received',
              inventoryDeducted: false,
              history: [...o.history, { status: 'received', at: now() }],
            }
          }),
        }))
        s.log(`Items added to order ${orderId}`, 'order')
      },

      setOrderStatus: (id, status) => {
        const o = get().orders.find((x) => x.id === id)
        if (!o || o.status === status) return
        if (status === 'ready' && !['owner', 'manager', 'kitchen'].includes(get().role)) return
        if (status === 'ready') { get().markOrderReady(id); return }
        set((st) => ({
          orders: st.orders.map((x) =>
            x.id === id
              ? {
                  ...x,
                  status,
                  paid: status === 'delivered' && x.type !== 'dine-in' && x.type !== 'table-service' ? true : x.paid,
                  history: [...x.history, { status, at: now() }],
                  kot: x.kot ? { ...x.kot, status: status === 'cancelled' ? 'cancelled' : status === 'preparing' || status === 'cooking' || status === 'quality' ? 'preparing' : x.kot.status } : undefined,
                  kotHistory: x.kotHistory?.map((ticket) => ({ ...ticket, status: status === 'cancelled' ? 'cancelled' : status === 'preparing' || status === 'cooking' || status === 'quality' ? 'preparing' : ticket.status })),
                }
              : x,
          ),
        }))
        get().log(`Order ${id} → ${status}`, 'order')
        if (status === 'delivered') deductInventory(id)
        if (status === 'delivered' && o.customerId) {
          const pts = Math.floor(o.total / 100)
          set((st) => ({
            customers: st.customers.map((c) => (c.id === o.customerId ? { ...c, points: c.points + pts } : c)),
          }))
        }
      },

      addDeadlineNotification: (orderId) => {
        const order = get().orders.find((o) => o.id === orderId)
        if (!order || !order.expectedReadyAt || order.status === 'ready' || order.status === 'delivered' || order.status === 'cancelled' || Date.now() < Date.parse(order.expectedReadyAt)) return
        if (get().notifications.some((n) => n.orderId === orderId && n.kind === 'deadline')) return
        const notification: StaffNotification = { id: uid('notice'), kind: 'deadline', role: 'cashier', orderId, kotNumber: order.kot?.number, title: 'Preparation time completed', message: `${order.kot?.number ?? order.id} reached its estimated ready time. Please check the Kitchen.`, createdAt: now() }
        set((st) => ({ notifications: [notification, ...st.notifications] }))
      },
      markOrderReady: (id) => {
        if (!['owner', 'manager', 'kitchen'].includes(get().role)) return false
        const order = get().orders.find((o) => o.id === id)
        if (!order || order.status === 'ready' || order.status === 'delivered' || order.status === 'cancelled') return false
        const stamp = now()
        const kotNumber = order.kot?.number
        const tableNumber = order.tableId ? get().tables.find((t) => t.id === order.tableId)?.number : undefined
        const itemSummary = order.items.map((item) => `${item.qty}x ${item.name}`).join(', ')
        const readyNotice: StaffNotification = { id: uid('notice'), kind: 'ready', role: 'cashier', orderId: id, kotNumber, title: 'ORDER READY!', message: `${kotNumber ?? id} is ready for collection.`, createdAt: stamp }
        const waiterNotice: StaffNotification = { id: uid('notice'), kind: 'ready', role: 'waiter', staffId: order.assignedWaiterId, orderId: id, kotNumber, title: 'ORDER READY FOR COLLECTION', message: `${kotNumber ?? id}${tableNumber ? ` · Table ${tableNumber}` : ''} · ${itemSummary}. Please collect it from the kitchen.`, createdAt: stamp }
        set((st) => ({
          orders: st.orders.map((o) => o.id !== id ? o : { ...o, status: 'ready', actualReadyAt: stamp, kitchenStations: o.kitchenStations?.map((station) => ({ ...station, readyAt: station.readyAt ?? stamp })), history: [...o.history, { status: 'ready', at: stamp }], kot: o.kot ? { ...o.kot, status: 'ready' } : undefined, kotHistory: o.kotHistory?.map((t) => ({ ...t, status: 'ready' })) }),
          notifications: [readyNotice, waiterNotice, ...st.notifications],
        }))
        get().log(`Order ${id} marked ready`, 'order')
        deductInventory(id)
        return true
      },
      markKitchenStationReady: (id, stationId) => {
        if (!['owner', 'manager', 'kitchen'].includes(get().role)) return false
        const order = get().orders.find((o) => o.id === id)
        if (!order || order.status === 'ready' || order.status === 'delivered' || order.status === 'cancelled' || !order.kitchenStations?.some((station) => station.id === stationId && !station.readyAt)) return false
        const stamp = now()
        const updatedStations = order.kitchenStations.map((station) => station.id === stationId ? { ...station, readyAt: stamp } : station)
        set((st) => ({ orders: st.orders.map((o) => o.id === id ? { ...o, kitchenStations: updatedStations } : o) }))
        if (updatedStations.every((station) => station.readyAt)) return get().markOrderReady(id)
        return true
      },
      setPreparationMinutes: (id, minutes) => {
        if (!['owner', 'manager'].includes(get().role)) return
        const value = Math.min(240, Math.max(1, Math.round(minutes)))
        const order = get().orders.find((o) => o.id === id)
        const stamp = order?.kitchenReceivedAt
        if (!stamp) return
        const oldEstimate = Math.max(1, order.preparationMinutes ?? value)
        const kitchenStations = order.kitchenStations?.map((station) => {
          const stationMinutes = Math.max(1, Math.round(station.preparationMinutes * value / oldEstimate))
          return { ...station, preparationMinutes: stationMinutes, expectedReadyAt: new Date(Date.parse(stamp) + stationMinutes * 60_000).toISOString() }
        })
        set((st) => ({ orders: st.orders.map((o) => o.id === id ? { ...o, preparationMinutes: value, expectedReadyAt: new Date(Date.parse(stamp) + value * 60_000).toISOString(), kitchenStations } : o) }))
      },
      collectOrder: (id) => {
        if (get().role !== 'waiter') return
        const staffId = sessionStorage.getItem('dineflow-demo-staff-id') ?? undefined
        set((st) => ({ orders: st.orders.map((o) => o.id === id && o.status === 'ready' && !o.collectedAt && (!o.assignedWaiterId || o.assignedWaiterId === staffId) ? { ...o, collectedAt: now() } : o) }))
      },
      serveOrder: (id) => {
        if (get().role !== 'waiter') return
        const staffId = sessionStorage.getItem('dineflow-demo-staff-id') ?? undefined
        set((st) => ({ orders: st.orders.map((o) => o.id === id && o.status === 'ready' && o.collectedAt && !o.servedAt && (!o.assignedWaiterId || o.assignedWaiterId === staffId) ? { ...o, servedAt: now(), status: 'delivered', history: [...o.history, { status: 'delivered', at: now() }] } : o) }))
      },
      markNotificationRead: (id) => set((st) => ({ notifications: st.notifications.map((n) => n.id === id && !n.readAt ? { ...n, readAt: now() } : n) })),

      acceptOrder: (id, ticketItems) => {
        const order = get().orders.find((o) => o.id === id)
        if (!order || order.status !== 'received') return undefined
        const stamp = now()
        const ticketId = uid('kot')
        const ticket = {
          id: ticketId,
          number: `KOT-${Date.now().toString(36).toUpperCase()}-${ticketId.slice(-4).toUpperCase()}`,
          createdAt: stamp,
          receivedAt: stamp,
          printStatus: 'pending' as const,
          status: 'pending-print' as const,
          items: structuredClone(ticketItems ?? order.items),
          orderType: order.type,
          tableNumber: get().tables.find((table) => table.id === order.tableId)?.number,
          notes: order.notes,
          attempts: [],
        }
        const stationLoads = new Map<string, number>()
        const stationItems = new Map<string, string[]>()
        for (const item of ticketItems ?? order.items) {
          const categoryId = get().products.find((product) => product.id === item.productId)?.categoryId ?? 'custom'
          const defaultMinutes = categoryId === 'pizza' ? 15 : categoryId === 'pasta' ? 10 : categoryId === 'beverages' ? 3 : categoryId === 'sandwiches' ? 5 : categoryId === 'burgers' ? 8 : 7
          const itemMinutes = get().settings.prepMinutesByCategory?.[categoryId] ?? defaultMinutes
          stationLoads.set(categoryId, (stationLoads.get(categoryId) ?? 0) + itemMinutes * item.qty)
          stationItems.set(categoryId, [...(stationItems.get(categoryId) ?? []), item.id])
        }
        const preparationMinutes = Math.max(1, ...stationLoads.values())
        const kitchenStations = [...stationLoads.entries()].map(([stationId, minutes]) => ({ id: stationId, name: get().categories.find((category) => category.id === stationId)?.name ?? 'Custom station', itemIds: stationItems.get(stationId) ?? [], preparationMinutes: minutes, expectedReadyAt: new Date(Date.parse(stamp) + minutes * 60_000).toISOString() }))
        const updated = { ...order, status: 'confirmed' as const, kitchenReceivedAt: stamp, preparationMinutes, expectedReadyAt: new Date(Date.parse(stamp) + preparationMinutes * 60_000).toISOString(), kitchenStations, assignedWaiterId: order.assignedWaiterId ?? (order.tableId ? get().tables.find((table) => table.id === order.tableId)?.waiterId : undefined), kotHistory: order.kot ? [...(order.kotHistory ?? []), order.kot] : order.kotHistory, kot: ticket, history: [...order.history, { status: 'confirmed' as const, at: stamp }] }
        set((st) => ({ orders: st.orders.map((o) => o.id === id ? updated : o) }))
        get().log(`Order ${id} accepted; ${ticket.number} generated`, 'order')
        return updated
      },
      startKotAttempt: (id, action, ticketId, printerId) => {
        const order = get().orders.find((o) => o.id === id)
        if (!order) return undefined
        const selectedId = ticketId ?? order.kot?.id
        const ticket = order.kot?.id === selectedId ? order.kot : order.kotHistory?.find((t) => t.id === selectedId)
        if (!ticket || ticket.printStatus === 'printing') return undefined
        const attempt = { id: uid('print'), at: now(), action, status: 'pending' as const, printerId }
        const updatedTicket = { ...ticket, printStatus: 'printing' as const, attempts: [...ticket.attempts, attempt] }
        const updated = {
          ...order,
          kot: order.kot?.id === selectedId ? updatedTicket : order.kot,
          kotHistory: order.kotHistory?.map((t) => t.id === selectedId ? updatedTicket : t),
        }
        set((st) => ({ orders: st.orders.map((o) => o.id === id ? updated : o) }))
        return updated
      },
      updateKotAttempt: (id, attemptId, status, message, printerName, dispatchStatus) => {
        const order = get().orders.find((o) => o.id === id)
        if (!order) return
        const attempt = [...(order.kot?.attempts ?? []), ...(order.kotHistory ?? []).flatMap((t) => t.attempts)].find((a) => a.id === attemptId)
        if (!attempt) return
        const ticketId = [...(order.kot ? [order.kot] : []), ...(order.kotHistory ?? [])].find((t) => t.attempts.some((a) => a.id === attemptId))?.id
        const attemptAction = attempt.action
        const stamp = now()
        const updateTicket = (ticket: NonNullable<Order['kot']>) => ticket.id !== ticketId ? ticket : {
          ...ticket,
          attempts: ticket.attempts.map((a) => a.id === attemptId ? { ...a, status, message, printerName, dispatchStatus } : a),
          printStatus: status === 'printed' ? 'printed' as const : 'failed' as const,
        }
        const advanceInitialOrder = status === 'printed' && attemptAction === 'initial' && order.status === 'confirmed'
        set((st) => ({ orders: st.orders.map((o) => o.id === id ? {
          ...o,
          ...(advanceInitialOrder ? { status: 'preparing' as const, history: [...o.history, { status: 'preparing' as const, at: stamp }] } : {}),
          kot: o.kot ? updateTicket(o.kot) : undefined,
          kotHistory: o.kotHistory?.map(updateTicket),
        } : o) }))
        const ticketNumber = [...(order.kot ? [order.kot] : []), ...(order.kotHistory ?? [])].find((t) => t.id === ticketId)?.number ?? 'KOT'
        get().log(`${ticketNumber} ${status}${message ? `: ${message}` : ''}`, 'order')
      },

      payOrder: (id, method) => {
        const o = get().orders.find((x) => x.id === id)
        if (!o) return
        set((st) => ({
          orders: st.orders.map((x) => (x.id === id ? { ...x, paid: true, payment: method } : x)),
        }))
        get().log(`Payment received for ${id} (${method})`, 'finance')
        deductInventory(id)
        if (o.customerId) {
          const pts = Math.floor(o.total / 100)
          set((st) => ({
            customers: st.customers.map((c) => (c.id === o.customerId ? { ...c, points: c.points + pts } : c)),
          }))
        }
        if (o.tableId) releaseTable(o.tableId)
      },

      cancelOrder: (id) => {
        set((st) => ({
          orders: st.orders.map((x) =>
            x.id === id ? { ...x, status: 'cancelled', kot: x.kot ? { ...x.kot, status: 'cancelled' } : undefined, kotHistory: x.kotHistory?.map((ticket) => ({ ...ticket, status: 'cancelled' })), history: [...x.history, { status: 'cancelled', at: now() }] } : x,
          ),
        }))
        const o = get().orders.find((x) => x.id === id)
        if (o?.tableId) releaseTable(o.tableId, 'available')
        get().log(`Order ${id} cancelled`, 'order')
      },

      setKitchenPhoto: (orderId, dataUrl) =>
        set((st) => ({ kitchenPhotos: { ...st.kitchenPhotos, [orderId]: dataUrl } })),

      /* ---------------- tables ---------------- */
      openTable: (tableId, waiterId) => {
        set((st) => ({
          tables: st.tables.map((t) =>
            t.id === tableId ? { ...t, status: 'occupied', waiterId: waiterId ?? t.waiterId } : t,
          ),
        }))
        const t = get().tables.find((x) => x.id === tableId)
        get().log(`Table ${t?.number} opened`, 'table')
      },
      setTableStatus: (tableId, status) =>
        set((st) => ({ tables: st.tables.map((t) => (t.id === tableId ? { ...t, status } : t)) })),
      assignWaiter: (tableId, waiterId) =>
        set((st) => ({ tables: st.tables.map((t) => (t.id === tableId ? { ...t, waiterId } : t)) })),
      transferTable: (fromId, toId) => {
        const s = get()
        const from = s.tables.find((t) => t.id === fromId)
        const to = s.tables.find((t) => t.id === toId)
        if (!from || !to || to.status !== 'available') return false
        set((st) => ({
          tables: st.tables.map((t) => {
            if (t.id === fromId)
              return { ...t, status: 'cleaning', orderId: undefined, waiterId: undefined, mergedWith: undefined }
            if (t.id === toId) return { ...t, status: 'occupied', orderId: from.orderId, waiterId: from.waiterId }
            return t
          }),
          orders: st.orders.map((o) => (o.id === from.orderId ? { ...o, tableId: toId } : o)),
        }))
        s.log(`Table ${from.number} transferred to Table ${to.number}`, 'table')
        return true
      },
      mergeTables: (ids) => {
        const s = get()
        if (ids.length < 2) return false
        const [primaryId, ...rest] = ids
        const restTables = rest.map((id) => s.tables.find((t) => t.id === id))
        if (restTables.some((t) => !t || t.status !== 'available')) return false
        set((st) => ({
          tables: st.tables.map((t) => {
            if (t.id === primaryId) return { ...t, status: 'occupied', mergedWith: rest }
            if (rest.includes(t.id)) return { ...t, status: 'occupied', mergedInto: primaryId }
            return t
          }),
        }))
        s.log(`Tables merged into Table ${s.tables.find((t) => t.id === primaryId)?.number}`, 'table')
        return true
      },
      closeTable: (tableId, method = 'cash') => {
        const s = get()
        const t = s.tables.find((x) => x.id === tableId)
        if (!t) return false
        if (t.orderId) {
          const o = s.orders.find((x) => x.id === t.orderId)
          if (o && !o.paid) {
            get().payOrder(o.id, method)
            return true
          }
        }
        releaseTable(tableId)
        s.log(`Table ${t.number} closed`, 'table')
        return true
      },
      markCleaned: (tableId) => {
        set((st) => ({ tables: st.tables.map((t) => (t.id === tableId ? { ...t, status: 'available' } : t)) }))
        const t = get().tables.find((x) => x.id === tableId)
        get().log(`Table ${t?.number} cleaned and available`, 'table')
      },
      upsertTable: (t) => set((st) => ({ tables: upsert(st.tables, t) })),

      saveReservation: (r) => {
        set((st) => {
          const today = new Date().toISOString().slice(0, 10)
          const local = (d: Date) =>
            `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
          const isToday = r.date === local(new Date()) || r.date === today
          return {
            reservations: upsert(st.reservations, r),
            tables: st.tables.map((t) =>
              t.id === r.tableId && t.status === 'available' && isToday && r.status !== 'cancelled'
                ? { ...t, status: 'reserved' }
                : t,
            ),
          }
        })
        get().log(`Reservation for ${r.name} (${r.guests} guests) saved`, 'table')
      },
      setReservationStatus: (id, status) => {
        const r = get().reservations.find((x) => x.id === id)
        if (!r) return
        set((st) => ({
          reservations: st.reservations.map((x) => (x.id === id ? { ...x, status } : x)),
          tables: st.tables.map((t) => {
            if (t.id !== r.tableId) return t
            if (status === 'seated' && (t.status === 'available' || t.status === 'reserved')) return { ...t, status: 'occupied' }
            if (status === 'cancelled' && t.status === 'reserved') return { ...t, status: 'available' }
            return t
          }),
        }))
      },
      deleteReservation: (id) => set((st) => ({ reservations: st.reservations.filter((r) => r.id !== id) })),

      /* ---------------- inventory ---------------- */
      saveIngredient: (i) => set((st) => ({ ingredients: upsert(st.ingredients, i) })),
      deleteIngredient: (id) => set((st) => ({ ingredients: st.ingredients.filter((i) => i.id !== id) })),
      adjustStock: (id, delta, type, note) => {
        const ing = get().ingredients.find((i) => i.id === id)
        if (!ing) return
        set((st) => ({
          ingredients: st.ingredients.map((i) => (i.id === id ? { ...i, stock: Math.max(0, round(i.stock + delta)) } : i)),
          movements: [{ id: uid('mv'), ingredientId: id, type, qty: delta, note, at: now() }, ...st.movements].slice(0, 400),
        }))
        get().log(`${ing.name}: ${delta > 0 ? '+' : ''}${delta} ${ing.unit} (${type})`, 'inventory')
      },
      recordPurchase: ({ receiveNow, ...p }) => {
        const po: PurchaseOrder = { ...p, id: uid('po'), total: Math.round(p.qty * p.unitCost), at: now(), status: receiveNow ? 'received' : 'pending' }
        set((st) => ({ purchases: [po, ...st.purchases] }))
        if (receiveNow) {
          get().adjustStock(p.ingredientId, p.qty, 'purchase', `PO ${po.id}`)
          set((st) => ({
            ingredients: st.ingredients.map((i) => (i.id === p.ingredientId ? { ...i, cost: p.unitCost } : i)),
          }))
        }
      },
      receivePurchase: (id) => {
        const po = get().purchases.find((x) => x.id === id)
        if (!po || po.status === 'received') return
        set((st) => ({ purchases: st.purchases.map((x) => (x.id === id ? { ...x, status: 'received' } : x)) }))
        get().adjustStock(po.ingredientId, po.qty, 'purchase', `PO ${po.id}`)
      },
      adjustFinished: (productId, delta) =>
        set((st) => ({
          products: st.products.map((p) =>
            p.id === productId && p.finishedStock !== undefined ? { ...p, finishedStock: Math.max(0, p.finishedStock + delta) } : p,
          ),
        })),

      /* ---------------- catalog ---------------- */
      saveProduct: (p) => set((st) => ({ products: upsert(st.products, p) })),
      deleteProduct: (id) => set((st) => ({ products: st.products.filter((p) => p.id !== id) })),
      saveCategory: (c) => set((st) => ({ categories: upsert(st.categories, c) })),
      deleteCategory: (id) => set((st) => ({ categories: st.categories.filter((c) => c.id !== id) })),

      saveGroup: (g) => set((st) => ({ groups: upsert(st.groups, g) })),
      deleteGroup: (id) => set((st) => ({ groups: st.groups.filter((g) => g.id !== id) })),
      updateOption: (groupId, optionId, patch) =>
        set((st) => ({
          groups: st.groups.map((g) =>
            g.id === groupId ? { ...g, options: g.options.map((o) => (o.id === optionId ? { ...o, ...patch } : o)) } : g,
          ),
        })),
      addOption: (groupId, o) =>
        set((st) => ({ groups: st.groups.map((g) => (g.id === groupId ? { ...g, options: [...g.options, o] } : g)) })),
      deleteOption: (groupId, optionId) =>
        set((st) => ({
          groups: st.groups.map((g) =>
            g.id === groupId ? { ...g, options: g.options.filter((o) => o.id !== optionId) } : g,
          ),
        })),

      /* ---------------- people / business ---------------- */
      saveStaff: (x) => set((st) => ({ staff: upsert(st.staff, x) })),
      saveSupplier: (x) => set((st) => ({ suppliers: upsert(st.suppliers, x) })),
      deleteSupplier: (id) => set((st) => ({ suppliers: st.suppliers.filter((s) => s.id !== id) })),
      saveCustomer: (x) => set((st) => ({ customers: upsert(st.customers, x) })),
      saveCoupon: (x) => set((st) => ({ coupons: upsert(st.coupons, x) })),
      deleteCoupon: (id) => set((st) => ({ coupons: st.coupons.filter((c) => c.id !== id) })),
      addExpense: (e) => set((st) => ({ expenses: [e, ...st.expenses] })),
      deleteExpense: (id) => set((st) => ({ expenses: st.expenses.filter((e) => e.id !== id) })),
      saveBanner: (b) => set((st) => ({ banners: upsert(st.banners, b) })),
      addReview: (r) => set((st) => ({ reviews: [r, ...st.reviews] })),
      saveSettings: (s) => set({ settings: s }),
    }),
    {
      name: 'dineflow-state-v1',
      version: 1,
      // Quota / private-mode safe: a failing write must never break the app.
      storage: createJSONStorage(() => ({
        getItem: (k) => { try { return localStorage.getItem(k) } catch { return null } },
        setItem: (k, v) => { try { localStorage.setItem(k, v) } catch { /* storage full or blocked */ } },
        removeItem: (k) => { try { localStorage.removeItem(k) } catch { /* ignore */ } },
      })),
      partialize: (s) => {
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { toasts, ...rest } = s
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== 'function')) as unknown as State
      },
    },
  ),
)

const round = (n: number) => Math.round(n * 1000) / 1000

/** Release a table (and any tables merged into it) after the bill is settled. */
function releaseTable(tableId: string, status: TableStatus = 'cleaning') {
  useStore.setState((st) => {
    const t = st.tables.find((x) => x.id === tableId)
    const group = new Set([tableId, ...(t?.mergedWith ?? [])])
    return {
      tables: st.tables.map((x) =>
        group.has(x.id)
          ? { ...x, status, orderId: undefined, waiterId: undefined, mergedWith: undefined, mergedInto: undefined }
          : x,
      ),
    }
  })
}

/**
 * Deduct recipe ingredients for an order exactly once. The `inventoryDeducted` flag on the order
 * guards against double-deduction when status changes repeat or an order is paid after it is served.
 */
export function deductInventory(orderId: string) {
  const { orders, products: prods } = useStore.getState()
  const order = orders.find((o) => o.id === orderId)
  if (!order || order.inventoryDeducted || order.status === 'cancelled') return
  const { raw, finished } = consumption(order, prods)
  // mark first so concurrent calls can never deduct twice
  useStore.setState((st) => ({
    orders: st.orders.map((o) => (o.id === orderId ? { ...o, inventoryDeducted: true } : o)),
  }))
  const store = useStore.getState()
  raw.forEach((r) => store.adjustStock(r.ingredientId, -r.qty, 'sale', `Order ${orderId}`))
  finished.forEach((qty, pid) => store.adjustFinished(pid, -qty))
}
