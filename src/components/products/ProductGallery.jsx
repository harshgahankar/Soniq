import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Box } from 'lucide-react'
import { COLORS, PRODUCT_VIEWS } from '../../data/products'
import { ProductImage } from './ProductImage'
import { ProductViewer } from './ProductViewer'

const NAMES = { angle: 'Three-quarter view', front: 'Front view', detail: 'Detail' }

/** 3D first, with stills beside it. Both follow the chosen colour. */
export function ProductGallery({ product, color, options }) {
  const [view, setView] = useState('3d')
  const thumb = (on) => `relative size-18 shrink-0 bg-graphite transition-shadow md:size-20 ${on ? 'shadow-[inset_0_0_0_2px_var(--color-cyan)]' : 'hover:shadow-[inset_0_0_0_1px_#55555f]'}`
  return (
    <div className="lg:sticky lg:top-[var(--nav-h)]">
      <div className="relative h-[clamp(340px,62svh,720px)] overflow-hidden lg:h-[calc(100svh-var(--nav-h)-120px)]">
        <div aria-hidden="true" className="absolute inset-0 transition-[background] duration-700" style={{ background: `radial-gradient(50% 45% at 50% 55%, ${COLORS[color].hex}3d, transparent 75%)` }} />
        {view === '3d' ? (
          <ProductViewer slug={product.slug} color={color} {...options} className="h-full" hotspots={product.slug === 'x1'} />
        ) : (
          <AnimatePresence initial={false}>
            <motion.div key={view + color} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.3 }} className="absolute inset-0">
              <ProductImage slug={product.slug} color={color} view={view} eager sizes="(min-width: 1024px) 60vw, 100vw" alt={`${product.name} in ${COLORS[color].name}, ${NAMES[view].toLowerCase()}`} className="size-full object-contain" />
            </motion.div>
          </AnimatePresence>
        )}
      </div>
      <div className="mt-4 flex gap-2" role="group" aria-label="Product views">
        <button type="button" aria-pressed={view === '3d'} onClick={() => setView('3d')} className={`${thumb(view === '3d')} grid place-items-center`}><span className="flex flex-col items-center gap-1 text-sm"><Box size={20} strokeWidth={1.6} />3D</span></button>
        {PRODUCT_VIEWS.map((v) => (
          <button key={v} type="button" aria-pressed={view === v} aria-label={NAMES[v]} onClick={() => setView(v)} className={thumb(view === v)}><ProductImage slug={product.slug} color={color} view={v} alt="" sizes="80px" className="size-full object-contain" /></button>
        ))}
      </div>
    </div>
  )
}
