import { useLayoutEffect, useRef } from 'react'
import { gsap, ScrollTrigger } from '../../utils/motion'
import { prefersReduced } from '../../utils/device'

/** Headline whose lines rise out of a mask once, when scrolled into view. */
export function SectionHeading({ lines, as: Tag = 'h2', className = 'h1', delay = 0 }) {
  const ref = useRef()
  useLayoutEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.from('.mask > span', { yPercent: 118, duration: 1.1, ease: 'power4.out', stagger: 0.09, delay, scrollTrigger: { trigger: ref.current, start: 'top 88%', once: true } })
    }, ref)
    return () => ctx.revert()
  }, [delay])
  return (
    <Tag ref={ref} className={className}>
      {lines.map((l, i) => (
        <span className="mask" key={l}><span>{l}{i < lines.length - 1 ? ' ' : ''}</span></span>
      ))}
    </Tag>
  )
}

/** Number that counts up the first time it is seen. */
export function AnimatedNumber({ value, decimals = 0, className = '' }) {
  const ref = useRef()
  const last = useRef(null)
  useLayoutEffect(() => {
    const el = ref.current
    const fmt = (v) => v.toFixed(decimals)
    if (prefersReduced()) {
      el.textContent = fmt(value)
      return
    }
    const o = { v: last.current ?? 0 }
    if (last.current == null) el.textContent = fmt(0)
    const run = () => gsap.to(o, { v: value, duration: last.current == null ? 1.4 : 0.6, ease: 'power3.out', onUpdate: () => (el.textContent = fmt(o.v)), onComplete: () => (last.current = value) })
    let tween
    if (last.current != null) {
      tween = run()
      last.current = value
      return () => tween.kill()
    }
    const st = ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, onEnter: () => (tween = run()) })
    return () => {
      st.kill()
      tween?.kill()
      el.textContent = fmt(value)
      last.current = value
    }
  }, [value, decimals])
  return (
    <span className={className}>
      <span className="vh">{value.toFixed(decimals)}</span>
      <span ref={ref} aria-hidden="true">{value.toFixed(decimals)}</span>
    </span>
  )
}

/** Image that drifts inside its frame as it passes. */
export function ParallaxImage({ src, alt, className = '', ratio = 'aspect-[16/9]', width = 2000, height = 1125, eager = false }) {
  const ref = useRef()
  useLayoutEffect(() => {
    if (prefersReduced()) return
    const ctx = gsap.context(() => {
      gsap.fromTo('img', { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: ref.current, start: 'top bottom', end: 'bottom top', scrub: true } })
    }, ref)
    return () => ctx.revert()
  }, [])
  return (
    <div ref={ref} className={`overflow-hidden ${ratio} ${className}`}>
      <img src={src} alt={alt} width={width} height={height} loading={eager ? 'eager' : 'lazy'} decoding="async" className="size-full scale-[1.12] object-cover" />
    </div>
  )
}
