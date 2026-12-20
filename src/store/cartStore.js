import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { useMemo } from 'react'
import { getProduct } from '../data/products'
import { totals } from '../utils/money'

export const MAX_QTY = 10
const lineId = (slug, color, options) => [slug, color, options?.finish, options?.cushion].filter(Boolean).join('|')

export const useCart = create(
  persist(
    (set) => ({
      lines: [],
      open: false,
      setOpen: (open) => set({ open }),
      add: ({ slug, color, qty = 1, options = null }) =>
        set((s) => {
          const id = lineId(slug, color, options)
          const found = s.lines.find((l) => l.id === id)
          return {
            lines: found
              ? s.lines.map((l) => (l.id === id ? { ...l, qty: Math.min(MAX_QTY, l.qty + qty) } : l))
              : [...s.lines, { id, slug, color, options, qty: Math.min(MAX_QTY, qty) }],
          }
        }),
      setQty: (id, qty) => set((s) => ({ lines: s.lines.map((l) => (l.id === id ? { ...l, qty: Math.max(1, Math.min(MAX_QTY, qty)) } : l)) })),
      remove: (id) => set((s) => ({ lines: s.lines.filter((l) => l.id !== id) })),
      clear: () => set({ lines: [] }),
    }),
    {
      name: 'soniq-cart',
      partialize: (s) => ({ lines: s.lines }),
      // Drop anything that no longer matches the catalogue.
      merge: (saved, current) => ({
        ...current,
        lines: (saved?.lines ?? []).filter((l) => getProduct(l?.slug)?.colors.includes(l.color) && Number.isInteger(l.qty) && l.qty > 0),
      }),
    },
  ),
)

/** Lines joined with the catalogue; prices always come from the product, never from storage. */
export const resolveLines = (lines) => lines.map((l) => ({ ...l, product: getProduct(l.slug), price: getProduct(l.slug).price }))

export function useCartSummary(shipping) {
  const lines = useCart((s) => s.lines)
  const { method, gift } = shipping ?? {}
  return useMemo(() => {
    const resolved = resolveLines(lines)
    return { lines: resolved, ...totals(resolved, { method, gift }) }
  }, [lines, method, gift])
}
