import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { SectionHeading } from '../components/animation/Reveal'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { ANATOMY } from '../data/anatomy'
import { useStageSection } from '../hooks/useStageSection'
import { hasWebGL } from '../utils/device'
import { stage } from '../three/stage'

const OPEN = { x: 0.1, y: 0.0, s: 0.72, rx: 0.15, ry: -0.5, e: 1, float: 0.3 }
const P = { x: 0, y: 0.06, s: 0.5 }
const FRAMES = [
  { at: 0, pose: { ...OPEN, s: 1, e: 0, ry: -0.7, y: 0 }, portrait: { x: 0, y: 0.05, s: 0.78 } },
  { at: 0.1, pose: { ...OPEN, s: 1, e: 0, ry: -0.7, y: 0 }, portrait: { x: 0, y: 0.05, s: 0.78 } },
  { at: 0.42, pose: OPEN, portrait: P },
  { at: 0.78, pose: { ...OPEN, ry: -0.28 }, portrait: P },
  { at: 1, pose: { ...OPEN, s: 1, e: 0, ry: -0.5, x: 0, y: 0.04 }, portrait: { x: 0, y: 0.05, s: 0.78 } },
]

export function ProductAnatomy() {
  const ref = useRef()
  const progress = useRef(0)
  const heldAt = useRef(null)
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(null)

  useStageSection('anatomy', ref, FRAMES, {
    onProgress: (p) => {
      progress.current = p
      // A button press holds until the visitor scrolls on, then scrolling leads again.
      if (heldAt.current != null && (Math.abs(p - heldAt.current) > 0.14 || p === 0 || p === 1)) {
        heldAt.current = null
        stage.explode = null
      }
      if (heldAt.current == null) setOpen(p > 0.26 && p < 0.89)
      if (p === 0 || p === 1) setSelected(null)
    },
  })
  useEffect(() => {
    stage.selected = selected
  }, [selected])
  useEffect(() => {
    stage.open = { pose: { ...OPEN, ry: -0.42 }, portrait: P }
    return () => Object.assign(stage, { open: null, explode: null, selected: null })
  }, [])

  const drive = (value) => {
    heldAt.current = progress.current
    stage.explode = value
    setOpen(value === 1)
    if (value === 0) setSelected(null)
  }
  const select = (id) => {
    if (!open) drive(1)
    setSelected((s) => (s === id ? null : id))
  }
  const reset = () => {
    heldAt.current = null
    stage.explode = null
    setSelected(null)
    setOpen(progress.current > 0.26 && progress.current < 0.89)
  }
  const part = ANATOMY.find((a) => a.id === selected)

  return (
    <section ref={ref} id="anatomy" className="relative z-[2] h-[360vh]" aria-label="Inside X1">
      <div className="sticky top-0 h-svh overflow-hidden">
        {!hasWebGL() && <img src="/images/scenes/x1-exploded.webp" alt="SONIQ X1 separated into its shell, housing, driver, cushion, headband and yoke" className="absolute right-0 top-[10%] w-[70%] opacity-90 max-md:w-full" />}
        <div className="wrap relative flex h-full flex-col justify-between pb-7 pt-[calc(var(--nav-h)+3vh)] md:pb-10">
          <SectionHeading lines={['Precision in', 'every layer.']} className="h1 md:!text-[clamp(2.5rem,5vw,5.2rem)]" />
          <div className="grid items-end gap-5 md:grid-cols-[minmax(250px,22rem)_1fr] md:gap-16">
            <div className="min-w-0">
              <ul className="flex gap-x-5 overflow-x-auto [scrollbar-width:none] md:block" data-lenis-prevent-touch>
                {ANATOMY.map((a) => (
                  <li key={a.id} className="shrink-0">
                    <button type="button" aria-pressed={selected === a.id} onClick={() => select(a.id)} className={`group flex min-h-11 w-full items-center gap-4 whitespace-nowrap text-left font-display text-base transition-colors md:text-lg ${selected === a.id ? 'text-cyan' : selected ? 'text-titanium hover:text-platinum' : 'text-platinum hover:text-cyan'}`}>
                      <i aria-hidden="true" className={`hidden h-px bg-current transition-[width] duration-300 md:block ${selected === a.id ? 'w-8' : 'w-3 group-hover:w-5'}`} />{a.name}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            <div className="flex min-w-0 flex-col gap-5 md:flex-row md:items-end md:justify-between">
              <div className="min-h-[6.5rem] max-w-[30rem]" aria-live="polite">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div key={selected ?? 'none'} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2 }}>
                    <p className="spec">{part ? part.spec : 'Six assemblies, no glue between them'}</p>
                    <p className="mt-2 text-[0.9375rem] leading-relaxed text-platinum/85 md:text-base">{part ? part.text : 'Scroll to take X1 apart, or choose a component to see what it does.'}</p>
                  </motion.div>
                </AnimatePresence>
              </div>
              <div className="flex shrink-0 gap-2">
                {open ? <PrimaryButton size="md" onClick={() => drive(0)}>Assemble</PrimaryButton> : <PrimaryButton size="md" onClick={() => drive(1)}>Explode</PrimaryButton>}
                <SecondaryButton size="md" onClick={reset}>Reset view</SecondaryButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
