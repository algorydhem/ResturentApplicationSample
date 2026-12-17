import { Check } from 'lucide-react'
import { motion } from 'framer-motion'
import type { Order } from '@/types'
import { STATUS_FLOW, statusLabel } from '@/features/orders/logic'
import { cx, fmtTime } from '@/utils/format'

export function Timeline({ order }: { order: Order }) {
  const idx = STATUS_FLOW.indexOf(order.status)
  const cancelled = order.status === 'cancelled'
  return (
    <ol className="relative">
      {STATUS_FLOW.map((s, i) => {
        const done = !cancelled && i < idx
        const current = !cancelled && i === idx
        const when = order.history.find((h) => h.status === s)?.at
        return (
          <li key={s} className="relative flex gap-4 pb-6 last:pb-0">
            {i < STATUS_FLOW.length - 1 && (
              <span className="absolute left-[15px] top-8 h-[calc(100%-18px)] w-0.5 bg-line">
                <motion.span className="block w-full bg-brand" initial={false} animate={{ height: done ? '100%' : '0%' }} transition={{ duration: 0.5 }} />
              </span>
            )}
            <span className={cx('relative z-10 grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 text-xs font-bold', done && 'border-brand bg-brand text-white', current && 'border-brand bg-white text-brand', !done && !current && 'border-line bg-white text-[#bbb]')}>
              {done ? <Check size={15} strokeWidth={3} /> : i + 1}
              {current && <span className="absolute inset-0 animate-ping rounded-full border-2 border-brand/40" />}
            </span>
            <div className="pt-1">
              <div className={cx('text-sm font-semibold', !done && !current && 'text-[#aaa]')}>{statusLabel(s, order.type)}</div>
              {when && (done || current) && <div className="text-xs text-muted">{fmtTime(when)}</div>}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
