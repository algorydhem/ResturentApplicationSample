import type { CartItem, Product } from '@/types'
import { uid } from '@/utils/format'

export function buildCartItem(product: Product, opts: { sizeId?: string; addonIds?: string[]; qty?: number; note?: string } = {}): CartItem {
  const size = product.sizes.find((s) => s.id === opts.sizeId) ?? product.sizes[0]
  const addons = product.addons.filter((a) => opts.addonIds?.includes(a.id))
  const unitPrice = product.price + (size?.delta ?? 0) + addons.reduce((s, a) => s + a.price, 0)
  const details: string[] = []
  if (product.sizes.length > 1 && size) details.push(`Size: ${size.name}`)
  if (addons.length) details.push(`Add-ons: ${addons.map((a) => a.name).join(', ')}`)
  return {
    id: uid('ci'),
    productId: product.id,
    name: product.name,
    image: product.image,
    unitPrice,
    qty: opts.qty ?? 1,
    details,
    sizeId: size?.id,
    addonIds: addons.map((a) => a.id),
    recipe: [...product.recipe, ...addons.flatMap((a) => a.recipe ?? [])],
    note: opts.note,
  }
}

export const stockLeft = (p: Product) => (p.finishedStock === undefined ? Infinity : p.finishedStock)
export const isSellable = (p: Product) => p.available && stockLeft(p) > 0
