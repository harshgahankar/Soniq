import { useCallback } from 'react'
import { useCart } from '../store/cartStore'
import { useUI } from '../store/uiStore'
import { useWishlist } from '../store/wishlistStore'

/** Adds to the bag and opens the drawer, which is the confirmation. */
export function useAddToCart() {
  const add = useCart((s) => s.add)
  const setOpen = useCart((s) => s.setOpen)
  return useCallback((line, { open = true } = {}) => {
    add(line)
    if (open) setOpen(true)
  }, [add, setOpen])
}

export function useToggleWishlist() {
  const toggle = useWishlist((s) => s.toggle)
  const toast = useUI((s) => s.toast)
  return useCallback((product, color, options) => {
    const saved = useWishlist.getState().items.some((i) => i.slug === product.slug)
    toggle(product.slug, color, options)
    toast(saved ? `${product.name} removed from wishlist` : `${product.name} saved to wishlist`, saved ? { label: 'Undo', run: () => toggle(product.slug, color, options) } : undefined)
  }, [toggle, toast])
}
