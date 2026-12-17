import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { Minus, Plus, Search } from 'lucide-react'
import { cx } from '@/utils/format'

/* ---------- Button ---------- */
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'soft' | 'success'
type Size = 'xs' | 'sm' | 'md' | 'lg'

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white hover:bg-brand-dark shadow-sm disabled:bg-[#f3c9a2]',
  secondary: 'bg-white text-ink border border-line hover:border-brand hover:text-brand disabled:opacity-50',
  ghost: 'bg-transparent text-ink hover:bg-gray-soft disabled:opacity-50',
  danger: 'bg-white text-bad border border-[#f2c9c9] hover:bg-[#fdf1f1] disabled:opacity-50',
  soft: 'bg-peach text-brand-dark hover:bg-peach-2 disabled:opacity-50',
  success: 'bg-ok text-white hover:brightness-95 disabled:opacity-50',
}
const sizes: Record<Size, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1 rounded-lg',
  sm: 'h-8 px-3 text-[13px] gap-1.5 rounded-lg',
  md: 'h-10 px-4 text-sm gap-2 rounded-xl',
  lg: 'h-12 px-6 text-[15px] gap-2 rounded-xl',
}

export function Button({
  variant = 'primary', size = 'md', className, children, ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return (
    <button
      {...rest}
      className={cx(
        'inline-flex items-center justify-center font-semibold whitespace-nowrap transition-colors active:scale-[.98]',
        variants[variant], sizes[size], className,
      )}
    >
      {children}
    </button>
  )
}

/* ---------- Badge ---------- */
type Tone = 'orange' | 'green' | 'yellow' | 'red' | 'gray' | 'blue'
const tones: Record<Tone, string> = {
  orange: 'bg-peach text-brand-dark',
  green: 'bg-[#e3f6ed] text-[#16744d]',
  yellow: 'bg-[#fcf2d9] text-[#946a07]',
  red: 'bg-[#fbe6e6] text-[#b02f2f]',
  gray: 'bg-gray-soft text-[#555]',
  blue: 'bg-[#e6f0fb] text-[#285f9e]',
}
export function Badge({ tone = 'gray', children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap', tones[tone], className)}>
      {children}
    </span>
  )
}

/* ---------- Card ---------- */
export function Card({ className, children, ...rest }: { className?: string; children: ReactNode } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div {...rest} className={cx('rounded-2xl border border-line bg-white shadow-card', className)}>
      {children}
    </div>
  )
}

export function CardHeader({ title, subtitle, action }: { title: string; subtitle?: string; action?: ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 px-5 pt-4 pb-3">
      <div>
        <h3 className="text-[15px] font-semibold text-ink">{title}</h3>
        {subtitle && <p className="text-xs text-muted mt-0.5">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

/* ---------- Form fields ---------- */
const fieldBase =
  'w-full rounded-xl border border-line bg-white px-3.5 text-sm text-ink placeholder:text-[#aaa] outline-none transition focus:border-brand focus:ring-4 focus:ring-peach'

export function Field({ label, hint, children, className }: { label?: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={cx('block', className)}>
      {label && <span className="mb-1.5 block text-xs font-semibold text-[#555]">{label}</span>}
      {children}
      {hint && <span className="mt-1 block text-[11px] text-muted">{hint}</span>}
    </label>
  )
}

export function Input({ className, ...rest }: InputHTMLAttributes<HTMLInputElement>) {
  return <input {...rest} className={cx(fieldBase, 'h-10', className)} />
}
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select {...rest} className={cx(fieldBase, 'h-10 pr-8', className)}>
      {children}
    </select>
  )
}
export function Textarea({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea {...rest} className={cx(fieldBase, 'py-2.5 min-h-[84px] resize-y', className)} />
}

export function SearchInput({ value, onChange, placeholder = 'Search…', className }: { value: string; onChange: (v: string) => void; placeholder?: string; className?: string }) {
  return (
    <div className={cx('relative', className)}>
      <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#9a9a9a]" />
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={cx(fieldBase, 'h-10 pl-9')}
      />
    </div>
  )
}

export function Switch({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative h-6 w-11 shrink-0 rounded-full transition-colors', checked ? 'bg-brand' : 'bg-[#d6d6d6]')}
    >
      <span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  )
}

export function Stepper({ value, onChange, min = 0, max = 99, size = 'md' }: { value: number; onChange: (v: number) => void; min?: number; max?: number; size?: 'sm' | 'md' }) {
  const b = size === 'sm' ? 'h-7 w-7' : 'h-9 w-9'
  return (
    <div className="inline-flex items-center gap-1 rounded-xl border border-line bg-white p-0.5">
      <button aria-label="Decrease" disabled={value <= min} onClick={() => onChange(value - 1)} className={cx(b, 'grid place-items-center rounded-lg text-ink hover:bg-peach hover:text-brand disabled:opacity-40')}>
        <Minus size={14} />
      </button>
      <span className="min-w-7 text-center text-sm font-semibold tabular-nums">{value}</span>
      <button aria-label="Increase" disabled={value >= max} onClick={() => onChange(value + 1)} className={cx(b, 'grid place-items-center rounded-lg text-ink hover:bg-peach hover:text-brand disabled:opacity-40')}>
        <Plus size={14} />
      </button>
    </div>
  )
}

export function Tabs<T extends string>({ tabs, value, onChange, className }: { tabs: { id: T; label: string; count?: number }[]; value: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cx('flex gap-1 overflow-x-auto scroll-thin', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cx(
            'shrink-0 rounded-full px-4 h-9 text-[13px] font-semibold transition-colors',
            value === t.id ? 'bg-brand text-white' : 'bg-white border border-line text-[#555] hover:border-brand hover:text-brand',
          )}
        >
          {t.label}
          {t.count !== undefined && <span className={cx('ml-1.5 text-[11px]', value === t.id ? 'text-white/80' : 'text-muted')}>{t.count}</span>}
        </button>
      ))}
    </div>
  )
}

