import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { accessories, mainProducts } from '../../data/products'
import { formatINR } from '../../utils/money'
import { ProductImage } from '../products/ProductImage'

export function MegaMenu({ open }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div id="mega" initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} transition={{ duration: 0.36, ease: [0.2, 0.8, 0.2, 1] }} className="hidden overflow-hidden bg-obsidian lg:block">
          <div className="wrap grid grid-cols-[repeat(4,1fr)_minmax(220px,0.9fr)] gap-x-6 pb-10 pt-4">
            {mainProducts.map((p, i) => (
              <motion.div key={p.slug} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04, duration: 0.4 }}>
                <Link to={`/product/${p.slug}`} className="group block">
                  <ProductImage slug={p.slug} color={i === 1 ? 'silver' : p.colors[0]} alt="" sizes="22vw" eager className="aspect-[5/4] w-full object-contain transition-transform duration-500 ease-soniq group-hover:scale-105" />
                  <p className="font-display text-lg font-medium transition-colors group-hover:text-cyan">{p.name}</p>
                  <p className="price mt-0.5 text-[0.9375rem] text-titanium">{formatINR(p.price)}</p>
                </Link>
              </motion.div>
            ))}
            <div className="border-l border-line pl-8 pt-6">
              <ul>
                <li><Link to="/shop" className="flex min-h-11 items-center font-display text-lg font-medium hover:text-cyan">All products</Link></li>
                <li><Link to="/configurator" className="flex min-h-11 items-center font-display text-lg font-medium hover:text-cyan">Configure your X1</Link></li>
                {accessories.map((a) => (
                  <li key={a.slug}><Link to={`/product/${a.slug}`} className="flex min-h-10 items-center text-[0.9375rem] text-titanium hover:text-platinum">{a.name.replace('SONIQ ', '')}</Link></li>
                ))}
              </ul>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
