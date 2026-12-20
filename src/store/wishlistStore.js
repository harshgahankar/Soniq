import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { getProduct } from '../data/products'

export const useWishlist = create(
  persist(
    (set) => ({
      items: [], // [{ slug, color, options? }], one entry per product
      toggle: (slug, color, options) =>
        set((s) => ({ items: s.items.some((i) => i.slug === slug) ? s.items.filter((i) => i.slug !== slug) : [...s.items, { slug, color, options }] })),
      save: (slug, color, options) => set((s) => ({ items: [...s.items.filter((i) => i.slug !== slug), { slug, color, options }] })),
      remove: (slug) => set((s) => ({ items: s.items.filter((i) => i.slug !== slug) })),
    }),
    {
      name: 'soniq-wishlist',
      merge: (saved, current) => ({ ...current, items: (saved?.items ?? []).filter((i) => getProduct(i?.slug)?.colors.includes(i.color)) }),
    },
  ),
)
