import { Trash2 } from 'lucide-react'
import type { CartItem } from '@/types'
import { Stepper } from '@/components/common/ui'
import { SmartImage } from '@/components/common/SmartImage'
import { money } from '@/utils/format'

export function CartLine({ item, onQty, onRemove, compact = false }: { item: CartItem; onQty?: (q: number) => void; onRemove?: () => void; compact?: boolean }) {
  return (
    <div className="flex gap-3">
      <SmartImage src={item.image} alt={item.name} className={compact ? 'h-14 w-14 rounded-xl' : 'h-20 w-20 rounded-xl sm:h-24 sm:w-24'} />
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h4 className="text-sm font-semibold leading-tight">{item.name}</h4>
            <div className="text-xs text-muted">{money(item.unitPrice)} each</div>
          </div>
          <div className="text-sm font-semibold tabular-nums">{money(item.unitPrice * item.qty)}</div>
        </div>
        {item.details.length > 0 && (
          <ul className="mt-1.5 space-y-0.5 text-[11.5px] text-muted">
            {item.details.map((d) => <li key={d}>• {d}</li>)}
          </ul>
        )}
        {item.note && <p className="mt-1 text-[11.5px] italic text-brand-dark">“{item.note}”</p>}
        {(onQty || onRemove) && (
          <div className="mt-2 flex items-center gap-2">
            {onQty && <Stepper size="sm" value={item.qty} min={1} onChange={onQty} />}
            {onRemove && (
              <button onClick={onRemove} aria-label={`Remove ${item.name}`} className="grid h-8 w-8 place-items-center rounded-lg text-muted hover:bg-[#fbe6e6] hover:text-bad"><Trash2 size={15} /></button>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
