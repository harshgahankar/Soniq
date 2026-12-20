import { useEffect } from 'react'

export function Meta({ title, description, image = '/images/og.jpg' }) {
  const full = title ? `${title} | SONIQ` : 'SONIQ — Hear beyond ordinary'
  useEffect(() => {
    document.title = full
    const set = (sel, v) => document.head.querySelector(sel)?.setAttribute('content', v)
    set('meta[name="description"]', description)
    set('meta[property="og:title"]', full)
    set('meta[property="og:description"]', description)
    set('meta[property="og:image"]', new URL(image, location.origin).href)
  }, [full, description, image])
  return null
}
