import { useEffect, useRef } from 'react'
import { prefersReduced } from '../utils/device'

/** 2D canvas that tracks its size and only draws while on screen. draw(ctx, w, h, time, dt) */
export function useCanvasLoop(draw) {
  const ref = useRef()
  const fn = useRef(draw)
  useEffect(() => {
    fn.current = draw
  })
  useEffect(() => {
    const el = ref.current
    const ctx = el.getContext('2d')
    let w = 0
    let h = 0
    let raf = 0
    let last = 0
    const still = prefersReduced()
    const frame = (t) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      if (w) fn.current(ctx, w, h, still ? 4 : t / 1000, dt || 0.016)
      raf = requestAnimationFrame(frame)
    }
    const ro = new ResizeObserver(([e]) => {
      w = e.contentRect.width
      h = e.contentRect.height
      const d = Math.min(devicePixelRatio, 2)
      el.width = Math.round(w * d)
      el.height = Math.round(h * d)
      ctx.setTransform(d, 0, 0, d, 0, 0)
    })
    ro.observe(el)
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf)
      if (e.isIntersecting) raf = requestAnimationFrame(frame)
    })
    io.observe(el)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      io.disconnect()
    }
  }, [])
  return ref
}
