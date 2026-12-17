import { AnimatePresence, motion } from 'framer-motion'
import type { CustomGroup, Selections } from '@/types'
import { visualsOf } from '@/features/customizations/engine'

const W = 320

interface Layer {
  key: string
  h: number
  node: React.ReactNode
}

const bunTone: Record<string, { a: string; b: string }> = {
  classic: { a: '#E7AE5A', b: '#CB8434' },
  sesame: { a: '#E7AE5A', b: '#CB8434' },
  brioche: { a: '#E39A3C', b: '#B8661F' },
}

function TopBun({ kind }: { kind: string }) {
  const t = bunTone[kind] ?? bunTone.classic
  const id = `tb-${kind}`
  return (
    <svg width={W} height={96} viewBox={`0 0 ${W} 96`}>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={t.a} />
          <stop offset="1" stopColor={t.b} />
        </linearGradient>
      </defs>
      <path d={`M10 92 Q6 30 ${W / 2} 10 Q${W - 6} 30 ${W - 10} 92 Z`} fill={`url(#${id})`} />
      <path d={`M40 52 Q${W / 2} 6 ${W - 70} 40`} stroke="#fff" strokeOpacity={kind === 'brioche' ? 0.5 : 0.28} strokeWidth={9} strokeLinecap="round" fill="none" />
      {kind === 'sesame' &&
        [[80, 46, -20], [120, 30, 10], [160, 22, 0], [200, 30, -10], [238, 46, 25], [140, 56, 30], [190, 58, -25], [100, 70, 12], [222, 72, -18]].map(([x, y, r], i) => (
          <ellipse key={i} cx={x} cy={y} rx={6} ry={3} fill="#FFF3CF" transform={`rotate(${r} ${x} ${y})`} />
        ))}
    </svg>
  )
}

function BottomBun({ kind }: { kind: string }) {
  const t = bunTone[kind] ?? bunTone.classic
  return (
    <svg width={W} height={46} viewBox={`0 0 ${W} 46`}>
      <path d={`M8 4 H${W - 8} Q${W - 6} 40 ${W - 40} 42 H40 Q10 40 8 4 Z`} fill={t.b} />
      <path d={`M14 4 H${W - 14} V12 H14Z`} fill={t.a} opacity={0.55} />
    </svg>
  )
}

const pattyTone: Record<string, { fill: string; dots: string }> = {
  chicken: { fill: '#D7A25E', dots: '#B37E3B' },
  beef: { fill: '#5B3424', dots: '#3B2016' },
  zinger: { fill: '#C9772A', dots: '#8F4E14' },
  veggie: { fill: '#6D7F3B', dots: '#4E5E26' },
}

function Patty({ kind, i }: { kind: string; i: number }) {
  const t = pattyTone[kind] ?? pattyTone.beef
  const dots = Array.from({ length: 26 }, (_, k) => [18 + ((k * 37 + i * 13) % (W - 36)), 8 + ((k * 11 + i * 5) % 22)])
  return (
    <svg width={W} height={42} viewBox={`0 0 ${W} 42`}>
      <rect x={6} y={4} width={W - 12} height={34} rx={17} fill={t.fill} />
      <rect x={14} y={6} width={W - 28} height={8} rx={4} fill="#fff" opacity={0.12} />
      {dots.map(([x, y], k) => (
        <circle key={k} cx={x} cy={y} r={k % 3 === 0 ? 2.6 : 1.7} fill={t.dots} opacity={0.75} />
      ))}
    </svg>
  )
}

const cheeseTone: Record<string, string> = { cheddar: '#F5A623', american: '#F9C74F', mozzarella: '#FFF1BD', extracheese: '#F5A623' }
function Cheese({ kind }: { kind: string }) {
  const c = cheeseTone[kind] ?? '#F5A623'
  return (
    <svg width={W} height={26} viewBox={`0 0 ${W} 26`}>
      <path d={`M2 2 H${W - 2} L${W - 14} 12 L${W - 60} 8 L${W - 90} 24 L${W - 120} 8 L90 10 L62 22 L40 8 L14 14 Z`} fill={c} stroke="rgba(0,0,0,.08)" />
    </svg>
  )
}

