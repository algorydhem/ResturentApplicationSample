import type { BuilderConfig, CustomGroup, CustomOption, RecipeLine, Selections } from '@/types'

/**
 * Configuration-driven customization engine.
 * Every builder (pizza, burger, pasta) is described by a list of CustomGroups; no builder-specific
 * logic lives here. Rules supported: single / multiple selection, required / optional,
 * min / max selections, per-option pricing, enable / out-of-stock flags and half-and-half groups.
 */

export interface HalfSelections {
  left: Selections
  right: Selections
}

export const selectable = (o: CustomOption) => o.enabled && o.inStock

export function visibleOptions(g: CustomGroup) {
  return g.options.filter((o) => o.enabled)
}

export function defaultSelections(groups: CustomGroup[]): Selections {
  const sel: Selections = {}
  for (const g of groups) {
    if (g.required) {
      const first = g.options.find(selectable)
      sel[g.id] = first ? [first.id] : []
    } else {
      sel[g.id] = []
    }
  }
  return sel
}

/** Returns the next selection list after the customer taps an option. */
export function toggleOption(g: CustomGroup, current: string[], optionId: string): string[] {
  const opt = g.options.find((o) => o.id === optionId)
  if (!opt || !selectable(opt)) return current
  const has = current.includes(optionId)
  if (g.type === 'single') {
    if (has) return g.required ? current : []
    return [optionId]
  }
  if (has) {
    const next = current.filter((x) => x !== optionId)
    return next.length < g.min ? current : next
  }
  if (current.length >= g.max) {
    // swap out the oldest so the tap always has an effect when max is reached
    return g.max === 1 ? [optionId] : current
  }
  return [...current, optionId]
}

export function groupCapReached(g: CustomGroup, current: string[]) {
  return g.type === 'multiple' && current.length >= g.max
}

export function validate(groups: CustomGroup[], sel: Selections): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const g of groups) {
    const chosen = (sel[g.id] ?? []).filter((id) => g.options.some((o) => o.id === id && selectable(o)))
    const min = g.required ? Math.max(1, g.min) : g.min
    if (chosen.length < min) errors[g.id] = `Choose at least ${min} from ${g.name}`
    if (chosen.length > g.max) errors[g.id] = `Choose at most ${g.max} from ${g.name}`
  }
  return errors
}

function optionsOf(groups: CustomGroup[], sel: Selections, filter?: (g: CustomGroup) => boolean) {
  const out: { group: CustomGroup; option: CustomOption }[] = []
  for (const g of groups) {
    if (filter && !filter(g)) continue
    for (const id of sel[g.id] ?? []) {
      const option = g.options.find((o) => o.id === id)
      if (option) out.push({ group: g, option })
    }
  }
  return out
}

/** Price of the customization on top of the base price. Half-and-half groups are priced 50/50. */
export function extrasPrice(groups: CustomGroup[], sel: Selections, half?: HalfSelections | null): number {
  if (!half) return optionsOf(groups, sel).reduce((s, x) => s + x.option.price, 0)
  const shared = optionsOf(groups, sel, (g) => !g.halfable).reduce((s, x) => s + x.option.price, 0)
  const l = optionsOf(groups, half.left, (g) => !!g.halfable).reduce((s, x) => s + x.option.price, 0)
  const r = optionsOf(groups, half.right, (g) => !!g.halfable).reduce((s, x) => s + x.option.price, 0)
  return shared + (l + r) / 2
}

export function totalPrice(cfg: BuilderConfig, sel: Selections, half?: HalfSelections | null) {
  return Math.round(cfg.basePrice + extrasPrice(cfg.groups, sel, half))
}

export interface PriceLine {
  label: string
  amount: number
}

export function priceBreakdown(cfg: BuilderConfig, sel: Selections, half?: HalfSelections | null): PriceLine[] {
  const lines: PriceLine[] = [{ label: `Base ${cfg.title}`, amount: cfg.basePrice }]
  const push = (o: CustomOption, factor = 1, tag = '') => {
    if (o.price) lines.push({ label: `${o.name}${tag}`, amount: o.price * factor })
  }
  for (const g of cfg.groups) {
    if (half && g.halfable) {
      for (const id of half.left[g.id] ?? []) {
        const o = g.options.find((x) => x.id === id)
        if (o) push(o, 0.5, ' (left half)')
      }
      for (const id of half.right[g.id] ?? []) {
        const o = g.options.find((x) => x.id === id)
        if (o) push(o, 0.5, ' (right half)')
      }
    } else {
      for (const id of sel[g.id] ?? []) {
        const o = g.options.find((x) => x.id === id)
        if (o) push(o)
      }
    }
  }
  return lines
}

