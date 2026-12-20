// Renders every product still and editorial scene from the 3D models.
// Usage: npm run render [-- filter]      Needs Google Chrome installed.
import { writeFileSync, mkdirSync } from 'node:fs'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'
import { products } from '../src/data/products.js'

const filter = process.argv[2] ?? ''
const out = new URL('../public/images/', import.meta.url)
mkdirSync(new URL('products/', out), { recursive: true })
mkdirSync(new URL('scenes/', out), { recursive: true })

const HEADPHONE = {
  angle: { rotation: [0.1, -0.62, 0], scale: 0.98 },
  front: { rotation: [0.04, 0, 0], scale: 1.0 },
  detail: { rotation: [0.05, -1.25, 0.02], scale: 1.75, position: [-0.3, 1.1, 0] },
}
const VIEWS = {
  x1: HEADPHONE, 'x1-pro': HEADPHONE, studio: HEADPHONE,
  air: { angle: { rotation: [0.28, -0.38, 0] }, front: { rotation: [0.16, 0, 0] }, detail: { rotation: [0.15, 0.5, 0], scale: 2, position: [-1.6, -1.9, 0] } },
  'carrying-case': { angle: { rotation: [0.06, -0.6, 0], scale: 1.05 }, front: { rotation: [0, 0, 0], scale: 1.1 }, detail: { rotation: [0.25, -0.95, 0.1], scale: 1.9, position: [-1.2, -1.2, 0] } },
  'charging-cable': { angle: { rotation: [-0.35, -0.35, 0], scale: 0.94, position: [-0.1, 0.12, 0] }, front: { rotation: [0, 0, 0], scale: 0.94, position: [-0.2, 0.12, 0] }, detail: { rotation: [-0.2, -0.3, 0], scale: 2.4, position: [-4.2, 1.6, 0] } },
  'ear-cushions': { angle: { rotation: [0.12, 0.1, 0], scale: 1.05 }, front: { rotation: [0.5, -0.2, 0], scale: 1.05 }, detail: { rotation: [0.1, 0.45, 0], scale: 2.1, position: [1.2, -0.2, 0] } },
  'headphone-stand': { angle: { rotation: [0.16, -0.6, 0], scale: 1.12 }, front: { rotation: [0.1, 0, 0], scale: 1.12 }, detail: { rotation: [0.3, -0.9, 0], scale: 2, position: [0, -2.2, 0] } },
}

const shots = []
for (const p of products)
  for (const color of p.colors)
    for (const [view, pose] of Object.entries(VIEWS[p.slug]))
      for (const size of [1200, 600])
        shots.push({ file: `products/${p.slug}-${color}-${view}-${size}.webp`, w: size, h: size, quality: 86, scene: { items: [{ slug: p.slug, color, ...pose }], light: 'studio' } })

const wide = { w: 2000, h: 1125, quality: 84, opaque: true }
const dark = { background: '#070709', light: 'hero' }
shots.push(
  { file: 'scenes/about-hero.webp', ...wide, scene: { ...dark, items: [{ slug: 'x1', rotation: [0.16, -1.02, 0.1], scale: 2.0, position: [2.4, -0.7, 0] }] } },
  { file: 'scenes/cushion.webp', ...wide, scene: { ...dark, light: 'studio', items: [{ slug: 'x1', rotation: [0.1, -0.95, -0.1], scale: 3.0, position: [1.6, 2.4, 0] }] } },
  { file: 'scenes/yoke.webp', ...wide, scene: { ...dark, light: 'studio', background: '#0b0b0e', items: [{ slug: 'x1', color: 'silver', rotation: [0.15, -0.75, 0.1], scale: 3.2, position: [-2.6, 0.9, 0] }] } },
  { file: 'scenes/family.webp', ...wide, scene: { light: 'studio', background: '#0b0b0e', floorColor: '#0b0b0e', camera: [0, 0.9, 13.6], target: [0, -0.2, 0], floor: -2.12, shadow: -2.11, fog: ['#0b0b0e', 13, 32], items: [
    { slug: 'x1', rotation: [0, -0.55, 0], position: [-0.3, 0.06, 1.6], scale: 1.0 },
    { slug: 'x1-pro', color: 'silver', rotation: [0, 0.62, 0], position: [-4.3, 0.06, -0.8], scale: 1.04 },
    { slug: 'studio', color: 'silver', rotation: [0, -0.75, 0], position: [4.2, -0.06, -1.0], scale: 1.04 },
    { slug: 'air', color: 'violet', rotation: [0, -0.35, 0], position: [2.5, -1.36, 2.6], scale: 0.42 },
  ] } },
  { file: 'scenes/packaging.webp', ...wide, scene: { light: 'studio', background: '#0b0b0e', floorColor: '#0b0b0e', camera: [0, 0.7, 10.5], target: [0, -0.15, 0], floor: -2.07, shadow: -2.06, fog: ['#0b0b0e', 11, 28], items: [
    { slug: 'box', rotation: [0, 0.45, 0], position: [-1.9, -0.35, -0.4] },
    { slug: 'x1', rotation: [0, -0.6, 0], position: [1.9, 0.03, 0.7], scale: 1.0 },
  ] } },
  { file: 'scenes/x1-exploded.webp', w: 2000, h: 1125, quality: 86, scene: { light: 'hero', items: [{ slug: 'x1', rotation: [0.14, -0.42, 0], scale: 0.86, explode: 1 }] } },
  { file: 'og.jpg', w: 1200, h: 630, quality: 88, opaque: true, scene: { ...dark, items: [{ slug: 'x1', rotation: [0.1, -0.6, 0], scale: 1.25, position: [0, 0, 0] }] } },
)

const todo = shots.filter((s) => new RegExp(filter).test(s.file))
const server = await createServer({ server: { port: 5199 }, logLevel: 'error' })
await server.listen()
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu'] })
const render = async (s) => {
  // Supersample 2x, then let canvas scaling do the filtering.
  const page = await browser.newPage({ viewport: { width: s.w * 2, height: s.h * 2 } })
  page.on('pageerror', (e) => console.error(s.file, e.message))
  await page.goto(`http://localhost:5199/scripts/render/index.html#${encodeURIComponent(JSON.stringify(s.scene))}`)
  await page.waitForFunction(() => window.__ready, null, { timeout: 120000 })
  const data = await page.evaluate(({ w, h, q, type }) => {
    const src = document.querySelector('canvas')
    const c = Object.assign(document.createElement('canvas'), { width: w, height: h })
    const x = c.getContext('2d')
    x.imageSmoothingQuality = 'high'
    x.drawImage(src, 0, 0, w, h)
    return c.toDataURL(type, q / 100).split(',')[1]
  }, { w: s.w, h: s.h, q: s.quality, type: s.file.endsWith('.jpg') ? 'image/jpeg' : 'image/webp' })
  writeFileSync(new URL(s.file, out), Buffer.from(data, 'base64'))
  await page.close()
  console.log(s.file)
}
// Three at a time keeps the GPU busy without exhausting its memory.
await Promise.all([0, 1, 2].map(async () => { while (todo.length) await render(todo.shift()) }))
await browser.close()
await server.close()
