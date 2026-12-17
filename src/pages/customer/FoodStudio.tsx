import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowRight, ChevronLeft } from 'lucide-react'
import type { BuilderKind } from '@/types'
import { BuilderStudio } from '@/components/food-builder/BuilderStudio'
import { PizzaPreview } from '@/components/food-builder/PizzaPreview'
import { BurgerPreview } from '@/components/food-builder/BurgerPreview'
import { PastaPreview } from '@/components/food-builder/PastaPreview'
import { useStore } from '@/context/store'
import { defaultSelections } from '@/features/customizations/engine'
import { Badge } from '@/components/common/ui'
import { money } from '@/utils/format'

export function FoodStudioHome() {
  const groups = useStore((s) => s.groups)
  const products = useStore((s) => s.products)
  const g = (k: BuilderKind) => groups.filter((x) => x.builder === k)
  const base = (k: BuilderKind) => products.find((p) => p.builder === k)?.price ?? 0

  const pizzaSel = { ...defaultSelections(g('pizza')), 'pz-protein': ['pz-pr-chicken'], 'pz-veg': ['pz-v-capsicum', 'pz-v-onion'] }
  const burgerSel = { ...defaultSelections(g('burger')), 'bg-qty': ['bg-q-double'], 'bg-cheese': ['bg-ch-cheddar'], 'bg-veg': ['bg-v-lettuce', 'bg-v-tomato'] }
  const pastaSel = { ...defaultSelections(g('pasta')), 'ps-protein': ['ps-p-chicken'], 'ps-veg': ['ps-v-mushroom'], 'ps-cheese': ['ps-c-parmesan'] }

  const cards = [
    { kind: 'pizza' as const, title: 'Pizza Builder', text: 'Four sizes, four crusts, half-and-half toppings.', node: <PizzaPreview groups={g('pizza')} selections={pizzaSel} half={null} /> },
    { kind: 'burger' as const, title: 'Burger Builder', text: 'Single, double or triple — stacked your way.', node: <BurgerPreview groups={g('burger')} selections={burgerSel} /> },
    { kind: 'pasta' as const, title: 'Pasta Builder', text: 'Pick a pasta, a sauce, a protein and veggies.', node: <PastaPreview groups={g('pasta')} selections={pastaSel} /> },
  ]

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mx-auto mb-10 max-w-2xl text-center">
        <Badge tone="orange" className="mb-3">Interactive Food Studio</Badge>
        <h1 className="font-display text-4xl font-bold">Build it. <span className="text-brand">See it.</span> Eat it.</h1>
        <p className="mt-3 text-[#555]">Every ingredient you choose appears on your dish instantly, with live pricing — and the kitchen receives your exact build.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {cards.map((c) => (
          <Link key={c.kind} to={`/food-studio/${c.kind}`} className="group overflow-hidden rounded-3xl border border-line bg-white shadow-card transition hover:-translate-y-1 hover:border-brand hover:shadow-pop">
            <div className="h-[300px] overflow-hidden bg-gradient-to-b from-peach to-warm p-4">
              <div className="pointer-events-none mx-auto h-full max-w-[300px] origin-top scale-[.78] sm:scale-90">{c.node}</div>
            </div>
            <div className="flex items-center justify-between p-5">
              <div>
                <h2 className="font-display text-lg font-semibold">{c.title}</h2>
                <p className="mt-0.5 text-sm text-muted">{c.text}</p>
                <p className="mt-2 text-sm font-semibold text-brand">From {money(base(c.kind))}</p>
              </div>
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand text-white transition group-hover:translate-x-1"><ArrowRight size={20} /></span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  )
}

export function FoodStudioBuilder() {
  const { kind } = useParams()
  if (kind !== 'pizza' && kind !== 'burger' && kind !== 'pasta') return <Navigate to="/food-studio" replace />
  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-5 sm:px-6">
        <Link to="/food-studio" className="inline-flex items-center gap-1 text-sm font-semibold text-muted hover:text-brand"><ChevronLeft size={16} /> Food Studio</Link>
      </div>
      <BuilderStudio key={kind} kind={kind} />
    </div>
  )
}
