import { AnimatePresence, motion } from 'framer-motion'
import type { CustomGroup, Selections } from '@/types'
import { visualsOf, type HalfSelections } from '@/features/customizations/engine'

const C = 200

function rng(seed: number) {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 7)

interface Pt { x: number; y: number; r: number; s: number }

/** Evenly scattered (golden-angle) points with deterministic jitter so each topping has its own layout. */
function scatter(key: string, n: number, radius: number): Pt[] {
  const rand = rng(hash(key))
  const off = rand() * Math.PI * 2
  return Array.from({ length: n }, (_, i) => {
    const rr = radius * Math.sqrt((i + 0.5) / n)
    const th = i * 2.39996 + off
    return {
      x: C + Math.cos(th) * rr + (rand() - 0.5) * 12,
      y: C + Math.sin(th) * rr + (rand() - 0.5) * 12,
      r: rand() * 360,
      s: 0.85 + rand() * 0.3,
    }
  })
}

const sauceColor: Record<string, string> = { tomato: '#C8341F', bbq: '#7A3417', garlic: '#F2E4BF', creamy: '#F7EBD0' }
const crustWidth: Record<string, number> = { thin: 9, classic: 17, thick: 27, burst: 29 }
const sizeScale: Record<string, number> = { small: 0.7, medium: 0.82, large: 0.93, xl: 1 }

function Item({ type, p, i, side }: { type: string; p: Pt; i: number; side: string }) {
  const body = (() => {
    switch (type) {
      case 'chicken':
        return (<><rect x={-12} y={-8} width={24} height={16} rx={6} fill="#EBCB92" stroke="#C79F5E" strokeWidth={1.5} /><path d="M-6 -2 L5 -3 M-7 3 L3 2" stroke="#C79F5E" strokeWidth={1.2} /></>)
      case 'beef':
        return (<><path d="M-11 -2 Q-8 -11 2 -9 Q12 -7 10 3 Q6 11 -4 9 Q-13 6 -11 -2Z" fill="#7B4A2D" /><circle cx={-3} cy={-1} r={2} fill="#4D2A16" /><circle cx={4} cy={3} r={1.6} fill="#4D2A16" /></>)
      case 'pepperoni':
        return (<><circle r={14} fill="#C0392B" stroke="#9E2A1E" strokeWidth={1.5} /><circle cx={-4} cy={-3} r={2} fill="#8E2216" /><circle cx={5} cy={2} r={2.2} fill="#8E2216" /><circle cx={-2} cy={6} r={1.6} fill="#8E2216" /></>)
      case 'sausage':
        return (<><circle r={11} fill="#A0522D" stroke="#7B3B1F" strokeWidth={1.5} /><circle r={5} fill="#C97B4A" /></>)
      case 'onion':
        return (<><ellipse rx={13} ry={9} fill="none" stroke="#EBD8F0" strokeWidth={3.5} /><ellipse rx={7} ry={4.5} fill="none" stroke="#F6EAF8" strokeWidth={2.5} /></>)
      case 'capsicum':
        return <path d="M-13 3 Q0 -14 13 3" fill="none" stroke="#4FAE45" strokeWidth={6} strokeLinecap="round" />
      case 'olives':
        return (<><circle r={7.5} fill="#2B2B2B" /><circle r={3} fill="#F3E3A5" /></>)
      case 'mushroom':
        return (<><path d="M-12 2 Q-12 -11 0 -11 Q12 -11 12 2 Z" fill="#D9C4A3" stroke="#B49C77" strokeWidth={1.4} /><rect x={-3.5} y={2} width={7} height={8} rx={2} fill="#EADCC3" stroke="#B49C77" strokeWidth={1.2} /></>)
      case 'jalapeno':
        return (<><circle r={8.5} fill="#6BB33A" stroke="#3E7D1E" strokeWidth={1.6} /><circle cx={-2} cy={-1} r={1.3} fill="#E7F3A7" /><circle cx={3} cy={2} r={1.3} fill="#E7F3A7" /></>)
      default:
        return <circle r={7} fill="#e8b96a" />
    }
  })()
  return (
    <motion.g
      key={`${side}-${type}-${i}`}
      initial={{ scale: 0, opacity: 0, y: -26 }}
      animate={{ scale: p.s, opacity: 1, y: 0 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 420, damping: 20, delay: Math.min(i * 0.018, 0.35) }}
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
    >
      <g transform={`translate(${p.x} ${p.y}) rotate(${p.r})`}>{body}</g>
    </motion.g>
  )
}

