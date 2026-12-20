import { AnimatePresence } from 'motion/react'
import { SectionHeading } from '../components/animation/Reveal'
import { CartLine } from '../components/shopping/CartLine'
import { Totals } from '../components/shopping/Totals'
import { ProductCard } from '../components/products/ProductCard'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Meta } from '../components/ui/Meta'
import { EmptyState } from '../components/ui/States'
import { accessories } from '../data/products'
import { useCartSummary } from '../store/cartStore'

export default function Cart() {
  const summary = useCartSummary()
  const extras = accessories.filter((a) => !summary.lines.some((l) => l.slug === a.slug)).slice(0, 3)
  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Your bag" description="Review the SONIQ products in your bag." />
      <div className="wrap">
        <SectionHeading as="h1" lines={['Your bag']} />
        {summary.lines.length === 0 ? (
          <div className="mt-12">
            <EmptyState title="Quiet in here." text="Your bag is empty. Anything you add stays here, even after you close the page.">
              <PrimaryButton to="/shop">Shop the collection</PrimaryButton>
              <SecondaryButton to="/wishlist">Open wishlist</SecondaryButton>
            </EmptyState>
          </div>
        ) : (
          <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_380px]">
            <ul className="border-t border-line"><AnimatePresence initial={false}>{summary.lines.map((l) => <CartLine key={l.id} line={l} />)}</AnimatePresence></ul>
            <aside aria-label="Summary">
              <div className="bg-graphite p-6 md:p-8 lg:sticky lg:top-28">
                <h2 className="h3 mb-6">Summary</h2>
                <Totals summary={summary} />
                <PrimaryButton to="/checkout" className="mt-8 w-full">Checkout</PrimaryButton>
                <SecondaryButton to="/shop" className="mt-3 w-full">Continue shopping</SecondaryButton>
              </div>
            </aside>
          </div>
        )}
        {summary.lines.length > 0 && extras.length > 0 && (
          <section className="mt-28" aria-label="Accessories">
            <h2 className="h2">Keep them in good company</h2>
            <div className="mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{extras.map((p) => <ProductCard key={p.slug} product={p} />)}</div>
          </section>
        )}
      </div>
    </div>
  )
}
