import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Supplier } from '@/types'
import { Button, Card, DataTable, Field, Input, PageHeader } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { money, uid } from '@/utils/format'

export default function Suppliers() {
  const suppliers = useStore((s) => s.suppliers)
  const ingredients = useStore((s) => s.ingredients)
  const save = useStore((s) => s.saveSupplier)
  const del = useStore((s) => s.deleteSupplier)
  const toast = useStore((s) => s.toast)
  const [edit, setEdit] = useState<Supplier | null>(null)
  const [err, setErr] = useState('')

  const submit = () => {
    if (!edit) return
    if (edit.name.trim().length < 2) return setErr('Enter the supplier name')
    if (edit.email && !/^\S+@\S+\.\S+$/.test(edit.email)) return setErr('Enter a valid email or leave it blank')
    save(edit); setEdit(null); setErr(''); toast('Supplier saved')
  }

  return (
    <div>
      <PageHeader title="Suppliers" subtitle={`${suppliers.length} suppliers · outstanding ${money(suppliers.reduce((s, x) => s + x.balance, 0))}`} actions={<Button onClick={() => { setEdit({ id: uid('sup'), name: '', contact: '', phone: '', email: '', category: '', balance: 0 }); setErr('') }}><Plus size={16} /> Add supplier</Button>} />
      <Card><DataTable rowKey={(s) => s.id} rows={suppliers} columns={[
        { key: 'n', header: 'Supplier', render: (s) => <div><div className="font-semibold">{s.name}</div><div className="text-[11px] text-muted">{s.category}</div></div> },
        { key: 'c', header: 'Contact', render: (s) => <div className="text-[13px]">{s.contact}<div className="text-[11px] text-muted">{s.phone} · {s.email}</div></div> },
        { key: 'i', header: 'Supplies', render: (s) => <span className="text-[13px] text-muted">{ingredients.filter((i) => i.supplierId === s.id).length} ingredients</span> },
        { key: 'b', header: 'Balance due', align: 'right', render: (s) => <b className="tabular-nums">{money(s.balance)}</b> },
        { key: 'a', header: '', align: 'right', render: (s) => <div className="flex justify-end gap-1">{s.balance > 0 && <Button size="xs" variant="soft" onClick={() => { save({ ...s, balance: 0 }); toast(`Paid ${money(s.balance)} to ${s.name}`) }}>Settle</Button>}<Button size="xs" variant="secondary" onClick={() => { setEdit(s); setErr('') }}>Edit</Button>
          <button aria-label={`Delete ${s.name}`} onClick={() => { const n = ingredients.filter((i) => i.supplierId === s.id).length; if (n) return toast(`${s.name} still supplies ${n} ingredient(s). Reassign them first.`, 'warn'); del(s.id); toast('Supplier deleted', 'warn') }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div> },
      ]} /></Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && suppliers.some((s) => s.id === edit.id) ? 'Edit supplier' : 'Add supplier'} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        {edit && <div className="grid gap-3 sm:grid-cols-2"><Field label="Company"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="Category"><Input value={edit.category} onChange={(e) => setEdit({ ...edit, category: e.target.value })} /></Field><Field label="Contact person"><Input value={edit.contact} onChange={(e) => setEdit({ ...edit, contact: e.target.value })} /></Field><Field label="Phone"><Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field><Field label="Email" className="sm:col-span-2"><Input value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field><Field label="Balance due (PKR)"><Input type="number" min={0} value={edit.balance} onChange={(e) => setEdit({ ...edit, balance: Number(e.target.value) })} /></Field>{err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}</div>}
      </Modal>
    </div>
  )
}
