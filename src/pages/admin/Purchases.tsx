import { useState } from 'react'
import { Plus } from 'lucide-react'
import { useStore } from '@/context/store'
import { Badge, Button, Card, DataTable, Field, Input, PageHeader, Select } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { fmtDateTime, money } from '@/utils/format'

export default function Purchases() {
  const purchases = useStore((s) => s.purchases)
  const suppliers = useStore((s) => s.suppliers)
  const ingredients = useStore((s) => s.ingredients)
  const record = useStore((s) => s.recordPurchase)
  const receive = useStore((s) => s.receivePurchase)
  const toast = useStore((s) => s.toast)
  const [open, setOpen] = useState(false)
  const [f, setF] = useState({ ingredientId: ingredients[0]?.id ?? '', supplierId: suppliers[0]?.id ?? '', qty: '', cost: '', receiveNow: false })
  const [err, setErr] = useState('')

  const total = purchases.reduce((s, p) => s + p.total, 0)
  const pending = purchases.filter((p) => p.status === 'pending')

  const pickIng = (id: string) => { const ing = ingredients.find((i) => i.id === id); setF({ ...f, ingredientId: id, supplierId: ing?.supplierId ?? f.supplierId, cost: ing ? String(ing.cost) : f.cost }) }
  const submit = () => {
    const qty = Number(f.qty), cost = Number(f.cost)
    if (!(qty > 0) || !(cost > 0)) return setErr('Enter a quantity and unit cost above zero')
    record({ ingredientId: f.ingredientId, supplierId: f.supplierId, qty, unitCost: cost, status: f.receiveNow ? 'received' : 'pending', receiveNow: f.receiveNow })
    setOpen(false); setErr(''); toast(f.receiveNow ? 'Purchase recorded and stock updated' : 'Purchase order created')
  }

  return (
    <div>
      <PageHeader title="Purchases" subtitle={`${purchases.length} purchase orders · ${money(total)} total · ${pending.length} awaiting delivery`} actions={<Button onClick={() => { setOpen(true); setErr(''); pickIng(f.ingredientId) }}><Plus size={16} /> New purchase</Button>} />
      <Card><DataTable rowKey={(p) => p.id} rows={purchases} empty="No purchases yet." columns={[
        { key: 'd', header: 'Date', render: (p) => <span className="text-[13px] text-muted">{fmtDateTime(p.at)}</span> },
        { key: 'i', header: 'Ingredient', render: (p) => { const i = ingredients.find((x) => x.id === p.ingredientId); return <b>{i?.name ?? 'Removed ingredient'}</b> } },
        { key: 's', header: 'Supplier', render: (p) => suppliers.find((s) => s.id === p.supplierId)?.name ?? '—' },
        { key: 'q', header: 'Qty', render: (p) => `${p.qty} ${ingredients.find((x) => x.id === p.ingredientId)?.unit ?? ''}` },
        { key: 'u', header: 'Unit cost', render: (p) => money(p.unitCost) },
        { key: 't', header: 'Total', align: 'right', render: (p) => <b className="tabular-nums">{money(p.total)}</b> },
        { key: 'st', header: 'Status', render: (p) => <Badge tone={p.status === 'received' ? 'green' : 'yellow'}>{p.status === 'received' ? 'Received' : 'Pending'}</Badge> },
        { key: 'a', header: '', align: 'right', render: (p) => p.status === 'pending' ? <Button size="xs" onClick={() => { receive(p.id); toast('Stock received and inventory updated') }}>Mark received</Button> : null },
      ]} /></Card>
      <Modal open={open} onClose={() => setOpen(false)} title="New purchase" width="max-w-md" footer={<><Button variant="secondary" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Create</Button></>}>
        <div className="space-y-3">
          <Field label="Ingredient"><Select value={f.ingredientId} onChange={(e) => pickIng(e.target.value)}>{ingredients.map((i) => <option key={i.id} value={i.id}>{i.name} ({i.unit})</option>)}</Select></Field>
          <Field label="Supplier"><Select value={f.supplierId} onChange={(e) => setF({ ...f, supplierId: e.target.value })}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          <div className="grid grid-cols-2 gap-3"><Field label="Quantity"><Input type="number" min={0} value={f.qty} onChange={(e) => setF({ ...f, qty: e.target.value })} /></Field><Field label="Unit cost (PKR)"><Input type="number" min={0} value={f.cost} onChange={(e) => setF({ ...f, cost: e.target.value })} /></Field></div>
          <label className="flex items-center gap-2 text-sm font-medium"><input type="checkbox" checked={f.receiveNow} onChange={(e) => setF({ ...f, receiveNow: e.target.checked })} className="h-4 w-4 accent-[#F47B0B]" /> Goods already received (update stock now)</label>
          <p className="text-xs text-muted">Total: <b>{money((Number(f.qty) || 0) * (Number(f.cost) || 0))}</b></p>{err && <p className="text-sm font-medium text-bad">{err}</p>}
        </div>
      </Modal>
    </div>
  )
}
