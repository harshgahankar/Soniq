import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { COLORS, CUSHIONS, FINISHES } from '../../data/products'
import { useCart } from '../../store/cartStore'
import { useUI } from '../../store/uiStore'
import { useWishlist } from '../../store/wishlistStore'
import { formatINR } from '../../utils/money'
import { ProductImage } from '../products/ProductImage'
import { QuantitySelector } from '../ui/Controls'

export const describeVariant = ({ color, options }) =>
  [COLORS[color].name, options && FINISHES[options.finish]?.name, options && CUSHIONS[options.cushion]?.name].filter(Boolean).join(', ')

/** One bag entry. `readOnly` is used by checkout review and the order summary. */
export function CartLine({ line, readOnly = false, compact = false, onNavigate }) {
  const { setQty, remove, add } = useCart()
  const save = useWishlist((s) => s.save)
  const toast = useUI((s) => s.toast)
  const { product, color, options, qty, price, id } = line
  const undo = { label: 'Undo', run: () => add(line) }
  const action = 'min-h-11 text-sm text-titanium underline-offset-4 hover:text-platinum hover:underline'
  const to = `/product/${product.slug}?color=${color}`
  return (
    <motion.li layout="position" exit={{ opacity: 0, x: 40 }} transition={{ duration: 0.28 }} className="flex gap-4 border-b border-line py-5 md:gap-6">
      <Link to={to} onClick={onNavigate} tabIndex={-1} aria-hidden="true" className={`shrink-0 bg-graphite ${compact ? 'size-24' : 'size-24 md:size-40'}`}>
        <ProductImage slug={product.slug} color={color} sizes="160px" alt="" className="size-full object-contain" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-4">
          <Link to={to} onClick={onNavigate} className={`font-display font-medium hover:text-cyan ${compact ? 'text-lg' : 'text-xl md:text-2xl'}`}>{product.name}</Link>
          <p className={`price ${compact ? '' : 'md:text-xl'}`}>{formatINR(price * qty)}</p>
        </div>
        <p className="mt-1 text-[0.9375rem] text-titanium">{describeVariant(line)}</p>
        {readOnly ? (
          <p className="mt-2 text-[0.9375rem] text-titanium">Quantity {qty}{qty > 1 && `, ${formatINR(price)} each`}</p>
        ) : (
          <div className="mt-auto flex flex-wrap items-center gap-x-5 gap-y-1 pt-3">
            <QuantitySelector size="sm" value={qty} onChange={(n) => setQty(id, n)} label={`Quantity of ${product.name}`} />
            <button type="button" className={action} onClick={() => { remove(id); toast(`${product.name} removed`, undo) }}>Remove</button>
            <button type="button" className={action} onClick={() => { save(product.slug, color, options); remove(id); toast(`${product.name} moved to wishlist`, undo) }}>Move to wishlist</button>
          </div>
        )}
      </div>
    </motion.li>
  )
}
