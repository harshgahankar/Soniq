import * as THREE from 'three'
import { SYMBOL_BARS, SYMBOL_ROW, WORDMARK_PATHS } from '../data/brand'

// All surface detail is generated once at runtime: nothing to download, nothing to license.
const cache = new Map()

function make(key, size, draw, { repeat = [1, 1], srgb = false } = {}) {
  if (cache.has(key)) return cache.get(key)
  const c = document.createElement('canvas')
  ;[c.width, c.height] = Array.isArray(size) ? size : [size, size]
  draw(c.getContext('2d'), c.width, c.height)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = t.wrapT = THREE.RepeatWrapping
  t.repeat.set(...repeat)
  t.anisotropy = 8
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  cache.set(key, t)
  return t
}

// Deterministic noise keeps rendered stills identical between runs.
const rng = (seed) => () => {
  seed = (seed * 16807) % 2147483647
  return seed / 2147483647
}

const noise = (ctx, w, h, lo, hi, seed) => {
  const r = rng(seed)
  const img = ctx.createImageData(w, h)
  for (let i = 0; i < img.data.length; i += 4) {
    const v = lo + r() * (hi - lo)
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v
    img.data[i + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
}

export const grain = () => make('grain', 256, (c, w, h) => noise(c, w, h, 110, 146, 7), { repeat: [3, 3] })

export const brushed = () =>
  make('brushed', 256, (c, w, h) => {
    c.fillStyle = '#8a8a8a'
    c.fillRect(0, 0, w, h)
    const r = rng(11)
    for (let i = 0; i < 900; i++) {
      c.globalAlpha = 0.05 + r() * 0.16
      c.fillStyle = r() > 0.5 ? '#fff' : '#000'
      c.fillRect(0, r() * h, w, 0.5 + r())
    }
  })

export const leather = () =>
  make('leather', 512, (c, w, h) => {
    c.fillStyle = '#b4b4b4'
    c.fillRect(0, 0, w, h)
    const r = rng(23)
    for (let i = 0; i < 2600; i++) {
      const x = r() * w
      const y = r() * h
      const s = 4 + r() * 8
      // Draw wrapped copies so the tile is seamless.
      for (const dx of [-w, 0, w])
        for (const dy of [-h, 0, h]) {
          if (x + dx < -s || x + dx > w + s || y + dy < -s || y + dy > h + s) continue
          const g = c.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, s)
          g.addColorStop(0, 'rgba(255,255,255,.5)')
          g.addColorStop(0.75, 'rgba(190,190,190,.25)')
          g.addColorStop(1, 'rgba(30,30,30,.28)')
          c.fillStyle = g
          c.beginPath()
          c.arc(x + dx, y + dy, s, 0, 7)
          c.fill()
        }
    }
  })

export const knit = () =>
  make('knit', 256, (c, w, h) => {
    c.fillStyle = '#222'
    c.fillRect(0, 0, w, h)
    const s = 16
    for (let y = 0; y < h; y += s)
      for (let x = 0; x < w; x += s) {
        c.strokeStyle = '#ddd'
        c.lineWidth = 5
        c.lineCap = 'round'
        c.beginPath()
        c.moveTo(x + 3, y + 3)
        c.lineTo(x + s / 2, y + s - 3)
        c.lineTo(x + s - 3, y + 3)
        c.stroke()
      }
  })

export const mesh = () =>
  make(
    'mesh',
    128,
    (c, w, h) => {
      c.fillStyle = '#fff'
      c.fillRect(0, 0, w, h)
      c.fillStyle = '#000'
      for (let y = 0; y < 8; y++)
        for (let x = 0; x < 8; x++) {
          c.beginPath()
          c.arc(x * 16 + (y % 2 ? 16 : 8), y * 16 + 8, 5.4, 0, 7)
          c.fill()
        }
    },
    { repeat: [1, 1] },
  )

export const carbon = () =>
  make('carbon', 128, (c, w, h) => {
    const s = 16
    for (let y = 0; y < h / s; y++)
      for (let x = 0; x < w / s; x++) {
        const g = c.createLinearGradient(x * s, y * s, x * s + ((x + y) % 2 ? s : 0), y * s + ((x + y) % 2 ? 0 : s))
        g.addColorStop(0, '#2a2a2a')
        g.addColorStop(0.5, '#d0d0d0')
        g.addColorStop(1, '#2a2a2a')
        c.fillStyle = g
        c.fillRect(x * s, y * s, s, s)
      }
  })

export const wordmark = () =>
  make(
    'wordmark',
    [1024, 196],
    (c) => {
      c.scale(1024 / 344, 1024 / 344)
      c.strokeStyle = '#fff'
      c.lineWidth = 11
      c.lineJoin = 'round'
      WORDMARK_PATHS.forEach((d) => c.stroke(new Path2D(d)))
    },
    { srgb: true },
  )

export const symbol = () =>
  make(
    'symbol',
    512,
    (c) => {
      c.scale(8, 8)
      c.fillStyle = '#fff'
      SYMBOL_BARS.forEach(([x, w], i) => {
        c.beginPath()
        c.roundRect(x, SYMBOL_ROW(i), w, 7, 3.5)
        c.fill()
      })
    },
    { srgb: true },
  )
