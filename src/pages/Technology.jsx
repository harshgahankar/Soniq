import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AnimatedNumber, ParallaxImage, SectionHeading } from '../components/animation/Reveal'
import { ProductViewer } from '../components/products/ProductViewer'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { ChargeDiagram, DriverDiagram, PhaseDiagram, TuningDiagram } from '../components/ui/Diagrams'
import { Meta } from '../components/ui/Meta'
import { ANATOMY } from '../data/anatomy'
import { useConfiguration } from '../store/configurationStore'
import { hasWebGL } from '../utils/device'

const CODECS = [
  { name: 'LDAC', rate: 990, note: 'High-resolution listening from supported devices.' },
  { name: 'SBC', rate: 328, note: 'Works everywhere.' },
  { name: 'AAC', rate: 256, note: 'The natural match for iPhone and iPad.' },
]
const MATERIALS = [
  ['Aluminium', 'Yokes, sliders and face plates. Stiff where the structure carries load, and cool to the touch.'],
  ['Glass-filled polymer', 'The X1 shell. Light, quiet and damped, so the enclosure stays out of the music.'],
  ['Protein leather', 'A close seal for cancellation and bass. Wipes clean and softens with wear.'],
  ['Slow-recovery foam', 'Takes the shape of glasses, hair and jaw, then returns to its own.'],
]

