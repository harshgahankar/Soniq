import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { Eye, Plus } from 'lucide-react'
import { COLORS, DEFAULT_OPTIONS } from '../../data/products'
import { useAddToCart } from '../../hooks/useActions'
import { prefersReduced } from '../../utils/device'
import { formatINR } from '../../utils/money'
import { ColorSelector } from '../ui/Controls'
import { IconButton } from '../ui/Buttons'
import { ProductImage } from './ProductImage'
import { WishlistButton } from './WishlistButton'

/**
 * An open composition rather than a boxed card: the product stands on the page,
 * its data sits on one baseline beneath. `stage` sets how much room the render gets.
 */
export function ProductCard({ product, stage = 'aspect-square', imageClass = '', sizes, headingLevel: H = 'h3', onQuickView, big = false, color: preferred }) {
  const [color, setColor] = useState(preferred ?? product.colors[0])
  const add = useAddToCart()
  const box = useRef()
  const x = useSpring(useMotionValue(0), { stiffness: 120, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 120, damping: 16 })
  const move = (e) => {
    if (e.pointerType !== 'mouse' || prefersReduced()) return
    const r = box.current.getBoundingClientRect()
    x.set(((e.clientX - r.left) / r.width - 0.5) * 22)
    y.set(((e.clientY - r.top) / r.height - 0.5) * 16)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }
  return (
    <article className="group/card relative flex flex-col">
      <div ref={box} onPointerMove={move} onPointerLeave={leave} className={`relative overflow-hidden bg-graphite ${stage}`}>
        <div className="absolute inset-0 transition-opacity duration-500 md:opacity-40 md:group-hover/card:opacity-100" style={{ background: `radial-gradient(55% 45% at 50% 58%, ${COLORS[color].hex}40, transparent 75%)` }} />
        <Link to={`/product/${product.slug}?color=${color}`} tabIndex={-1} aria-hidden="true" className="absolute inset-0 grid place-items-center">
          <AnimatePresence initial={false}>
            <motion.div key={color} className="absolute inset-0 grid place-items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }} style={{ x, y }}>
              <ProductImage slug={product.slug} color={color} sizes={sizes} alt="" className={`h-full w-full object-contain transition-transform duration-700 ease-soniq group-hover/card:scale-[1.04] ${imageClass}`} />
            </motion.div>
          </AnimatePresence>
        </Link>
        <WishlistButton product={product} color={color} className="absolute right-2 top-2" />
        {onQuickView && (
          <button type="button" onClick={() => onQuickView(product, color)} className="absolute bottom-3 right-3 inline-flex h-11 items-center gap-2 rounded-[3px] bg-obsidian/80 px-4 text-sm font-medium transition hover:text-cyan md:translate-y-2 md:opacity-0 md:focus-visible:translate-y-0 md:focus-visible:opacity-100 md:group-hover/card:translate-y-0 md:group-hover/card:opacity-100">
            <Eye size={16} /> Quick view
          </button>
        )}
      </div>
      <div className="flex items-start justify-between gap-4 pt-5">
        <div className="min-w-0">
          <H className={big ? 'h2' : 'h3'}>
            <Link to={`/product/${product.slug}?color=${color}`} className="transition-colors hover:text-cyan">{product.name}</Link>
          </H>
          <p className={`mt-1.5 text-titanium ${big ? 'lead' : 'text-[0.9375rem] leading-relaxed'}`}>{product.short}</p>
        </div>
        <p className={`price shrink-0 ${big ? 'text-2xl md:text-3xl' : 'text-lg'}`}>{formatINR(product.price)}</p>
      </div>
      <div className="mt-auto flex items-center justify-between pt-3">
        <div className="-ml-1.5"><ColorSelector size="sm" colors={product.colors} value={color} onChange={setColor} label={`${product.name} colour`} /></div>
        <div className="flex items-center gap-1">
          <Link to={`/product/${product.slug}?color=${color}`} className="inline-flex min-h-11 items-center px-3 text-[0.9375rem] font-medium transition-colors hover:text-cyan" aria-label={`View ${product.name}`}>View</Link>
          <IconButton label={`Add ${product.name} to bag`} className="border border-[#3a3a42] hover:border-cyan" onClick={() => add({ slug: product.slug, color, options: product.customizable ? DEFAULT_OPTIONS : null })}><Plus size={20} /></IconButton>
        </div>
      </div>
    </article>
  )
}
