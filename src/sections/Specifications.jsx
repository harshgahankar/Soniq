import { useLayoutEffect, useRef } from 'react'
import { AnimatedNumber, SectionHeading } from '../components/animation/Reveal'
import { SpecificationCard } from '../components/ui/SpecificationCard'
import { SPECS } from '../data/specifications'
import { prefersReduced } from '../utils/device'
import { gsap } from '../utils/motion'

const s = SPECS.x1
const BIG = 'num text-[clamp(4rem,9vw,9rem)] leading-[0.8]'
const MID = 'num text-[clamp(3rem,5vw,5rem)] leading-[0.85]'
const Unit = ({ children }) => <span className="ml-1.5 font-display text-xl font-normal tracking-normal text-titanium md:text-2xl">{children}</span>

const x = (hz) => ((Math.log10(hz) - 1) / (Math.log10(40000) - 1)) * 800
const CURVE = 'M0 96C40 62 70 46 130 44S260 56 340 60 470 58 520 52 600 36 650 44 720 58 752 66 785 88 800 108'

function Driver() {
  return (
    <svg viewBox="0 0 400 400" className="absolute -bottom-[22%] -right-[16%] w-[78%] text-[#4a4a54] md:w-[70%]" fill="none" stroke="currentColor" aria-hidden="true">
      {[196, 188, 168, 160, 152, 144].map((r) => <circle key={r} cx="200" cy="200" r={r} data-draw />)}
      <circle cx="200" cy="200" r="74" stroke="#c9743a" strokeWidth="3" data-draw />
      <circle cx="200" cy="200" r="66" stroke="#c9743a" data-draw />
      <circle cx="200" cy="200" r="50" stroke="#8b5cf6" data-draw />
      {Array.from({ length: 36 }, (_, i) => <path key={i} d="M200 80v36" transform={`rotate(${i * 10} 200 200)`} />)}
    </svg>
  )
}

export function Specifications() {
  const ref = useRef()
  useLayoutEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context((self) => {
      self.selector('[data-draw]').forEach((el) => {
        const l = el.getTotalLength()
        gsap.fromTo(el, { strokeDasharray: l, strokeDashoffset: l }, { strokeDashoffset: 0, duration: 1.8, ease: 'power2.inOut', scrollTrigger: { trigger: el, start: 'top 90%', once: true } })
      })
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <section ref={ref} id="specifications" className="sec relative z-[2] bg-obsidian">
      <div className="wrap">
        <SectionHeading lines={['Power meets precision.']} />
        <div className="mt-12 grid gap-2 md:mt-20 md:grid-cols-6 lg:grid-cols-12 lg:grid-rows-[repeat(3,minmax(230px,auto))]">
          <SpecificationCard label="Driver" className="min-h-[420px] md:col-span-6 lg:col-span-5 lg:row-span-2">
            <p className={`${BIG} relative z-[1] mt-8`}><AnimatedNumber value={s.driverMm} /><Unit>mm</Unit></p>
            <p className="relative z-[1] mt-5 max-w-[24ch] text-titanium">Composite dynamic, with a copper coil and violet-coated dome.</p>
            <Driver />
          </SpecificationCard>
          <SpecificationCard label="Frequency response" className="md:col-span-6 lg:col-span-7">
            <p className={`${MID} mt-6`}>10<Unit>Hz</Unit> <span className="text-titanium">to</span> 40<Unit>kHz</Unit></p>
            <svg viewBox="0 0 800 130" className="mt-auto w-full pt-6" fill="none" aria-hidden="true">
              {[10, 100, 1000, 10000, 40000].map((hz) => <path key={hz} d={`M${Math.min(799.5, Math.max(0.5, x(hz)))} 0v112`} stroke="#29292f" />)}
              <path d={CURVE} stroke="#00f5d4" strokeWidth="2" data-draw vectorEffect="non-scaling-stroke" />
            </svg>
          </SpecificationCard>
          <SpecificationCard label="Battery life" className="md:col-span-3 lg:col-span-4" note="With noise cancellation on. 55 hours with it off.">
            <p className={`${MID} mt-6`}><AnimatedNumber value={s.batteryH} /><Unit>hours</Unit></p>
          </SpecificationCard>
          <SpecificationCard label="Weight" className="md:col-span-3 lg:col-span-3" note="Balanced front to back.">
            <p className={`${MID} mt-6`}><AnimatedNumber value={s.weightG} /><Unit>g</Unit></p>
          </SpecificationCard>
          <SpecificationCard label="Noise cancellation" className="md:col-span-3 lg:col-span-3" note="Adaptive, sampling the room and the ear canal.">
            <div className="mt-6 flex items-end gap-5">
              <p className={MID}><AnimatedNumber value={8} /></p>
              <p className="pb-1 text-titanium">microphones</p>
            </div>
          </SpecificationCard>
          <SpecificationCard label="Charging" className="md:col-span-3 lg:col-span-3" note="Ten minutes returns five hours.">
            <p className={`${MID} mt-6`}><AnimatedNumber value={90} /><Unit>min</Unit></p>
          </SpecificationCard>
          <SpecificationCard label="Bluetooth" className="md:col-span-2 lg:col-span-2">
            <p className={`${MID} mt-auto pt-10`}>{s.bluetooth}</p>
          </SpecificationCard>
          <SpecificationCard label="Codecs" className="md:col-span-4 lg:col-span-4">
            <ul className="mt-auto grid grid-cols-2 gap-x-6 pt-8 font-display text-2xl font-medium tracking-tight md:text-3xl">
              {s.codecs.split(', ').map((c) => <li key={c} className="border-t border-line py-3">{c}</li>)}
            </ul>
          </SpecificationCard>
        </div>
      </div>
    </section>
  )
}
