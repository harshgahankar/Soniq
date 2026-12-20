import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Camera, ChevronUp, Info, Layers, Maximize, Minimize, Minus, Plus, RotateCcw } from 'lucide-react'
import { ProductViewer } from '../components/products/ProductViewer'
import { IconButton, PrimaryButton } from '../components/ui/Buttons'
import { ColorSelector, Segmented } from '../components/ui/Controls'
import { Meta } from '../components/ui/Meta'
import { ANATOMY } from '../data/anatomy'
import { COLORS, CUSHIONS, FINISHES, getProduct } from '../data/products'
import { SPECS } from '../data/specifications'
import { useAddToCart } from '../hooks/useActions'
import { LIGHTS } from '../sections/ColorConfigurator'
import { useConfiguration } from '../store/configurationStore'
import { useUI } from '../store/uiStore'
import { hasWebGL } from '../utils/device'
import { formatINR } from '../utils/money'

const VIEWS = [['Front', [3.4, 0.6, 10]], ['Side', [10, 0.4, 5.4]], ['Inside', [-8.5, 1, 7]], ['Top', [1.5, 9.5, 5]]]

function Choice({ legend, options, value, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-titanium">{legend}</legend>
      {Object.values(options).map((o) => (
        <label key={o.id} className="flex min-h-14 cursor-pointer items-center justify-between gap-4 border-t border-line py-2 transition-colors last:border-b hover:border-titanium has-checked:text-platinum has-focus-visible:outline-2 has-focus-visible:outline-cyan">
          <input type="radio" name={legend} className="peer vh" checked={value === o.id} onChange={() => onChange(o.id)} />
          <span><span className="block font-medium">{o.name}</span><span className="text-sm text-titanium">{o.note}</span></span>
          <i aria-hidden="true" className="size-2.5 shrink-0 rounded-full bg-cyan opacity-0 transition-opacity peer-checked:opacity-100" />
        </label>
      ))}
    </fieldset>
  )
}

