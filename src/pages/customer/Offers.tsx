import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check, Copy, Tag } from 'lucide-react'
import { useStore } from '@/context/store'
import { Badge, Button } from '@/components/common/ui'
import { fmtDate, money } from '@/utils/format'

export default function Offers() {
  const coupons = useStore((s) => s.coupons)
  const banners = useStore((s) => s.banners).filter((b) => b.active)
  const products = useStore((s) => s.products).filter((p) => p.bestSeller).slice(0, 4)
  const toast = useStore((s) => s.toast)
  const [copied, setCopied] = useState('')

  const copy = async (code: string) => {
    try { await navigator.clipboard.writeText(code) } catch { /* clipboard may be blocked; still show feedback */ }
    setCopied(code)
    toast(`${code} copied`)
    setTimeout(() => setCopied(''), 1800)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <h1 className="font-display text-3xl font-semibold">Offers &amp; Coupons</h1>
      <p className="mb-6 text-sm text-muted">Copy a code and paste it into your cart.</p>
      <div className="mb-8 grid gap-4 md:grid-cols-2">
        {banners.map((b) => (
          <div key={b.id} className="rounded-2xl bg-gradient-to-r from-brand to-brand-2 p-6 text-white">
            <div className="font-display text-xl font-semibold">{b.title}</div>
            <div className="mt-1 text-sm text-white/85">{b.subtitle}</div>
          </div>
        ))}
      </div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {coupons.map((c) => {
          const expired = !c.active || new Date(c.expires).getTime() < Date.now()
          return (
            <div key={c.id} className={`relative rounded-2xl border border-dashed bg-white p-5 ${expired ? 'border-line opacity-60' : 'border-brand'}`}>
              <div className="flex items-center justify-between"><Tag size={20} className="text-brand" /><Badge tone={expired ? 'gray' : 'green'}>{expired ? 'Expired' : 'Active'}</Badge></div>
              <div className="mt-3 font-display text-2xl font-bold tracking-wide text-brand">{c.code}</div>
              <p className="mt-1 text-sm text-[#555]">{c.description}</p>
              <p className="mt-2 text-xs text-muted">Min order {money(c.minOrder)} · Valid till {fmtDate(c.expires)}</p>
              <Button size="sm" variant={copied === c.code ? 'success' : 'secondary'} className="mt-4" disabled={expired} onClick={() => copy(c.code)}>{copied === c.code ? <><Check size={14} /> Copied</> : <><Copy size={14} /> Copy code</>}</Button>
            </div>
          )
        })}
      </div>
      <div className="mt-10 rounded-3xl bg-peach p-6 text-center">
        <h2 className="font-display text-xl font-semibold">Ready to use a code?</h2>
        <p className="mt-1 text-sm text-[#555]">Our best sellers: {products.map((p) => p.name).join(' · ')}</p>
        <Link to="/menu" className="mt-4 inline-block"><Button>Start ordering</Button></Link>
      </div>
    </div>
  )
}
