import { useLayoutEffect, useRef } from 'react'
import { SectionHeading } from '../components/animation/Reveal'
import { useStageSection } from '../hooks/useStageSection'
import { prefersReduced } from '../utils/device'
import { gsap } from '../utils/motion'

// fx/fy/fz name the point on the model that the camera settles on.
const FRAMES = [
  { at: 0, pose: { x: 0.2, y: 0, s: 1.1, rx: 0.06, ry: -1.0 }, portrait: { x: 0, y: 0.12, s: 0.95 } },
  { at: 0.12, pose: { x: 0.2, y: 0, s: 1.15, rx: 0.06, ry: -0.8 }, portrait: { x: 0, y: 0.12, s: 0.95 } },
  { at: 0.3, pose: { x: 0.23, y: 0, s: 2.3, rx: 0.05, ry: -1.46, fx: 2.0, fy: -0.82, float: 0.4 }, portrait: { x: 0, y: 0.19, s: 1.6 } },
  { at: 0.4, pose: { x: 0.23, y: 0, s: 2.3, rx: 0.02, ry: -1.4, fx: 2.0, fy: -0.82, float: 0.4 }, portrait: { x: 0, y: 0.19, s: 1.6 } },
  { at: 0.56, pose: { x: -0.25, y: 0, s: 2.8, rx: 0.12, ry: -0.5, fx: 1.58, fy: 0.15, fz: 0.5, float: 0.4 }, portrait: { x: -0.06, y: 0.2, s: 1.65 } },
  { at: 0.66, pose: { x: -0.25, y: 0, s: 2.8, rx: 0.16, ry: -0.36, fx: 1.58, fy: 0.15, fz: 0.5, float: 0.4 }, portrait: { x: -0.06, y: 0.2, s: 1.65 } },
  { at: 0.82, pose: { x: 0.23, y: 0, s: 2.4, rx: 0.04, ry: -1.02, fx: -1.3, fy: -0.82, float: 0.4 }, portrait: { x: 0, y: 0.19, s: 1.6 } },
  { at: 0.94, pose: { x: 0.23, y: 0, s: 2.4, rx: 0.04, ry: -0.9, fx: -1.3, fy: -0.82, float: 0.4 }, portrait: { x: 0, y: 0.19, s: 1.6 } },
  { at: 1, pose: { x: 0.12, y: 0, s: 1.6, rx: 0.04, ry: -0.5 }, portrait: { x: 0, y: 0.1, s: 1 } },
]

const CHAPTERS = [
  { title: 'A face that reports for duty.', text: 'Spun metal, a soft-touch shell and one thin ring of light. It breathes while pairing, holds steady when connected, then goes dark so you can listen.', specs: [['Face', 'Spun aluminium'], ['Shell', 'Glass-filled polymer, 1.2 mm']], side: 'left' },
  { title: 'Pressure, disappeared.', text: 'The yoke hangs from a single slider and pivots front and back, so both cups follow the shape of your head instead of fighting it.', specs: [['Yoke', 'Machined aluminium'], ['Total weight', '264 g']], side: 'right' },
  { title: 'The seal is the sound.', text: 'Slow-recovery foam under protein leather. Depth and density are tuned with the driver, because bass begins where air stops escaping.', specs: [['Carrier', 'Magnetic, tool-free'], ['Driver', '40 mm composite']], side: 'left' },
]

export function ProductReveal() {
  const ref = useRef()
  useStageSection('reveal', ref, FRAMES)

  useLayoutEffect(() => {
    const ctx = gsap.context((self) => {
      const q = self.selector
      const tl = gsap.timeline({ scrollTrigger: { trigger: ref.current, start: 'top top', end: 'bottom bottom', scrub: prefersReduced() ? true : 0.4 }, defaults: { ease: 'none' } })
      tl.to(q('[data-intro]'), { opacity: 0, y: -60, duration: 0.06 }, 0.1)
      q('[data-chapter]').forEach((el, i) => {
        const start = [0.23, 0.49, 0.75][i]
        tl.fromTo(el, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.07 }, start)
        tl.fromTo(el.querySelectorAll('[data-rule]'), { scaleX: 0 }, { scaleX: 1, duration: 0.07, stagger: 0.015 }, start + 0.03)
        tl.to(el, { autoAlpha: 0, y: -60, duration: 0.05 }, start + (i === 2 ? 0.2 : 0.19))
      })
      tl.set({}, {}, 1)
    }, ref)
    return () => ctx.revert()
  }, [])

  return (
    <section ref={ref} id="reveal" className="relative z-[2] h-[420vh]" aria-label="X1 in detail">
      <div className="sticky top-0 h-svh overflow-hidden">
        <div data-intro className="wrap absolute inset-0 flex flex-col justify-end pb-[12vh] md:justify-center md:pb-0">
          <div className="max-w-[46rem] md:w-1/2"><SectionHeading lines={['Engineered', 'to be heard.']} /></div>
        </div>
        {CHAPTERS.map((c) => (
          <div key={c.title} data-chapter className="wrap invisible absolute inset-0 flex flex-col justify-end pb-[8vh] opacity-0 md:justify-center md:pb-0">
            <div className={`w-full md:w-[38%] md:max-w-[34rem] ${c.side === 'right' ? 'md:ml-auto md:mr-[5%]' : ''}`}>
              <h3 className="h2">{c.title}</h3>
              <p className="lead mt-4 md:mt-6">{c.text}</p>
              <dl className="mt-6 md:mt-10">
                {c.specs.map(([k, v]) => (
                  <div key={k} className="relative flex justify-between gap-6 py-3">
                    <i data-rule className="absolute inset-x-0 top-0 h-px origin-left bg-[#3a3a42]" />
                    <dt className="spec">{k}</dt><dd className="spec text-right !text-platinum">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}