export function EmptyState({ icon, title, text, action }: { icon?: ReactNode; title: string; text?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-line bg-white px-6 py-14 text-center">
      {icon && <div className="mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-peach text-brand">{icon}</div>}
      <h4 className="text-base font-semibold">{title}</h4>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-xl font-semibold text-ink sm:text-2xl">{title}</h1>
        {subtitle && <p className="mt-0.5 text-sm text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

export function Stat({ label, value, icon, hint, tone = 'orange' }: { label: string; value: string; icon: ReactNode; hint?: string; tone?: 'orange' | 'green' | 'blue' | 'yellow' }) {
  const t = { orange: 'bg-peach text-brand', green: 'bg-[#e3f6ed] text-ok', blue: 'bg-[#e6f0fb] text-[#285f9e]', yellow: 'bg-[#fcf2d9] text-[#946a07]' }[tone]
  return (
    <Card className="p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs font-medium text-muted">{label}</span>
        <span className={cx('grid h-8 w-8 place-items-center rounded-lg', t)}>{icon}</span>
      </div>
      <div className="mt-2 font-display text-[22px] font-semibold tracking-tight">{value}</div>
      {hint && <div className="mt-0.5 text-[11px] text-muted">{hint}</div>}
    </Card>
  )
}

/* ---------- Data table ---------- */
export interface Column<T> {
  key: string
  header: string
  render: (row: T) => ReactNode
  className?: string
  align?: 'left' | 'right' | 'center'
}

export function DataTable<T>({ columns, rows, rowKey, empty = 'Nothing here yet.', onRowClick }: { columns: Column<T>[]; rows: T[]; rowKey: (r: T) => string; empty?: string; onRowClick?: (r: T) => void }) {
  return (
    <div className="overflow-x-auto scroll-thin">
      <table className="w-full min-w-[640px] text-sm">
        <thead>
          <tr className="border-b border-line bg-[#fafafa] text-left text-[11px] font-semibold uppercase tracking-wide text-muted">
            {columns.map((c) => (
              <th key={c.key} className={cx('px-4 py-3', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center', c.className)}>
                {c.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-4 py-12 text-center text-muted">
                {empty}
              </td>
            </tr>
          )}
          {rows.map((r) => (
            <tr key={rowKey(r)} onClick={onRowClick ? () => onRowClick(r) : undefined} className={cx('border-b border-line/70 last:border-0 hover:bg-[#fffaf6]', onRowClick && 'cursor-pointer')}>
              {columns.map((c) => (
                <td key={c.key} className={cx('px-4 py-3 align-middle', c.align === 'right' && 'text-right', c.align === 'center' && 'text-center', c.className)}>
                  {c.render(r)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
