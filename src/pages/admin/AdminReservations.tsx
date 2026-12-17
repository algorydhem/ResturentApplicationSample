import { useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Reservation } from '@/types'
import { Badge, Button, Card, DataTable, Field, Input, PageHeader, Select, Textarea } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { dayKey, uid } from '@/utils/format'

const tone = (s: Reservation['status']) => ({ pending: 'yellow', confirmed: 'blue', seated: 'orange', completed: 'green', cancelled: 'red' } as const)[s]

export default function AdminReservations() {
  const reservations = useStore((s) => s.reservations)
  const tables = useStore((s) => s.tables)
  const save = useStore((s) => s.saveReservation)
  const setStatus = useStore((s) => s.setReservationStatus)
  const del = useStore((s) => s.deleteReservation)
  const toast = useStore((s) => s.toast)
  const blank = (): Reservation => ({ id: uid('rs'), name: '', phone: '', date: dayKey(new Date()), time: '20:00', guests: 2, tableId: tables[0]?.id ?? '', status: 'confirmed' })
  const [edit, setEdit] = useState<Reservation | null>(null)
  const [error, setError] = useState('')

  const rows = [...reservations].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))

  const submit = () => {
    if (!edit) return
    const t = tables.find((x) => x.id === edit.tableId)
    if (edit.name.trim().length < 2) return setError('Enter the guest name')
    if (!/^[0-9+\-\s]{10,16}$/.test(edit.phone.trim())) return setError('Enter a valid phone number')
    if (!t) return setError('Choose a table')
    if (t.capacity < edit.guests) return setError(`Table ${t.number} seats only ${t.capacity}`)
    const clash = reservations.find((r) => r.id !== edit.id && r.tableId === edit.tableId && r.date === edit.date && r.time === edit.time && !['cancelled', 'completed'].includes(r.status))
    if (clash && !['cancelled', 'completed'].includes(edit.status)) return setError(`Table ${t.number} is already booked at that time (${clash.name})`)
    save(edit); setEdit(null); setError(''); toast('Reservation saved')
  }

  return (
    <div>
      <PageHeader title="Reservations" subtitle={`${reservations.filter((r) => !['cancelled', 'completed'].includes(r.status)).length} upcoming`} actions={<Button onClick={() => { setEdit(blank()); setError('') }}><Plus size={16} /> New reservation</Button>} />
      <Card>
        <DataTable rowKey={(r) => r.id} rows={rows} empty="No reservations yet." columns={[
          { key: 'n', header: 'Guest', render: (r) => <div><div className="font-semibold">{r.name}</div><div className="text-[11px] text-muted">{r.phone}</div></div> },
          { key: 'd', header: 'Date & time', render: (r) => `${r.date} · ${r.time}` },
          { key: 'g', header: 'Guests', render: (r) => r.guests },
          { key: 't', header: 'Table', render: (r) => `T${tables.find((t) => t.id === r.tableId)?.number ?? '?'}` },
          { key: 'notes', header: 'Notes', render: (r) => <span className="text-muted">{r.notes ?? '—'}</span> },
          { key: 's', header: 'Status', render: (r) => <Select value={r.status} onChange={(e) => { setStatus(r.id, e.target.value as Reservation['status']); toast(`Reservation ${e.target.value}`) }} className="h-8 w-[130px] text-xs" aria-label="Booking status">{(['pending', 'confirmed', 'seated', 'completed', 'cancelled'] as const).map((s) => <option key={s}>{s}</option>)}</Select> },
          { key: 'b', header: '', render: (r) => <Badge tone={tone(r.status)}>{r.status}</Badge> },
          { key: 'a', header: '', align: 'right', render: (r) => <div className="flex justify-end gap-1"><Button size="xs" variant="secondary" onClick={() => { setEdit(r); setError('') }}>Edit</Button><button aria-label="Delete reservation" onClick={() => { del(r.id); toast('Reservation deleted', 'warn') }} className="grid h-7 w-7 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={14} /></button></div> },
        ]} />
      </Card>
      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && reservations.some((r) => r.id === edit.id) ? 'Edit reservation' : 'New reservation'} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        {edit && (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Guest name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
            <Field label="Phone"><Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
            <Field label="Date"><Input type="date" value={edit.date} onChange={(e) => setEdit({ ...edit, date: e.target.value })} /></Field>
            <Field label="Time"><Input type="time" value={edit.time} onChange={(e) => setEdit({ ...edit, time: e.target.value })} /></Field>
            <Field label="Guests"><Input type="number" min={1} max={20} value={edit.guests} onChange={(e) => setEdit({ ...edit, guests: Math.max(1, Number(e.target.value)) })} /></Field>
            <Field label="Table"><Select value={edit.tableId} onChange={(e) => setEdit({ ...edit, tableId: e.target.value })}>{tables.filter((t) => !t.mergedInto).map((t) => <option key={t.id} value={t.id}>Table {t.number} (seats {t.capacity})</option>)}</Select></Field>
            <Field label="Status" className="sm:col-span-2"><Select value={edit.status} onChange={(e) => setEdit({ ...edit, status: e.target.value as Reservation['status'] })}>{(['pending', 'confirmed', 'seated', 'completed', 'cancelled'] as const).map((s) => <option key={s}>{s}</option>)}</Select></Field>
            <Field label="Notes" className="sm:col-span-2"><Textarea value={edit.notes ?? ''} onChange={(e) => setEdit({ ...edit, notes: e.target.value })} className="min-h-[60px]" /></Field>
            {error && <p className="text-sm font-medium text-bad sm:col-span-2">{error}</p>}
          </div>
        )}
      </Modal>
    </div>
  )
}
