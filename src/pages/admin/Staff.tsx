import { useState } from 'react'
import { Plus, ShieldCheck } from 'lucide-react'
import { useStore } from '@/context/store'
import type { Role, Staff as StaffT } from '@/types'
import { ACCESS, ROLE_LABEL } from '@/features/permissions'
import { Badge, Button, Card, CardHeader, DataTable, Field, Input, PageHeader, Select, Switch } from '@/components/common/ui'
import { Modal } from '@/components/common/Modal'
import { fmtDate, minutesSince, money, uid } from '@/utils/format'

const ROLES: Role[] = ['owner', 'manager', 'cashier', 'kitchen', 'waiter', 'rider']

export default function Staff() {
  const staff = useStore((s) => s.staff)
  const activity = useStore((s) => s.activity)
  const save = useStore((s) => s.saveStaff)
  const log = useStore((s) => s.log)
  const toast = useStore((s) => s.toast)
  const [edit, setEdit] = useState<StaffT | null>(null)
  const [err, setErr] = useState('')

  const submit = () => {
    if (!edit) return
    if (edit.name.trim().length < 2) return setErr('Enter the staff name')
    if (!/^\S+@\S+\.\S+$/.test(edit.email)) return setErr('Enter a valid email')
    if (edit.role === 'owner' && staff.some((s) => s.role === 'owner' && s.id !== edit.id && s.active)) return setErr('There is already an active owner')
    const isNew = !staff.some((s) => s.id === edit.id)
    save(edit); log(`${isNew ? 'Staff added' : 'Staff updated'}: ${edit.name} (${ROLE_LABEL[edit.role]})`, 'staff')
    setEdit(null); setErr(''); toast('Staff saved')
  }
  const toggle = (s: StaffT, v: boolean) => {
    if (s.role === 'owner' && !v) return toast('The owner account cannot be deactivated', 'warn')
    save({ ...s, active: v }); log(`${s.name} ${v ? 'activated' : 'deactivated'}`, 'staff'); toast(`${s.name} ${v ? 'activated' : 'deactivated'}`, v ? 'ok' : 'warn')
  }

  return (
    <div>
      <PageHeader title="Staff" subtitle={`${staff.filter((s) => s.active).length} active of ${staff.length}`} actions={<Button onClick={() => { setEdit({ id: uid('st'), name: '', role: 'waiter', phone: '', email: '', shift: 'Evening', active: true, salary: 40000, joined: new Date().toISOString().slice(0, 10) }); setErr('') }}><Plus size={16} /> Add staff</Button>} />
      <Card><DataTable rowKey={(s) => s.id} rows={staff} columns={[
        { key: 'n', header: 'Employee', render: (s) => <div className="flex items-center gap-3"><span className="grid h-9 w-9 place-items-center rounded-full bg-peach font-bold text-brand">{s.name[0]}</span><div><div className="font-semibold">{s.name}</div><div className="text-[11px] text-muted">{s.email}</div></div></div> },
        { key: 'r', header: 'Role', render: (s) => <Badge tone={s.role === 'owner' ? 'orange' : 'gray'}>{ROLE_LABEL[s.role]}</Badge> },
        { key: 'sh', header: 'Shift', render: (s) => s.shift },
        { key: 'p', header: 'Phone', render: (s) => <span className="text-[13px] text-muted">{s.phone}</span> },
        { key: 'sa', header: 'Salary / mo', render: (s) => s.salary ? money(s.salary) : '—' },
        { key: 'j', header: 'Joined', render: (s) => <span className="text-[13px] text-muted">{fmtDate(s.joined)}</span> },
        { key: 'ac', header: 'Active', render: (s) => <Switch checked={s.active} onChange={(v) => toggle(s, v)} label={`${s.name} active`} /> },
        { key: 'e', header: '', align: 'right', render: (s) => <Button size="xs" variant="secondary" onClick={() => { setEdit(s); setErr('') }}>Edit</Button> },
      ]} /></Card>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <Card><CardHeader title="Role permissions" subtitle="Demo only — enforced in the interface via the role switcher in the top bar" />
          <div className="overflow-x-auto px-3 pb-4"><table className="w-full min-w-[520px] text-center text-[12px]"><thead><tr className="text-muted"><th className="px-2 py-2 text-left font-semibold">Module</th>{ROLES.map((r) => <th key={r} className="px-2 py-2 font-semibold">{ROLE_LABEL[r].replace(' Staff', '').replace('Delivery ', '')}</th>)}</tr></thead>
            <tbody>{Object.entries(ACCESS).map(([m, roles]) => <tr key={m} className="border-t border-line/70"><td className="px-2 py-1.5 text-left font-medium capitalize">{m}</td>{ROLES.map((r) => <td key={r} className="px-2 py-1.5">{roles.includes(r) ? <ShieldCheck size={14} className="mx-auto text-ok" /> : <span className="text-[#ccc]">—</span>}</td>)}</tr>)}</tbody></table></div>
        </Card>
        <Card><CardHeader title="Staff activity" subtitle="Recent actions across the system" />
          <ul className="scroll-thin max-h-[380px] space-y-3 overflow-y-auto px-5 pb-5">{activity.slice(0, 20).map((a) => <li key={a.id} className="flex gap-3 text-[13px]"><span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-brand" /><div><div>{a.text}</div><div className="text-[11px] text-muted">{minutesSince(a.at)} min ago · {a.kind}</div></div></li>)}</ul>
        </Card>
      </div>

      <Modal open={!!edit} onClose={() => setEdit(null)} title={edit && staff.some((s) => s.id === edit.id) ? 'Edit staff profile' : 'Add staff'} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={submit}>Save</Button></>}>
        {edit && <div className="grid gap-3 sm:grid-cols-2"><Field label="Full name"><Input value={edit.name} onChange={(e) => setEdit({ ...edit, name: e.target.value })} /></Field>
          <Field label="Role"><Select value={edit.role} onChange={(e) => setEdit({ ...edit, role: e.target.value as Role })}>{ROLES.map((r) => <option key={r} value={r}>{ROLE_LABEL[r]}</option>)}</Select></Field>
          <Field label="Email"><Input value={edit.email} onChange={(e) => setEdit({ ...edit, email: e.target.value })} /></Field><Field label="Phone"><Input value={edit.phone} onChange={(e) => setEdit({ ...edit, phone: e.target.value })} /></Field>
          <Field label="Shift"><Select value={edit.shift} onChange={(e) => setEdit({ ...edit, shift: e.target.value as StaffT['shift'] })}>{['Morning', 'Evening', 'Night'].map((s) => <option key={s}>{s}</option>)}</Select></Field>
          <Field label="Monthly salary (PKR)"><Input type="number" min={0} value={edit.salary} onChange={(e) => setEdit({ ...edit, salary: Number(e.target.value) })} /></Field>
          <label className="flex items-center gap-2 text-sm font-medium sm:col-span-2"><Switch checked={edit.active} onChange={(v) => setEdit({ ...edit, active: v })} /> Active</label>{err && <p className="text-sm font-medium text-bad sm:col-span-2">{err}</p>}</div>}
      </Modal>
    </div>
  )
}