/** Human-readable lines for cart, kitchen ticket and tracking. */
export function summarize(groups: CustomGroup[], sel: Selections, half?: HalfSelections | null): string[] {
  const lines: string[] = []
  for (const g of groups) {
    if (half && g.halfable) {
      const name = (s: Selections) =>
        (s[g.id] ?? []).map((id) => g.options.find((o) => o.id === id)?.name).filter(Boolean).join(', ') || 'None'
      lines.push(`${g.name} — Left half: ${name(half.left)}`)
      lines.push(`${g.name} — Right half: ${name(half.right)}`)
      continue
    }
    const names = (sel[g.id] ?? []).map((id) => g.options.find((o) => o.id === id)?.name).filter(Boolean)
    if (names.length) lines.push(`${g.name}: ${names.join(', ')}`)
    else if (g.type === 'multiple' && !g.required && g.options.length) lines.push(`${g.name}: None`)
  }
  return lines
}

/** How many units of a group's recipe are consumed (e.g. a double burger uses 2 × the patty recipe). */
function scaleFactor(groups: CustomGroup[], sel: Selections, g: CustomGroup): number {
  let f = 1
  if (g.scaleBy) {
    const q = Number(visualsOf(groups, sel, g.scaleBy)[0])
    if (q > 0) f = q
  }
  for (const og of groups) {
    for (const id of sel[og.id] ?? []) {
      const o = og.options.find((x) => x.id === id)
      if (o && o.scalesGroup === g.id) f += 1
    }
  }
  return f
}

/** Raw-ingredient consumption of one customised item (used for inventory deduction and COGS). */
export function recipeOf(groups: CustomGroup[], sel: Selections, half?: HalfSelections | null): RecipeLine[] {
  const acc = new Map<string, number>()
  const add = (lines: RecipeLine[], factor = 1) => {
    for (const l of lines) acc.set(l.ingredientId, (acc.get(l.ingredientId) ?? 0) + l.qty * factor)
  }
  if (!half) {
    optionsOf(groups, sel).forEach((x) => add(x.option.recipe, scaleFactor(groups, sel, x.group)))
  } else {
    optionsOf(groups, sel, (g) => !g.halfable).forEach((x) => add(x.option.recipe, scaleFactor(groups, sel, x.group)))
    optionsOf(groups, half.left, (g) => !!g.halfable).forEach((x) => add(x.option.recipe, 0.5))
    optionsOf(groups, half.right, (g) => !!g.halfable).forEach((x) => add(x.option.recipe, 0.5))
  }
  return [...acc.entries()].map(([ingredientId, qty]) => ({ ingredientId, qty: Math.round(qty * 10000) / 10000 }))
}

/** Remove selections that refer to options which have since been disabled or deleted by the admin. */
export function sanitize(groups: CustomGroup[], sel: Selections): Selections {
  const next: Selections = {}
  for (const g of groups) {
    next[g.id] = (sel[g.id] ?? []).filter((id) => g.options.some((o) => o.id === id && selectable(o)))
  }
  const fallback = defaultSelections(groups)
  for (const g of groups) if (g.required && next[g.id].length === 0) next[g.id] = fallback[g.id]
  return next
}

export const nameOf = (groups: CustomGroup[], sel: Selections, groupId: string) =>
  (sel[groupId] ?? []).map((id) => groups.find((g) => g.id === groupId)?.options.find((o) => o.id === id)?.name ?? '')

export const visualsOf = (groups: CustomGroup[], sel: Selections, groupId: string): string[] => {
  const g = groups.find((x) => x.id === groupId)
  if (!g) return []
  return (sel[groupId] ?? []).map((id) => g.options.find((o) => o.id === id)?.visual ?? '').filter(Boolean)
}
