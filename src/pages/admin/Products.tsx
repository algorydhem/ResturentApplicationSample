import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Product } from '@/types'
import { Badge, Button, Card, DataTable, Field, Input, PageHeader, SearchInput, Select, Switch, Textarea } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { SmartImage } from '@/components/common/SmartImage'
import { money, uid } from '@/utils/format'
import { IMG } from '@/data/images'

export default function Products() {
  const products = useStore((s) => s.products)
  const categories = useStore((s) => s.categories)
  const ingredients = useStore((s) => s.ingredients)
  const save = useStore((s) => s.saveProduct)
  const del = useStore((s) => s.deleteProduct)
  const toast = useStore((s) => s.toast)
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const [edit, setEdit] = useState<Product | null>(null)
  const [err, setErr] = useState('')

  const blank = (): Product => ({ id: uid('p'), name: '', categoryId: categories[0]?.id ?? '', description: '', price: 500, image: IMG.food, rating: 4.5, reviews: 0, available: true, bestSeller: false, featured: false, ingredients: [], sizes: [{ id: 'std', name: 'Standard', delta: 0 }], addons: [], recipe: [] })
  const rows = products.filter((p) => (cat === 'all' || p.categoryId === cat) && (!q || p.name.toLowerCase().includes(q.toLowerCase())))

  const submit = () => {
    if (!edit) return
    if (edit.name.trim().length < 2) return setErr('Enter a product name')
    if (!(edit.price > 0)) return setErr('Price must be greater than zero')
    save({ ...edit, name: edit.name.trim() }); setEdit(null); setErr(''); toast('Product saved')
  }
  const setRecipe = (i: number, patch: Partial<{ ingredientId: string; qty: number }>) => edit && setEdit({ ...edit, recipe: edit.recipe.map((r, k) => (k === i ? { ...r, ...patch } : r)) })

  return (
    <div>
      <PageHeader title="Products" subtitle={`${products.length} products`} actions={<Button onClick={() => { setEdit(blank()); setErr('') }}><Plus size={16} /> Add product</Button>} />
      <div className="mb-4 flex flex-wrap gap-3"><SearchInput value={q} onChange={setQ} placeholder="Search products" className="w-full sm:w-72" />
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-full sm:w-52" aria-label="Category"><option value="all">All categories</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
      <Card>
        <DataTable rowKey={(p) => p.id} rows={rows} columns={[
          { key: 'p', header: 'Product', render: (p) => <div className="flex items-center gap-3"><SmartImage src={p.image} alt={p.name} className="h-11 w-11 rounded-lg" /><div><div className="font-semibold">{p.name}</div><div className="text-[11px] text-muted">{categories.find((c) => c.id === p.categoryId)?.name}</div></div></div> },
          { key: 'pr', header: 'Price', render: (p) => <b className="tabular-nums">{money(p.price)}</b> },
          { key: 'f', header: 'Type', render: (p) => p.builder ? <Badge tone="blue">Customizable · {p.builder}</Badge> : p.finishedStock !== undefined ? <Badge tone="gray">Finished · {p.finishedStock} in stock</Badge> : <Badge tone="gray">Made to order</Badge> },
          { key: 'b', header: 'Flags', render: (p) => <div className="flex gap-1">{p.bestSeller && <Badge tone="orange">Best seller</Badge>}{p.featured && <Badge tone="yellow">Featured</Badge>}</div> },
          { key: 'a', header: 'Available', render: (p) => <Switch checked={p.available} onChange={(v) => { save({ ...p, available: v }); toast(`${p.name} ${v ? 'enabled' : 'hidden from sale'}`, v ? 'ok' : 'warn') }} label={`${p.name} available`} /> },
          { key: 'x', header: '', align: 'right', render: (p) => <div className="flex justify-end gap-1"><Button size="xs" variant="secondary" onClick={() => { setEdit(p); setErr('') }}>Edit</Button><button aria-label={`Delete ${p.name}`} onClick={() => { if (confirm(`Delete “${p.name}”?`)) { del(p.id); toast('Product deleted', 'warn') } }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div> },
        ]} />
      </Card>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && products.some((p) => p.id === edit.id) ? 'Edit product' : 'Add product'} width="max-w-2xl" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={submit}>Save product</Button></>}>
        {edit && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Category"><Select value={edit.categoryId} onChange={(e) => setEdit({ ...edit, categoryId: e.target.value })}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
            <Field label="Price (PKR)"><Input type="number" min={0} value={edit.price} onChange={(e) => setEdit({ ...edit, price: Number(e.target.value) })} /></Field>
            <Field label="Image URL" hint="Paste any image link"><Input value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} /></Field>
            <Field label="Description" className="sm:col-span-2"><Textarea value={edit.description} onChange={(e) => setEdit({ ...edit, description: e.target.value })} className="min-h-[64px]" /></Field>
            <Field label="Ingredients (comma separated, shown to customers)" className="sm:col-span-2"><Input value={edit.ingredients.join(', ')} onChange={(e) => setEdit({ ...edit, ingredients: e.target.value.split(',').map((x) => x.trim()).filter(Boolean) })} /></Field>
            <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={edit.available} onChange={(v) => setEdit({ ...edit, available: v })} /> Available</label>
            <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={edit.bestSeller} onChange={(v) => setEdit({ ...edit, bestSeller: v })} /> Best seller</label>
            <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={edit.featured} onChange={(v) => setEdit({ ...edit, featured: v })} /> Featured on homepage</label>
            <Field label="Finished stock (blank = made to order)"><Input type="number" min={0} value={edit.finishedStock ?? ''} onChange={(e) => setEdit({ ...edit, finishedStock: e.target.value === '' ? undefined : Math.max(0, Number(e.target.value)) })} /></Field>
            {!edit.builder && (
              <div className="sm:col-span-2">
                <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold text-[#555]">Recipe — raw ingredients used per unit sold</span><Button size="xs" variant="soft" onClick={() => setEdit({ ...edit, recipe: [...edit.recipe, { ingredientId: ingredients[0]?.id ?? '', qty: 1 }] })}><Plus size={12} /> Add line</Button></div>
                {edit.recipe.length === 0 && <p className="text-xs text-muted">No recipe — selling this item will not deduct raw ingredients.</p>}
                <div className="space-y-2">{edit.recipe.map((r, i) => (
                  <div key={i} className="flex gap-2"><Select value={r.ingredientId} onChange={(e) => setRecipe(i, { ingredientId: e.target.value })}>{ingredients.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.unit})</option>)}</Select>
                    <Input type="number" step="0.01" min={0} value={r.qty} onChange={(e) => setRecipe(i, { qty: Number(e.target.value) })} className="w-28" aria-label="Quantity" />
                    <button aria-label="Remove line" onClick={() => setEdit({ ...edit, recipe: edit.recipe.filter((_, k) => k !== i) })} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={15} /></button></div>
                ))}</div>
              </div>
            )}
            {edit.builder && <p className="rounded-xl bg-peach p-3 text-xs text-brand-dark sm:col-span-2">This is a customizable {edit.builder}. Option prices and ingredient usage are managed in <b>Customizations</b>.</p>}
            {err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
