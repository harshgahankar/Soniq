import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Check } from 'lucide-react'
import { CartLine } from '../components/shopping/CartLine'
import { Totals } from '../components/shopping/Totals'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Meta } from '../components/ui/Meta'
import { EmptyState } from '../components/ui/States'
import { useCartSummary } from '../store/cartStore'
import { usePreferences } from '../store/uiStore'
import { EMPTY_DELIVERY, makeReference, SLOTS, validateDelivery } from '../utils/checkout'
import { formatINR, GIFT_WRAP, SHIPPING_METHODS, shippingCost } from '../utils/money'
import { scrollTo } from '../utils/motion'

const STEPS = ['Order review', 'Delivery', 'Final check', 'Summary']

function Steps({ step, onGo }) {
  return (
    <ol className="flex border-b border-line">
      {STEPS.map((name, i) => {
        const state = i === step ? 'text-platinum' : i < step ? 'text-titanium hover:text-platinum' : 'text-[#73737d]'
        return (
          <li key={name} className="relative flex-1 md:flex-none">
            <button type="button" disabled={i >= step} aria-current={i === step ? 'step' : undefined} onClick={() => onGo(i)} className={`flex min-h-14 w-full items-center gap-3 pr-3 text-left transition-colors disabled:cursor-default md:pr-12 ${state}`}>
              <span className={`grid size-7 shrink-0 place-items-center rounded-full border text-sm ${i < step ? 'border-cyan bg-cyan text-deep' : i === step ? 'border-cyan text-cyan' : 'border-[#3a3a42]'}`}>{i < step ? <Check size={15} strokeWidth={3} /> : i + 1}</span>
              <span className={i === step ? '' : 'max-md:hidden'}>{name}</span>
            </button>
            {i === step && <motion.i layoutId="step" className="absolute inset-x-0 -bottom-px h-0.5 bg-cyan md:right-12" />}
          </li>
        )
      })}
    </ol>
  )
}

function Field({ id, label, error, hint, children }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-medium">{label}</label>
      {children}
      {error ? <p id={`${id}-msg`} className="mt-2 text-sm text-error">{error}</p> : hint && <p id={`${id}-msg`} className="mt-2 text-sm text-titanium">{hint}</p>}
    </div>
  )
}

