import { useState } from 'react'
import { LoaderCircle, Printer } from 'lucide-react'
import type { Order } from '@/types'
import { useStore } from '@/context/store'
import { Button } from '@/components/common/ui'
import { fmtDateTime, money } from '@/utils/format'
import { sendCustomerReceipt } from '@/features/orders/printer'

export function Receipt({ order }: { order: Order }) {
  const settings = useStore((st) => st.settings)
  const tables = useStore((st) => st.tables)
  const toast = useStore((st) => st.toast)
  const [printing, setPrinting] = useState(false)
  const table = tables.find((t) => t.id === order.tableId)
  const paperWidth = settings.kitchenPaperWidth ?? '80mm'

  const printReceipt = async () => {
    if (printing) return
    setPrinting(true)
    try {
      const result = await sendCustomerReceipt(order, settings, table?.number)
      toast(`Receipt sent to ${result.printerName} (${result.dispatchStatus || 'printer accepted'})`)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Receipt printing failed'
      toast(`Receipt printing failed: ${message}`, 'bad')
    } finally { setPrinting(false) }
  }

  return (
    <div>
      <div style={{ width: paperWidth === '58mm' ? '58mm' : '80mm', maxWidth: '100%' }} className="mx-auto rounded-lg border border-dashed border-[#ccc] bg-white p-[3mm] font-mono text-[11px] leading-snug text-black">
        <div className="break-words text-center">
          <div className="text-[15px] font-bold">{settings.name}</div>
          <div>{settings.address}</div>
          <div>{settings.phone}</div>
        </div>
        <div className="my-2 border-t border-dashed border-black" />
        <div className="flex justify-between gap-2"><span>Order</span><b className="break-all text-right">{order.id}</b></div>
        <div className="flex justify-between gap-2"><span>Date</span><span className="text-right">{fmtDateTime(order.createdAt)}</span></div>
        <div className="flex justify-between gap-2"><span>Type</span><span className="text-right capitalize">{order.type.replace('-', ' ')}{table ? ` · T${table.number}` : ''}</span></div>
        <div className="flex justify-between gap-2"><span>Customer</span><span className="break-words text-right">{order.customerName}</span></div>
        {order.phone && <div className="flex justify-between gap-2"><span>Phone</span><span>{order.phone}</span></div>}
        <div className="my-2 border-t border-dashed border-black" />
        {order.items.map((item) => (
          <div key={item.id} className="mb-1.5 break-words">
            <div className="flex justify-between gap-2"><span>{item.qty} x {item.name}</span><span className="shrink-0">{money(item.unitPrice * item.qty)}</span></div>
            {item.details.map((detail, index) => <div key={`${detail}-${index}`} className="pl-2 text-[10px] text-[#444]">- {detail}</div>)}
            {item.note && <div className="pl-2 text-[10px]">Note: {item.note}</div>}
          </div>
        ))}
        <div className="my-2 border-t border-dashed border-black" />
        <div className="flex justify-between"><span>Subtotal</span><span>{money(order.subtotal)}</span></div>
        {order.discount > 0 && <div className="flex justify-between"><span>Discount</span><span>- {money(order.discount)}</span></div>}
        {order.deliveryFee > 0 && <div className="flex justify-between"><span>Delivery</span><span>{money(order.deliveryFee)}</span></div>}
        <div className="flex justify-between"><span>Tax ({settings.taxRate}%)</span><span>{money(order.tax)}</span></div>
        <div className="mt-1 flex justify-between gap-2 text-[13px] font-bold"><span>TOTAL</span><span>{money(order.total)}</span></div>
        <div className="mt-1 break-words">Payment: {order.paid ? 'PAID' : 'DUE'} · {order.payment.replace(/-/g, ' ')}</div>
        <div className="my-2 border-t border-dashed border-black" />
        <div className="text-center">Thank you for dining with us!<br />Demo receipt — not a tax invoice.</div>
      </div>
      <div className="mt-4 flex justify-center">
        <Button onClick={() => void printReceipt()} disabled={printing}>{printing ? <><LoaderCircle size={16} className="animate-spin" /> Sending to printer…</> : <><Printer size={16} /> Print {paperWidth} receipt</>}</Button>
      </div>
    </div>
  )
}
