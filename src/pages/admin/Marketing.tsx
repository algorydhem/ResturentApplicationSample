import { useState } from 'react'
import { Plus, Star, Tag } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Banner, Coupon } from '@/types'
import { Badge, Button, Card, CardHeader, DataTable, Field, Input, PageHeader, Select, Switch, Tabs } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { SmartImage } from '@/components/common/SmartImage'
import { fmtDate, money, uid } from '@/utils/format'

type Tab = 'coupons' | 'banners' | 'featured' | 'reviews'

export default function Marketing() {
  const coupons = useStore((s) => s.coupons)
  const banners = useStore((s) => s.banners)
  const products = useStore((s) => s.products)
  const reviews = useStore((s) => s.reviews)
  const saveCoupon = useStore((s) => s.saveCoupon)
  const deleteCoupon = useStore((s) => s.deleteCoupon)
  const saveBanner = useStore((s) => s.saveBanner)
  const saveProduct = useStore((s) => s.saveProduct)
  const toast = useStore((s) => s.toast)
  const [tab, setTab] = useState<Tab>('coupons')
  const [cp, setCp] = useState<Coupon | null>(null)
  const [bn, setBn] = useState<Banner | null>(null)
  const [err, setErr] = useState('')

  const submitCoupon = () => {
    if (!cp) return
    const code = cp.code.trim().toUpperCase()
    if (!/^[A-Z0-9]{3,16}$/.test(code)) return setErr('Code must be 3–16 letters or digits')
    if (coupons.some((c) => c.id !== cp.id && c.code === code)) return setErr('That code already exists')
    if (cp.type === 'percent' && (cp.value <= 0 || cp.value > 100)) return setErr('Percent must be between 1 and 100')
    if (cp.type === 'flat' && cp.value <= 0) return setErr('Flat discount must be above zero')
    saveCoupon({ ...cp, code }); setCp(null); setErr(''); toast('Coupon saved')
  }
  const submitBanner = () => {
    if (!bn) return
    if (bn.title.trim().length < 3) return setErr('Enter a banner title')
    saveBanner(bn); setBn(null); setErr(''); toast('Banner saved')
  }
  const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0

  return (
    <div>
      <PageHeader title="Marketing" subtitle="Coupons, banners, featured dishes and customer reviews — changes appear on the storefront immediately." />
      <Tabs<Tab> className="mb-4" value={tab} onChange={setTab} tabs={[{ id: 'coupons', label: 'Coupons', count: coupons.length }, { id: 'banners', label: 'Promo banners', count: banners.length }, { id: 'featured', label: 'Featured products' }, { id: 'reviews', label: 'Reviews', count: reviews.length }]} />

      {tab === 'coupons' && (<>
        <div className="mb-3 flex justify-end"><Button onClick={() => { setCp({ id: uid('cp'), code: '', description: '', type: 'percent', value: 10, minOrder: 500, active: true, expires: new Date(Date.now() + 90 * 86400000).toISOString().slice(0, 10), used: 0 }); setErr('') }}><Plus size={16} /> New coupon</Button></div>
        <Card><DataTable rowKey={(c) => c.id} rows={coupons} columns={[
          { key: 'c', header: 'Code', render: (c) => <span className="inline-flex items-center gap-2 font-bold tracking-wide text-brand"><Tag size={14} />{c.code}</span> },
          { key: 'd', header: 'Offer', render: (c) => <div className="text-[13px]">{c.description}<div className="text-[11px] text-muted">{c.type === 'percent' ? `${c.value}% off` : c.type === 'flat' ? `${money(c.value)} off` : 'Free delivery'} · min {money(c.minOrder)}</div></div> },
          { key: 'e', header: 'Expires', render: (c) => <span className="text-[13px] text-muted">{fmtDate(c.expires)}</span> },
          { key: 'u', header: 'Used', render: (c) => c.used },
          { key: 'a', header: 'Active', render: (c) => <Switch checked={c.active} onChange={(v) => { saveCoupon({ ...c, active: v }); toast(`${c.code} ${v ? 'activated' : 'deactivated'}`) }} label={`${c.code} active`} /> },
          { key: 'x', header: '', align: 'right', render: (c) => <div className="flex justify-end gap-1"><Button size="xs" variant="secondary" onClick={() => { setCp(c); setErr('') }}>Edit</Button><Button size="xs" variant="danger" onClick={() => { deleteCoupon(c.id); toast('Coupon deleted', 'warn') }}>Delete</Button></div> },
        ]} /></Card></>)}

      {tab === 'banners' && (<>
        <div className="mb-3 flex justify-end"><Button onClick={() => { setBn({ id: uid('bn'), title: '', subtitle: '', active: true }); setErr('') }}><Plus size={16} /> New banner</Button></div>
        <div className="grid gap-4 md:grid-cols-2">{banners.map((b) => (
          <Card key={b.id} className="p-5"><div className="rounded-xl bg-gradient-to-r from-brand to-brand-2 p-4 text-white"><div className="font-display font-semibold">{b.title}</div><div className="text-sm text-white/85">{b.subtitle}</div></div>
            <div className="mt-3 flex items-center justify-between"><label className="flex items-center gap-2 text-sm font-medium"><Switch checked={b.active} onChange={(v) => saveBanner({ ...b, active: v })} label={`${b.title} active`} /> {b.active ? 'Live on storefront' : 'Hidden'}</label><Button size="xs" variant="secondary" onClick={() => { setBn(b); setErr('') }}>Edit</Button></div></Card>))}</div></>)}

      {tab === 'featured' && (
        <Card><DataTable rowKey={(p) => p.id} rows={products} columns={[
          { key: 'p', header: 'Product', render: (p) => <div className="flex items-center gap-3"><SmartImage src={p.image} alt={p.name} className="h-10 w-10 rounded-lg" /><b>{p.name}</b></div> },
          { key: 'f', header: 'Featured', render: (p) => <Switch checked={p.featured} onChange={(v) => { saveProduct({ ...p, featured: v }); toast(`${p.name} ${v ? 'featured' : 'removed from featured'}`) }} label={`${p.name} featured`} /> },
          { key: 'b', header: 'Best seller', render: (p) => <Switch checked={p.bestSeller} onChange={(v) => { saveProduct({ ...p, bestSeller: v }); toast(`${p.name} ${v ? 'marked best seller' : 'unmarked'}`) }} label={`${p.name} best seller`} /> },
        ]} /></Card>
      )}

      {tab === 'reviews' && (
        <Card><CardHeader title="Customer reviews" subtitle={`${reviews.length} reviews · average ${avg.toFixed(1)} / 5`} />
          <ul className="divide-y divide-line">{reviews.map((r) => <li key={r.id} className="flex gap-4 px-5 py-4"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-peach font-bold text-brand">{r.name[0]}</span><div><div className="flex items-center gap-2"><b className="text-sm">{r.name}</b><span className="flex">{Array.from({ length: r.rating }).map((_, i) => <Star key={i} size={12} className="fill-warn text-warn" />)}</span><Badge tone="gray">{r.date}</Badge></div><p className="mt-1 text-sm text-[#555]">{r.text}</p></div></li>)}</ul></Card>
      )}

      <Modal open={!!cp} onClose={() => setCp(null)} title={cp && coupons.some((c) => c.id === cp.id) ? 'Edit coupon' : 'New coupon'} footer={<><Button variant="secondary" onClick={() => setCp(null)}>Cancel</Button><Button onClick={submitCoupon}>Save</Button></>}>
        {cp && <div className="grid gap-3 sm:grid-cols-2"><Field label="Code"><Input value={cp.code} onChange={(e) => setCp({ ...cp, code: e.target.value.toUpperCase() })} /></Field><Field label="Type"><Select value={cp.type} onChange={(e) => setCp({ ...cp, type: e.target.value as Coupon['type'] })}><option value="percent">Percent off</option><option value="flat">Flat amount off</option><option value="freedelivery">Free delivery</option></Select></Field>
          <Field label="Description" className="sm:col-span-2"><Input value={cp.description} onChange={(e) => setCp({ ...cp, description: e.target.value })} /></Field>
          {cp.type !== 'freedelivery' && <Field label={cp.type === 'percent' ? 'Percent (%)' : 'Amount (PKR)'}><Input type="number" min={0} value={cp.value} onChange={(e) => setCp({ ...cp, value: Number(e.target.value) })} /></Field>}
          {cp.type === 'percent' && <Field label="Max discount (PKR)"><Input type="number" min={0} value={cp.maxDiscount ?? ''} onChange={(e) => setCp({ ...cp, maxDiscount: e.target.value ? Number(e.target.value) : undefined })} /></Field>}
          <Field label="Minimum order (PKR)"><Input type="number" min={0} value={cp.minOrder} onChange={(e) => setCp({ ...cp, minOrder: Number(e.target.value) })} /></Field><Field label="Expires"><Input type="date" value={cp.expires} onChange={(e) => setCp({ ...cp, expires: e.target.value })} /></Field>
          <label className="flex items-center gap-2 text-sm font-medium"><Switch checked={cp.active} onChange={(v) => setCp({ ...cp, active: v })} /> Active</label>{err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}</div>}
      </Modal>
      <Modal open={!!bn} onClose={() => setBn(null)} title="Promo banner" width="max-w-md" footer={<><Button variant="secondary" onClick={() => setBn(null)}>Cancel</Button><Button onClick={submitBanner}>Save</Button></>}>
        {bn && <div className="space-y-3"><Field label="Title"><Input value={bn.title} onChange={(e) => setBn({ ...bn, title: e.target.value })} /></Field><Field label="Subtitle"><Input value={bn.subtitle} onChange={(e) => setBn({ ...bn, subtitle: e.target.value })} /></Field>{err && <p className="text-sm font-medium text-bad">{err}</p>}</div>}
      </Modal>
    </div>
  )
}
