import { useId } from 'react'
import { motion } from 'motion/react'
import { Minus, Plus } from 'lucide-react'
import { COLORS } from '../../data/products'
import { MAX_QTY } from '../../store/cartStore'

export function ColorSelector({ colors, value, onChange, size = 'md', label = 'Colour' }) {
  const name = useId()
  const d = size === 'sm' ? 'size-5' : 'size-9'
  return (
    <fieldset className="flex items-center">
      <legend className="vh">{label}</legend>
      {colors.map((c) => (
        <label key={c} title={COLORS[c].name} className={`relative grid cursor-pointer place-items-center ${size === 'sm' ? 'size-8' : 'size-12'}`}>
          <input type="radio" name={name} value={c} checked={value === c} onChange={() => onChange(c)} className="peer vh" aria-label={COLORS[c].name} />
          <span className={`${d} rounded-full border border-white/25 outline-2 outline-offset-[3px] outline-transparent transition-[outline-color] peer-checked:outline-platinum peer-hover:outline-titanium peer-checked:peer-hover:outline-platinum peer-focus-visible:outline-cyan`} style={{ background: COLORS[c].hex }} />
        </label>
      ))}
    </fieldset>
  )
}

export function QuantitySelector({ value, onChange, label = 'Quantity', size = 'md' }) {
  const h = size === 'sm' ? 'h-11' : 'h-14'
  const btn = 'grid h-full w-11 place-items-center transition-colors hover:text-cyan disabled:opacity-30 disabled:hover:text-platinum'
  return (
    <div role="group" aria-label={label} className={`inline-flex items-center rounded-[3px] border border-[#3a3a42] ${h}`}>
      <button type="button" className={btn} aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}><Minus size={16} /></button>
      <motion.span key={value} initial={{ y: 6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="price w-7 text-center" aria-live="polite">{value}</motion.span>
      <button type="button" className={btn} aria-label="Increase quantity" disabled={value >= MAX_QTY} onClick={() => onChange(value + 1)}><Plus size={16} /></button>
    </div>
  )
}

/** Radio group drawn as a single bar with a sliding marker. options: [{ id, name }] */
export function Segmented({ options, value, onChange, label, className = '' }) {
  const id = useId()
  return (
    <fieldset className={`flex border-b border-[#3a3a42] ${className}`}>
      <legend className="vh">{label}</legend>
      {options.map((o) => (
        <label key={o.id} className="relative flex min-h-12 flex-1 cursor-pointer items-center justify-center whitespace-nowrap px-3 text-center text-[0.9375rem]">
          <input type="radio" name={id} checked={value === o.id} onChange={() => onChange(o.id)} className="peer vh" />
          <span className="text-titanium transition-colors peer-checked:text-platinum peer-hover:text-platinum peer-focus-visible:text-cyan peer-focus-visible:underline">{o.name}</span>
          {value === o.id && <motion.i layoutId={`seg-${id}`} className="absolute inset-x-0 -bottom-px h-0.5 bg-cyan" transition={{ type: 'spring', stiffness: 420, damping: 38 }} />}
        </label>
      ))}
    </fieldset>
  )
}

export function Range({ label, value, min, max, step = 1, onChange, className = '', ...props }) {
  return <input type="range" aria-label={label} className={`range ${className}`} style={{ '--p': `${((value - min) / (max - min)) * 100}%` }} {...{ min, max, step, value }} onChange={(e) => onChange(Number(e.target.value))} {...props} />
}