export default function Checkout() {
  const { checkout, set } = usePreferences()
  const [delivery, setDelivery] = useState(() => ({ ...EMPTY_DELIVERY, ...checkout }))
  const [errors, setErrors] = useState({})
  const [step, setStep] = useState(0)
  const navigate = useNavigate()
  const heading = useRef()
  const moved = useRef(false)
  const summary = useCartSummary(delivery)
  const method = SHIPPING_METHODS[delivery.method]

  const change = (patch) => {
    setDelivery((d) => ({ ...d, ...patch }))
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in patch))))
  }
  const go = (n) => {
    moved.current = true
    setStep(n)
  }
  useEffect(() => {
    if (!moved.current) return
    scrollTo(0, { immediate: true })
    heading.current?.focus({ preventScroll: true })
  }, [step])

  const submitDelivery = (e) => {
    e.preventDefault()
    const found = validateDelivery(delivery)
    setErrors(found)
    const first = Object.keys(found)[0]
    if (first) return document.getElementById(`d-${first}`)?.focus()
    set({ checkout: delivery })
    go(2)
  }
  const finish = () => {
    // A snapshot, so later price or bag changes never alter a saved summary.
    const { lines, ...money } = summary
    set({ order: { reference: makeReference(), date: new Date().toISOString(), delivery, money, lines: lines.map(({ id, slug, color, options, qty, price }) => ({ id, slug, color, options, qty, price })) } })
    navigate('/order-confirmation')
  }
  const input = (key, props) => ({ id: `d-${key}`, className: 'field', value: delivery[key], onChange: (e) => change({ [key]: e.target.value }), 'aria-invalid': !!errors[key], 'aria-describedby': errors[key] ? `d-${key}-msg` : undefined, ...props })

  if (!summary.lines.length)
    return (
      <div className="wrap page-top pb-[var(--section)]">
        <Meta title="Checkout" description="Review your SONIQ order." />
        <h1 className="vh">Checkout</h1>
        <EmptyState title="Nothing to check out." text="Add something to your bag and come back when you are ready."><PrimaryButton to="/shop">Shop the collection</PrimaryButton></EmptyState>
      </div>
    )

  const option = 'flex cursor-pointer items-center gap-4 border border-[#3a3a42] p-4 transition-colors hover:border-titanium has-checked:border-cyan has-focus-visible:outline-2 has-focus-visible:outline-cyan md:p-5'
  const dot = 'grid size-5 shrink-0 place-items-center rounded-full border border-[#6b6b75] peer-checked:border-cyan after:size-2.5 after:rounded-full after:bg-transparent peer-checked:after:bg-cyan'
  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Checkout" description="Review your SONIQ order and delivery preferences." />
      <div className="wrap">
        <h1 className="h1 mb-8 !text-[clamp(2.5rem,5vw,4.75rem)] md:mb-12">Checkout</h1>
        <Steps step={step} onGo={go} />
        <div className="mt-10 grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_380px]">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -16 }} transition={{ duration: 0.22 }}>
              <h2 ref={heading} tabIndex={-1} className="h2 mb-6 outline-none">{['Review your order', 'How should it reach you?', 'One last look'][step]}</h2>
              {step === 0 && (
                <>
                  <ul className="border-t border-line"><AnimatePresence initial={false}>{summary.lines.map((l) => <CartLine key={l.id} line={l} />)}</AnimatePresence></ul>
                  <PrimaryButton className="mt-8 max-md:w-full" onClick={() => go(1)}>Continue to delivery</PrimaryButton>
                </>
              )}
              {step === 1 && (
                <form noValidate onSubmit={submitDelivery} className="max-w-2xl space-y-10">
                  <div className="grid gap-5 md:grid-cols-2">
                    <div className="md:col-span-2"><Field id="d-name" label="Name on the summary" error={errors.name}><input {...input('name', { autoComplete: 'name' })} /></Field></div>
                    <Field id="d-city" label="Delivery city" error={errors.city}><input {...input('city', { autoComplete: 'address-level2' })} /></Field>
                    <Field id="d-pin" label="PIN code" error={errors.pin}><input {...input('pin', { inputMode: 'numeric', maxLength: 6, autoComplete: 'postal-code' })} /></Field>
                  </div>
                  <fieldset>
                    <legend className="mb-3 font-medium">Delivery method</legend>
                    <div className="grid gap-3 md:grid-cols-2">
                      {Object.values(SHIPPING_METHODS).map((m) => {
                        const cost = shippingCost(summary.subtotal, m.id)
                        return <label key={m.id} className={option}><input type="radio" name="method" className="peer vh" checked={delivery.method === m.id} onChange={() => change({ method: m.id })} /><span className={dot} /><span className="flex-1"><span className="block font-medium">{m.name}</span><span className="text-sm text-titanium">{m.window}</span></span><span className="price">{cost ? formatINR(cost) : 'Free'}</span></label>
                      })}
                    </div>
                  </fieldset>
                  <Field id="d-slot" label="Preferred time"><select {...input('slot')}>{Object.entries(SLOTS).map(([id, n]) => <option key={id} value={id}>{n}</option>)}</select></Field>
                  <div>
                    <label className={option}><input type="checkbox" className="peer vh" checked={delivery.gift} onChange={(e) => change({ gift: e.target.checked })} /><span className={`${dot} !rounded-[2px] after:!rounded-[1px]`} /><span className="flex-1"><span className="block font-medium">Gift packaging</span><span className="text-sm text-titanium">Matte box, ribbon and your note</span></span><span className="price">{formatINR(GIFT_WRAP)}</span></label>
                    {delivery.gift && <div className="mt-5"><Field id="d-note" label="Gift note" error={errors.note} hint={`${160 - delivery.note.length} characters left`}><textarea {...input('note', { rows: 3, className: 'field !h-auto py-3' })} /></Field></div>}
                  </div>
                  <div className="flex flex-wrap gap-3"><PrimaryButton type="submit" className="max-md:w-full">Continue to final check</PrimaryButton><SecondaryButton onClick={() => go(0)} className="max-md:w-full">Back</SecondaryButton></div>
                </form>
              )}
              {step === 2 && (
                <>
                  <dl className="grid gap-x-10 border-t border-line md:grid-cols-2">
                    {[['Name', delivery.name], ['Delivering to', `${delivery.city}, ${delivery.pin}`], ['Method', `${method.name}, ${method.window}`], ['Preferred time', SLOTS[delivery.slot]], ...(delivery.gift ? [['Gift packaging', delivery.note || 'No note']] : [])].map(([k, v]) => <div key={k} className="border-b border-line py-4"><dt className="text-sm text-titanium">{k}</dt><dd className="mt-1 break-words font-medium">{v}</dd></div>)}
                  </dl>
                  <button type="button" onClick={() => go(1)} className="min-h-12 font-medium underline underline-offset-4 hover:text-cyan">Edit delivery</button>
                  <ul className="mt-6 border-t border-line">{summary.lines.map((l) => <CartLine key={l.id} line={l} readOnly />)}</ul>
                  <button type="button" onClick={() => go(0)} className="min-h-12 font-medium underline underline-offset-4 hover:text-cyan">Edit products</button>
                  <div className="mt-8 flex flex-wrap gap-3"><PrimaryButton onClick={finish} className="max-md:w-full">Create order summary</PrimaryButton><SecondaryButton onClick={() => go(1)} className="max-md:w-full">Back</SecondaryButton></div>
                  <p className="mt-4 max-w-[52ch] text-sm text-titanium">No payment is taken at this step. Your summary is saved on this device.</p>
                </>
              )}
            </motion.div>
          </AnimatePresence>
          <aside aria-label="Order total"><div className="bg-graphite p-6 md:p-8 lg:sticky lg:top-28"><h2 className="h3 mb-6">{summary.count} {summary.count === 1 ? 'item' : 'items'}</h2><Totals summary={summary} shippingLabel={method.name} hint={delivery.method === 'standard'} /></div></aside>
        </div>
      </div>
    </div>
  )
}