function Toppings({ keys, boost, side }: { keys: string[]; boost: number; side: string }) {
  return (
    <AnimatePresence>
      {keys.map((k) => {
        const base = ['olives', 'jalapeno', 'onion'].includes(k) ? 15 : ['pepperoni'].includes(k) ? 12 : 13
        const pts = scatter(`${k}`, Math.round(base * boost), 128)
        return (
          <motion.g key={`${side}-${k}`} exit={{ opacity: 0 }}>
            {pts.map((p, i) => (
              <Item key={i} type={k} p={p} i={i} side={side} />
            ))}
          </motion.g>
        )
      })}
    </AnimatePresence>
  )
}

export function PizzaPreview({
  groups, selections, half, activeSide,
}: { groups: CustomGroup[]; selections: Selections; half: HalfSelections | null; activeSide?: 'left' | 'right' }) {
  const size = visualsOf(groups, selections, 'pz-size')[0] ?? 'large'
  const crust = visualsOf(groups, selections, 'pz-crust')[0] ?? 'classic'
  const sauce = visualsOf(groups, selections, 'pz-sauce')[0] ?? 'tomato'
  const cheeses = visualsOf(groups, selections, 'pz-cheese')
  const extras = visualsOf(groups, selections, 'pz-extras')

  const boost = extras.includes('extratoppings') ? 1.55 : 1
  const extraMeat = extras.includes('extrameat')
  const extraCheeseLayer = extras.includes('extracheeselayer')

  const w = crustWidth[crust] ?? 17
  const R = 186
  const inner = R - w
  const cheeseDensity = (cheeses.includes('mozzarella') ? 1 : 0) + (cheeses.includes('cheddar') ? 1 : 0) + (cheeses.includes('extracheese') ? 1.5 : 0) + (extraCheeseLayer ? 1.5 : 0)
  const cheeseBlobs = scatter('cheese', 14 + Math.round(cheeseDensity * 14), inner - 12)
  const cheddarBlobs = scatter('cheddar', 16, inner - 18)

  const meats = (s: Selections) => visualsOf(groups, s, 'pz-protein')
  const vegs = (s: Selections) => visualsOf(groups, s, 'pz-veg')

  const withExtraMeat = (list: string[]) => (extraMeat ? (list.length ? list : ['chicken']) : list)

  const whole = [...withExtraMeat(meats(selections)), ...vegs(selections)]
  const left = half ? [...withExtraMeat(meats(half.left)), ...vegs(half.left)] : []
  const right = half ? [...withExtraMeat(meats(half.right)), ...vegs(half.right)] : []

  const hasAnyTopping = half ? left.length + right.length > 0 : whole.length > 0

  return (
    <div className="relative mx-auto grid aspect-square w-full max-w-[520px] place-items-center">
      {/* board */}
      <div className="absolute inset-[2%] rounded-full bg-white shadow-[0_18px_50px_rgba(120,60,0,.15)]" />
      <div className="absolute inset-[5%] rounded-full border border-line/70" />
      <motion.div
        className="relative aspect-square w-full"
        animate={{ scale: sizeScale[size] ?? 0.93 }}
        transition={{ type: 'spring', stiffness: 160, damping: 18 }}
      >
        <svg viewBox="0 0 400 400" className="h-full w-full drop-shadow-[0_6px_10px_rgba(0,0,0,.18)]" role="img" aria-label="Live pizza preview">
          <defs>
            <radialGradient id="crustG" cx="50%" cy="45%" r="60%">
              <stop offset="0%" stopColor="#F4C77E" />
              <stop offset="100%" stopColor="#D4893A" />
            </radialGradient>
            <clipPath id="clipLeft"><rect x={0} y={0} width={C} height={400} /></clipPath>
            <clipPath id="clipRight"><rect x={C} y={0} width={C} height={400} /></clipPath>
            <clipPath id="clipPizza"><circle cx={C} cy={C} r={inner - 2} /></clipPath>
          </defs>

          {/* crust */}
          <motion.circle cx={C} cy={C} r={R} fill="url(#crustG)" animate={{ r: R }} />
          <circle cx={C} cy={C} r={R - 1} fill="none" stroke="#B9702A" strokeWidth={1.5} opacity={0.5} />
          {crust === 'burst' &&
            Array.from({ length: 26 }).map((_, i) => {
              const a = (i / 26) * Math.PI * 2
              const rr = R - w / 2
              return <ellipse key={i} cx={C + Math.cos(a) * rr} cy={C + Math.sin(a) * rr} rx={6} ry={4.5} transform={`rotate(${(a * 180) / Math.PI} ${C + Math.cos(a) * rr} ${C + Math.sin(a) * rr})`} fill="#FFD76A" opacity={0.95} />
            })}

          {/* sauce */}
          <motion.circle cx={C} cy={C} r={inner} animate={{ fill: sauceColor[sauce] }} transition={{ duration: 0.4 }} />
          <circle cx={C} cy={C} r={inner} fill="none" stroke="rgba(0,0,0,.12)" strokeWidth={2} />

          <g clipPath="url(#clipPizza)">
            {/* cheese layer */}
            <AnimatePresence>
              {cheeseDensity > 0 && (
                <motion.g key="cheese" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                  <motion.circle cx={C} cy={C} r={inner - 5} fill="#F8E7A8" animate={{ opacity: Math.min(0.92, 0.35 + cheeseDensity * 0.17) }} />
                  {cheeseBlobs.map((p, i) => (
                    <ellipse key={i} cx={p.x} cy={p.y} rx={18 * p.s} ry={12 * p.s} fill="#FFF3C2" opacity={0.85} transform={`rotate(${p.r} ${p.x} ${p.y})`} />
                  ))}
                  {cheeses.includes('cheddar') &&
                    cheddarBlobs.map((p, i) => (
                      <ellipse key={`c${i}`} cx={p.x} cy={p.y} rx={11 * p.s} ry={7 * p.s} fill="#F3A83A" opacity={0.9} transform={`rotate(${p.r} ${p.x} ${p.y})`} />
                    ))}
                  {(cheeses.includes('extracheese') || extraCheeseLayer) &&
                    scatter('shine', 10, inner - 30).map((p, i) => (
                      <ellipse key={`s${i}`} cx={p.x} cy={p.y} rx={9} ry={4} fill="#fff" opacity={0.6} transform={`rotate(${p.r} ${p.x} ${p.y})`} />
                    ))}
                </motion.g>
              )}
            </AnimatePresence>

            {/* toppings */}
            {!half && <Toppings keys={whole} boost={boost} side="whole" />}
            {half && (
              <>
                <g clipPath="url(#clipLeft)"><Toppings keys={left} boost={boost} side="left" /></g>
                <g clipPath="url(#clipRight)"><Toppings keys={right} boost={boost} side="right" /></g>
              </>
            )}
          </g>

          {half && (
            <>
              <line x1={C} y1={C - inner} x2={C} y2={C + inner} stroke="#fff" strokeWidth={3} strokeDasharray="7 6" opacity={0.9} />
              {([['LEFT', C - 70, activeSide === 'right'], ['RIGHT', C + 70, activeSide === 'left']] as const).map(([label, x, dim]) => (
                <g key={label} opacity={dim ? 0.4 : 1}>
                  <rect x={x - 28} y={C - 12} width={56} height={24} rx={12} fill="rgba(38,38,38,.78)" />
                  <text x={x} y={C + 4.5} textAnchor="middle" fontSize={12} fontWeight={700} fill="#fff" letterSpacing={1}>{label}</text>
                </g>
              ))}
            </>
          )}
        </svg>
      </motion.div>
      {!hasAnyTopping && (
        <div className="pointer-events-none absolute bottom-[7%] rounded-full bg-white/90 px-3 py-1 text-[11px] font-medium text-muted shadow">
          Add toppings and watch them land on your pizza
        </div>
      )}
    </div>
  )
}
