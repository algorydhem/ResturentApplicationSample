import { useState } from 'react'
import { Gift, Plus } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Customer } from '@/types'
import { Badge, Button, Card, DataTable, Field, Input, PageHeader, SearchInput, Textarea } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { fmtDate, fmtDateTime, money, uid } from '@/utils/format'

export default function Customers() {
  const customers = useStore((s) => s.customers)
  const orders = useStore((s) => s.orders)
  const save = useStore((s) => s.saveCustomer)
  const toast = useStore((s) => s.toast)
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<Customer | null>(null)
  const [view, setView] = useState<Customer | null>(null)
  const [err, setErr] = useState('')

  const stats = (id: string) => { const os = orders.filter((o) => o.customerId === id && o.status !== 'cancelled'); return { n: os.length, spent: os.reduce((s, o) => s + o.total, 0) } }
  const rows = customers.filter((c) => !q || (c.name + c.phone + c.email).toLowerCase().includes(q.toLowerCase()))
  const tier = (p: number) => (p >= 600 ? ['Gold', 'yellow'] as const : p >= 300 ? ['Silver', 'gray'] as const : ['Bronze', 'orange'] as const)

  const submit = () => {
    if (!edit) return
    if (edit.name.trim().length < 2) return setErr('Enter the customer name')
    if (!/^[0-9+\-\s]{10,16}$/.test(edit.phone.trim())) return setErr('Enter a valid phone number')
    save(edit); setEdit(null); setErr(''); toast('Customer saved')
  }
  const history = view ? orders.filter((o) => o.customerId === view.id) : []

  return (
    <div>
      <PageHeader title="Customers" subtitle={`${customers.length} customers · loyalty: 1 point per Rs. 100 on completed orders`} actions={<Button onClick={() => { setEdit({ id: uid('cu'), name: '', phone: '', email: '', address: '', points: 0, joined: new Date().toISOString().slice(0, 10) }); setErr('') }}><Plus size={16} /> Add customer</Button>} />
      <SearchInput value={q} onChange={setQ} placeholder="Search name, phone, email" className="mb-4 w-full sm:w-72" />
      <Card><DataTable rowKey={(c) => c.id} rows={rows} onRowClick={setView} columns={[
        { key: 'n', header: 'Customer', render: (c) => <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-peach font-bold text-brand">{c.name[0]}</span><div><div className="font-semibold">{c.name}</div><div className="text-[11px] text-muted">{c.phone}</div></div></div> },
        { key: 'o', header: 'Orders', render: (c) => stats(c.id).n },
        { key: 's', header: 'Total spent', render: (c) => <b className="tabular-nums">{money(stats(c.id).spent)}</b> },
        { key: 'p', header: 'Points', render: (c) => <span className="inline-flex items-center gap-1.5"><Gift size={14} className="text-brand" />{c.points} <Badge tone={tier(c.points)[1]}>{tier(c.points)[0]}</Badge></span> },
        { key: 'f', header: 'Favourite', render: (c) => <span className="text-[13px] text-muted">{c.favourite ?? '—'}</span> },
        { key: 'j', header: 'Joined', render: (c) => <span className="text-[13px] text-muted">{fmtDate(c.joined)}</span> },
        { key: 'a', header: '', align: 'right', render: (c) => <Button size="xs" variant="secondary" onClick={(e) => { e.stopPropagation(); setEdit(c); setErr('') }}>Edit</Button> },
      ]} /></Card>

      <Modal open={!!view} onClose={() => setView(null)} title={view?.name ?? ''} width="max-w-xl">
        {view && <div className="space-y-4 text-sm"><div className="grid gap-2 sm:grid-cols-2"><div><div className="text-xs text-muted">Phone</div>{view.phone}</div><div><div className="text-xs text-muted">Email</div>{view.email || '—'}</div><div className="sm:col-span-2"><div className="text-xs text-muted">Address</div>{view.address || '—'}</div></div>
          <div><h4 className="mb-2 font-semibold">Order history ({history.length})</h4>{history.length === 0 ? <p className="text-muted">No orders yet.</p> : <ul className="divide-y divide-line rounded-xl border border-line">{history.map((o) => <li key={o.id} className="flex items-center justify-between px-3 py-2.5"><div><b>{o.id}</b><div className="text-[11px] text-muted">{fmtDateTime(o.createdAt)} · {o.items.reduce((n, i) => n + i.qty, 0)} items</div></div><div className="text-right"><b className="tabular-nums">{money(o.total)}</b><div><Badge tone={o.status === 'delivered' ? 'green' : o.status === 'cancelled' ? 'red' : 'orange'}>{o.status}</Badge></div></div></li>)}</ul>}</div></div>}
      </Modal>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && customers.some((c) => c.id === edit.id) ? 'Edit customer' : 'Add customer'} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        {edit && <div className="grid gap-3 sm:grid-cols-2"><Field label="Name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="Phone"><Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field><Field label="Email"><Input value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field><Field label="Loyalty points"><Input type="number" min={0} value={edit.points} onChange={(e) => setEdit({ ...edit, points: Math.max(0, Number(e.target.value)) })} /></Field><Field label="Address" className="sm:col-span-2"><Textarea value={edit.address} onChange={(e) => setEdit({ ...edit, address: e.target.value })} className="min-h-[60px]" /></Field>{err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}</div>}
      </Modal>
    </div>
  )
}
