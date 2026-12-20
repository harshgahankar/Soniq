import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { X } from 'lucide-react'
import { useCart, useCartSummary } from '../../store/cartStore'
import { IconButton, PrimaryButton, SecondaryButton } from '../ui/Buttons'
import { Dialog } from '../ui/Dialog'
import { CartLine } from './CartLine'
import { Totals } from './Totals'

export function CartDrawer() {
  const { open, setOpen } = useCart()
  const summary = useCartSummary()
  const { pathname } = useLocation()
  const close = () => setOpen(false)
  useEffect(() => setOpen(false), [pathname, setOpen])
  return (
    <Dialog open={open} onClose={close} variant="right" label="Shopping bag">
      <div className="flex h-full flex-col">
        <div className="flex h-[var(--nav-h)] shrink-0 items-center justify-between border-b border-line px-5 md:px-7">
          <h2 className="font-display text-xl font-medium">Your bag{summary.count > 0 && <span className="ml-2 text-titanium">{summary.count}</span>}</h2>
          <IconButton label="Close bag" className="-mr-2.5" onClick={close}><X size={22} /></IconButton>
        </div>
        {summary.lines.length === 0 ? (
          <div className="flex flex-1 flex-col justify-center px-5 md:px-7">
            <p className="h2">Quiet in here.</p>
            <p className="body mt-3">Your bag is empty. Start with the headphones everything else is measured against.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <PrimaryButton to="/product/x1" size="md" onClick={close}>Explore X1</PrimaryButton>
              <SecondaryButton to="/shop" size="md" onClick={close}>Shop all</SecondaryButton>
            </div>
          </div>
        ) : (
          <>
            <ul className="flex-1 overflow-y-auto overflow-x-hidden px-5 md:px-7"><AnimatePresence initial={false}>{summary.lines.map((l) => <CartLine key={l.id} line={l} compact onNavigate={close} />)}</AnimatePresence></ul>
            <div className="border-t border-line px-5 py-6 md:px-7">
              <Totals summary={summary} />
              <div className="mt-6 grid grid-cols-2 gap-3">
                <SecondaryButton to="/cart" size="md" onClick={close}>View bag</SecondaryButton>
                <PrimaryButton to="/checkout" size="md" onClick={close}>Checkout</PrimaryButton>
              </div>
            </div>
          </>
        )}
      </div>
    </Dialog>
  )
}
