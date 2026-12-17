import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Category } from '@/types'
import { Button, Card, DataTable, Field, Input, PageHeader } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { SmartImage } from '@/components/common/SmartImage'
import { IMG } from '@/data/images'

export default function Categories() {
  const categories = useStore((s) => s.categories)
  const products = useStore((s) => s.products)
  const save = useStore((s) => s.saveCategory)
  const del = useStore((s) => s.deleteCategory)
  const toast = useStore((s) => s.toast)
  const [edit, setEdit] = useState<Category | null>(null)
  const [err, setErr] = useState('')

  const submit = () => {
    if (!edit) return
    if (edit.name.trim().length < 2) return setErr('Enter a category name')
    save({ ...edit, id: edit.id || edit.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') })
    setEdit(null); setErr(''); toast('Category saved')
  }

  return (
    <div>
      <PageHeader title="Categories" subtitle={`${categories.length} categories`} actions={<Button onClick={() => { setEdit({ id: '', name: '', emoji: '🍽️', image: IMG.food }); setErr('') }}><Plus size={16} /> Add category</Button>} />
      <Card>
        <DataTable rowKey={(c) => c.id} rows={categories} columns={[
          { key: 'c', header: 'Category', render: (c) => <div className="flex items-center gap-3"><SmartImage src={c.image} alt={c.name} emoji={c.emoji} className="h-11 w-11 rounded-full" /><b>{c.emoji} {c.name}</b></div> },
          { key: 'n', header: 'Products', render: (c) => products.filter((p) => p.categoryId === c.id).length },
          { key: 'a', header: '', align: 'right', render: (c) => {
            const used = products.filter((p) => p.categoryId === c.id).length
            return <div className="flex justify-end gap-1"><Button size="xs" variant="secondary" onClick={() => { setEdit(c); setErr('') }}>Edit</Button>
              <button aria-label={`Delete ${c.name}`} title={used ? 'Move or delete its products first' : 'Delete'} onClick={() => { if (used) return toast(`${c.name} still has ${used} product(s). Move or delete them first.`, 'warn'); del(c.id); toast('Category deleted', 'warn') }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div>
          } },
        ]} />
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit?.id ? 'Edit category' : 'Add category'} width="max-w-sm" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        {edit && <div className="space-y-3"><Field label="Name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field><Field label="Emoji"><Input value={edit.emoji} onChange={(e) => setEdit({ ...edit, emoji: e.target.value })} /></Field><Field label="Image URL"><Input value={edit.image} onChange={(e) => setEdit({ ...edit, image: e.target.value })} /></Field>{err && <p className="text-sm font-medium text-bad">{err}</p>}</div>}
      </Modal>
    </div>
  )
}
