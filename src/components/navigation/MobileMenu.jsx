import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion } from 'motion/react'
import { X } from 'lucide-react'
import { mainProducts } from '../../data/products'
import { useUI } from '../../store/uiStore'
import { useWishlist } from '../../store/wishlistStore'
import { ProductImage } from '../products/ProductImage'
import { IconButton } from '../ui/Buttons'
import { Dialog } from '../ui/Dialog'
import { Wordmark } from '../ui/Logo'

const LINKS = [['/shop', 'Shop'], ['/technology', 'Technology'], ['/configurator', 'Experience'], ['/compare', 'Compare'], ['/about', 'About'], ['/support', 'Support']]

export function MobileMenu() {
  const { menuOpen, set } = useUI()
  const wished = useWishlist((s) => s.items.length)
  const { pathname } = useLocation()
  const close = () => set({ menuOpen: false })
  useEffect(() => set({ menuOpen: false }), [pathname, set])
  return (
    <Dialog open={menuOpen} onClose={close} variant="right" label="Menu">
      <div className="flex h-full flex-col overflow-y-auto">
        <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between px-5">
          <Wordmark className="h-[18px] w-auto" />
          <IconButton label="Close menu" className="-mr-2.5" onClick={close}><X size={22} /></IconButton>
        </div>
        <nav aria-label="Mobile" className="px-5 pt-4">
          <ul>
            {LINKS.map(([to, name], i) => (
              <motion.li key={to} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.08 + i * 0.04, duration: 0.4 }}>
                <Link to={to} onClick={close} aria-current={pathname === to ? 'page' : undefined} className="flex min-h-14 items-center font-display text-4xl font-medium tracking-tight aria-[current=page]:text-cyan">{name}</Link>
              </motion.li>
            ))}
          </ul>
          <Link to="/wishlist" onClick={close} className="mt-4 flex min-h-12 items-center justify-between border-y border-line text-titanium">Wishlist <span className="price text-platinum">{wished}</span></Link>
        </nav>
        <ul className="mt-auto grid grid-cols-4 gap-2 px-5 pb-8 pt-8">
          {mainProducts.map((p) => (
            <li key={p.slug}>
              <Link to={`/product/${p.slug}`} onClick={close} className="block text-center text-xs text-titanium">
                <ProductImage slug={p.slug} color={p.colors[0]} alt="" sizes="22vw" className="aspect-square w-full object-contain" />
                {p.name.replace('SONIQ ', '')}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Dialog>
  )
}
