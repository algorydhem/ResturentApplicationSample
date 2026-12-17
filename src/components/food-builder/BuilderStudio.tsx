import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { RotateCcw, ShoppingBag, SplitSquareHorizontal, Sparkles } from 'lucide-react'
import type { BuilderKind, CartItem, Selections } from '@/types'
import { useStore } from '@/context/store'
import { useBuilderConfig } from '@/hooks/useBuilderConfig'
import {
  defaultSelections, priceBreakdown, recipeOf, sanitize, summarize, toggleOption, totalPrice, validate,
  type HalfSelections,
} from '@/features/customizations/engine'
import { Button, Card, Stepper, Textarea } from '@/components/common/ui'
import { cx, money, uid } from '@/utils/format'
import { OptionGroup } from './OptionGroup'
import { PizzaPreview } from './PizzaPreview'
import { BurgerPreview } from './BurgerPreview'
import { PastaPreview } from './PastaPreview'

const titles: Record<BuilderKind, { h: string; sub: string }> = {
  pizza: { h: 'Pizza Builder', sub: 'Size, crust, sauce, cheese and toppings — even half-and-half.' },
  burger: { h: 'Burger Builder', sub: 'Stack your burger layer by layer and watch it grow.' },
  pasta: { h: 'Pasta Builder', sub: 'Choose your pasta, sauce and toppings.' },
}

