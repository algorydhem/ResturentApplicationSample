import type { ReactNode } from 'react'
import { ResponsiveContainer, Tooltip } from 'recharts'
import { moneyShort } from '@/utils/format'

/** One categorical palette, anchored on the brand orange with distinguishable companions. */
export const PALETTE = ['#F47B0B', '#2F7D6B', '#4A6FA5', '#E8A317', '#B5523B', '#7A8B99', '#8A6BB0', '#C9A46B']

export function ChartBox({ height = 260, children }: { height?: number; children: ReactNode }) {
  return (
    <div style={{ height }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">{children as React.ReactElement}</ResponsiveContainer>
    </div>
  )
}

export const axisProps = { tick: { fontSize: 11, fill: '#777' }, tickLine: false, axisLine: { stroke: '#e9e9e9' } } as const

export function MoneyTooltip() {
  return (
    <Tooltip
      cursor={{ fill: 'rgba(244,123,11,.06)' }}
      contentStyle={{ borderRadius: 12, border: '1px solid #e9e9e9', boxShadow: '0 8px 28px rgba(38,38,38,.12)', fontSize: 12 }}
      formatter={(v) => moneyShort(Number(v))}
    />
  )
}
