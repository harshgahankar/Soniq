import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLoad } from '../../store/uiStore'
import { hasWebGL } from '../../utils/device'
import { lockScroll } from '../../utils/motion'
import { Wordmark } from '../ui/Logo'

const BARS = Array.from({ length: 56 }, (_, i) => 0.16 + 0.84 * Math.abs(Math.sin(i * 0.42) * Math.sin(i * 0.17 + 0.6)) * Math.sin((Math.PI * (i + 1)) / 57))
const KEY = 'soniq-opened'

/** Reports real progress: typefaces, 3D code, then the first drawn frame. Plays once per visit. */
export function Preloader() {
  const { fonts, code, frame, done, set } = useLoad()
  const [show] = useState(() => !done && !sessionStorage.getItem(KEY))
  const progress = fonts * 0.2 + code * 0.35 + frame * 0.45

  useEffect(() => {
    document.fonts.ready.then(() => set({ fonts: 1 }))
    if (!hasWebGL()) set({ code: 1, frame: 1 })
    if (!show) return set({ done: true })
    sessionStorage.setItem(KEY, '1')
    const unlock = lockScroll()
    // Never hold the page hostage to a slow GPU; the product fades in when it is ready.
    const limit = setTimeout(() => set({ done: true }), 4000)
    const un = useLoad.subscribe((s) => s.done && unlockOnce())
    let open = false
    function unlockOnce() {
      if (open) return
      open = true
      unlock()
    }
    return () => {
      clearTimeout(limit)
      un()
      unlockOnce()
    }
  }, [show, set])

  useEffect(() => {
    if (progress < 0.999 || done) return
    const id = setTimeout(() => set({ done: true }), 160)
    return () => clearTimeout(id)
  }, [progress, done, set])

  return (
    <AnimatePresence>
      {show && !done && (
        <motion.div key="pre" exit={{ clipPath: 'inset(0 0 100% 0)' }} initial={{ clipPath: 'inset(0 0 0% 0)' }} transition={{ duration: 0.65, ease: [0.76, 0, 0.24, 1] }} className="fixed inset-0 z-[80] flex flex-col items-center justify-center bg-deep" role="progressbar" aria-label="Loading SONIQ" aria-valuenow={Math.round(progress * 100)}>
          <Wordmark className="w-[min(56vw,340px)]" />
          <div className="mt-12 flex h-16 w-[min(70vw,480px)] items-center justify-between" aria-hidden="true">
            {BARS.map((h, i) => {
              const on = i / BARS.length < progress
              return <i key={i} className={`w-px origin-center transition-[background-color,transform] duration-500 md:w-0.5 ${on ? 'bg-cyan' : 'bg-[#3a3a42]'}`} style={{ height: `${h * 100}%`, transform: `scaleY(${on ? 1 : 0.25})`, transitionDelay: `${(i % 14) * 18}ms` }} />
            })}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
