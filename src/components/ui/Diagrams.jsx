import { useRef, useState } from 'react'
import { useCanvasLoop } from '../../hooks/useCanvasLoop'
import { levelAt } from '../../utils/battery'
import { Range, Segmented } from './Controls'

/** Driver in section. The dome travels further and slower as frequency falls. */
export function DriverDiagram() {
  const [v, setV] = useState(35)
  const hz = Math.round(20 * Math.pow(1000, v / 100))
  const phase = useRef(0)
  const ref = useCanvasLoop((c, w, h, _t, dt) => {
    c.clearRect(0, 0, w, h)
    const s = Math.min(w / 620, h / 420)
    // Shown at a watchable speed rather than the real one.
    phase.current += dt * (2.2 + v * 0.16)
    const d = Math.sin(phase.current) * 26 * (1 - v / 125)
    c.save()
    c.translate(w * 0.32, h / 2)
    c.scale(s, s)
    c.lineJoin = 'round'
    const shape = (pts, stroke, fill, lw = 1.5) => {
      c.beginPath()
      pts.forEach(([x, y]) => c.lineTo(x, y))
      if (fill) {
        c.closePath()
        c.fillStyle = fill
        c.fill()
      }
      c.strokeStyle = stroke
      c.lineWidth = lw
      c.stroke()
    }
    for (const m of [1, -1]) {
      shape([[-96, m * 70], [-40, m * 70], [-40, m * 92], [-110, m * 92], [-110, m * 70]], '#6b6b75', '#1c1c23')
      shape([[-110, 0], [-110, m * 92], [-124, m * 92], [-124, 0]], '#6b6b75', '#26262e')
      shape([[-110, 0], [-52, 0], [-52, m * 44], [-110, m * 44]], '#6b6b75', '#15151a')
      shape([[-40, m * 92], [10, m * 170], [10, m * 184], [-18, m * 184], [-72, m * 92]], '#4a4a54')
      shape([[-84 + d, m * 57], [-20 + d, m * 57]], '#c9743a', null, 6)
      c.beginPath()
      c.moveTo(-20 + d, m * 57)
      c.quadraticCurveTo(-8 + d, m * 120, 4 + d * 0.9, m * 146)
      c.bezierCurveTo(20 + d * 0.6, m * 152, 22, m * 168, 10, m * 174)
      c.strokeStyle = '#f5f5f7'
      c.lineWidth = 2.5
      c.stroke()
    }
    c.beginPath()
    c.moveTo(-20 + d, -57)
    c.quadraticCurveTo(26 + d, 0, -20 + d, 57)
    c.strokeStyle = '#8b5cf6'
    c.lineWidth = 3
    c.stroke()
    // Pressure fronts leaving the dome
    const gap = 78 - v * 0.6
    const start = ((phase.current / (Math.PI * 2)) * gap) % gap
    for (let r = start; r < 480; r += gap) {
      c.beginPath()
      c.arc(-30, 0, 70 + r, -0.5, 0.5)
      c.strokeStyle = `rgba(0,245,212,${0.75 * Math.max(0, 1 - r / 440)})`
      c.lineWidth = 1.5
      c.stroke()
    }
    c.restore()
  })
  return (
    <figure className="bg-graphite">
      <canvas ref={ref} className="block h-[320px] w-full md:h-[440px]" role="img" aria-label="Cross-section of a dynamic driver with its coil and dome moving" />
      <figcaption className="grid items-center gap-x-10 gap-y-2 border-t border-line px-6 py-5 md:grid-cols-[10rem_1fr] md:px-8">
        <p className="num text-4xl">{hz >= 1000 ? (hz / 1000).toFixed(1) : hz}<span className="ml-1 text-lg font-normal tracking-normal text-titanium">{hz >= 1000 ? 'kHz' : 'Hz'}</span></p>
        <Range label="Frequency" min={0} max={100} value={v} onChange={setV} aria-valuetext={`${hz} hertz`} />
      </figcaption>
    </figure>
  )
}

const noise = (x) => Math.sin(x) * 0.6 + Math.sin(x * 2.3 + 1.1) * 0.28 + Math.sin(x * 0.47 + 2) * 0.4

/** Noise, its mirror image and what is left, with the alignment under the visitor's control. */
export function PhaseDiagram() {
  const [off, setOff] = useState(62)
  const ref = useCanvasLoop((c, w, h, t) => {
    c.clearRect(0, 0, w, h)
    const shift = (off / 100) * Math.PI
    const row = h / 3
    const lines = [
      [(x) => noise(x), '#a1a1aa', 1.5, 0.3],
      [(x) => -noise(x + shift), '#8b5cf6', 1.5, 0.3],
      [(x) => noise(x) - noise(x + shift), '#00f5d4', 2.25, 0.22],
    ]
    lines.forEach(([f, color, lw, amp], i) => {
      c.beginPath()
      for (let x = 0; x <= w; x += 3) c.lineTo(x, row * (i + 0.5) - f((x / w) * (w < 600 ? 13 : 24) + t * 1.5) * row * amp)
      c.strokeStyle = color
      c.lineWidth = lw
      c.stroke()
    })
  })
  const word = off < 8 ? 'Near silence' : off < 40 ? 'Softened' : 'Out of step'
  return (
    <figure>
      <div className="relative">
        <canvas ref={ref} className="block h-[340px] w-full md:h-[460px]" role="img" aria-label="Three waveforms: outside noise, its inverse, and the sum of both" />
        {['Outside noise', 'Mirror image', 'What you hear'].map((n, i) => <span key={n} className="spec absolute left-0 bg-deep pr-3" style={{ top: `${i * 33.33 + 1}%` }}>{n}</span>)}
      </div>
      <figcaption className="mt-6 grid items-center gap-x-10 gap-y-2 md:grid-cols-[14rem_1fr]">
        <p className="h3">{word}</p>
        <Range label="Alignment of the mirror image" min={0} max={100} value={100 - off} onChange={(v) => setOff(100 - v)} aria-valuetext={word} />
      </figcaption>
    </figure>
  )
}

