import { useEffect, useRef, useState } from 'react'
import { animate } from 'motion/react'
import { Zap } from 'lucide-react'
import { SectionHeading } from '../components/animation/Reveal'
import { X1_BATTERY_MODES } from '../data/specifications'
import { levelAt, minutesAt } from '../utils/battery'
import { prefersReduced } from '../utils/device'

const BARS = Array.from({ length: 80 }, (_, i) => 0.28 + 0.72 * Math.abs(Math.sin(i * 0.37) * 0.6 + Math.sin(i * 0.113 + 1) * 0.4))

export function BatteryExperience() {
  const [mode, setMode] = useState(X1_BATTERY_MODES[0])
  const [level, setLevel] = useState(72)
  const [charging, setCharging] = useState(false)
  const run = useRef(null)
  const from = useRef(0)
  const hours = (mode.hours * level) / 100
  const h = Math.floor(hours)
  const m = Math.round((hours - h) * 60)

  const stop = () => {
    run.current?.stop()
    setCharging(false)
  }
  const charge = () => {
    if (charging) return stop()
    const start = level >= 99 ? 0 : level
    from.current = minutesAt(start)
    setLevel(start)
    setCharging(true)
    run.current = animate(from.current, 90, {
      duration: prefersReduced() ? 0 : (90 - from.current) / 15,
      ease: 'linear',
      onUpdate: (min) => setLevel(levelAt(min)),
      onComplete: () => setCharging(false),
    })
  }
  useEffect(() => () => run.current?.stop(), [])
  const plugged = charging ? Math.round(minutesAt(level) - from.current) : null

  return (
    <section id="battery" className="sec relative z-[2] overflow-hidden bg-deep">
      <div className="wrap">
        <div className="grid items-end gap-10 lg:grid-cols-2">
          <SectionHeading lines={['More music.', 'Less charging.']} className="h1 md:!text-[clamp(2.5rem,6vw,6.5rem)]" />
          <div className="lg:justify-self-end lg:text-right">
            <p className="num text-[clamp(4.5rem,11vw,11rem)] leading-[0.8]" aria-live="off">
              {h}<span className="ml-1 text-[0.28em] font-normal tracking-normal text-titanium">h</span>
              <span className="ml-3 text-[0.5em]">{String(m === 60 ? 59 : m).padStart(2, '0')}<span className="ml-1 text-[0.56em] font-normal tracking-normal text-titanium">min</span></span>
            </p>
            <p className="mt-5 text-titanium">of listening at {Math.round(level)}% on X1</p>
          </div>
        </div>
      </div>
      {/* The battery is the waveform: each bar is 1.25% of charge. */}
      <div className="relative mt-14 md:mt-20">
        <div className="flex h-[clamp(140px,22vw,320px)] items-center gap-[clamp(2px,0.32vw,6px)] px-[var(--gutter)]" aria-hidden="true">
          {BARS.map((b, i) => {
            const on = (i + 1) / BARS.length <= level / 100 + 0.002
            const tip = charging && Math.abs(i / BARS.length - level / 100) < 0.03
            return <i key={i} className={`min-w-0 flex-1 transition-[background-color,height] duration-300 ${tip ? 'bg-platinum' : on ? (level < 15 ? 'bg-error' : 'bg-cyan') : 'bg-elevated'}`} style={{ height: `${(on ? b : b * 0.55) * 100}%` }} />
          })}
        </div>
        <input type="range" min="1" max="100" value={Math.round(level)} onChange={(e) => { stop(); setLevel(Number(e.target.value)) }} aria-label="Battery level" aria-valuetext={`${Math.round(level)}%, ${h} hours ${m} minutes`} className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 [&:focus-visible+span]:opacity-100" />
        <span className="pointer-events-none absolute inset-x-[var(--gutter)] -bottom-3 h-0.5 bg-platinum opacity-0" />
      </div>
      <div className="wrap mt-12 grid gap-8 md:mt-16 lg:grid-cols-[1fr_auto] lg:items-start">
        <fieldset className="grid gap-x-8 sm:grid-cols-2 xl:grid-cols-4">
          <legend className="vh">Usage mode</legend>
          {X1_BATTERY_MODES.map((o) => (
            <label key={o.id} className="group cursor-pointer border-t border-[#3a3a42] py-4 has-checked:border-cyan has-focus-visible:outline-2 has-focus-visible:outline-cyan">
              <input type="radio" name="usage" className="vh" checked={mode.id === o.id} onChange={() => setMode(o)} />
              <span className="flex items-baseline justify-between font-display text-lg font-medium"><span className="text-titanium transition-colors group-hover:text-platinum group-has-checked:text-platinum">{o.name}</span><span className="price">{o.hours} h</span></span>
              <span className="mt-1 block text-sm text-titanium">{o.note}</span>
            </label>
          ))}
        </fieldset>
        <div className="lg:w-56">
          <button type="button" onClick={charge} aria-pressed={charging} className={`inline-flex h-14 w-full items-center justify-center gap-3 rounded-[3px] border font-medium transition-colors ${charging ? 'border-cyan text-cyan' : 'border-[#4a4a54] hover:border-platinum'}`}><Zap size={18} fill={charging ? 'currentColor' : 'none'} />{charging ? 'Stop charging' : 'Plug in'}</button>
          <p className="spec mt-3 min-h-[3em]" role="status">{charging ? `${plugged} min on the cable` : 'USB-C, 10 min for 5 h, 90 min to full'}</p>
        </div>
      </div>
    </section>
  )
}