export function BuilderStudio({ kind, onAdd }: { kind: BuilderKind; onAdd?: (item: CartItem) => void }) {
  const config = useBuilderConfig(kind)
  const addToCart = useStore((s) => s.addToCart)
  const toast = useStore((s) => s.toast)
  const nav = useNavigate()

  const [sel, setSel] = useState<Selections>({})
  const [halfOn, setHalfOn] = useState(false)
  const [left, setLeft] = useState<Selections>({})
  const [right, setRight] = useState<Selections>({})
  const [side, setSide] = useState<'left' | 'right'>('left')
  const [qty, setQty] = useState(1)
  const [note, setNote] = useState('')
  const [showErrors, setShowErrors] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)

  const groups = config?.groups
  // Initialise (and re-sanitise whenever the admin edits options)
  useEffect(() => {
    if (!groups) return
    setSel((cur) => (Object.keys(cur).length ? sanitize(groups, cur) : defaultSelections(groups)))
    setLeft((cur) => (Object.keys(cur).length ? sanitize(groups, cur) : {}))
    setRight((cur) => (Object.keys(cur).length ? sanitize(groups, cur) : {}))
  }, [groups])

  const half: HalfSelections | null = halfOn ? { left, right } : null
  const errors = useMemo(() => (groups ? validate(groups, sel) : {}), [groups, sel])
  const halfErrors = useMemo(() => {
    if (!groups || !halfOn) return {}
    const e: Record<string, string> = {}
    for (const g of groups.filter((x) => x.halfable)) {
      for (const [name, s] of [['left', left], ['right', right]] as const) {
        const r = validate([g], { [g.id]: s[g.id] ?? [] })
        if (r[g.id]) e[`${g.id}-${name}`] = `${name === 'left' ? 'Left' : 'Right'} half: ${r[g.id]}`
      }
    }
    return e
  }, [groups, halfOn, left, right])

  if (!config || !groups) return <p className="p-10 text-center text-muted">This builder is not configured.</p>

  const unit = totalPrice(config, sel, half)
  const total = unit * qty
  const breakdown = priceBreakdown(config, sel, half)
  const hasHalfable = groups.some((g) => g.halfable)

  const toggleHalf = (on: boolean) => {
    if (on) {
      const pick = (s: Selections) =>
        Object.fromEntries(groups.filter((g) => g.halfable).map((g) => [g.id, [...(s[g.id] ?? [])]])) as Selections
      setLeft(pick(sel))
      setRight(pick(sel))
      setSide('left')
    }
    setHalfOn(on)
  }

  const onToggle = (gid: string, oid: string) => {
    const g = groups.find((x) => x.id === gid)!
    if (halfOn && g.halfable) {
      const setter = side === 'left' ? setLeft : setRight
      const cur = side === 'left' ? left : right
      setter({ ...cur, [gid]: toggleOption(g, cur[gid] ?? [], oid) })
    } else {
      setSel({ ...sel, [gid]: toggleOption(g, sel[gid] ?? [], oid) })
    }
  }

  const reset = () => {
    setSel(defaultSelections(groups))
    setLeft({})
    setRight({})
    setHalfOn(false)
    setQty(1)
    setNote('')
    setShowErrors(false)
    toast('Selections reset', 'info')
  }

  const add = (goCart: boolean) => {
    const allErrors = { ...errors, ...halfErrors }
    if (Object.keys(allErrors).length) {
      setShowErrors(true)
      toast(Object.values(allErrors)[0], 'warn')
      topRef.current?.scrollIntoView({ behavior: 'smooth' })
      return
    }
    const product = useStore.getState().products.find((p) => p.id === config.productId)!
    const item: CartItem = {
      id: uid('ci'),
      productId: config.productId,
      name: halfOn ? `${config.title} (Half & Half)` : config.title,
      image: product.image,
      unitPrice: unit,
      qty,
      details: summarize(groups, sel, half),
      builder: kind,
      selections: sel,
      halves: half,
      recipe: recipeOf(groups, sel, half),
      note: note.trim() || undefined,
    }
    if (onAdd) {
      onAdd(item)
      return
    }
    addToCart(item)
    toast(`${config.title} added to cart`)
    if (goCart) nav('/cart')
  }

  const preview =
    kind === 'pizza' ? (
      <PizzaPreview groups={groups} selections={sel} half={half} activeSide={side} />
    ) : kind === 'burger' ? (
      <BurgerPreview groups={groups} selections={sel} />
    ) : (
      <PastaPreview groups={groups} selections={sel} />
    )

  return (
    <div ref={topRef} className="mx-auto grid max-w-7xl gap-6 px-4 py-6 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:py-8">
      {/* preview column */}
      <div className={onAdd ? "" : "lg:sticky lg:top-24 lg:self-start"}>
        <Card className="overflow-hidden">
          <div className="bg-gradient-to-b from-peach to-warm p-4 sm:p-6">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <h1 className="font-display text-xl font-semibold sm:text-2xl">{titles[kind].h}</h1>
                <p className="text-xs text-muted sm:text-sm">{titles[kind].sub}</p>
              </div>
              <Button variant="secondary" size="sm" onClick={reset}><RotateCcw size={14} /> Reset</Button>
            </div>
            {preview}
          </div>
          <div className="space-y-4 p-4 sm:p-5">
            <div>
              <div className="mb-2 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                <Sparkles size={13} className="text-brand" /> Your creation
              </div>
              <ul className="space-y-1 text-[13px]">
                {summarize(groups, sel, half).map((l) => (
                  <li key={l} className="flex gap-2"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{l}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl bg-[#fafafa] p-3 text-[13px]">
              {breakdown.map((l, i) => (
                <div key={i} className="flex justify-between py-0.5">
                  <span className={i === 0 ? 'font-medium' : 'text-[#555]'}>{i === 0 ? l.label : `+ ${l.label}`}</span>
                  <span className="tabular-nums">{money(l.amount)}</span>
                </div>
              ))}
              <div className="mt-2 flex items-center justify-between border-t border-line pt-2 font-semibold">
                <span>Price per item</span>
                <motion.span key={unit} initial={{ scale: 1.15, color: '#F47B0B' }} animate={{ scale: 1, color: '#262626' }} className="tabular-nums">{money(unit)}</motion.span>
              </div>
            </div>
            <Textarea placeholder="Special instructions for the kitchen (optional)" value={note} onChange={(e) => setNote(e.target.value)} className="min-h-[60px]" />
            <div className="flex flex-wrap items-center gap-3">
              <Stepper value={qty} onChange={setQty} min={1} max={20} />
              <div className="ml-auto text-right">
                <div className="text-[11px] text-muted">Total</div>
                <motion.div key={total} initial={{ scale: 1.12 }} animate={{ scale: 1 }} className="font-display text-xl font-semibold text-brand tabular-nums">{money(total)}</motion.div>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <Button variant={onAdd ? 'primary' : 'secondary'} size="lg" className={onAdd ? 'col-span-2' : ''} onClick={() => add(false)}><ShoppingBag size={17} /> {onAdd ? 'Add to Order' : 'Add to Cart'}</Button>
              {!onAdd && <Button size="lg" onClick={() => add(true)}>Add &amp; Checkout</Button>}
            </div>
          </div>
        </Card>
      </div>

      {/* options column */}
      <div className="space-y-4">
        {kind === 'pizza' && hasHalfable && (
          <Card className={cx('flex flex-wrap items-center justify-between gap-3 p-4', halfOn && 'border-brand')}>
            <div className="flex items-center gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-peach text-brand"><SplitSquareHorizontal size={20} /></span>
              <div>
                <div className="text-sm font-semibold">Half &amp; Half</div>
                <div className="text-xs text-muted">Different proteins and vegetables on each half. Priced 50/50.</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant={halfOn ? 'primary' : 'secondary'} size="sm" onClick={() => toggleHalf(!halfOn)}>
                {halfOn ? 'Half & Half: ON' : 'Enable'}
              </Button>
              {halfOn && (
                <div className="inline-flex rounded-xl border border-line p-0.5">
                  {(['left', 'right'] as const).map((s) => (
                    <button key={s} onClick={() => setSide(s)} className={cx('h-8 rounded-lg px-3 text-xs font-semibold capitalize', side === s ? 'bg-brand text-white' : 'text-[#555]')}>
                      {s} half
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        )}

        {groups.map((g) => {
          const isHalfGroup = halfOn && g.halfable
          const current = isHalfGroup ? (side === 'left' ? left : right)[g.id] ?? [] : sel[g.id] ?? []
          const err = showErrors ? (isHalfGroup ? halfErrors[`${g.id}-${side}`] : errors[g.id]) : undefined
          return (
            <OptionGroup
              key={g.id}
              group={g}
              selected={current}
              onToggle={(oid) => onToggle(g.id, oid)}
              error={err}
              factor={isHalfGroup ? 0.5 : 1}
              headerExtra={isHalfGroup ? <span className="rounded-full bg-peach px-2.5 py-0.5 text-[11px] font-semibold text-brand-dark">Editing {side} half</span> : undefined}
            />
          )
        })}
      </div>
    </div>
  )
}
