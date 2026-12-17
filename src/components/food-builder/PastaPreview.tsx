import { AnimatePresence, motion } from 'framer-motion'
import type { CustomGroup, Selections } from '@/types'
import { visualsOf } from '@/features/customizations/engine'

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
const hash = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) | 0, 11)

const pastaColor: Record<string, string> = { penne: '#EBC66B', spaghetti: '#F0D27F', fusilli: '#E8BE5A', fettuccine: '#F2D98F' }
const sauceColor: Record<string, string> = { alfredo: '#F7E8C3', arrabbiata: '#C63F27', pesto: '#6F9B38', creamytomato: '#E78C62' }

/** Points scattered inside the sauce mound ellipse. */
function pts(key: string, n: number, rx = 118, ry = 52, cy = 150) {
  const r = rng(hash(key))
  return Array.from({ length: n }, (_, i) => {
    const rr = Math.sqrt((i + 0.5) / n)
    const th = i * 2.39996 + r() * 2
    return { x: 200 + Math.cos(th) * rr * rx + (r() - 0.5) * 8, y: cy + Math.sin(th) * rr * ry + (r() - 0.5) * 6, a: r() * 360, s: 0.85 + r() * 0.3 }
  })
}

function Noodles({ type }: { type: string }) {
  const color = pastaColor[type] ?? '#EBC66B'
  const items = pts(`noodle-${type}`, type === 'spaghetti' || type === 'fettuccine' ? 34 : 46, 126, 56, 152)
  return (
    <>
      {items.map((p, i) => {
        if (type === 'penne')
          return <rect key={i} x={-13} y={-5} width={26} height={10} rx={4} fill={color} stroke="#C99C32" strokeWidth={1.2} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`} />
        if (type === 'fusilli')
          return <path key={i} d="M-12 0 q3 -9 6 0 t6 0 t6 0 t6 0" fill="none" stroke={color} strokeWidth={5} strokeLinecap="round" transform={`translate(${p.x} ${p.y}) rotate(${p.a})`} />
        if (type === 'fettuccine')
          return <path key={i} d="M-30 0 q15 -12 30 0 t30 0" fill="none" stroke={color} strokeWidth={7} strokeLinecap="round" transform={`translate(${p.x} ${p.y}) rotate(${p.a * 0.3})`} />
        return <path key={i} d="M-34 0 q17 -14 34 0 t34 0" fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" transform={`translate(${p.x} ${p.y}) rotate(${p.a * 0.3})`} />
      })}
    </>
  )
}

function Pop({ children, i }: { children: React.ReactNode; i: number }) {
  return (
    <motion.g
      initial={{ scale: 0, opacity: 0, y: -24 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0, opacity: 0 }}
      transition={{ type: 'spring', stiffness: 400, damping: 20, delay: Math.min(i * 0.025, 0.3) }}
      style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
    >
      {children}
    </motion.g>
  )
}

export function PastaPreview({ groups, selections }: { groups: CustomGroup[]; selections: Selections }) {
  const type = visualsOf(groups, selections, 'ps-type')[0] ?? 'penne'
  const sauce = visualsOf(groups, selections, 'ps-sauce')[0] ?? 'alfredo'
  const proteins = visualsOf(groups, selections, 'ps-protein')
  const veg = visualsOf(groups, selections, 'ps-veg')
  const cheese = visualsOf(groups, selections, 'ps-cheese')[0]
  const spice = Number(visualsOf(groups, selections, 'ps-spice')[0] ?? 0)
  const extras = visualsOf(groups, selections, 'ps-extras')

  const sc = sauceColor[sauce] ?? '#F7E8C3'
  const extraSauce = extras.includes('extrasauce')

  return (
    <div className="relative mx-auto grid aspect-[5/4] w-full max-w-[540px] place-items-center">
      <div className="absolute inset-x-[3%] bottom-[6%] top-[6%] rounded-[50%] bg-white shadow-[0_18px_50px_rgba(120,60,0,.12)]" />
      <svg viewBox="0 0 400 320" className="relative h-full w-full" role="img" aria-label="Live pasta preview">
        {/* bowl */}
        <ellipse cx={200} cy={262} rx={150} ry={20} fill="rgba(0,0,0,.1)" />
        <path d="M44 138 Q50 268 200 276 Q350 268 356 138 Z" fill="#fff" stroke="#E9E9E9" strokeWidth={2} />
        <path d="M44 138 Q50 268 200 276 Q350 268 356 138 Q300 156 200 158 Q100 156 44 138 Z" fill="#FFE9D5" opacity={0.5} />
        <ellipse cx={200} cy={138} rx={156} ry={34} fill="#fff" stroke="#F47B0B" strokeWidth={5} />
        <ellipse cx={200} cy={140} rx={140} ry={27} fill="#FDF2E4" />

        {/* pasta mound */}
        <g clipPath="url(#mound)">
          <ellipse cx={200} cy={150} rx={132} ry={64} fill="#FDE9B8" />
          <Noodles type={type} />
        </g>
        <defs>
          <clipPath id="mound"><ellipse cx={200} cy={150} rx={132} ry={64} /></clipPath>
        </defs>

        {/* sauce */}
        <motion.ellipse cx={200} cy={146} animate={{ fill: sc, rx: extraSauce ? 118 : 100, ry: extraSauce ? 50 : 40 }} transition={{ duration: 0.4 }} opacity={0.88} />
        <motion.ellipse cx={170} cy={132} rx={42} ry={9} fill="#fff" opacity={0.28} />

        <AnimatePresence>
          {/* proteins */}
          {proteins.flatMap((p) =>
            pts(`protein-${p}`, 8, 92, 36, 146).map((q, i) => (
              <Pop key={`${p}-${i}`} i={i}>
                <g transform={`translate(${q.x} ${q.y}) rotate(${q.a}) scale(${q.s})`}>
                  {p === 'chicken' && <rect x={-11} y={-7} width={22} height={14} rx={5} fill="#EBCB92" stroke="#C79F5E" strokeWidth={1.4} />}
                  {p === 'beef' && <path d="M-12 -2 Q-6 -9 6 -6 Q13 0 6 6 Q-6 9 -12 -2Z" fill="#7B4A2D" stroke="#4D2A16" strokeWidth={1} />}
                  {p === 'sausage' && <circle r={9} fill="#A0522D" stroke="#7B3B1F" strokeWidth={1.4} />}
                </g>
              </Pop>
            )),
          )}
          {/* vegetables */}
          {veg.flatMap((v) =>
            pts(`veg-${v}`, 7, 96, 38, 146).map((q, i) => (
              <Pop key={`${v}-${i}`} i={i}>
                <g transform={`translate(${q.x} ${q.y}) rotate(${q.a})`}>
                  {v === 'mushroom' && <path d="M-9 2 Q-9 -9 0 -9 Q9 -9 9 2Z" fill="#D9C4A3" stroke="#B49C77" strokeWidth={1.2} />}
                  {v === 'capsicum' && <path d="M-9 2 Q0 -10 9 2" fill="none" stroke="#4FAE45" strokeWidth={5} strokeLinecap="round" />}
                  {v === 'olives' && (<><circle r={6} fill="#2B2B2B" /><circle r={2.4} fill="#F3E3A5" /></>)}
                  {v === 'tomato' && (<><circle r={7} fill="#E3402B" /><circle cx={-2} cy={-2} r={2} fill="#fff" opacity={0.35} /></>)}
                </g>
              </Pop>
            )),
          )}
          {/* cheese shavings */}
          {cheese &&
            pts(`cheese-${cheese}`, cheese === 'mozzarella' ? 18 : 24, 100, 40, 146).map((q, i) => (
              <Pop key={`ch-${i}`} i={i}>
                <rect x={q.x - 5} y={q.y - 1.5} width={cheese === 'mozzarella' ? 10 : 8} height={3} rx={1.5} fill={cheese === 'mozzarella' ? '#FFF6D0' : '#FFFDF5'} stroke="#E9DDB0" strokeWidth={0.6} transform={`rotate(${q.a} ${q.x} ${q.y})`} />
              </Pop>
            ))}
          {/* chilli flakes */}
          {spice > 0 &&
            pts(`chilli-${spice}`, spice * 14, 98, 38, 146).map((q, i) => (
              <Pop key={`sp-${i}`} i={i}>
                <rect x={q.x - 2} y={q.y - 1} width={4} height={2} rx={1} fill="#D6281B" transform={`rotate(${q.a} ${q.x} ${q.y})`} />
              </Pop>
            ))}
          {/* herbs */}
          {extras.includes('herbs') &&
            pts('herbs', 9, 90, 34, 140).map((q, i) => (
              <Pop key={`hb-${i}`} i={i}>
                <ellipse cx={q.x} cy={q.y} rx={5} ry={2.4} fill="#3E9A32" transform={`rotate(${q.a} ${q.x} ${q.y})`} />
              </Pop>
            ))}
          {extras.includes('garlicbread') && (
            <Pop key="gb" i={0}>
              <g transform="translate(330 232) rotate(-14)">
                <rect x={-34} y={-12} width={68} height={24} rx={7} fill="#E6B05E" stroke="#BE8734" strokeWidth={2} />
                <rect x={-26} y={-6} width={52} height={5} rx={2.5} fill="#F8E6A6" />
                <circle cx={-12} cy={5} r={2} fill="#4FAE45" />
                <circle cx={6} cy={5} r={2} fill="#4FAE45" />
              </g>
            </Pop>
          )}
        </AnimatePresence>
      </svg>
    </div>
  )
}
