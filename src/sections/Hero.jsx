import { useLayoutEffect, useRef } from 'react'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { useStageSection } from '../hooks/useStageSection'
import { useLoad } from '../store/uiStore'
import { prefersReduced } from '../utils/device'
import { gsap, scrollTo } from '../utils/motion'

const FRAMES = [
  { at: 0, pose: { x: -0.032, y: 0.085, s: 0.97, rx: 0.1, ry: -0.42 }, portrait: { x: 0.015, y: 0.16, s: 0.92 } },
  { at: 1, pose: { x: 0.2, y: 0, s: 1.1, rx: 0.06, ry: -1.0 }, portrait: { x: 0, y: 0.12, s: 0.95 } },
]

export function Hero() {
  const ref = useRef()
  const done = useLoad((s) => s.done)
  useStageSection('hero', ref, FRAMES, { start: 'top top', end: 'bottom top' })

  useLayoutEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      if (!done) return gsap.set('.mask > span', { yPercent: 115 }), gsap.set('[data-late]', { opacity: 0 })
      gsap.fromTo('.mask > span', { yPercent: 115 }, { yPercent: 0, duration: 1.3, ease: 'power4.out', stagger: 0.1, delay: 0.25 })
      gsap.fromTo('[data-late]', { opacity: 0 }, { opacity: 1, duration: 1, delay: 1, stagger: 0.12 })
      // The two halves of the headline part as the product moves on.
      const st = { trigger: ref.current, start: 'top top', end: 'bottom top', scrub: true }
      gsap.to('[data-part="left"]', { xPercent: -22, ease: 'none', scrollTrigger: st })
      gsap.to('[data-part="right"]', { xPercent: 22, ease: 'none', scrollTrigger: st })
      gsap.to('[data-part="low"]', { yPercent: -40, ease: 'none', scrollTrigger: st })
    }, ref)
    return () => ctx.revert()
  }, [done])

  return (
    <section ref={ref} className="relative h-svh min-h-[620px]" aria-labelledby="hero-title">
      {/* Upper line sits behind the canvas so the headphone stands inside the headline. */}
      <h1 id="hero-title" className="vh">Feel every frequency.</h1>
      <div aria-hidden="true" className="display absolute inset-x-0 top-[30%] z-0 hidden uppercase md:block">
        <div className="wrap flex justify-between">
          <span className="mask" data-part="left"><span>Feel</span></span>
          <span className="mask" data-part="right"><span>Every</span></span>
        </div>
      </div>
      <div aria-hidden="true" className="display absolute inset-x-0 bottom-[15%] z-[2] hidden text-center uppercase md:block">
        <span className="mask" data-part="low"><span>Frequency.</span></span>
      </div>
      <div className="wrap absolute inset-x-0 bottom-0 z-[2] flex flex-col gap-6 pb-7 md:flex-row md:items-end md:justify-between md:pb-9">
        <div aria-hidden="true" className="display !text-[15.2vw] uppercase md:hidden">
          <span className="mask"><span>Feel every</span></span>
          <span className="mask"><span>Frequency.</span></span>
        </div>
        <div data-late className="md:max-w-[22rem]">
          <p className="font-display text-lg font-medium">SONIQ X1</p>
          <p className="text-titanium">Wireless sound, redefined.</p>
          <p className="mt-1 hidden text-titanium md:block">Precision engineered. Emotionally tuned.</p>
        </div>
        <div data-late className="pointer-events-none absolute bottom-9 left-1/2 hidden -translate-x-1/2 md:block"><div className="scroll-cue" /></div>
        <div data-late className="flex gap-3">
          <PrimaryButton to="/product/x1" magnetic className="flex-1 max-md:!px-4 md:flex-none">Explore X1</PrimaryButton>
          <SecondaryButton onClick={() => scrollTo('sound')} className="flex-1 bg-obsidian/40 max-md:!px-3 md:flex-none">Experience the sound</SecondaryButton>
        </div>
      </div>
    </section>
  )
}
