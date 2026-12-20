import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { SectionHeading } from '../components/animation/Reveal'
import { ProductImage } from '../components/products/ProductImage'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Meta } from '../components/ui/Meta'
import { EmptyState } from '../components/ui/States'
import { describeVariant } from '../components/shopping/CartLine'
import { DEFAULT_OPTIONS, getProduct } from '../data/products'
import { useAddToCart } from '../hooks/useActions'
import { useUI } from '../store/uiStore'
import { useWishlist } from '../store/wishlistStore'
import { formatINR } from '../utils/money'

export default function Wishlist() {
  const { items, remove, save } = useWishlist()
  const add = useAddToCart()
  const toast = useUI((s) => s.toast)
  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Wishlist" description="The SONIQ products you have saved." />
      <div className="wrap">
        <SectionHeading as="h1" lines={['Wishlist']} />
        {items.length === 0 ? (
          <div className="mt-12">
            <EmptyState title="Nothing saved yet." text="Tap the heart on any product and it will wait for you here.">
              <PrimaryButton to="/shop">Browse products</PrimaryButton>
              <SecondaryButton to="/compare">Compare models</SecondaryButton>
            </EmptyState>
          </div>
        ) : (
          <ul className="mt-12 grid gap-x-6 gap-y-14 sm:grid-cols-2 xl:grid-cols-3">
            <AnimatePresence initial={false} mode="popLayout">
              {items.map(({ slug, color, options }) => {
                const p = getProduct(slug)
                return (
                  <motion.li key={slug} layout exit={{ opacity: 0, scale: 0.96 }} transition={{ duration: 0.3 }}>
                    <Link to={`/product/${slug}?color=${color}`} className="block bg-graphite"><ProductImage slug={slug} color={color} className="aspect-square w-full object-contain transition-transform duration-500 ease-soniq hover:scale-[1.03]" /></Link>
                    <div className="mt-5 flex justify-between gap-4"><h2 className="h3"><Link to={`/product/${slug}?color=${color}`} className="hover:text-cyan">{p.name}</Link></h2><p className="price text-lg">{formatINR(p.price)}</p></div>
                    <p className="mt-1 text-titanium">{describeVariant({ color, options })}</p>
                    <div className="mt-5 flex items-center gap-5">
                      <PrimaryButton size="md" onClick={() => { remove(slug); add({ slug, color, options: p.customizable ? options ?? DEFAULT_OPTIONS : null }) }}>Move to bag</PrimaryButton>
                      <button type="button" onClick={() => { remove(slug); toast(`${p.name} removed from wishlist`, { label: 'Undo', run: () => save(slug, color, options) }) }} className="min-h-11 text-titanium underline-offset-4 hover:text-platinum hover:underline">Remove</button>
                    </div>
                  </motion.li>
                )
              })}
            </AnimatePresence>
          </ul>
        )}
      </div>
    </div>
  )
}