export default function Configurator() {
  const { color, finish, cushion, lighting, set, reset } = useConfiguration()
  const [exploded, setExploded] = useState(false)
  const [spots, setSpots] = useState(true)
  const [part, setPart] = useState(null)
  const [full, setFull] = useState(false)
  const [sheet, setSheet] = useState(false)
  const api = useRef()
  const shell = useRef()
  const add = useAddToCart()
  const toast = useUI((s) => s.toast)
  const x1 = getProduct('x1')
  const gl = hasWebGL()

  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const fullscreen = () => {
    if (document.fullscreenElement) document.exitFullscreen()
    else if (shell.current.requestFullscreen) shell.current.requestFullscreen().catch(() => setFull((f) => !f))
    else setFull((f) => !f) // iPhone Safari: fill the page instead
  }
  const capture = () => {
    const src = shell.current.querySelector('canvas')
    const c = Object.assign(document.createElement('canvas'), { width: src.width, height: src.height })
    const x = c.getContext('2d')
    x.fillStyle = '#09090b'
    x.fillRect(0, 0, c.width, c.height)
    x.drawImage(src, 0, 0)
    c.toBlob((blob) => {
      const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `soniq-x1-${color}-${finish}.png` })
      a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 1000)
      toast('Image saved to your downloads')
    })
  }
  const explode = () => {
    setExploded((e) => !e)
    setPart(null)
    api.current?.reset()
  }
  const chosen = ANATOMY.find((a) => a.id === part)
  const tool = (on) => `lg:!size-12 ${on ? '!text-cyan' : ''}`

  const options = (
    <div className="space-y-8">
      <div>
        <p className="mb-1"><span className="text-titanium">Colour</span><span className="ml-3 font-medium">{COLORS[color].name}</span></p>
        <div className="-ml-1.5"><ColorSelector colors={x1.colors} value={color} onChange={(c) => set({ color: c })} /></div>
      </div>
      <Choice legend="Shell finish" options={FINISHES} value={finish} onChange={(f) => set({ finish: f })} />
      <Choice legend="Cushions" options={CUSHIONS} value={cushion} onChange={(c) => set({ cushion: c })} />
      <div><p className="text-titanium">Lighting</p><Segmented label="Lighting" options={LIGHTS} value={lighting} onChange={(l) => set({ lighting: l })} /></div>
    </div>
  )

  return (
    <div className="pt-[var(--nav-h)]">
      <Meta title="Configure your X1" description="Turn, open and tailor SONIQ X1 in 3D. Choose the colour, shell finish and cushions." />
      <h1 className="vh">Configure SONIQ X1</h1>
      <div ref={shell} className={`bg-obsidian ${full ? 'fixed inset-0 z-[70]' : 'relative'}`}>
        <div className={`grid ${full ? 'h-full' : 'lg:h-[calc(100svh-var(--nav-h))] lg:min-h-[680px] lg:grid-cols-[320px_1fr_320px]'}`}>
          {!full && (
            <aside aria-label="Options" className="hidden overflow-y-auto border-r border-line px-7 py-8 lg:block" data-lenis-prevent>
              <p className="h2 !text-[2.75rem]">SONIQ X1</p>
              <p className="mb-8 mt-2 text-titanium">Configured by you.</p>
              {options}
            </aside>
          )}
          <div className={`relative overflow-hidden ${full ? 'h-full' : 'h-[62svh] min-h-[380px] lg:h-auto'}`}>
            <div aria-hidden="true" className="absolute inset-0 transition-[background] duration-700" style={{ background: lighting === 'neon' ? 'radial-gradient(50% 50% at 72% 50%, #00f5d41f, transparent), radial-gradient(50% 50% at 28% 50%, #8b5cf62b, transparent)' : lighting === 'dusk' ? 'radial-gradient(60% 55% at 60% 45%, #ffb27d1f, transparent)' : 'radial-gradient(55% 50% at 50% 50%, #f5f5f714, transparent)' }} />
            <ProductViewer slug="x1" {...{ color, finish, cushion, lighting, api }} explode={exploded ? 1 : 0} hotspots={spots} labels selected={part} onSelect={(id) => setPart((p) => (p === id ? null : id))} wheelZoom={full} capture className="h-full" />
            {gl && (
              <>
                <div className="absolute right-3 top-3 z-[6] flex border border-[#3a3a42] bg-obsidian/70 lg:right-5 lg:flex-col lg:top-5">
                  <IconButton label="Zoom in" className={tool()} onClick={() => api.current?.zoom(0.8)}><Plus size={18} /></IconButton>
                  <IconButton label="Zoom out" className={tool()} onClick={() => api.current?.zoom(1.25)}><Minus size={18} /></IconButton>
                  <IconButton label="Reset camera" className={tool()} onClick={() => api.current?.reset()}><RotateCcw size={17} /></IconButton>
                  <IconButton label={exploded ? 'Assemble' : 'Exploded view'} aria-pressed={exploded} className={tool(exploded)} onClick={explode}><Layers size={18} /></IconButton>
                  <IconButton label={spots ? 'Hide information points' : 'Show information points'} aria-pressed={spots} className={tool(spots && !exploded)} disabled={exploded} onClick={() => setSpots(!spots)}><Info size={18} /></IconButton>
                  <IconButton label="Save image" className={tool()} onClick={capture}><Camera size={18} /></IconButton>
                  <IconButton label={full ? 'Exit full screen' : 'Full screen'} className={tool()} onClick={fullscreen}>{full ? <Minimize size={18} /> : <Maximize size={18} />}</IconButton>
                </div>
                <div className="absolute inset-x-0 bottom-3 z-[6] flex justify-center lg:bottom-6" role="group" aria-label="Camera views">
                  {VIEWS.map(([name, pos]) => <button key={name} type="button" onClick={() => api.current?.view(...pos)} className="min-h-11 px-4 text-[0.9375rem] text-titanium transition-colors hover:text-platinum">{name}</button>)}
                </div>
              </>
            )}
            <AnimatePresence>
              {exploded && (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="absolute left-4 top-[4.5rem] z-[6] w-[min(17rem,60%)] lg:left-7 lg:top-7" aria-live="polite">
                  <p className="font-display text-lg font-medium">{chosen ? chosen.name : 'Six assemblies'}</p>
                  <p className="mt-1 text-sm leading-relaxed text-titanium">{chosen ? chosen.text : 'Choose a component to isolate it.'}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4">{ANATOMY.map((a) => <button key={a.id} type="button" aria-pressed={part === a.id} onClick={() => setPart(part === a.id ? null : a.id)} className={`min-h-9 text-sm md:hidden ${part === a.id ? 'text-cyan' : 'text-platinum'}`}>{a.name}</button>)}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          {!full && (
            <>
              <div className="border-y border-line lg:hidden">
                <div className="flex items-center justify-between px-5"><ColorSelector colors={x1.colors} value={color} onChange={(c) => set({ color: c })} /><button type="button" aria-expanded={sheet} onClick={() => setSheet(!sheet)} className="inline-flex min-h-16 items-center gap-2 font-medium">{sheet ? 'Fewer' : 'More'} options<ChevronUp size={18} className={`transition-transform ${sheet ? 'rotate-180' : ''}`} /></button></div>
                <AnimatePresence initial={false}>{sheet && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden"><div className="px-5 pb-8 pt-4">{options}</div></motion.div>}</AnimatePresence>
              </div>
              <aside aria-label="Summary" className="flex flex-col px-5 py-8 lg:overflow-y-auto lg:border-l lg:border-line lg:px-7" data-lenis-prevent>
                <h2 className="h3">Your X1</h2>
                <dl className="mt-5">
                  {[['Colour', COLORS[color].name], ['Shell', FINISHES[finish].name], ['Cushions', CUSHIONS[cushion].name], ['Driver', SPECS.x1.driver], ['Battery', SPECS.x1.battery], ['Weight', SPECS.x1.weight]].map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-6 border-t border-line py-3 text-[0.9375rem]"><dt className="text-titanium">{k}</dt><dd className="text-right"><motion.span key={v} initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }} className="inline-block">{v}</motion.span></dd></div>
                  ))}
                </dl>
                <button type="button" onClick={reset} className="min-h-11 self-start text-sm text-titanium underline underline-offset-4 hover:text-platinum">Start over</button>
                <div className="mt-auto pt-8">
                  <p className="price text-4xl">{formatINR(x1.price)}</p>
                  <p className="mt-1 text-sm text-titanium">Every finish is included. Free standard delivery.</p>
                  <PrimaryButton className="mt-6 w-full" onClick={() => add({ slug: 'x1', color, options: { finish, cushion } })}>Add to bag</PrimaryButton>
                </div>
              </aside>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
