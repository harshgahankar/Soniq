import { useLayoutEffect, useRef } from 'react'
import { ParallaxImage, SectionHeading } from '../components/animation/Reveal'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Meta } from '../components/ui/Meta'
import { prefersReduced } from '../utils/device'
import { gsap } from '../utils/motion'

const STATEMENT = 'A song can return you to a street, a person, a summer. We think the object that carries it there should be made with the same care as the song.'

const PRINCIPLES = [
  ['Start with the ear.', 'Shape follows the head before it follows a trend. If a line does not help the fit or the sound, it goes.'],
  ['Show how it works.', 'Pivots look like pivots and sliders look like sliders. You should understand the object by holding it.'],
  ['One light, one purpose.', 'The ring tells you when you are connected, then switches off. Attention belongs to the music.'],
  ['Leave room for repair.', 'Cushions lift off by hand. The parts that wear first are the parts that are easiest to replace.'],
]

/** Words brighten with scroll, at reading pace. */
function Statement() {
  const ref = useRef()
  useLayoutEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('span', { opacity: 0.16 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top 78%', end: 'bottom 48%', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])
  return <p ref={ref} className="h1 !text-[clamp(2rem,5vw,5rem)] !leading-[1.08]">{STATEMENT.split(' ').map((w, i) => <span key={i}>{w} </span>)}</p>
}

export default function About() {
  return (
    <div>
      <Meta title="Our story" description="Built for the way sound makes you feel. The philosophy, design principles and materials behind SONIQ." image="/images/scenes/family.webp" />
      <section className="relative flex min-h-svh flex-col justify-end overflow-hidden pb-[9vh]">
        <div aria-hidden="true" className="absolute inset-0">
          <img src="/images/scenes/about-hero.webp" alt="" width="2000" height="1125" fetchPriority="high" className="size-full object-cover object-[72%_50%]" />
          <div className="absolute inset-0 bg-[linear-gradient(to_top,#09090b_2%,#09090b8c_40%,transparent_75%)]" />
        </div>
        <div className="wrap relative"><SectionHeading as="h1" lines={['Built for the way', 'sound makes', 'you feel.']} className="display !text-[clamp(2.9rem,8.6vw,9rem)]" /></div>
      </section>

      <section className="sec" aria-label="Our philosophy"><div className="wrap"><div className="max-w-[1300px]"><Statement /></div></div></section>

      <ParallaxImage src="/images/scenes/family.webp" alt="SONIQ X1 Pro, X1, Studio and Air together on a dark surface" ratio="aspect-[4/3] md:aspect-[2/1]" />

      <section className="sec" aria-labelledby="principles">
        <div className="wrap grid gap-x-16 gap-y-12 lg:grid-cols-[1fr_1.5fr]">
          <div><div className="lg:sticky lg:top-32"><h2 id="principles" className="h2">How we design</h2><p className="lead mt-5 max-w-[34ch]">Four rules we return to when a decision is difficult.</p></div></div>
          <dl>{PRINCIPLES.map(([k, v]) => <div key={k} className="border-t border-line py-9 md:py-12"><dt className="h2">{k}</dt><dd className="lead mt-4 max-w-[50ch]">{v}</dd></div>)}</dl>
        </div>
      </section>

      <section className="bg-deep" aria-labelledby="engineering">
        <div className="grid lg:grid-cols-2">
          <ParallaxImage src="/images/scenes/cushion.webp" alt="The inside of an X1 earcup with its deep leather cushion" ratio="aspect-[4/3] lg:aspect-auto lg:h-full lg:min-h-[760px]" />
          <div className="flex flex-col justify-center px-[var(--gutter)] py-20 lg:px-[6vw]">
            <h2 id="engineering" className="h1 !text-[clamp(2.5rem,5vw,5rem)]">Precision engineered. Emotionally tuned.</h2>
            <p className="lead mt-8 max-w-[44ch]">Measurement tells us when something is wrong. Listening tells us when it is right. We do both, in that order, until they agree.</p>
            <p className="lead mt-5 max-w-[44ch]">Then we listen again the next morning.</p>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="materials">
        <div className="wrap">
          <div className="grid items-end gap-8 md:grid-cols-[1.4fr_1fr]">
            <h2 id="materials" className="h1">Less, but nicer to hold.</h2>
            <p className="lead">Metal where hands and hinges meet. Soft polymer where weight matters. Leather where skin does. Every material has to earn its gram.</p>
          </div>
          <div className="mt-14 grid gap-6 md:grid-cols-12">
            <ParallaxImage src="/images/scenes/yoke.webp" alt="Brushed aluminium yoke meeting an Arctic Silver shell" className="md:col-span-7" ratio="aspect-[4/3]" />
            <div className="md:col-span-5 md:mt-40">
              <ParallaxImage src="/images/scenes/packaging.webp" alt="SONIQ X1 beside its matte black box" ratio="aspect-[4/3]" />
              <h3 className="h3 mt-6">Thoughtful to the last layer</h3>
              <p className="body mt-3 max-w-[44ch]">The box is sized to the product, and the moulded case inside is one you will keep using. What you open should not be mostly air.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-line" aria-label="Explore SONIQ">
        <div className="wrap flex flex-col items-start gap-8 py-24 md:flex-row md:items-end md:justify-between md:py-36">
          <h2 className="display !text-[clamp(3rem,8vw,8.5rem)]">Hear beyond<br />ordinary.</h2>
          <div className="flex flex-wrap gap-3"><PrimaryButton to="/shop" magnetic>Shop the collection</PrimaryButton><SecondaryButton to="/technology">See the technology</SecondaryButton></div>
        </div>
      </section>
    </div>
  )
}
