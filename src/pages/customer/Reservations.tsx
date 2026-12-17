import { useState } from 'react'
import { CalendarCheck, CheckCircle2 } from 'lucide-react'
import { useStore } from '@/context/store'
import { Button, Card, Field, Input, Select, Textarea } from '@/components/common/ui'
import { dayKey, uid } from '@/utils/format'

const SLOTS = ['12:00', '13:00', '14:00', '15:00', '18:00', '19:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00', '23:00']

export default function Reservations() {
  const tables = useStore((s) => s.tables)
  const reservations = useStore((s) => s.reservations)
  const save = useStore((s) => s.saveReservation)
  const toast = useStore((s) => s.toast)

  const today = dayKey(new Date())
  const [f, setF] = useState({ name: '', phone: '', date: today, time: '20:00', guests: 2, notes: '' })
  const [err, setErr] = useState<Record<string, string>>({})
  const [done, setDone] = useState<string | null>(null)

  // A table is free if it fits the party and has no active reservation within the same slot.
  const taken = new Set(reservations.filter((r) => r.date === f.date && r.time === f.time && r.status !== 'cancelled' && r.status !== 'completed').map((r) => r.tableId))
  const candidates = tables.filter((t) => t.capacity >= f.guests && !t.mergedInto && !taken.has(t.id) && !(f.date === today && ['occupied', 'cleaning'].includes(t.status) && f.time <= '16:00')).sort((a, b) => a.capacity - b.capacity)

  const submit = (e: React.FormEvent) => {
    e.preventDefault()
    const x: Record<string, string> = {}
    if (f.name.trim().length < 2) x.name = 'Enter your name'
    if (!/^[0-9+\-\s]{10,16}$/.test(f.phone.trim())) x.phone = 'Enter a valid phone number'
    if (f.date < today) x.date = 'Pick today or a future date'
    if (!candidates.length) x.table = 'No table is free for that party size and time — try another slot.'
    setErr(x)
    if (Object.keys(x).length) return
    const table = candidates[0]
    save({ id: uid('rs'), name: f.name.trim(), phone: f.phone.trim(), date: f.date, time: f.time, guests: f.guests, tableId: table.id, status: 'pending', notes: f.notes.trim() || undefined })
    setDone(`Table ${table.number} · ${f.date} at ${f.time}`)
    toast('Reservation request sent')
  }

  if (done)
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-[#e3f6ed] text-ok"><CheckCircle2 size={44} /></div>
        <h1 className="mt-5 font-display text-3xl font-bold">You're on the list!</h1>
        <p className="mt-2 text-[#555]">{done}. Our team will confirm your booking shortly.</p>
        <Button className="mt-6" onClick={() => { setDone(null); setF({ ...f, name: '', phone: '', notes: '' }) }}>Make another booking</Button>
      </div>
    )

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex items-center gap-3"><span className="grid h-12 w-12 place-items-center rounded-xl bg-peach text-brand"><CalendarCheck /></span><div><h1 className="font-display text-3xl font-semibold">Reserve a table</h1><p className="text-sm text-muted">We'll hold the best-fitting table for your party.</p></div></div>
      <Card className="p-6">
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
          <Field label="Your name"><Input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} />{err.name && <p className="mt-1 text-xs text-bad">{err.name}</p>}</Field>
          <Field label="Phone"><Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} placeholder="0300-1234567" />{err.phone && <p className="mt-1 text-xs text-bad">{err.phone}</p>}</Field>
          <Field label="Date"><Input type="date" min={today} value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />{err.date && <p className="mt-1 text-xs text-bad">{err.date}</p>}</Field>
          <Field label="Time"><Select value={f.time} onChange={(e) => setF({ ...f, time: e.target.value })}>{SLOTS.map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Guests"><Select value={f.guests} onChange={(e) => setF({ ...f, guests: Number(e.target.value) })}>{[1, 2, 3, 4, 5, 6, 7, 8].map((n) => <option key={n} value={n}>{n} {n === 1 ? 'guest' : 'guests'}</option>)}</Select></Field>
          <div className="flex items-end text-sm"><span className={candidates.length ? 'font-semibold text-ok' : 'font-semibold text-bad'}>{candidates.length ? `${candidates.length} table${candidates.length > 1 ? 's' : ''} available` : 'Fully booked for this slot'}</span></div>
          <Field label="Special requests" className="sm:col-span-2"><Textarea value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} placeholder="Birthday, high chair, window seat…" className="min-h-[70px]" /></Field>
          {err.table && <p className="text-sm font-medium text-bad sm:col-span-2">{err.table}</p>}
          <Button size="lg" type="submit" className="sm:col-span-2">Request reservation</Button>
        </form>
      </Card>
    </div>
  )
}
