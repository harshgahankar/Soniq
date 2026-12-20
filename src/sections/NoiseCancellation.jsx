import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Volume2, VolumeX } from 'lucide-react'
import { SectionHeading } from '../components/animation/Reveal'
import { Segmented } from '../components/ui/Controls'
import { useAudio } from '../hooks/useAudio'
import { useCanvasLoop } from '../hooks/useCanvasLoop'
import { useStageSection } from '../hooks/useStageSection'
import { setAmbient, setMode } from '../utils/audio'

const SCALE = 0.66
const POSE = { x: 0, y: -0.02, s: SCALE, rx: 0.04, ry: 0, float: 0.25 }
const FRAMES = [
  { at: 0, pose: POSE, portrait: { s: 0.82, y: 0.04 } },
  { at: 1, pose: POSE, portrait: { s: 0.82, y: 0.04 } },
]

const MODES = [
  { id: 'anc', name: 'Noise cancellation', title: 'The room steps back.', text: 'Microphones hear the world first. The processor answers with its mirror image, and the two meet before they reach you.' },
  { id: 'transparency', name: 'Transparency', title: 'The world, let in.', text: 'Voices and detail pass through, shaped to sound natural. Order a coffee without pausing the chorus.' },
  { id: 'standard', name: 'Standard', title: 'Just the seal.', text: 'Microphones rest. The cushions alone soften what is around you, and the battery goes further.' },
]
// reach: how close waves get (0 = touches the cup), rough: irregularity, tone: colour, level: strength
const LOOK = {
  anc: { reach: 1.15, rough: 1, level: 0.75, r: 130, g: 130, b: 142 },
  transparency: { reach: 0, rough: 0.12, level: 0.95, r: 150, g: 116, b: 250 },
  standard: { reach: 0.12, rough: 0.85, level: 0.85, r: 205, g: 205, b: 214 },
}

/** Wavefronts converging on each cup, with the listener's own waveform running between them. */
function Field({ mode }) {
  const now = useRef({ ...LOOK.anc })
  const ref = useCanvasLoop((c, w, h, t, dt) => {
    const s = now.current
    const k = 1 - Math.exp(-3.2 * dt)
    for (const key in s) s[key] += (LOOK[mode][key] - s[key]) * k
    c.clearRect(0, 0, w, h)
    // Same projection as the 3D camera: 5.894 world units fill the height.
    const unit = h / 5.894
    const portrait = w < h * 0.9
    const vw = w / unit
    const scale = portrait ? 0.82 * Math.min(1, vw / 4.3) : SCALE * Math.min(1, vw / 7.4)
    const cy = h * (portrait ? 0.46 : 0.52) + 0.82 * scale * unit
    const cup = 1.9 * scale * unit
    const r0 = 0.62 * scale * unit
    const maxR = Math.max(w / 2 - cup, r0 * 3) + r0
    const N = portrait ? 9 : 17
    c.lineWidth = 1.5
    for (const side of [-1, 1]) {
      for (let i = 0; i < N; i++) {
        const u = (((i - t * 0.55) % N) + N) % N / N
        const r = r0 + u * maxR
        const near = (r - r0) / maxR
        // Cancellation removes energy as the wave approaches.
        const pass = Math.min(1, Math.max(0, (near - s.reach * 0.16) / (0.02 + s.reach * 0.42)))
        const alpha = s.level * (0.2 + 0.8 * pass) * pass * Math.pow(1 - near, 0.55) * Math.min(1, (1 - near) * 4)
        if (alpha < 0.01) continue
        c.beginPath()
        for (let j = 0; j <= 46; j++) {
          const v = j / 46 - 0.5
          const a = v * 1.75
          const wob = s.rough * (0.25 + near) * r0 * 0.34 * (Math.sin(v * 24 + i * 2.1 + t * 1.6) * 0.5 + Math.sin(v * 47 - i * 1.3 - t * 2.3) * 0.32 + Math.sin(v * 11 + i) * 0.4) * pass
          const rr = r + wob
          const x = w / 2 + side * (cup + Math.cos(a) * rr - r0 * 0.5)
          const y = cy + Math.sin(a) * rr * 1.15
          j ? c.lineTo(x, y) : c.moveTo(x, y)
        }
        c.strokeStyle = `rgba(${s.r | 0},${s.g | 0},${s.b | 0},${alpha})`
        c.stroke()
      }
    }
    // Your music: steady in every mode, clearest when the room is gone.
    const half = 1.02 * scale * unit
    c.beginPath()
    for (let i = 0; i <= 80; i++) {
      const v = i / 80
      const env = Math.pow(Math.sin(Math.PI * v), 1.4)
      const y = cy + env * 0.3 * scale * unit * (Math.sin(v * 19 - t * 3.1) * 0.6 + Math.sin(v * 41 - t * 4.4) * 0.28)
      i ? c.lineTo(w / 2 - half + v * half * 2, y) : c.moveTo(w / 2 - half, y)
    }
    c.strokeStyle = `rgba(0,245,212,${0.55 + 0.45 * Math.min(1, s.reach)})`
    c.lineWidth = 2
    c.stroke()
  })
  return <canvas ref={ref} aria-hidden="true" className="absolute inset-0 h-full w-full" />
}

