import type { Totals } from '@/features/orders/logic'
import { money } from '@/utils/format'

export function TotalsBlock({ t, couponCode }: { t: Totals; couponCode?: string }) {
  const row = (label: string, v: string, cls = '') => (
    <div className={`flex justify-between py-1 text-sm ${cls}`}><span className="text-[#555]">{label}</span><span className="tabular-nums">{v}</span></div>
  )
  return (
    <div>
      {row('Subtotal', money(t.subtotal))}
      {t.discount > 0 && row(`Discount${couponCode ? ` (${couponCode})` : ''}`, `− ${money(t.discount)}`, 'text-ok')}
      {row('Delivery charges', t.deliveryFee ? money(t.deliveryFee) : 'Free')}
      {row('Tax', money(t.tax))}
      <div className="mt-2 flex justify-between border-t border-line pt-3 font-display text-lg font-semibold">
        <span>Total</span><span className="text-brand tabular-nums">{money(t.total)}</span>
      </div>
    </div>
  )
}
