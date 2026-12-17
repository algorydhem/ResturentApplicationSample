import { useMemo, useState } from 'react'
import { Download, Info } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, Tooltip, XAxis, YAxis } from 'recharts'
import { useStore } from '@/context/store'
import { categoryRevenue, mergedRecords, paymentSplit, productPerformance, rangeFor, summarizeRecords } from '@/features/analytics/finance'
import type { DailyRecord } from '@/data/seed'
import { Badge, Card, CardHeader, DataTable, Field, Input, PageHeader, Select, Tabs } from '@/components/common/ui'
import { Button } from '@/components/common/ui'
import { ChartBox, MoneyTooltip, PALETTE, axisProps } from '@/components/admin/charts'
import { downloadCsv } from '@/utils/csv'
import { dayKey, money, moneyShort } from '@/utils/format'

type Tab = 'sales' | 'pnl' | 'category' | 'products' | 'orders' | 'payments' | 'ingredients' | 'expenses'
type Grain = 'day' | 'week' | 'month'

function bucket(records: DailyRecord[], grain: Grain) {
  const map = new Map<string, DailyRecord>()
  for (const r of records) {
    const d = new Date(r.date)
    let key = r.date
    if (grain === 'month') key = r.date.slice(0, 7)
    if (grain === 'week') { const m = new Date(d); m.setDate(d.getDate() - ((d.getDay() + 6) % 7)); key = dayKey(m) }
    const c = map.get(key) ?? { date: key, orders: 0, gross: 0, discount: 0, tax: 0, delivery: 0, cogs: 0 }
    c.orders += r.orders; c.gross += r.gross; c.discount += r.discount; c.tax += r.tax; c.delivery += r.delivery; c.cogs += r.cogs
    map.set(key, c)
  }
  return [...map.values()].sort((a, b) => a.date.localeCompare(b.date))
}

