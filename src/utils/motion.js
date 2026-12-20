import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { prefersReduced } from './device'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

export { gsap, ScrollTrigger }

let lenis = null
let locks = 0

export function startLenis() {
  if (lenis || prefersReduced()) return
  lenis = new Lenis({ lerp: 0.12, anchors: false, prevent: (n) => n.closest?.('dialog') != null })
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}

export function scrollTo(target, { immediate = false, offset = 0 } = {}) {
  const el = typeof target === 'string' ? document.getElementById(target) : target
  if (el == null) return
  if (lenis) return lenis.scrollTo(el, { immediate, offset, force: true })
  const top = typeof el === 'number' ? el : el.getBoundingClientRect().top + scrollY + offset
  window.scrollTo({ top, behavior: 'instant' })
}

/** Overlays hold the page still; nested overlays count. */
export function lockScroll() {
  if (++locks === 1) {
    lenis?.stop()
    document.documentElement.style.overflow = 'hidden'
    document.documentElement.style.scrollbarGutter = 'stable'
  }
  return () => {
    if (--locks === 0) {
      document.documentElement.style.overflow = ''
      document.documentElement.style.scrollbarGutter = ''
      lenis?.start()
    }
  }
}

/** After a route change the browser owns the position; drop any momentum left over. */
export function settleScroll() {
  lenis?.scrollTo(window.scrollY, { immediate: true, force: true })
}
