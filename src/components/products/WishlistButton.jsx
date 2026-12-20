import { Heart } from 'lucide-react'
import { motion } from 'motion/react'
import { useWishlist } from '../../store/wishlistStore'
import { useToggleWishlist } from '../../hooks/useActions'

export function WishlistButton({ product, color, options, className = '', withLabel = false }) {
  const saved = useWishlist((s) => s.items.some((i) => i.slug === product.slug))
  const toggle = useToggleWishlist()
  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={withLabel ? undefined : `${saved ? 'Remove' : 'Save'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}
      onClick={() => toggle(product, color, options)}
      className={`inline-flex items-center justify-center gap-3 transition-colors hover:text-cyan ${withLabel ? 'min-h-11 font-medium' : 'size-11'} ${saved ? 'text-cyan' : 'text-platinum'} ${className}`}
    >
      <motion.span key={saved} initial={{ scale: 0.6 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 500, damping: 14 }}>
        <Heart size={20} fill={saved ? 'currentColor' : 'none'} strokeWidth={1.6} />
      </motion.span>
      {withLabel && (saved ? 'Saved to wishlist' : 'Save to wishlist')}
    </button>
  )
}
