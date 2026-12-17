import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ExternalLink, Plus, Trash2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { BuilderKind, CustomGroup, CustomOption } from '@/types'
import { Badge, Button, Card, Field, Input, PageHeader, Select, Switch, Tabs } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { money, uid } from '@/utils/format'

export default function Customizations() {
  const groups = useStore((s) => s.groups)
  const ingredients = useStore((s) => s.ingredients)
  const products = useStore((s) => s.products)
  const saveGroup = useStore((s) => s.saveGroup)
  const deleteGroup = useStore((s) => s.deleteGroup)
  const updateOption = useStore((s) => s.updateOption)
  const addOption = useStore((s) => s.addOption)
  const deleteOption = useStore((s) => s.deleteOption)
  const toast = useStore((s) => s.toast)
  const [kind, setKind] = useState<BuilderKind>('pizza')
  const [groupEdit, setGroupEdit] = useState<CustomGroup | null>(null)
  const [optEdit, setOptEdit] = useState<{ groupId: string; opt: CustomOption; isNew: boolean } | null>(null)
  const [err, setErr] = useState('')

  const list = groups.filter((g) => g.builder === kind)
  const product = products.find((p) => p.builder === kind)

  const saveG = () => {
    if (!groupEdit) return
    const g = groupEdit
    if (g.name.trim().length < 2) return setErr('Enter a group name')
    if (g.min < 0 || g.max < 1) return setErr('Max must be at least 1 and min cannot be negative')
    if (g.min > g.max) return setErr('Minimum cannot exceed maximum')
    const normalized = { ...g, min: g.type === 'single' ? (g.required ? 1 : 0) : g.min, max: g.type === 'single' ? 1 : g.max }
    saveGroup(normalized); setGroupEdit(null); setErr(''); toast('Group saved — live in the Food Studio')
  }

  const saveO = () => {
    if (!optEdit) return
    const { opt, groupId, isNew } = optEdit
    if (opt.name.trim().length < 1) return setErr('Enter an option name')
    if (opt.price < 0) return setErr('Price cannot be negative')
    if (isNew) addOption(groupId, opt); else updateOption(groupId, opt.id, opt)
    setOptEdit(null); setErr(''); toast('Option saved')
  }

  return (
    <div>
      <PageHeader title="Customizations" subtitle="Everything here drives the customer Food Studio and the kitchen tickets." actions={<><Link to={`/food-studio/${kind}`} target="_blank"><Button variant="secondary"><ExternalLink size={16} /> Preview in Food Studio</Button></Link><Button onClick={() => { setGroupEdit({ id: uid('grp'), builder: kind, name: '', type: 'multiple', required: false, min: 0, max: 3, options: [] }); setErr('') }}><Plus size={16} /> Add group</Button></>} />
      <Tabs<BuilderKind> className="mb-4" value={kind} onChange={setKind} tabs={[{ id: 'pizza', label: '🍕 Pizza' }, { id: 'burger', label: '🍔 Burger' }, { id: 'pasta', label: '🍝 Pasta' }]} />
      <p className="mb-4 text-sm text-muted">Product: <b>{product?.name}</b> · base price {money(product?.price ?? 0)} (edit in Products)</p>

      <div className="space-y-4">
        {list.map((g) => (
          <Card key={g.id}>
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-3.5">
              <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{g.name}</h3><Badge tone={g.required ? 'orange' : 'gray'}>{g.required ? 'Required' : 'Optional'}</Badge><Badge tone="blue">{g.type === 'single' ? 'Single choice' : `Multiple · min ${g.min} / max ${g.max}`}</Badge>{g.halfable && <Badge tone="green">Half & half</Badge>}</div>
              <div className="flex gap-1.5"><Button size="xs" variant="secondary" onClick={() => { setGroupEdit(g); setErr('') }}>Edit rules</Button><Button size="xs" variant="soft" onClick={() => { setOptEdit({ groupId: g.id, isNew: true, opt: { id: uid('opt'), name: '', price: 0, enabled: true, inStock: true, visual: '', recipe: [] } }); setErr('') }}><Plus size={12} /> Option</Button>
                <button aria-label={`Delete group ${g.name}`} onClick={() => { if (confirm(`Delete the “${g.name}” group and its options?`)) { deleteGroup(g.id); toast('Group deleted', 'warn') } }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div>
            </div>
            <div className="overflow-x-auto"><table className="w-full min-w-[640px] text-sm"><thead><tr className="text-left text-[11px] font-semibold uppercase tracking-wide text-muted"><th className="px-5 py-2.5">Option</th><th className="px-3 py-2.5">Price</th><th className="px-3 py-2.5">Uses</th><th className="px-3 py-2.5 text-center">Enabled</th><th className="px-3 py-2.5 text-center">In stock</th><th className="px-5 py-2.5" /></tr></thead>
              <tbody>{g.options.map((o) => (
                <tr key={o.id} className="border-t border-line/70">
                  <td className="px-5 py-2.5 font-medium">{o.name}</td>
                  <td className="px-3 py-2.5 tabular-nums"><div className="flex items-center gap-1">Rs. <Input type="number" min={0} value={o.price} onChange={(e) => updateOption(g.id, o.id, { price: Math.max(0, Number(e.target.value)) })} className="h-8 w-24 px-2" aria-label={`${o.name} price`} /></div></td>
                  <td className="px-3 py-2.5 text-xs text-muted">{o.recipe.length ? o.recipe.map((r) => `${r.qty} ${ingredients.find((i) => i.id === r.ingredientId)?.unit ?? ''} ${ingredients.find((i) => i.id === r.ingredientId)?.name ?? '?'}`).join(', ') : '—'}</td>
                  <td className="px-3 py-2.5 text-center"><Switch checked={o.enabled} onChange={(v) => updateOption(g.id, o.id, { enabled: v })} label={`${o.name} enabled`} /></td>
                  <td className="px-3 py-2.5 text-center"><Switch checked={o.inStock} onChange={(v) => { updateOption(g.id, o.id, { inStock: v }); if (!v) toast(`${o.name} marked out of stock`, 'warn') }} label={`${o.name} in stock`} /></td>
                  <td className="px-5 py-2.5 text-right"><div className="flex justify-end gap-1"><Button size="xs" variant="secondary" onClick={() => { setOptEdit({ groupId: g.id, isNew: false, opt: o }); setErr('') }}>Edit</Button><button aria-label={`Delete ${o.name}`} onClick={() => { deleteOption(g.id, o.id); toast('Option deleted', 'warn') }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div></td>
                </tr>))}
                {g.options.length === 0 && <tr><td colSpan={6} className="px-5 py-6 text-center text-muted">No options yet.</td></tr>}</tbody></table></div>
          </Card>
        ))}
      </div>

      <Modal open={!!groupEdit} onClose={() => setGroupEdit(null)} title={groupEdit && groups.some((g) => g.id === groupEdit.id) ? 'Edit group rules' : 'Add group'} width="max-w-md" footer={<><Button variant="secondary" onClick={() => setGroupEdit(null)}>Cancel</Button><Button onClick={saveG}>Save</Button></>}>
        {groupEdit && <div className="space-y-3">
          <Field label="Group name"><Input value={groupEdit.name} onChange={(e) => setGroupEdit({ ...groupEdit, name: e.target.value })} /></Field>
          <Field label="Selection type"><Select value={groupEdit.type} onChange={(e) => setGroupEdit({ ...groupEdit, type: e.target.value as 'single' | 'multiple' })}><option value="single">Single selection</option><option value="multiple">Multiple selection</option></Select></Field>
          <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={groupEdit.required} onChange={(v) => setGroupEdit({ ...groupEdit, required: v, min: v ? Math.max(1, groupEdit.min) : groupEdit.min })} /> Required</label>
          {groupEdit.type === 'multiple' && <div className="grid grid-cols-2 gap-3"><Field label="Minimum selections"><Input type="number" min={0} value={groupEdit.min} onChange={(e) => setGroupEdit({ ...groupEdit, min: Math.max(0, Number(e.target.value)) })} /></Field><Field label="Maximum selections"><Input type="number" min={1} value={groupEdit.max} onChange={(e) => setGroupEdit({ ...groupEdit, max: Math.max(1, Number(e.target.value)) })} /></Field></div>}
          {groupEdit.builder === 'pizza' && <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={!!groupEdit.halfable} onChange={(v) => setGroupEdit({ ...groupEdit, halfable: v })} /> Allow different choices per half</label>}
          {err && <p className="text-sm font-medium text-bad">{err}</p>}
        </div>}
      </Modal>

      <Modal open={!!optEdit} onClose={() => setOptEdit(null)} title={optEdit?.isNew ? 'Add option' : 'Edit option'} width="max-w-lg" footer={<><Button variant="secondary" onClick={() => setOptEdit(null)}>Cancel</Button><Button onClick={saveO}>Save</Button></>}>
        {optEdit && <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3"><Field label="Name"><Input value={optEdit.opt.name} onChange={(e) => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, name: e.target.value } })} /></Field><Field label="Price (PKR)"><Input type="number" min={0} value={optEdit.opt.price} onChange={(e) => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, price: Number(e.target.value) } })} /></Field></div>
          <Field label="Preview key" hint="Matches a visual in the live preview (e.g. mushroom, cheddar). Leave blank for no on-plate visual."><Input value={optEdit.opt.visual ?? ''} onChange={(e) => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, visual: e.target.value } })} /></Field>
          <div>
            <div className="mb-2 flex items-center justify-between"><span className="text-xs font-semibold text-[#555]">Recipe consumption per unit</span><Button size="xs" variant="soft" onClick={() => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, recipe: [...optEdit.opt.recipe, { ingredientId: ingredients[0]?.id ?? '', qty: 0.05 }] } })}><Plus size={12} /> Line</Button></div>
            <div className="space-y-2">{optEdit.opt.recipe.map((r, i) => (
              <div key={i} className="flex gap-2"><Select value={r.ingredientId} onChange={(e) => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, recipe: optEdit.opt.recipe.map((x, k) => (k === i ? { ...x, ingredientId: e.target.value } : x)) } })}>{ingredients.map((g) => <option key={g.id} value={g.id}>{g.name} ({g.unit})</option>)}</Select>
                <Input type="number" step="0.01" min={0} value={r.qty} onChange={(e) => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, recipe: optEdit.opt.recipe.map((x, k) => (k === i ? { ...x, qty: Number(e.target.value) } : x)) } })} className="w-24" aria-label="Quantity" />
                <button aria-label="Remove" onClick={() => setOptEdit({ ...optEdit, opt: { ...optEdit.opt, recipe: optEdit.opt.recipe.filter((_, k) => k !== i) } })} className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={15} /></button></div>))}
              {optEdit.opt.recipe.length === 0 && <p className="text-xs text-muted">No stock is deducted for this option.</p>}</div>
          </div>
          {err && <p className="text-sm font-medium text-bad">{err}</p>}
        </div>}
      </Modal>
    </div>
  )
}
