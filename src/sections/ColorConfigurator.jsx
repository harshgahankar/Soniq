import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Minus, Plus, RotateCcw } from 'lucide-react'
import { SectionHeading } from '../components/animation/Reveal'
import { IconButton, PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { ColorSelector, Segmented } from '../components/ui/Controls'
import { ProductImage } from '../components/products/ProductImage'
import { COLORS, CUSHIONS, FINISHES, getProduct } from '../data/products'
import { useAddToCart } from '../hooks/useActions'
import { useStageSection } from '../hooks/useStageSection'
import { useConfiguration } from '../store/configurationStore'
import { stage } from '../three/stage'
import { hasWebGL } from '../utils/device'
import { formatINR } from '../utils/money'

const POSE = { x: 0, y: 0.04, s: 1.02, rx: 0.08, ry: -0.5, i: 1, float: 0 }
const FRAMES = [
  { at: 0, pose: POSE, portrait: { x: 0.01, y: 0.11, s: 0.84 } },
  { at: 1, pose: POSE, portrait: { x: 0.01, y: 0.11, s: 0.84 } },
]
export const LIGHTS = [{ id: 'studio', name: 'Studio' }, { id: 'neon', name: 'Neon' }, { id: 'dusk', name: 'Dusk' }]

const turn = (dx, dy = 0) => {
  stage.user.yaw += dx
  stage.user.pitch = Math.max(-0.7, Math.min(0.9, stage.user.pitch + dy))
}
const zoom = (f) => (stage.user.zoom = Math.max(0.75, Math.min(1.9, stage.user.zoom * f)))
const reset = () => {
  // Unwind to the nearest full turn so the reset never spins several times.
  stage.user.yaw %= Math.PI * 2
  Object.assign(stage.user, { yaw: 0, pitch: 0, zoom: 1 })
}

export function ColorConfigurator() {
  const ref = useRef()
  const drag = useRef(null)
  const { color, finish, cushion, lighting, set } = useConfiguration()
  const add = useAddToCart()
  const x1 = getProduct('x1')
  useStageSection('configurator', ref, FRAMES)
  useEffect(() => reset, [])

  const onMove = (e) => {
    if (!drag.current) return
    turn((e.clientX - drag.current.x) * 0.008, e.pointerType === 'mouse' ? (e.clientY - drag.current.y) * 0.005 : 0)
    drag.current = { x: e.clientX, y: e.clientY }
  }
  const onKey = (e) => {
    const k = { ArrowLeft: [-0.25, 0], ArrowRight: [0.25, 0], ArrowUp: [0, -0.15], ArrowDown: [0, 0.15] }[e.key]
    if (k) {
      e.preventDefault()
      turn(...k)
    }
  }

  return (
    <section ref={ref} id="configure" className="relative h-[150vh]" aria-label="Choose your X1">
      <div className="sticky top-0 z-[2] h-svh overflow-hidden">
        {!hasWebGL() && <ProductImage slug="x1" color={color} className="absolute inset-0 m-auto h-[70%] object-contain" />}
        <div
          role="application" tabIndex={0} aria-label="X1 in 3D. Drag or use the arrow keys to rotate."
          className="absolute inset-0 cursor-grab touch-pan-y select-none active:cursor-grabbing"
          onPointerDown={(e) => { drag.current = { x: e.clientX, y: e.clientY }; e.currentTarget.setPointerCapture(e.pointerId) }}
          onPointerMove={onMove} onPointerUp={() => (drag.current = null)} onPointerCancel={() => (drag.current = null)} onKeyDown={onKey}
        />
        <div className="wrap pointer-events-none relative flex h-full flex-col justify-between pb-7 pt-[calc(var(--nav-h)+3vh)] md:pb-10 [&_a]:pointer-events-auto [&_button]:pointer-events-auto [&_fieldset]:pointer-events-auto">
          <div className="flex items-start justify-between">
            <SectionHeading lines={['Make it yours.']} className="h1 md:!text-[clamp(2.5rem,5.2vw,5.4rem)]" />
            <div className="flex flex-col border border-[#3a3a42] bg-obsidian/50">
              <IconButton label="Zoom in" onClick={() => zoom(1.2)}><Plus size={18} /></IconButton>
              <IconButton label="Zoom out" onClick={() => zoom(1 / 1.2)}><Minus size={18} /></IconButton>
              <IconButton label="Reset camera" onClick={reset}><RotateCcw size={17} /></IconButton>
            </div>
          </div>
          <div className="grid items-end gap-5 md:grid-cols-3 md:gap-10">
            <div>
              <AnimatePresence mode="wait" initial={false}>
                <motion.p key={color} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.2 }} className="h2">{COLORS[color].name}</motion.p>
              </AnimatePresence>
              <div className="-ml-1.5 mt-3"><ColorSelector colors={x1.colors} value={color} onChange={(c) => set({ color: c })} /></div>
            </div>
            <div className="mx-auto w-full max-w-sm"><Segmented label="Lighting" options={LIGHTS} value={lighting} onChange={(l) => set({ lighting: l })} /></div>
            <div className="md:text-right">
              <p className="price text-2xl">{formatINR(x1.price)}</p>
              <p className="mt-1 text-[0.9375rem] text-titanium">{FINISHES[finish].name}, {CUSHIONS[cushion].name.toLowerCase()}</p>
              <div className="mt-4 flex gap-2 md:justify-end">
                <SecondaryButton size="md" onClick={() => add({ slug: 'x1', color, options: { finish, cushion } })} className="max-md:flex-1">Add to bag</SecondaryButton>
                <PrimaryButton size="md" to="/configurator" className="max-md:flex-1">Configure yours</PrimaryButton>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
