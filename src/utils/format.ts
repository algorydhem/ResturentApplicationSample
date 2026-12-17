import { twMerge } from 'tailwind-merge'
export const money = (n: number) =>
  'Rs. ' + Math.round(n).toLocaleString('en-PK')

export const moneyShort = (n: number) => {
  const a = Math.abs(n)
  if (a >= 1_000_000) return `Rs. ${(n / 1_000_000).toFixed(2)}M`
  if (a >= 1_000) return `Rs. ${(n / 1_000).toFixed(1)}K`
  return `Rs. ${Math.round(n)}`
}

export const pad = (n: number) => String(n).padStart(2, '0')

export const dayKey = (d: Date | string) => {
  const x = typeof d === 'string' ? new Date(d) : d
  return `${x.getFullYear()}-${pad(x.getMonth() + 1)}-${pad(x.getDate())}`
}

export const fmtTime = (iso: string) =>
  new Date(iso).toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit' })

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })

export const fmtDateTime = (iso: string) => `${fmtDate(iso)}, ${fmtTime(iso)}`

export const minutesSince = (iso: string) =>
  Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000))

export const uid = (prefix = 'id') =>
  `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`

export const orderNumber = () => {
  const n = Math.floor(1000 + Math.random() * 9000)
  return `DF-${n}${String(Date.now()).slice(-3)}`
}


/** Joins class names and resolves Tailwind conflicts so later classes (e.g. h-9) reliably override earlier defaults (h-10). */
export const cx = (...c: (string | false | null | undefined)[]) => twMerge(c.filter(Boolean).join(' '))

export const titleCase = (s: string) =>
  s.replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase())
