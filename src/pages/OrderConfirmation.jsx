import { useNavigate } from 'react-router-dom'
import { SectionHeading } from '../components/animation/Reveal'
import { CartLine } from '../components/shopping/CartLine'
import { Totals } from '../components/shopping/Totals'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Meta } from '../components/ui/Meta'
import { EmptyState } from '../components/ui/States'
import { getProduct } from '../data/products'
import { useCart } from '../store/cartStore'
import { usePreferences } from '../store/uiStore'
import { SLOTS } from '../utils/checkout'
import { SHIPPING_METHODS } from '../utils/money'

export default function OrderConfirmation() {
  const { order, set } = usePreferences()
  const clear = useCart((s) => s.clear)
  const navigate = useNavigate()
  if (!order)
    return (
      <div className="wrap page-top pb-[var(--section)]">
        <Meta title="Order summary" description="Your SONIQ order summary." />
        <h1 className="vh">Order summary</h1>
        <EmptyState title="No summary yet." text="Complete checkout and your order summary will appear here."><PrimaryButton to="/checkout">Go to checkout</PrimaryButton></EmptyState>
      </div>
    )
  const { delivery, money } = order
  const method = SHIPPING_METHODS[delivery.method]
  const date = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long' }).format(new Date(order.date))
  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Order summary" description="Your SONIQ order summary." />
      <div className="wrap">
        <SectionHeading as="h1" lines={['Your summary', 'is ready.']} />
        <div className="mt-10 grid gap-x-16 gap-y-10 lg:grid-cols-[1fr_380px]">
          <div>
            <p className="lead max-w-[54ch]">Thank you, {delivery.name}. This is the order you put together on {date}. It is saved on this device, and no payment has been taken.</p>
            <dl className="mt-10 grid gap-x-10 border-t border-line sm:grid-cols-2">
              {[['Reference', <span key="r" className="font-mono">{order.reference}</span>], ['Delivering to', `${delivery.city}, ${delivery.pin}`], ['Method', `${method.name}, ${method.window}`], ['Preferred time', SLOTS[delivery.slot]], ...(delivery.gift ? [['Gift packaging', delivery.note || 'No note']] : [])].map(([k, v]) => <div key={k} className="border-b border-line py-4"><dt className="text-sm text-titanium">{k}</dt><dd className="mt-1 break-words font-medium">{v}</dd></div>)}
            </dl>
            <ul className="mt-8">{order.lines.map((l) => <CartLine key={l.id} line={{ ...l, product: getProduct(l.slug) }} readOnly />)}</ul>
          </div>
          <aside aria-label="Order total">
            <div className="bg-graphite p-6 md:p-8 lg:sticky lg:top-28">
              <Totals summary={money} shippingLabel={method.name} hint={false} />
              <SecondaryButton className="mt-8 w-full" onClick={() => window.print()}>Print summary</SecondaryButton>
              <SecondaryButton className="mt-3 w-full" to="/checkout">Edit order</SecondaryButton>
              <PrimaryButton className="mt-3 w-full" onClick={() => { clear(); set({ order: null }); navigate('/shop') }}>Start a new bag</PrimaryButton>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