export function NoiseCancellation() {
  const ref = useRef()
  const a = useAudio()
  useStageSection('anc', ref, FRAMES)
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && a.ambient && setAmbient(false))
    io.observe(ref.current)
    return () => io.disconnect()
  }, [a])
  const current = MODES.find((m) => m.id === a.mode)
  return (
    <section ref={ref} id="noise" className="relative z-[2] h-[170vh]" aria-label="Noise cancellation">
      <div className="sticky top-0 h-svh overflow-hidden">
        <motion.div aria-hidden="true" className="absolute inset-0" animate={{ opacity: a.mode === 'transparency' ? 1 : 0 }} transition={{ duration: 1 }} style={{ background: 'radial-gradient(70% 60% at 50% 60%, #8b5cf626, transparent 70%)' }} />
        <motion.div aria-hidden="true" className="absolute inset-0" animate={{ opacity: a.mode === 'anc' ? 1 : 0 }} transition={{ duration: 1 }} style={{ background: 'radial-gradient(85% 80% at 50% 60%, transparent 30%, #050506e6)' }} />
        <Field mode={a.mode} />
        <div className="wrap relative flex h-full flex-col justify-between pb-7 pt-[calc(var(--nav-h)+2vh)] md:pb-10">
          <SectionHeading lines={['The world fades.', 'Your sound remains.']} className="h1 text-center md:!text-[clamp(2.5rem,5.2vw,5.4rem)]" />
          <div className="grid items-end gap-5 md:grid-cols-[1fr_minmax(440px,1.15fr)_1fr] md:gap-10">
            <div className="min-h-[7.5rem] md:min-h-[8.5rem]" aria-live="polite">
              <AnimatePresence mode="wait" initial={false}>
                <motion.div key={a.mode} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.22 }}>
                  <h3 className="h3">{current.title}</h3>
                  <p className="mt-2 text-[0.9375rem] leading-relaxed text-titanium">{current.text}</p>
                </motion.div>
              </AnimatePresence>
            </div>
            <Segmented label="Listening mode" options={MODES} value={a.mode} onChange={setMode} className="max-md:[&_label]:px-1 max-md:[&_span]:text-sm" />
            <div className="md:text-right">
              <button type="button" aria-pressed={a.ambient} onClick={() => setAmbient(!a.ambient)} className={`inline-flex min-h-12 items-center gap-3 rounded-[3px] border px-5 font-medium transition-colors ${a.ambient ? 'border-cyan text-cyan' : 'border-[#4a4a54] hover:border-platinum'}`}>
                {a.ambient ? <Volume2 size={20} /> : <VolumeX size={20} />}{a.ambient ? 'Turn the room off' : 'Hear the room'}
              </button>
              <p className="mt-3 hidden text-sm text-titanium md:ml-auto md:block md:max-w-[26ch]">A sound illustration of each mode.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