const TUNING = {
  x1: { name: 'X1', note: 'A gentle lift below 150 Hz and a relaxed upper midrange. Made to enjoy for hours.', d: 'M0 112C60 78 110 62 190 64C270 66 330 92 430 94C530 96 570 88 640 78C710 68 750 70 800 84C850 98 900 96 1000 150' },
  'x1-pro': { name: 'X1 Pro', note: 'Deeper extension and firmer control, with more air above 10 kHz.', d: 'M0 88C60 66 120 62 190 68C260 74 330 92 430 94C530 96 570 86 640 74C710 62 750 66 810 72C870 78 910 74 1000 112' },
  studio: { name: 'Studio', note: 'As level as we can make it, so choices you make translate elsewhere.', d: 'M0 116C50 98 100 92 190 91C280 90 330 93 430 93C530 93 570 91 640 87C710 83 750 86 810 90C870 94 910 96 1000 136' },
  air: { name: 'Air', note: 'Warmer low end to hold its own outdoors, with vocals kept forward.', d: 'M0 130C60 78 120 56 200 58C280 60 330 88 430 92C530 96 560 80 640 70C720 60 750 78 810 96C870 114 910 124 1000 184' },
}

export function TuningDiagram() {
  const [id, setId] = useState('x1')
  return (
    <figure>
      <svg viewBox="0 0 1000 200" className="h-[220px] w-full md:h-[340px]" preserveAspectRatio="none" role="img" aria-label={`Tuning character of ${TUNING[id].name}`}>
        {[0, 100, 301, 500, 699, 900, 1000].map((x) => <path key={x} d={`M${x} 0v200`} stroke="#29292f" vectorEffect="non-scaling-stroke" />)}
        {Object.entries(TUNING).map(([k, t]) => k !== id && <path key={k} d={t.d} fill="none" stroke="#3a3a42" vectorEffect="non-scaling-stroke" />)}
        <path d={TUNING[id].d} style={{ d: `path("${TUNING[id].d}")`, transition: 'd .6s cubic-bezier(.2,.8,.2,1)' }} fill="none" stroke="#00f5d4" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
      </svg>
      <div className="spec mt-2 flex justify-between" aria-hidden="true"><span>20 Hz</span><span>Bass</span><span>Voice</span><span>Detail</span><span>20 kHz</span></div>
      <figcaption className="mt-8 grid gap-x-12 gap-y-4 md:grid-cols-2 md:items-center">
        <Segmented label="Product" options={Object.entries(TUNING).map(([k, t]) => ({ id: k, name: t.name }))} value={id} onChange={setId} />
        <p className="body min-h-[3.3em]">{TUNING[id].note}</p>
      </figcaption>
    </figure>
  )
}

const CHARGE = Array.from({ length: 46 }, (_, i) => `${(i * 2000) / 90},${200 - levelAt(i * 2) * 1.9}`).join(' ')

export function ChargeDiagram() {
  const [min, setMin] = useState(10)
  const level = levelAt(min)
  const hours = (level / 100) * 40
  const unit = 'ml-2 text-xl font-normal tracking-normal text-titanium md:text-2xl'
  return (
    <figure className="bg-graphite p-6 md:p-10">
      <p className="num text-[clamp(2.75rem,6vw,6rem)] leading-none">{min}<span className={unit}>min</span> <span className="text-titanium">for</span> {Number.isInteger(hours) ? hours : hours.toFixed(1)}<span className={unit}>hours</span></p>
      <div className="relative mt-10">
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="h-40 w-full overflow-visible md:h-56" aria-hidden="true">
          <path d="M0 200h1000" stroke="#3a3a42" vectorEffect="non-scaling-stroke" />
          <polyline points={CHARGE} fill="none" stroke="#4a4a54" strokeWidth="2" vectorEffect="non-scaling-stroke" />
        </svg>
        <svg viewBox="0 0 1000 200" preserveAspectRatio="none" className="absolute inset-0 size-full" style={{ clipPath: `inset(-8px ${100 - (min / 90) * 100}% -8px 0)` }} aria-hidden="true">
          <polyline points={CHARGE} fill="none" stroke="#00f5d4" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
        <i aria-hidden="true" className="absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-platinum" style={{ left: `${(min / 90) * 100}%`, top: `${100 - level * 0.95}%` }} />
      </div>
      <Range className="mt-4" label="Minutes on the cable" min={0} max={90} value={min} onChange={setMin} aria-valuetext={`${min} minutes, ${hours.toFixed(1)} hours of listening`} />
    </figure>
  )
}
