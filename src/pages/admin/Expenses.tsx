import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts'
import { useStore } from '@/context/store'
import type { Expense } from '@/types'
import { Button, Card, CardHeader, DataTable, Field, Input, PageHeader, Select, Stat } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { ChartBox, MoneyTooltip, axisProps } from '@/components/admin/charts'
import { Wallet } from 'lucide-react'
import { dayKey, fmtDate, money, uid } from '@/utils/format'

const CATS: Expense['category'][] = ['Rent', 'Utilities', 'Salaries', 'Marketing', 'Maintenance', 'Other']

export default function Expenses() {
  const expenses = useStore((s) => s.expenses)
  const add = useStore((s) => s.addExpense)
  const del = useStore((s) => s.deleteExpense)
  const toast = useStore((s) => s.toast)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState<Expense>({ id: '', title: '', category: 'Other', amount: 0, date: dayKey(new Date()) })
  const [err, setErr] = useState('')

  const total = expenses.reduce((s, e) => s + e.amount, 0)
  const byCat = CATS.map((c) => ({ name: c, amount: expenses.filter((e) => e.category === c).reduce((s, e) => s + e.amount, 0) })).filter((c) => c.amount > 0)
  const rows = [...expenses].sort((a, b) => b.date.localeCompare(a.date))

  const submit = () => {
    if (f.title.trim().length < 2) return setErr('Enter a description')
    if (!(f.amount > 0)) return setErr('Amount must be above zero')
    add({ ...f, id: uid('ex'), title: f.title.trim() }); setOpen(false); setErr(''); toast('Expense recorded')
  }

  return (
    <div>
      <PageHeader title="Expenses" subtitle="Operating expenses — kept separate from cost of goods so profit is never overstated." actions={<Button onClick={() => { setF({ id: '', title: '', category: 'Other', amount: 0, date: dayKey(new Date()) }); setErr(''); setOpen(true) }}><Plus size={16} /> Add expense</Button>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3"><Stat label="Total operating expenses" value={money(total)} icon={<Wallet size={16} />} /><Stat label="Entries" value={String(expenses.length)} icon={<Wallet size={16} />} tone="blue" /><Stat label="Largest category" value={[...byCat].sort((a, b) => b.amount - a.amount)[0]?.name ?? '—'} icon={<Wallet size={16} />} tone="yellow" /></div>
      <div className="grid gap-5 xl:grid-cols-[1fr_360px]">
        <Card><DataTable rowKey={(e) => e.id} rows={rows} empty="No expenses recorded." columns={[
          { key: 'd', header: 'Date', render: (e) => <span className="text-[13px] text-muted">{fmtDate(e.date)}</span> },
          { key: 't', header: 'Description', render: (e) => <b>{e.title}</b> },
          { key: 'c', header: 'Category', render: (e) => e.category },
          { key: 'a', header: 'Amount', align: 'right', render: (e) => <b className="tabular-nums">{money(e.amount)}</b> },
          { key: 'x', header: '', align: 'right', render: (e) => <button aria-label={`Delete ${e.title}`} onClick={() => { del(e.id); toast('Expense deleted', 'warn') }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button> },
        ]} /></Card>
        <Card><CardHeader title="By category" /><div className="px-3 pb-4"><ChartBox height={280}><BarChart data={byCat} layout="vertical" margin={{ left: 8 }}><CartesianGrid stroke="#f0f0f0" horizontal={false} /><XAxis type="number" {...axisProps} tickFormatter={(v) => `${Math.round(v / 1000)}k`} /><YAxis type="category" dataKey="name" {...axisProps} width={78} /><MoneyTooltip /><Bar dataKey="amount" fill="#F47B0B" radius={[0, 6, 6, 0]} /></BarChart></ChartBox></div></Card>
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title="Add expense" width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        <div className="space-y-3"><Field label="Description"><Input value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></Field><Field label="Category"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value as Expense['category'] })}>{CATS.map((c) => <option key={c}>{c}</option>)}</Select></Field><div className="grid grid-cols-2 gap-3"><Field label="Amount (PKR)"><Input type="number" min={0} value={f.amount || ''} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></Field><Field label="Date"><Input type="date" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} /></Field></div>{err && <p className="text-sm font-medium text-bad">{err}</p>}</div>
      </Modal>
    </div>
  )
}
