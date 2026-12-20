import { useRef } from 'react'
import { motion, useMotionValueEvent, useScroll, useSpring, useTransform } from 'motion/react'

const LO = 10
const HI = 40000
const at = (hz) => Math.log(hz / LO) / Math.log(HI / LO)
const MAJOR = [10, 100, 1000, 10000, 40000]
const MINOR = [20, 30, 50, 70, 200, 300, 500, 700, 2000, 3000, 5000, 7000, 20000, 30000]
const label = (hz) => (hz >= 1000 ? `${hz >= 10000 ? Math.round(hz / 1000) : (hz / 1000).toFixed(1)} kHz` : `${Math.round(hz)} Hz`)

/** Page progress drawn as a tuning scale: the page runs from 10 Hz to 40 kHz, the range of X1. */
export function FrequencyDial() {
  const { scrollYProgress } = useScroll()
  const p = useSpring(scrollYProgress, { stiffness: 160, damping: 30 })
  const top = useTransform(p, (v) => `${v * 100}%`)
  const read = useRef()
  useMotionValueEvent(p, 'change', (v) => {
    if (read.current) read.current.textContent = label(LO * Math.pow(HI / LO, Math.min(1, Math.max(0, v))))
  })
  return (
    <div aria-hidden="true" className="pointer-events-none fixed bottom-[16vh] right-0 top-[16vh] z-[4] hidden w-24 xl:block">
      {[...MAJOR, ...MINOR].map((hz) => <i key={hz} className={`absolute right-0 h-px ${MAJOR.includes(hz) ? 'w-4 bg-titanium' : 'w-2 bg-[#55555f]'}`} style={{ top: `${at(hz) * 100}%` }} />)}
      <motion.div style={{ top }} className="absolute right-0 flex -translate-y-1/2 items-center gap-2">
        <span ref={read} className="spec !text-[11px] text-platinum">10 Hz</span>
        <i className="h-0.5 w-7 bg-cyan" />
      </motion.div>
    </div>
  )
}
