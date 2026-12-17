import { useState } from 'react'
import { AlertTriangle, Clock, Plus, ShoppingCart, Trash2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Ingredient, StockMovement } from '@/types'
import { Badge, Button, Card, DataTable, Field, Input, PageHeader, SearchInput, Select, Stat, Tabs, Textarea } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { fmtDateTime, money, uid } from '@/utils/format'

type Tab = 'ingredients' | 'finished' | 'recipes' | 'history'

const daysTo = (iso: string) => Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000)
const moveTone = { purchase: 'green', sale: 'blue', adjustment: 'yellow', waste: 'red' } as const

export default function Inventory() {
  const ingredients = useStore((s) => s.ingredients)
  const suppliers = useStore((s) => s.suppliers)
  const products = useStore((s) => s.products)
  const movements = useStore((s) => s.movements)
  const saveIngredient = useStore((s) => s.saveIngredient)
  const deleteIngredient = useStore((s) => s.deleteIngredient)
  const adjustStock = useStore((s) => s.adjustStock)
  const recordPurchase = useStore((s) => s.recordPurchase)
  const adjustFinished = useStore((s) => s.adjustFinished)
  const toast = useStore((s) => s.toast)

  const [tab, setTab] = useState<Tab>('ingredients')
  const [q, setQ] = useState('')
  const [edit, setEdit] = useState<Ingredient | null>(null)
  const [adj, setAdj] = useState<{ ing: Ingredient; mode: 'adjustment' | 'waste'; qty: string; note: string } | null>(null)
  const [buy, setBuy] = useState<{ ing: Ingredient; qty: string; cost: string; supplierId: string } | null>(null)
  const [err, setErr] = useState('')

  const low = ingredients.filter((i) => i.stock <= i.minStock)
  const expiring = ingredients.filter((i) => daysTo(i.expiry) <= 5)
  const value = ingredients.reduce((s, i) => s + i.stock * i.cost, 0)
  const rows = ingredients.filter((i) => !q || (i.name + i.sku).toLowerCase().includes(q.toLowerCase()))
  const finished = products.filter((p) => p.finishedStock !== undefined)
  const ingName = (id: string) => ingredients.find((i) => i.id === id)?.name ?? 'Removed ingredient'

  const blank = (): Ingredient => ({ id: uid('ing'), name: '', sku: `NEW-${Math.floor(100 + Math.random() * 900)}`, stock: 0, unit: 'kg', cost: 0, minStock: 5, supplierId: suppliers[0]?.id ?? '', expiry: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10) })

  const saveEdit = () => {
    if (!edit) return
    if (edit.name.trim().length < 2) return setErr('Enter an ingredient name')
    if (edit.cost < 0 || edit.stock < 0 || edit.minStock < 0) return setErr('Numbers cannot be negative')
    saveIngredient({ ...edit, name: edit.name.trim() }); setEdit(null); setErr(''); toast('Ingredient saved')
  }
  const saveAdj = () => {
    if (!adj) return
    const n = Number(adj.qty)
    if (!n) return setErr('Enter a quantity (use a negative number to remove stock)')
    const delta = adj.mode === 'waste' ? -Math.abs(n) : n
    if (adj.ing.stock + delta < 0) return setErr(`Only ${adj.ing.stock} ${adj.ing.unit} in stock`)
    adjustStock(adj.ing.id, delta, adj.mode, adj.note || (adj.mode === 'waste' ? 'Waste / spoilage' : 'Manual adjustment'))
    setAdj(null); setErr(''); toast(adj.mode === 'waste' ? 'Waste recorded' : 'Stock adjusted')
  }
  const savePurchase = () => {
    if (!buy) return
    const qty = Number(buy.qty), cost = Number(buy.cost)
    if (!(qty > 0) || !(cost > 0)) return setErr('Enter a quantity and unit cost above zero')
    recordPurchase({ supplierId: buy.supplierId, ingredientId: buy.ing.id, qty, unitCost: cost, status: 'received', receiveNow: true })
    setBuy(null); setErr(''); toast(`Purchase received: +${qty} ${buy.ing.unit} ${buy.ing.name}`)
  }

  const recipeCost = (r: { ingredientId: string; qty: number }[]) => r.reduce((s, l) => s + (ingredients.find((i) => i.id === l.ingredientId)?.cost ?? 0) * l.qty, 0)

  return (
    <div>
      <PageHeader title="Inventory" subtitle="Raw ingredients are deducted automatically when orders are completed (once per order)." actions={<Button onClick={() => { setEdit(blank()); setErr('') }}><Plus size={16} /> Add ingredient</Button>} />
      <div className="mb-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Ingredients tracked" value={String(ingredients.length)} icon={<ShoppingCart size={16} />} />
        <Stat label="Stock value (at cost)" value={money(value)} icon={<ShoppingCart size={16} />} tone="green" />
        <Stat label="Low stock" value={String(low.length)} icon={<AlertTriangle size={16} />} tone="yellow" hint="At or below minimum" />
        <Stat label="Expiring ≤ 5 days" value={String(expiring.length)} icon={<Clock size={16} />} tone="blue" />
      </div>
      {(low.length > 0 || expiring.length > 0) && (
        <div className="mb-5 grid gap-3 md:grid-cols-2">
          {low.length > 0 && <div className="rounded-xl border border-[#f2d38a] bg-[#fdf7e6] p-3.5 text-sm"><b className="flex items-center gap-1.5"><AlertTriangle size={15} className="text-warn" /> Low stock</b><div className="mt-1 text-[13px] text-[#6b5207]">{low.map((i) => `${i.name} (${i.stock} ${i.unit})`).join(' · ')}</div></div>}
          {expiring.length > 0 && <div className="rounded-xl border border-[#b4cdea] bg-[#eef4fb] p-3.5 text-sm"><b className="flex items-center gap-1.5"><Clock size={15} className="text-[#285f9e]" /> Expiry alerts</b><div className="mt-1 text-[13px] text-[#244d7c]">{expiring.map((i) => `${i.name} (${daysTo(i.expiry) < 0 ? 'expired' : `${daysTo(i.expiry)}d`})`).join(' · ')}</div></div>}
        </div>
      )}
      <Tabs<Tab> className="mb-4" value={tab} onChange={setTab} tabs={[{ id: 'ingredients', label: 'Raw ingredients', count: ingredients.length }, { id: 'finished', label: 'Finished products', count: finished.length }, { id: 'recipes', label: 'Recipes' }, { id: 'history', label: 'Stock history', count: movements.length }]} />

      {tab === 'ingredients' && (<>
        <SearchInput value={q} onChange={setQ} placeholder="Search ingredient or SKU" className="mb-3 w-full sm:w-72" />
        <Card><DataTable rowKey={(i) => i.id} rows={rows} columns={[
          { key: 'n', header: 'Ingredient', render: (i) => <div><div className="font-semibold">{i.name}</div><div className="text-[11px] text-muted">{i.sku}</div></div> },
          { key: 's', header: 'Stock', render: (i) => <div className="flex items-center gap-2"><b className="tabular-nums">{i.stock} {i.unit}</b>{i.stock <= i.minStock && <Badge tone="red">Low</Badge>}</div> },
          { key: 'm', header: 'Min', render: (i) => <span className="text-muted">{i.minStock} {i.unit}</span> },
          { key: 'c', header: 'Cost / unit', render: (i) => money(i.cost) },
          { key: 'sp', header: 'Supplier', render: (i) => <span className="text-[13px]">{suppliers.find((s) => s.id === i.supplierId)?.name ?? '—'}</span> },
          { key: 'e', header: 'Expiry', render: (i) => { const d = daysTo(i.expiry); return <Badge tone={d < 0 ? 'red' : d <= 5 ? 'yellow' : 'gray'}>{d < 0 ? 'Expired' : `${d}d · ${i.expiry}`}</Badge> } },
          { key: 'a', header: '', align: 'right', render: (i) => <div className="flex justify-end gap-1"><Button size="xs" variant="soft" onClick={() => { setBuy({ ing: i, qty: '', cost: String(i.cost), supplierId: i.supplierId }); setErr('') }}>Purchase</Button><Button size="xs" variant="secondary" onClick={() => { setAdj({ ing: i, mode: 'adjustment', qty: '', note: '' }); setErr('') }}>Adjust</Button><Button size="xs" variant="secondary" onClick={() => { setAdj({ ing: i, mode: 'waste', qty: '', note: '' }); setErr('') }}>Waste</Button><Button size="xs" variant="ghost" onClick={() => { setEdit(i); setErr('') }}>Edit</Button>
            <button aria-label={`Delete ${i.name}`} onClick={() => { if (confirm(`Delete ${i.name}?`)) { deleteIngredient(i.id); toast('Ingredient deleted', 'warn') } }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div> },
        ]} /></Card></>)}

      {tab === 'finished' && (
        <Card><DataTable rowKey={(p) => p.id} rows={finished} columns={[
          { key: 'n', header: 'Finished product', render: (p) => <b>{p.name}</b> },
          { key: 's', header: 'Units in stock', render: (p) => <div className="flex items-center gap-2"><b className="tabular-nums">{p.finishedStock}</b>{(p.finishedStock ?? 0) < 15 && <Badge tone="red">Low</Badge>}</div> },
          { key: 'c', header: 'Unit cost', render: (p) => money(p.unitCost ?? 0) },
          { key: 'a', header: '', align: 'right', render: (p) => <div className="flex justify-end gap-1"><Button size="xs" variant="secondary" onClick={() => adjustFinished(p.id, 12)}>+12</Button><Button size="xs" variant="secondary" onClick={() => adjustFinished(p.id, -1)}>−1</Button></div> },
        ]} /><p className="border-t border-line px-4 py-3 text-xs text-muted">Finished products (bottled drinks, desserts) are tracked as ready-to-sell units, separate from raw ingredient stock. Made-to-order items consume raw ingredients through their recipe instead.</p></Card>
      )}

      {tab === 'recipes' && (
        <Card><DataTable rowKey={(p) => p.id} rows={products.filter((p) => p.recipe.length > 0)} columns={[
          { key: 'n', header: 'Product', render: (p) => <b>{p.name}</b> },
          { key: 'r', header: 'Recipe (per unit sold)', render: (p) => <span className="text-[13px] text-[#555]">{p.recipe.map((r) => `${r.qty} × ${ingName(r.ingredientId)}`).join(' · ')}</span> },
          { key: 'c', header: 'Ingredient cost', align: 'right', render: (p) => money(recipeCost(p.recipe) + (p.unitCost ?? 0)) },
          { key: 'p', header: 'Price', align: 'right', render: (p) => money(p.price) },
          { key: 'm', header: 'Margin', align: 'right', render: (p) => { const c = recipeCost(p.recipe) + (p.unitCost ?? 0); return <Badge tone="green">{Math.round(((p.price - c) / p.price) * 100)}%</Badge> } },
        ]} /><p className="border-t border-line px-4 py-3 text-xs text-muted">Customizable items (pizza, burger, pasta) take their recipe from the selected Food Studio options — edit those in Customizations.</p></Card>
      )}

      {tab === 'history' && (
        <Card><DataTable rowKey={(m: StockMovement) => m.id} rows={movements} empty="No stock movements yet. Complete an order, adjust stock or record a purchase." columns={[
          { key: 'd', header: 'When', render: (m) => <span className="text-[13px] text-muted">{fmtDateTime(m.at)}</span> },
          { key: 'i', header: 'Ingredient', render: (m) => <b>{ingName(m.ingredientId)}</b> },
          { key: 't', header: 'Type', render: (m) => <Badge tone={moveTone[m.type]}>{m.type}</Badge> },
          { key: 'q', header: 'Change', align: 'right', render: (m) => <b className={m.qty < 0 ? 'text-bad' : 'text-ok'}>{m.qty > 0 ? '+' : ''}{m.qty}</b> },
          { key: 'n', header: 'Note', render: (m) => <span className="text-muted">{m.note}</span> },
        ]} /></Card>
      )}

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && ingredients.some((i) => i.id === edit.id) ? 'Edit ingredient' : 'Add ingredient'} width="max-w-xl" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={saveEdit}>Save</Button></>}>
        {edit && <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="SKU"><Input value={edit.sku} onChange={(e) => setEdit({ ...edit, sku: e.target.value })} /></Field>
          <Field label="Current stock"><Input type="number" min={0} value={edit.stock} onChange={(e) => setEdit({ ...edit, stock: Number(e.target.value) })} /></Field>
          <Field label="Unit"><Select value={edit.unit} onChange={(e) => setEdit({ ...edit, unit: e.target.value })}>{['kg', 'L', 'pcs'].map((u) => <option key={u}>{u}</option>)}</Select></Field>
          <Field label="Purchase cost per unit (PKR)"><Input type="number" min={0} value={edit.cost} onChange={(e) => setEdit({ ...edit, cost: Number(e.target.value) })} /></Field>
          <Field label="Minimum stock"><Input type="number" min={0} value={edit.minStock} onChange={(e) => setEdit({ ...edit, minStock: Number(e.target.value) })} /></Field>
          <Field label="Supplier"><Select value={edit.supplierId} onChange={(e) => setEdit({ ...edit, supplierId: e.target.value })}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          <Field label="Expiry date"><Input type="date" value={edit.expiry} onChange={(e) => setEdit({ ...edit, expiry: e.target.value })} /></Field>
          {err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}
        </div>}
      </Modal>

      <Modal open={!!adj} onClose={() => setAdj(null)} title={adj ? `${adj.mode === 'waste' ? 'Record waste' : 'Adjust stock'} · ${adj.ing.name}` : ''} width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setAdj(null)}>Cancel</Button><Button onClick={saveAdj}>{adj?.mode === 'waste' ? 'Record waste' : 'Apply'}</Button></>}>
        {adj && <div className="space-y-3"><p className="text-sm text-muted">Current stock: <b>{adj.ing.stock} {adj.ing.unit}</b></p>
          <Field label={adj.mode === 'waste' ? `Wasted quantity (${adj.ing.unit})` : `Change (${adj.ing.unit}, negative to remove)`}><Input type="number" step="0.01" value={adj.qty} onChange={(e) => setAdj({ ...adj, qty: e.target.value })} autoFocus /></Field>
          <Field label="Reason"><Textarea value={adj.note} onChange={(e) => setAdj({ ...adj, note: e.target.value })} className="min-h-[60px]" placeholder={adj.mode === 'waste' ? 'Spoiled, dropped, expired…' : 'Stock count correction…'} /></Field>
          {err && <p className="text-sm font-medium text-bad">{err}</p>}</div>}
      </Modal>

      <Modal open={!!buy} onClose={() => setBuy(null)} title={buy ? `Record purchase · ${buy.ing.name}` : ''} width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setBuy(null)}>Cancel</Button><Button onClick={savePurchase}>Receive stock</Button></>}>
        {buy && <div className="space-y-3">
          <Field label={`Quantity received (${buy.ing.unit})`}><Input type="number" min={0} value={buy.qty} onChange={(e) => setBuy({ ...buy, qty: e.target.value })} autoFocus /></Field>
          <Field label="Unit cost (PKR)"><Input type="number" min={0} value={buy.cost} onChange={(e) => setBuy({ ...buy, cost: e.target.value })} /></Field>
          <Field label="Supplier"><Select value={buy.supplierId} onChange={(e) => setBuy({ ...buy, supplierId: e.target.value })}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          <p className="text-xs text-muted">Total: <b>{money((Number(buy.qty) || 0) * (Number(buy.cost) || 0))}</b></p>{err && <p className="text-sm font-medium text-bad">{err}</p>}</div>}
      </Modal>
    </div>
  )
}
