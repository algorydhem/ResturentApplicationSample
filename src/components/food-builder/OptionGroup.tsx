import { Check } from 'lucide-react'
import type { CustomGroup } from '@/types'
import { groupCapReached, selectable, visibleOptions } from '@/features/customizations/engine'
import { Badge } from '@/components/common/ui'
import { cx, money } from '@/utils/format'

export function OptionGroup({
  group, selected, onToggle, error, headerExtra, factor = 1,
}: {
  group: CustomGroup
  selected: string[]
  onToggle: (optionId: string) => void
  error?: string
  headerExtra?: React.ReactNode
  /** 0.5 when pricing a single half of a half-and-half pizza */
  factor?: number
}) {
  const cap = groupCapReached(group, selected)
  const rule =
    group.type === 'single'
      ? 'Choose 1'
      : group.min > 0
        ? `Choose ${group.min}–${group.max}`
        : `Up to ${group.max}`
  return (
    <section className={cx('rounded-2xl border bg-white p-4', error ? 'border-bad' : 'border-line')}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <h3 className="text-[15px] font-semibold">{group.name}</h3>
          <Badge tone={group.required ? 'orange' : 'gray'}>{group.required ? 'Required' : 'Optional'}</Badge>
          <span className="text-xs text-muted">{rule}</span>
        </div>
        {headerExtra}
      </div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-4">
        {visibleOptions(group).map((o) => {
          const on = selected.includes(o.id)
          const blocked = !selectable(o) || (cap && !on && group.max > 1)
          return (
            <button
              key={o.id}
              type="button"
              disabled={blocked}
              aria-pressed={on}
              onClick={() => onToggle(o.id)}
              className={cx(
                'relative rounded-xl border px-3 py-2.5 text-left transition-all',
                on ? 'border-brand bg-peach ring-2 ring-brand/25' : 'border-line bg-white hover:border-brand/60',
                blocked && 'cursor-not-allowed opacity-45 hover:border-line',
              )}
            >
              {on && (
                <span className="absolute right-2 top-2 grid h-4 w-4 place-items-center rounded-full bg-brand text-white">
                  <Check size={11} strokeWidth={3} />
                </span>
              )}
              <div className="pr-4 text-[13px] font-semibold leading-tight">{o.name}</div>
              <div className="mt-0.5 text-xs text-muted">
                {!o.inStock ? 'Out of stock' : o.price ? `+ ${money(o.price * factor)}` : 'Included'}
              </div>
            </button>
          )
        })}
      </div>
      {error && <p className="mt-2 text-xs font-medium text-bad">{error}</p>}
    </section>
  )
}
