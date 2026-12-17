import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts'
import { AlertTriangle, Armchair, Clock3, DollarSign, PiggyBank, Receipt, ShoppingBag, TrendingUp } from 'lucide-react'
import { useStore } from '@/context/store'
import { categoryRevenue, mergedRecords, paymentSplit, productPerformance, rangeFor, summarizeRecords } from '@/features/analytics/finance'
import { statusLabel } from '@/features/orders/logic'
import { Badge, Card, CardHeader, DataTable, PageHeader, Stat } from '@/components/common/ui'
import { ChartBox, MoneyTooltip, PALETTE, axisProps } from '@/components/admin/charts'
import { dayKey, fmtTime, minutesSince, money, moneyShort } from '@/utils/format'

export default function Dashboard() {
  const orders = useStore((s) => s.orders)
  const expenses = useStore((s) => s.expenses)
  const ingredients = useStore((s) => s.ingredients)
  const tables = useStore((s) => s.tables)
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)
  const activity = useStore((s) => s.activity)

  const records = useMemo(() => mergedRecords(orders), [orders])
  const { from, to } = rangeFor(30)
  const fin = summarizeRecords(records, expenses, from, to)
  const last14 = records.filter((r) => r.date >= rangeFor(14).from)
  const todayKey = dayKey(new Date())
  const today = records.find((r) => r.date === todayKey)
  const active = tables.filter((t) => t.status === 'occupied').length
  const low = ingredients.filter((i) => i.stock <= i.minStock)
  const catData = categoryRevenue(orders, products, categories)
  const pay = paymentSplit(orders)
  const top = productPerformance(orders).slice(0, 6)
  const recent = orders.slice(0, 6)
  const completedPrep = orders.filter((o) => o.kitchenReceivedAt && o.actualReadyAt).map((o) => ({ order: o, actual: (Date.parse(o.actualReadyAt!) - Date.parse(o.kitchenReceivedAt!)) / 60000 }))
  const averagePrep = completedPrep.length ? completedPrep.reduce((sum, row) => sum + row.actual, 0) / completedPrep.length : 0
  const withinEstimate = completedPrep.filter(({ order, actual }) => actual <= (order.preparationMinutes ?? Infinity)).length
  const delayed = completedPrep.filter(({ order, actual }) => actual > (order.preparationMinutes ?? Infinity))
  const averageDelay = delayed.length ? delayed.reduce((sum, row) => sum + row.actual - (row.order.preparationMinutes ?? row.actual), 0) / delayed.length : 0
  const categoryPrep = categories.map((category) => {
    const rows = completedPrep.filter(({ order }) => order.items.some((item) => products.find((p) => p.id === item.productId)?.categoryId === category.id))
    return { name: category.name, average: rows.length ? rows.reduce((sum, row) => sum + row.actual, 0) / rows.length : 0, count: rows.length }
  }).filter((category) => category.count).sort((a, b) => b.average - a.average).slice(0, 5)

  return (
    <div>
      <PageHeader title="Dashboard" subtitle="Last 30 days · history is labelled sample data, today's figures are live from your orders." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
        <Stat label="Total Revenue" value={moneyShort(fin.revenue)} icon={<DollarSign size={16} />} hint="Net sales + delivery fees" />
        <Stat label="Total Orders" value={fin.orders.toLocaleString()} icon={<ShoppingBag size={16} />} tone="blue" hint={`${today?.orders ?? 0} today`} />
        <Stat label="Avg Order Value" value={money(fin.aov)} icon={<Receipt size={16} />} tone="yellow" />
        <Stat label="Gross Profit" value={moneyShort(fin.grossProfit)} icon={<TrendingUp size={16} />} tone="green" hint="Revenue − COGS" />
        <Stat label="Net Profit" value={moneyShort(fin.netProfit)} icon={<PiggyBank size={16} />} tone={fin.netProfit >= 0 ? 'green' : 'orange'} hint="After operating expenses" />
        <Stat label="Active Tables" value={`${active} / ${tables.length}`} icon={<Armchair size={16} />} hint="Currently occupied" />
      </div>

      <Card className="mt-5 p-5">
        <div className="mb-4"><CardHeader title="Kitchen preparation performance" subtitle="Based on orders with an actual Ready confirmation. Historical sample tickets without timestamps are excluded." /></div>
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Stat label="Average prep time" value={`${averagePrep.toFixed(1)} min`} icon={<Clock3 size={16} />} hint={`${completedPrep.length} completed timed orders`} />
          <Stat label="Within estimate" value={`${withinEstimate} / ${completedPrep.length}`} icon={<TrendingUp size={16} />} tone="green" />
          <Stat label="Delayed orders" value={String(delayed.length)} icon={<AlertTriangle size={16} />} tone={delayed.length ? 'orange' : 'green'} hint={`Average delay ${averageDelay.toFixed(1)} min`} />
          <div className="rounded-xl border border-line p-3"><b className="text-sm">Slowest product categories</b>{categoryPrep.length ? categoryPrep.map((item) => <div key={item.name} className="mt-2 flex justify-between text-xs"><span>{item.name}</span><b>{item.average.toFixed(1)} min</b></div>) : <p className="mt-2 text-xs text-muted">No completed timed orders yet.</p>}</div>
        </div>
      </Card>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Revenue overview" subtitle="Net sales + delivery, last 14 days" />
          <div className="px-3 pb-4">
            <ChartBox height={270}>
              <AreaChart data={last14.map((r) => ({ d: r.date.slice(5), revenue: r.gross - r.discount + r.delivery, cogs: r.cogs }))}>
                <defs><linearGradient id="rv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F47B0B" stopOpacity={0.3} /><stop offset="1" stopColor="#F47B0B" stopOpacity={0} /></linearGradient></defs>
                <CartesianGrid stroke="#f0f0f0" vertical={false} />
                <XAxis dataKey="d" {...axisProps} /><YAxis {...axisProps} tickFormatter={(v) => moneyShort(v).replace('Rs. ', '')} width={46} />
                <MoneyTooltip /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
                <Area name="Revenue" dataKey="revenue" stroke="#F47B0B" strokeWidth={2.5} fill="url(#rv)" />
                <Area name="Cost of goods" dataKey="cogs" stroke="#4A6FA5" strokeWidth={2} fill="none" />
              </AreaChart>
            </ChartBox>
          </div>
        </Card>
        <Card>
          <CardHeader title="Payment methods" subtitle="Share of order value" />
          <div className="px-3 pb-4">
            <ChartBox height={270}>
              <PieChart>
                <Pie data={pay} dataKey="value" nameKey="name" innerRadius={55} outerRadius={88} paddingAngle={3}>{pay.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Pie>
                <Tooltip formatter={(v) => money(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ChartBox>
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader title="Orders by category" subtitle="Revenue from current orders" />
          <div className="px-3 pb-4">
            <ChartBox height={250}>
              <BarChart data={catData} layout="vertical" margin={{ left: 8 }}>
                <CartesianGrid stroke="#f0f0f0" horizontal={false} />
                <XAxis type="number" {...axisProps} tickFormatter={(v) => moneyShort(v).replace('Rs. ', '')} /><YAxis type="category" dataKey="name" {...axisProps} width={84} />
                <MoneyTooltip /><Bar dataKey="revenue" fill="#F47B0B" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ChartBox>
          </div>
        </Card>
        <Card>
          <CardHeader title="Daily sales" subtitle="Orders per day, last 14 days" />
          <div className="px-3 pb-4">
            <ChartBox height={250}>
              <BarChart data={last14.map((r) => ({ d: r.date.slice(5), orders: r.orders }))}>
                <CartesianGrid stroke="#f0f0f0" vertical={false} /><XAxis dataKey="d" {...axisProps} /><YAxis {...axisProps} width={30} />
                <Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} cursor={{ fill: 'rgba(244,123,11,.06)' }} /><Bar dataKey="orders" name="Orders" fill="#2F7D6B" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ChartBox>
          </div>
        </Card>
        <Card>
          <CardHeader title="Best-selling products" subtitle="By units in current orders" />
          <div className="space-y-3 px-5 pb-5">
            {top.map((p, i) => (
              <div key={p.id}>
                <div className="flex justify-between text-[13px]"><span className="truncate font-medium">{i + 1}. {p.name}</span><span className="text-muted">{p.qty} sold</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-gray-soft"><div className="h-full rounded-full bg-brand" style={{ width: `${(p.qty / top[0].qty) * 100}%` }} /></div>
              </div>
            ))}
            {top.length === 0 && <p className="text-sm text-muted">No sales yet.</p>}
          </div>
        </Card>
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Recent orders" action={<Link to="/admin/orders" className="text-xs font-semibold text-brand hover:underline">View all</Link>} />
          <DataTable rowKey={(o) => o.id} rows={recent} columns={[
            { key: 'id', header: 'Order', render: (o) => <span className="font-semibold">{o.id}</span> },
            { key: 'c', header: 'Customer', render: (o) => o.customerName },
            { key: 't', header: 'Type', render: (o) => <span className="capitalize">{o.type.replace('-', ' ')}</span> },
            { key: 's', header: 'Status', render: (o) => <Badge tone={o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'red' : 'orange'}>{statusLabel(o.status, o.type)}</Badge> },
            { key: 'a', header: 'Time', render: (o) => <span className="text-muted">{fmtTime(o.createdAt)}</span> },
            { key: 'm', header: 'Total', align: 'right', render: (o) => <b className="tabular-nums">{money(o.total)}</b> },
          ]} />
        </Card>
        <div className="space-y-5">
          <Card>
            <CardHeader title="Low stock alerts" action={<Link to="/admin/inventory" className="text-xs font-semibold text-brand hover:underline">Inventory</Link>} />
            <ul className="space-y-2 px-5 pb-5">
              {low.length === 0 && <li className="text-sm text-muted">All ingredients are above minimum levels.</li>}
              {low.slice(0, 5).map((i) => <li key={i.id} className="flex items-center justify-between text-[13px]"><span className="flex items-center gap-2"><AlertTriangle size={14} className="text-warn" />{i.name}</span><Badge tone="red">{i.stock} {i.unit} left</Badge></li>)}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Recent activity" />
            <ul className="scroll-thin max-h-[220px] space-y-3 overflow-y-auto px-5 pb-5">
              {activity.slice(0, 8).map((a) => <li key={a.id} className="text-[13px]"><div>{a.text}</div><div className="text-[11px] text-muted">{minutesSince(a.at)} min ago</div></li>)}
            </ul>
          </Card>
        </div>
      </div>
    </div>
  )
}