export default function Reports() {
  const orders = useStore((s) => s.orders)
  const expenses = useStore((s) => s.expenses)
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)
  const ingredients = useStore((s) => s.ingredients)
  const movements = useStore((s) => s.movements)

  const [tab, setTab] = useState<Tab>('sales')
  const [grain, setGrain] = useState<Grain>('day')
  const def = rangeFor(30)
  const [from, setFrom] = useState(def.from)
  const [to, setTo] = useState(def.to)

  const preset = (days: number) => { const r = rangeFor(days); setFrom(r.from); setTo(r.to) }
  const records = useMemo(() => mergedRecords(orders), [orders])
  const inRange = records.filter((r) => r.date >= from && r.date <= to)
  const series = bucket(inRange, grain).map((r) => ({ ...r, revenue: r.gross - r.discount + r.delivery, label: grain === 'month' ? r.date : r.date.slice(5) }))
  const fin = summarizeRecords(records, expenses, from, to)

  const liveOrders = orders.filter((o) => dayKey(o.createdAt) >= from && dayKey(o.createdAt) <= to)
  const cats = categoryRevenue(liveOrders, products, categories)
  const perf = productPerformance(liveOrders)
  const pay = paymentSplit(liveOrders)
  const exp = expenses.filter((e) => e.date >= from && e.date <= to)
  const expCats = [...new Set(exp.map((e) => e.category))].map((c) => ({ name: c, amount: exp.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) }))
  const usage = ingredients.map((i) => {
    const used = movements.filter((m) => m.ingredientId === i.id && m.type === 'sale' && dayKey(m.at) >= from && dayKey(m.at) <= to).reduce((s, m) => s + Math.abs(m.qty), 0)
    const wasted = movements.filter((m) => m.ingredientId === i.id && m.type === 'waste' && dayKey(m.at) >= from && dayKey(m.at) <= to).reduce((s, m) => s + Math.abs(m.qty), 0)
    return { id: i.id, name: i.name, unit: i.unit, used, wasted, cost: (used + wasted) * i.cost, stockValue: i.stock * i.cost }
  }).sort((a, b) => b.cost - a.cost)
  const statusCounts = ['received', 'confirmed', 'preparing', 'cooking', 'quality', 'ready', 'delivered', 'cancelled'].map((s) => ({ status: s, n: liveOrders.filter((o) => o.status === s).length }))
  const bySource = { online: liveOrders.filter((o) => o.source === 'online').length, pos: liveOrders.filter((o) => o.source === 'pos').length }

  const exportCsv = () => {
    const f = `dineflow-${tab}-${from}_to_${to}.csv`
    if (tab === 'sales') downloadCsv(f, [['Period', 'Orders', 'Gross sales', 'Discounts', 'Delivery fees', 'Revenue', 'Tax collected', 'COGS', 'Gross profit'], ...series.map((r) => [r.date, r.orders, r.gross, r.discount, r.delivery, r.revenue, r.tax, r.cogs, r.revenue - r.cogs])])
    else if (tab === 'pnl') downloadCsv(f, [['Line', 'Amount (PKR)'], ['Gross sales', fin.gross], ['Discounts', -fin.discounts], ['Net sales', fin.netSales], ['Delivery fees', fin.delivery], ['Revenue', fin.revenue], ['Cost of goods sold', -fin.cogs], ['Gross profit', fin.grossProfit], ['Operating expenses', -fin.opex], ['Net profit', fin.netProfit], ['Sales tax collected (not revenue)', fin.tax]])
    else if (tab === 'category') downloadCsv(f, [['Category', 'Revenue'], ...cats.map((c) => [c.name, c.revenue])])
    else if (tab === 'products') downloadCsv(f, [['Product', 'Units', 'Revenue'], ...perf.map((p) => [p.name, p.qty, p.revenue])])
    else if (tab === 'orders') downloadCsv(f, [['Status', 'Orders'], ...statusCounts.map((s) => [s.status, s.n])])
    else if (tab === 'payments') downloadCsv(f, [['Method', 'Amount'], ...pay.map((p) => [p.name, p.value])])
    else if (tab === 'ingredients') downloadCsv(f, [['Ingredient', 'Unit', 'Used', 'Wasted', 'Cost of use', 'Stock value'], ...usage.map((u) => [u.name, u.unit, u.used, u.wasted, Math.round(u.cost), Math.round(u.stockValue)])])
    else downloadCsv(f, [['Date', 'Description', 'Category', 'Amount'], ...exp.map((e) => [e.date, e.title, e.category, e.amount])])
  }

  const pnl: [string, number, string?][] = [
    ['Gross sales', fin.gross], ['Discounts', -fin.discounts, 'text-bad'], ['Net sales', fin.netSales, 'font-semibold'], ['Delivery fees', fin.delivery],
    ['Revenue', fin.revenue, 'font-bold border-t border-line'], ['Cost of goods sold (COGS)', -fin.cogs, 'text-bad'],
    ['Gross profit', fin.grossProfit, 'font-bold text-ok border-t border-line'], ['Operating expenses', -fin.opex, 'text-bad'],
    ['Net profit', fin.netProfit, `font-bold border-t-2 border-ink ${fin.netProfit >= 0 ? 'text-ok' : 'text-bad'}`],
  ]

  return (
    <div>
      <PageHeader title="Reports" subtitle="Financial and operational analytics" actions={<Button variant="secondary" onClick={exportCsv}><Download size={16} /> Export CSV</Button>} />
      <Card className="mb-4 p-4"><div className="flex flex-wrap items-end gap-3">
        <Field label="From"><Input type="date" value={from} max={to} onChange={(e) => setFrom(e.target.value)} className="w-40" /></Field>
        <Field label="To"><Input type="date" value={to} min={from} onChange={(e) => setTo(e.target.value)} className="w-40" /></Field>
        <div className="flex gap-1.5">{[7, 14, 30, 60].map((d) => <button key={d} onClick={() => preset(d)} className="h-10 rounded-xl border border-line px-3 text-xs font-semibold hover:border-brand hover:text-brand">Last {d}d</button>)}</div>
        {tab === 'sales' && <Field label="Group by"><Select value={grain} onChange={(e) => setGrain(e.target.value as Grain)} className="w-32"><option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option></Select></Field>}
      </div>
        <p className="mt-3 flex items-start gap-2 text-xs text-muted"><Info size={14} className="mt-0.5 shrink-0 text-brand" />Sales history before today is <b>clearly labelled sample data</b> generated for the demo. Orders you place appear immediately. Product, category and payment breakdowns use only live orders in the range.</p>
      </Card>
      <Tabs<Tab> className="mb-4" value={tab} onChange={setTab} tabs={[{ id: 'sales', label: 'Sales' }, { id: 'pnl', label: 'Profit & Loss' }, { id: 'category', label: 'By category' }, { id: 'products', label: 'Products' }, { id: 'orders', label: 'Order stats' }, { id: 'payments', label: 'Payments' }, { id: 'ingredients', label: 'Ingredient costs' }, { id: 'expenses', label: 'Expenses' }]} />

      {tab === 'sales' && (<div className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['Orders', fin.orders.toLocaleString()], ['Revenue', moneyShort(fin.revenue)], ['Avg order value', money(fin.aov)], ['Gross profit', moneyShort(fin.grossProfit)]].map(([l, v]) => <Card key={l} className="p-4"><div className="text-xs text-muted">{l}</div><div className="mt-1 font-display text-xl font-semibold">{v}</div></Card>)}</div>
        <Card><CardHeader title={`${grain === 'day' ? 'Daily' : grain === 'week' ? 'Weekly' : 'Monthly'} revenue vs cost of goods`} /><div className="px-3 pb-4"><ChartBox height={300}><LineChart data={series}><CartesianGrid stroke="#f0f0f0" vertical={false} /><XAxis dataKey="label" {...axisProps} /><YAxis {...axisProps} width={48} tickFormatter={(v) => moneyShort(v).replace('Rs. ', '')} /><MoneyTooltip /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} /><Line name="Revenue" dataKey="revenue" stroke="#F47B0B" strokeWidth={2.5} dot={false} /><Line name="COGS" dataKey="cogs" stroke="#4A6FA5" strokeWidth={2} dot={false} /></LineChart></ChartBox></div></Card>
        <Card><DataTable rowKey={(r) => r.date} rows={[...series].reverse()} columns={[{ key: 'd', header: 'Period', render: (r) => r.date }, { key: 'o', header: 'Orders', render: (r) => r.orders }, { key: 'g', header: 'Gross sales', align: 'right', render: (r) => money(r.gross) }, { key: 'di', header: 'Discounts', align: 'right', render: (r) => money(r.discount) }, { key: 'r', header: 'Revenue', align: 'right', render: (r) => <b>{money(r.revenue)}</b> }, { key: 't', header: 'Tax collected', align: 'right', render: (r) => <span className="text-muted">{money(r.tax)}</span> }, { key: 'c', header: 'COGS', align: 'right', render: (r) => money(r.cogs) }]} /></Card>
      </div>)}

      {tab === 'pnl' && (
        <div className="grid gap-5 lg:grid-cols-[1fr_340px]">
          <Card className="p-6"><h3 className="mb-4 font-display text-lg font-semibold">Profit &amp; Loss · {from} to {to}</h3>
            <dl>{pnl.map(([l, v, cls]) => <div key={l} className={`flex justify-between py-2.5 text-[15px] ${cls ?? ''}`}><dt>{l}</dt><dd className="tabular-nums">{v < 0 ? `− ${money(-v)}` : money(v)}</dd></div>)}</dl>
            <div className="mt-3 flex justify-between rounded-xl bg-gray-soft px-4 py-2.5 text-sm text-muted"><span>Sales tax collected (owed to government — not revenue or profit)</span><b className="tabular-nums">{money(fin.tax)}</b></div>
          </Card>
          <Card className="p-6 text-sm"><h3 className="mb-3 font-semibold">How these are calculated</h3><ul className="space-y-2 text-[13px] text-[#555]"><li><b>Net sales</b> = gross sales − discounts</li><li><b>Revenue</b> = net sales + delivery fees</li><li><b>COGS</b> = recipe cost of ingredients sold</li><li><b>Gross profit</b> = revenue − COGS</li><li><b>Net profit</b> = gross profit − operating expenses (rent, salaries, utilities, marketing…)</li></ul>
            <div className="mt-4 flex flex-wrap gap-2"><Badge tone="orange">Margin {fin.revenue ? Math.round((fin.grossProfit / fin.revenue) * 100) : 0}% gross</Badge><Badge tone={fin.netProfit >= 0 ? 'green' : 'red'}>{fin.revenue ? Math.round((fin.netProfit / fin.revenue) * 100) : 0}% net</Badge></div></Card>
        </div>
      )}

      {tab === 'category' && <Card><CardHeader title="Revenue by category" subtitle="Live orders in range" /><div className="px-3 pb-4">{cats.length ? <ChartBox height={320}><BarChart data={cats}><CartesianGrid stroke="#f0f0f0" vertical={false} /><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} width={48} tickFormatter={(v) => moneyShort(v).replace('Rs. ', '')} /><MoneyTooltip /><Bar dataKey="revenue" radius={[6, 6, 0, 0]}>{cats.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Bar></BarChart></ChartBox> : <p className="py-16 text-center text-sm text-muted">No live orders in this range.</p>}</div></Card>}

      {tab === 'products' && <Card><DataTable rowKey={(p) => p.id} rows={perf} empty="No live orders in this range." columns={[{ key: 'n', header: 'Product', render: (p) => <b>{p.name}</b> }, { key: 'q', header: 'Units sold', align: 'right', render: (p) => p.qty }, { key: 'v', header: 'Revenue', align: 'right', render: (p) => money(p.revenue) }]} /></Card>}

      {tab === 'orders' && <div className="grid gap-5 lg:grid-cols-2"><Card><CardHeader title="Orders by status" /><div className="px-3 pb-4"><ChartBox height={280}><BarChart data={statusCounts}><CartesianGrid stroke="#f0f0f0" vertical={false} /><XAxis dataKey="status" {...axisProps} /><YAxis {...axisProps} allowDecimals={false} width={28} /><Tooltip contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Bar dataKey="n" name="Orders" fill="#F47B0B" radius={[6, 6, 0, 0]} /></BarChart></ChartBox></div></Card>
        <Card className="p-6"><h3 className="mb-4 font-semibold">Summary</h3><dl className="space-y-3 text-sm"><div className="flex justify-between"><dt className="text-muted">Live orders in range</dt><dd className="font-semibold">{liveOrders.length}</dd></div><div className="flex justify-between"><dt className="text-muted">Online</dt><dd className="font-semibold">{bySource.online}</dd></div><div className="flex justify-between"><dt className="text-muted">POS</dt><dd className="font-semibold">{bySource.pos}</dd></div><div className="flex justify-between"><dt className="text-muted">Cancelled</dt><dd className="font-semibold">{liveOrders.filter((o) => o.status === 'cancelled').length}</dd></div></dl></Card></div>}

      {tab === 'payments' && <Card><CardHeader title="Payment methods" subtitle="Order value by method, live orders in range" /><div className="px-3 pb-4">{pay.length ? <ChartBox height={320}><PieChart><Pie data={pay} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110} paddingAngle={3}>{pay.map((_, i) => <Cell key={i} fill={PALETTE[i % PALETTE.length]} />)}</Pie><Tooltip formatter={(v) => money(Number(v))} contentStyle={{ borderRadius: 12, fontSize: 12 }} /><Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} /></PieChart></ChartBox> : <p className="py-16 text-center text-sm text-muted">No live orders in this range.</p>}</div></Card>}

      {tab === 'ingredients' && <Card><DataTable rowKey={(u) => u.id} rows={usage} columns={[{ key: 'n', header: 'Ingredient', render: (u) => <b>{u.name}</b> }, { key: 'u', header: 'Used (sales)', align: 'right', render: (u) => `${Math.round(u.used * 100) / 100} ${u.unit}` }, { key: 'w', header: 'Wasted', align: 'right', render: (u) => `${Math.round(u.wasted * 100) / 100} ${u.unit}` }, { key: 'c', header: 'Cost of use + waste', align: 'right', render: (u) => money(u.cost) }, { key: 's', header: 'Stock value', align: 'right', render: (u) => money(u.stockValue) }]} /><p className="border-t border-line px-4 py-3 text-xs text-muted">Usage comes from inventory movements recorded in this session (completed orders and waste entries).</p></Card>}

      {tab === 'expenses' && <div className="grid gap-5 lg:grid-cols-2"><Card><CardHeader title="Expenses by category" /><div className="px-3 pb-4">{expCats.length ? <ChartBox height={280}><BarChart data={expCats}><CartesianGrid stroke="#f0f0f0" vertical={false} /><XAxis dataKey="name" {...axisProps} /><YAxis {...axisProps} width={44} tickFormatter={(v) => `${Math.round(v / 1000)}k`} /><MoneyTooltip /><Bar dataKey="amount" fill="#B5523B" radius={[6, 6, 0, 0]} /></BarChart></ChartBox> : <p className="py-16 text-center text-sm text-muted">No expenses in this range.</p>}</div></Card>
        <Card><DataTable rowKey={(e) => e.id} rows={exp} empty="No expenses in range." columns={[{ key: 'd', header: 'Date', render: (e) => e.date }, { key: 't', header: 'Description', render: (e) => e.title }, { key: 'a', header: 'Amount', align: 'right', render: (e) => money(e.amount) }]} /></Card></div>}
    </div>
  )
}
