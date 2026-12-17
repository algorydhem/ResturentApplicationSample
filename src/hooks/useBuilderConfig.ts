import { useMemo } from 'react'
import { useStore } from '@/context/store'
import type { BuilderConfig, BuilderKind } from '@/types'

/** Builds a configuration for a builder from live store data, so admin edits reflect instantly in the Food Studio. */
export function useBuilderConfig(kind: BuilderKind): BuilderConfig | null {
  const groups = useStore((s) => s.groups)
  const products = useStore((s) => s.products)
  return useMemo(() => {
    const product = products.find((p) => p.builder === kind)
    if (!product) return null
    return {
      kind,
      productId: product.id,
      title: product.name,
      basePrice: product.price,
      groups: groups.filter((g) => g.builder === kind),
    }
  }, [kind, groups, products])
}
