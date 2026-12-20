import { useEffect, useRef } from 'react'
import { Pause, Play, Volume2 } from 'lucide-react'
import { motion } from 'motion/react'
import { SectionHeading } from '../components/animation/Reveal'
import { AudioVisualizer } from '../components/ui/AudioVisualizer'
import { Range, Segmented } from '../components/ui/Controls'
import { useAudio } from '../hooks/useAudio'
import { usePreferences } from '../store/uiStore'
import { BANDS, PRESETS, setGains, setPlaying, setVolume } from '../utils/audio'

const presetOf = (gains) => Object.keys(PRESETS).find((k) => PRESETS[k].gains.every((g, i) => g === gains[i])) ?? null

export function SoundExperience() {
  const a = useAudio()
  const ref = useRef()
  const { volume, set } = usePreferences()
  const preset = presetOf(a.gains)

  useEffect(() => setVolume(volume), []) // eslint-disable-line
  // Music belongs to this section: it stops once the section has been left behind.
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => !e.isIntersecting && a.playing && setPlaying(false))
    io.observe(ref.current)
    return () => io.disconnect()
  }, [a])

  return (
    <section ref={ref} id="sound" className="relative z-[2] flex min-h-svh flex-col overflow-hidden bg-deep pt-[var(--section)]">
      <div className="wrap relative z-[1]">
        <SectionHeading lines={['Sound you don’t just hear.', 'Sound you feel.']} className="h1 max-w-[16ch] md:max-w-none" />
      </div>
      <div className="relative -mt-4 min-h-[300px] flex-1 md:-mt-[7vw] md:min-h-[460px]"><AudioVisualizer className="absolute inset-0 h-full w-full" /></div>
      <div className="relative z-[1] border-t border-line bg-deep">
        <div className="wrap grid items-center gap-x-12 gap-y-8 py-8 md:py-10 lg:grid-cols-[auto_minmax(300px,0.8fr)_1.4fr]">
          <div className="flex items-center gap-5">
            <motion.button type="button" whileTap={{ scale: 0.94 }} onClick={() => setPlaying(!a.playing)} aria-label={a.playing ? 'Pause' : 'Play'} className="grid size-20 shrink-0 place-items-center rounded-full bg-cyan text-deep transition-colors hover:bg-platinum">
              {a.playing ? <Pause fill="currentColor" size={28} /> : <Play fill="currentColor" size={28} className="translate-x-0.5" />}
            </motion.button>
            <label className="flex w-36 items-center gap-3 text-titanium"><Volume2 size={20} className="shrink-0" /><Range label="Volume" min={0} max={1} step={0.01} value={a.volume} onChange={(v) => { setVolume(v); set({ volume: v }) }} /></label>
          </div>
          <div>
            <Segmented label="Sound preset" options={Object.entries(PRESETS).map(([id, p]) => ({ id, name: p.name }))} value={preset} onChange={(id) => setGains(PRESETS[id].gains)} />
            <p className="mt-3 min-h-[3em] text-[0.9375rem] text-titanium">{preset ? PRESETS[preset].note : 'Your own balance. Choose a preset to return to a SONIQ curve.'}</p>
          </div>
          <div className="grid grid-cols-5 gap-3 md:gap-6">
            {BANDS.map((b, i) => (
              <div key={b.id}>
                <div className="flex flex-col justify-between md:flex-row md:items-baseline"><span className="text-sm font-medium md:text-[0.9375rem]">{b.name}</span><span className="spec tabular-nums">{a.gains[i] > 0 ? '+' : ''}{a.gains[i]} dB</span></div>
                <Range label={`${b.name}, ${b.hz} Hz`} min={-12} max={12} value={a.gains[i]} onChange={(v) => setGains(a.gains.map((g, k) => (k === i ? v : g)))} />
                <span className="spec hidden md:block">{b.hz >= 1000 ? `${b.hz / 1000} kHz` : `${b.hz} Hz`}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