function Lettuce() {
  const pts = Array.from({ length: 17 }, (_, i) => `${i % 2 ? 'Q' : 'T'} ${6 + i * 19} ${i % 2 ? 4 : 18} ${6 + (i + 1) * 19} 14`)
  return (
    <svg width={W + 10} height={26} viewBox={`0 0 ${W + 10} 26`} style={{ marginLeft: -5 }}>
      <path d={`M0 14 ${pts.join(' ')} V22 H0 Z`} fill="#58B947" />
      <path d="M0 18 H330" stroke="#3E9A32" strokeWidth={4} opacity={0.5} />
    </svg>
  )
}
function Tomato() {
  return (
    <svg width={W} height={20} viewBox={`0 0 ${W} 20`}>
      {[34, 112, 190, 268].map((x) => (
        <rect key={x} x={x - 34} y={2} width={68} height={15} rx={7.5} fill="#E3402B" />
      ))}
      <rect x={14} y={4} width={W - 28} height={3} rx={1.5} fill="#fff" opacity={0.2} />
    </svg>
  )
}
function Onion() {
  return (
    <svg width={W} height={16} viewBox={`0 0 ${W} 16`}>
      {Array.from({ length: 7 }, (_, i) => (
        <ellipse key={i} cx={24 + i * 45} cy={8} rx={20} ry={5.5} fill="none" stroke="#E6CCEB" strokeWidth={3} />
      ))}
    </svg>
  )
}
function Pickles() {
  return (
    <svg width={W} height={16} viewBox={`0 0 ${W} 16`}>
      {Array.from({ length: 8 }, (_, i) => (
        <ellipse key={i} cx={26 + i * 38} cy={8} rx={15} ry={6} fill="#7FAE3A" stroke="#5F8A25" strokeWidth={1.5} />
      ))}
    </svg>
  )
}
function Jalapeno() {
  return (
    <svg width={W} height={16} viewBox={`0 0 ${W} 16`}>
      {Array.from({ length: 9 }, (_, i) => (
        <circle key={i} cx={22 + i * 34} cy={8} r={6.5} fill="#69B13A" stroke="#3E7D1E" strokeWidth={1.4} />
      ))}
    </svg>
  )
}
const sauceTone: Record<string, string> = { mayo: '#FFF6D6', bbq: '#7C3414', garlic: '#F4EBCB', chipotle: '#B4501C' }
function Sauce({ kind }: { kind: string }) {
  const c = sauceTone[kind] ?? '#fff'
  return (
    <svg width={W} height={14} viewBox={`0 0 ${W} 14`}>
      <path d={`M10 4 ${Array.from({ length: 14 }, (_, i) => `Q ${22 + i * 22} ${i % 2 ? 2 : 13} ${32 + i * 22} 6`).join(' ')} `} fill="none" stroke={c} strokeWidth={6} strokeLinecap="round" />
    </svg>
  )
}

export function BurgerPreview({ groups, selections }: { groups: CustomGroup[]; selections: Selections }) {
  const bun = visualsOf(groups, selections, 'bg-bun')[0] ?? 'classic'
  const pattyKind = visualsOf(groups, selections, 'bg-patty')[0] ?? 'beef'
  const qtyRaw = Number(visualsOf(groups, selections, 'bg-qty')[0] ?? 1)
  const cheeses = visualsOf(groups, selections, 'bg-cheese')
  const veg = visualsOf(groups, selections, 'bg-veg')
  const sauces = visualsOf(groups, selections, 'bg-sauce')
  const extras = visualsOf(groups, selections, 'bg-extras')

  const patties = Math.min(4, qtyRaw + (extras.includes('extrapatty') ? 1 : 0))
  const slices = [...cheeses, ...(extras.includes('extracheese') ? ['extracheese'] : [])]

  // bottom → top
  const stack: Layer[] = []
  stack.push({ key: 'bun-bottom', h: 46, node: <BottomBun kind={bun} /> })
  for (let p = 0; p < patties; p++) {
    stack.push({ key: `patty-${p}`, h: 42, node: <Patty kind={pattyKind} i={p} /> })
    slices.forEach((s, j) => {
      if (j % patties === p) stack.push({ key: `cheese-${p}-${s}-${j}`, h: 22, node: <Cheese kind={s} /> })
    })
  }
  if (veg.includes('onion')) stack.push({ key: 'onion', h: 16, node: <Onion /> })
  if (veg.includes('pickles')) stack.push({ key: 'pickles', h: 16, node: <Pickles /> })
  if (extras.includes('jalapeno')) stack.push({ key: 'jalapeno', h: 16, node: <Jalapeno /> })
  if (veg.includes('tomato')) stack.push({ key: 'tomato', h: 20, node: <Tomato /> })
  if (veg.includes('lettuce')) stack.push({ key: 'lettuce', h: 26, node: <Lettuce /> })
  sauces.forEach((s) => stack.push({ key: `sauce-${s}`, h: 14, node: <Sauce kind={s} /> }))
  stack.push({ key: 'bun-top', h: 96, node: <TopBun kind={bun} /> })

  const topFirst = [...stack].reverse()

  return (
    <div className="relative mx-auto flex min-h-[460px] w-full max-w-[520px] items-end justify-center pb-6 pt-4">
      <div className="absolute inset-x-[8%] bottom-3 h-6 rounded-[50%] bg-black/10 blur-md" />
      <motion.div layout className="relative flex flex-col items-center" style={{ minHeight: 0 }} aria-label="Live burger preview" role="img">
        <AnimatePresence mode="popLayout" initial={false}>
          {topFirst.map((l) => (
            <motion.div
              key={l.key}
              layout
              initial={{ opacity: 0, y: -90, scaleY: 0.4 }}
              animate={{ opacity: 1, y: 0, scaleY: 1 }}
              exit={{ opacity: 0, scale: 0.6 }}
              transition={{ type: 'spring', stiffness: 340, damping: 26 }}
              style={{ height: l.h, marginTop: l.key.startsWith('bun-top') ? 0 : -2, zIndex: 100 - topFirst.indexOf(l) }}
              className="flex origin-bottom items-end justify-center"
            >
              {l.node}
            </motion.div>
          ))}
        </AnimatePresence>
      </motion.div>
      <div className="absolute right-3 top-3 rounded-full bg-white/90 px-3 py-1 text-[11px] font-semibold text-muted shadow">
        {patties} patt{patties > 1 ? 'ies' : 'y'} · {stack.length} layers
      </div>
    </div>
  )
}
