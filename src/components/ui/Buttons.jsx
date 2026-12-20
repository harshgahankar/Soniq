import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { prefersReduced } from '../../utils/device'

const MotionLink = motion.create(Link)

/** Link when given `to`, button otherwise. */
function Base({ to, children, ...props }) {
  return to ? <MotionLink to={to} {...props}>{children}</MotionLink> : <motion.button type="button" {...props}>{children}</motion.button>
}

/** The label leans towards a nearby mouse pointer. Reserved for a section's main action. */
function useMagnet(on) {
  const x = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const y = useSpring(useMotionValue(0), { stiffness: 220, damping: 18 })
  const box = useRef(null)
  if (!on || prefersReduced()) return {}
  return {
    style: { x, y },
    onPointerMove: (e) => {
      if (e.pointerType !== 'mouse') return
      box.current ??= e.currentTarget.getBoundingClientRect()
      x.set((e.clientX - box.current.left - box.current.width / 2) * 0.18)
      y.set((e.clientY - box.current.top - box.current.height / 2) * 0.25)
    },
    onPointerLeave: () => {
      box.current = null
      x.set(0)
      y.set(0)
    },
  }
}

const base = 'group inline-flex items-center justify-center whitespace-nowrap rounded-[3px] font-medium transition-colors duration-200 disabled:opacity-40'

export function PrimaryButton({ children, className = '', magnetic = false, size = 'lg', ...props }) {
  const magnet = useMagnet(magnetic)
  return (
    <Base whileTap={{ scale: 0.97 }} className={`${base} bg-cyan text-deep hover:bg-platinum ${size === 'lg' ? 'h-14 gap-4 px-7' : 'h-12 gap-3 px-5 text-[0.9375rem]'} ${className}`} {...magnet} {...props}>
      {children}
      <span className="eq" aria-hidden="true"><i /><i /><i /></span>
    </Base>
  )
}

export function SecondaryButton({ children, className = '', size = 'lg', ...props }) {
  return (
    <Base whileTap={{ scale: 0.97 }} className={`${base} gap-3 border border-[#4a4a54] text-platinum hover:border-platinum ${size === 'lg' ? 'h-14 px-7' : 'h-12 px-5 text-[0.9375rem]'} ${className}`} {...props}>
      {children}
    </Base>
  )
}

export function IconButton({ label, children, className = '', ...props }) {
  return (
    <Base whileTap={{ scale: 0.9 }} aria-label={label} title={label} className={`relative grid size-11 shrink-0 place-items-center rounded-[3px] text-platinum transition-colors hover:text-cyan disabled:opacity-35 disabled:hover:text-platinum ${className}`} {...props}>
      {children}
    </Base>
  )
}

/** Inline text action with a moving underline. */
export function TextLink({ children, className = '', ...props }) {
  return (
    <Base className={`inline-flex min-h-11 items-center bg-[linear-gradient(currentColor,currentColor)] bg-[length:100%_1px] bg-[position:0_calc(50%+0.8em)] bg-no-repeat font-medium transition-[background-size,color] duration-300 hover:bg-[length:0%_1px] hover:text-cyan ${className}`} {...props}>
      {children}
    </Base>
  )
}
