import { useState } from 'react'
import { ArrowRight, LockKeyhole, Store, UserRound } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { Button, Input } from '@/components/common/ui'
import { useStore } from '@/context/store'
import { ROLE_LABEL, homeFor } from '@/features/permissions'
import type { Role } from '@/types'

const DEMO_PASSWORD = 'dineflow123'
const ACCOUNTS: { id: string; name: string; email: string; role: Role }[] = [
  { id: 'st-1', name: 'Ahmed Raza', email: 'ahmed@dineflowbistro.pk', role: 'owner' },
  { id: 'st-2', name: 'Sana Malik', email: 'sana@dineflowbistro.pk', role: 'manager' },
  { id: 'st-3', name: 'Bilal Hussain', email: 'bilal@dineflowbistro.pk', role: 'cashier' },
  { id: 'st-4', name: 'Chef Imran Qureshi', email: 'imran@dineflowbistro.pk', role: 'kitchen' },
  { id: 'st-5', name: 'Hamza Tariq', email: 'hamza@dineflowbistro.pk', role: 'waiter' },
  { id: 'st-7', name: 'Ayesha Noor', email: 'ayesha@dineflowbistro.pk', role: 'waiter' },
  { id: 'st-6', name: 'Usman Ghani', email: 'usman@dineflowbistro.pk', role: 'rider' },
]

export default function Login() {
  const setRole = useStore((s) => s.setRole)
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const signIn = (event: React.FormEvent) => {
    event.preventDefault()
    const account = ACCOUNTS.find((item) => item.email.toLowerCase() === email.trim().toLowerCase())
    if (!account || password !== DEMO_PASSWORD) {
      setError('Name/email ya password theek nahi. Neeche diye gaye demo login details use karein.')
      return
    }
    setRole(account.role)
    sessionStorage.setItem('dineflow-demo-auth', 'signed-in')
    sessionStorage.setItem('dineflow-demo-staff-id', account.id)
    navigate(`/admin/${homeFor(account.role)}`, { replace: true })
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#fbf7f3] px-4 py-8">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-3xl border border-line bg-white shadow-pop md:grid-cols-[1fr_1fr]">
        <section className="p-7 sm:p-10">
          <div className="mb-8 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-2xl bg-peach text-brand"><Store /></span><div><div className="font-display text-xl font-bold">DineFlow</div><div className="text-xs text-muted">Staff portal · demo login</div></div></div>
          <h1 className="font-display text-2xl font-bold">Sign in</h1>
          <p className="mt-1 text-sm text-muted">Apne staff demo account se portal open karein.</p>
          <form onSubmit={signIn} className="mt-6 space-y-4">
            <label className="block text-xs font-semibold text-[#555]">Name / email<div className="relative mt-1.5"><UserRound size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><Input autoComplete="username" className="pl-9" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ahmed@dineflowbistro.pk" /></div></label>
            <label className="block text-xs font-semibold text-[#555]">Password<div className="relative mt-1.5"><LockKeyhole size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><Input type="password" autoComplete="current-password" className="pl-9" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Demo password" /></div></label>
            {error && <p role="alert" className="rounded-lg bg-[#fbe6e6] px-3 py-2 text-xs text-bad">{error}</p>}
            <Button type="submit" className="w-full">Sign in <ArrowRight size={16} /></Button>
          </form>
          <p className="mt-4 text-[11px] leading-relaxed text-muted">Demo login interface hai. Is se real account authentication ya production security provide nahi hoti.</p>
        </section>
        <aside className="border-t border-line bg-[#fffaf5] p-7 sm:p-10 md:border-l md:border-t-0">
          <h2 className="font-display text-lg font-bold">Demo names & passwords</h2>
          <p className="mb-4 mt-1 text-xs text-muted">Har account ka demo password: <b className="text-ink">{DEMO_PASSWORD}</b></p>
          <div className="space-y-2">{ACCOUNTS.map((account) => <button key={account.id} type="button" onClick={() => { setEmail(account.email); setPassword(DEMO_PASSWORD); setError('') }} className="flex w-full items-center justify-between gap-3 rounded-xl border border-line bg-white px-3 py-2.5 text-left hover:border-brand"><span className="min-w-0"><span className="block truncate text-[13px] font-semibold">{account.name}</span><span className="block truncate text-[11px] text-muted">{account.email}</span></span><span className="shrink-0 rounded-full bg-peach px-2 py-1 text-[10px] font-semibold text-brand-dark">{ROLE_LABEL[account.role]}</span></button>)}</div>
        </aside>
      </div>
    </main>
  )
}