function Architecture() {
  const color = useConfiguration((s) => s.color)
  const [open, setOpen] = useState(true)
  const [part, setPart] = useState('driver')
  const api = useRef()
  const select = (id) => {
    setPart(id)
    setOpen(true)
  }
  return (
    <section id="driver" className="border-y border-line bg-deep" aria-labelledby="driver-title">
      <div className="grid lg:grid-cols-[1fr_minmax(340px,30%)]">
        <div className="relative h-[58svh] min-h-[360px] lg:h-[92svh]">
          {hasWebGL() ? (
            <ProductViewer slug="x1" color={color} api={api} lighting="neon" explode={open ? 1 : 0} selected={open ? part : null} onSelect={select} labels className="h-full" />
          ) : <img src="/images/scenes/x1-exploded.webp" alt="X1 separated into its main assemblies" className="size-full object-contain" />}
        </div>
        <div className="flex flex-col justify-center px-[var(--gutter)] py-14 lg:border-l lg:border-line lg:pl-12">
          <h2 id="driver-title" className="h2 !text-[clamp(2rem,3vw,3rem)]">Driver architecture</h2>
          <p className="body mt-4">A 40 mm driver is only as honest as the chamber around it. Pick a part to see its role.</p>
          <ul className="mt-6">
            {ANATOMY.map((a) => (
              <li key={a.id} className="border-t border-line last:border-b">
                <button type="button" aria-expanded={part === a.id} onClick={() => select(a.id)} className={`min-h-13 w-full py-3 text-left font-display text-lg transition-colors hover:text-cyan ${part === a.id ? 'text-cyan' : ''}`}>{a.name}</button>
                <AnimatePresence initial={false}>
                  {part === a.id && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.28 }} className="overflow-hidden">
                      <p className="spec">{a.spec}</p>
                      <p className="pb-5 pt-2 text-[0.9375rem] leading-relaxed text-titanium">{a.text}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
          </ul>
          {hasWebGL() && <SecondaryButton size="md" className="mt-6 self-start" onClick={() => { setOpen(!open); api.current?.reset() }}>{open ? 'Assemble' : 'Explode'}</SecondaryButton>}
        </div>
      </div>
    </section>
  )
}

const Intro = ({ lines, children }) => (
  <div className="grid items-end gap-x-12 gap-y-6 md:grid-cols-[1.3fr_1fr]">
    <SectionHeading lines={lines} className="h1 !text-[clamp(2.5rem,5.4vw,5.6rem)]" />
    <p className="lead max-w-[46ch]">{children}</p>
  </div>
)

export default function Technology() {
  return (
    <div>
      <Meta title="Audio technology" description="How SONIQ approaches drivers, tuning, noise cancellation, wireless audio, battery life and materials." />
      <section className="relative flex min-h-[92svh] flex-col justify-end overflow-hidden pb-[8vh] pt-32">
        <div aria-hidden="true" className="absolute inset-0">
          <img src="/images/scenes/cushion.webp" alt="" width="2000" height="1125" fetchPriority="high" className="size-full object-cover object-[60%_40%] opacity-80" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#09090b_4%,#09090b99_45%,transparent)]" />
        </div>
        <div className="wrap relative">
          <SectionHeading as="h1" lines={['Nothing between', 'you and the note.']} className="display !text-[clamp(2.9rem,8.6vw,9rem)]" />
          <p className="lead mt-8 max-w-[52ch] !text-platinum/80">Good engineering disappears. Here is the work that goes into being unnoticed.</p>
        </div>
      </section>

      <section id="acoustics" className="sec">
        <div className="wrap">
          <Intro lines={['Moving air,', 'and nothing else.']}>A driver turns current into motion. Low notes ask for travel, high notes ask for speed, and the dome has to stay rigid for both. Move the slider to change what it is asked to play.</Intro>
          <div className="mt-12 md:mt-16"><DriverDiagram /></div>
        </div>
      </section>

      <Architecture />

      <section id="tuning" className="sec">
        <div className="wrap">
          <Intro lines={['Tuned by ear.', 'Checked by maths.']}>Every product starts from the same target and departs from it on purpose. These curves show the character of each, not a laboratory trace.</Intro>
          <div className="mt-14"><TuningDiagram /></div>
        </div>
      </section>

      <section id="anc" className="sec bg-deep">
        <div className="wrap">
          <Intro lines={['Two sounds', 'that make none.']}>Cancellation plays the mirror image of the room. When the two line up, they erase each other. Slide the mirror into place and watch what remains.</Intro>
          <div className="mt-14"><PhaseDiagram /></div>
        </div>
      </section>

      <section id="wireless" className="sec">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading lines={['More signal,', 'less string.']} className="h1 !text-[clamp(2.5rem,5.4vw,5.6rem)]" />
            <p className="lead mt-8 max-w-[44ch]">Bluetooth 5.4 holds the link. The codec decides how much music fits through it. LC3 joins these on X1, X1 Pro and Air for efficient LE Audio connections.</p>
            <p className="lead mt-4 max-w-[44ch]">When even that is not enough, X1 Pro takes a cable and plays lossless at up to 24-bit / 96 kHz.</p>
          </div>
          <dl className="self-end">
            {CODECS.map((c) => (
              <div key={c.name} className="border-t border-line py-7">
                <dt className="h2 float-left">{c.name}</dt>
                <dd>
                  <span className="num block text-right text-3xl md:text-4xl"><AnimatedNumber value={c.rate} /><span className="ml-2 text-base font-normal tracking-normal text-titanium">kbps max</span></span>
                  <motion.i aria-hidden="true" initial={{ scaleX: 0 }} whileInView={{ scaleX: 1 }} viewport={{ once: true }} transition={{ duration: 1.1, ease: [0.2, 0.8, 0.2, 1] }} className={`clear-both mt-4 block h-1 origin-left ${c.rate === 990 ? 'bg-cyan' : 'bg-[#6b6b75]'}`} style={{ width: `${(c.rate / 990) * 100}%` }} />
                  <span className="mt-3 block text-titanium">{c.note}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="battery" className="sec bg-deep">
        <div className="wrap">
          <Intro lines={['Charged while', 'you find your keys.']}>X1 charges fastest when it is emptiest, then eases off to protect the cell. Slide to see what a few minutes is worth, with noise cancellation on.</Intro>
          <div className="mt-14"><ChargeDiagram /></div>
        </div>
      </section>

      <section id="materials" className="sec">
        <div className="wrap">
          <Intro lines={['Chosen for', 'the tenth hour.']}>Anything can feel good for a minute. We choose materials by how they feel at the end of a long flight.</Intro>
          <ParallaxImage src="/images/scenes/yoke.webp" alt="Close view of the brushed aluminium yoke and Arctic Silver shell of SONIQ X1" className="mt-14" ratio="aspect-[4/3] md:aspect-[21/9]" />
          <dl className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {MATERIALS.map(([k, v]) => <div key={k} className="border-t border-[#3a3a42] pt-5"><dt className="h3">{k}</dt><dd className="body mt-3">{v}</dd></div>)}
          </dl>
          <div className="mt-20 flex flex-wrap items-center gap-3">
            <PrimaryButton to="/product/x1">Explore X1</PrimaryButton>
            <SecondaryButton to="/compare">Compare models</SecondaryButton>
          </div>
        </div>
      </section>
    </div>
  )
}
