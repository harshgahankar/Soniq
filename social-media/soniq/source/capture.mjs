// Captures the running site and renders the real 3D models. Output: assets/*.jpg (screens) and *.png (cut-outs).
// Usage, from the project root: node social-media/soniq/source/capture.mjs [filter]
import { mkdirSync, writeFileSync } from 'node:fs'
import { createServer } from 'vite'
import { chromium } from 'playwright-core'

const filter = new RegExp(process.argv[2] ?? '')
const out = new URL('./assets/', import.meta.url)
mkdirSync(out, { recursive: true })
const server = await createServer({ server: { port: 5198 }, logLevel: 'error' })
await server.listen()
const BASE = 'http://localhost:5198'
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
const frames = (p, n) => p.evaluate(async (n) => { for (let i = 0; i < n; i++) await new Promise(requestAnimationFrame) }, n)
const to = (p, id, f = 0) => p.evaluate(([id, f]) => { const r = document.getElementById(id).getBoundingClientRect(); scrollTo({ top: r.top + scrollY + Math.max(0, r.height - innerHeight) * f, behavior: 'instant' }) }, [id, f])
const bag = { state: { lines: [{ id: 'x1|violet|gloss|leather', slug: 'x1', color: 'violet', options: { finish: 'gloss', cushion: 'leather' }, qty: 1 }, { id: 'headphone-stand|obsidian', slug: 'headphone-stand', color: 'obsidian', options: null, qty: 1 }] }, version: 0 }

// name, path, after-load action
const anc = async (p) => { await p.getByRole('radio', { name: 'Transparency' }).first().check({ force: true }); await to(p, 'noise', 0.5) }
const play = async (p) => { await p.getByRole('button', { name: 'Play', exact: true }).click(); await to(p, 'sound'); await p.getByRole('button', { name: 'Pause' }).waitFor() }
const violet = (p) => p.getByRole('radio', { name: 'Electric Violet' }).first().check({ force: true })
const DESK = [
  ['hero', '/'], ['reveal', '/', (p) => to(p, 'reveal', 0.35)], ['reveal2', '/', (p) => to(p, 'reveal', 0.88)],
  ['sound', '/', async (p) => { await to(p, 'sound'); await play(p) }], ['anc', '/', async (p) => { await to(p, 'noise', 0.5); await anc(p) }],
  ['anatomy', '/', (p) => to(p, 'anatomy', 0.55)], ['specs', '/', (p) => to(p, 'specifications')], ['battery', '/', (p) => to(p, 'battery')],
  ['shop', '/shop', (p) => p.evaluate(() => scrollTo({ top: 980, behavior: 'instant' }))], ['product', '/product/x1?color=violet'],
  ['configurator', '/configurator', violet], ['compare', '/compare', (p) => p.evaluate(() => scrollTo({ top: 560, behavior: 'instant' }))],
  ['cart', '/cart'], ['checkout', '/checkout', async (p) => { await p.getByRole('button', { name: 'Continue to delivery' }).click(); await p.getByLabel('PIN code').waitFor() }],
]
const PHONE = [['m-hero', '/'], ['m-product', '/product/x1?color=violet'], ['m-cart', '/cart', (p) => p.evaluate(() => scrollTo({ top: 60, behavior: 'instant' }))], ['m-configurator', '/configurator', violet], ['m-checkout', '/checkout', async (p) => { await p.getByRole('button', { name: 'Continue to delivery' }).click(); await p.getByLabel('PIN code').waitFor() }], ['m-anatomy', '/', (p) => to(p, 'anatomy', 0.55)]]

async function shoot(list, opt) {
  for (const [name, path, act] of list.filter(([n]) => filter.test(n))) {
    const ctx = await b.newContext(opt)
    const p = await ctx.newPage()
    p.on('pageerror', (e) => console.log(name, 'PAGEERROR', e.message))
    await p.addInitScript((bag) => { sessionStorage.setItem('soniq-opened', '1'); if (/cart|checkout/.test(location.pathname)) localStorage.setItem('soniq-cart', JSON.stringify(bag)) }, bag)
    await p.goto(BASE + path)
    await p.waitForSelector('main h1', { state: 'attached' })
    if (/^\/($|product|configurator)/.test(path)) {
      await p.waitForSelector('main canvas')
      // The still fades out, or the stage fades in, once the model has been drawn.
      await p.waitForFunction(() => { const c = document.querySelector('main canvas'); let n = c; while (n && n !== document.body) { if (getComputedStyle(n).opacity < 0.99) return false; n = n.parentElement } return c.width > 300 })
    }
    await frames(p, 60)
    await act?.(p)
    await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].filter((i) => { const r = i.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 }).map((i) => i.decode().catch(() => {}))) })
    await frames(p, 150)
    await p.screenshot({ path: new URL(`${name}.jpg`, out).pathname.slice(1).replace(/%20/g, ' '), type: 'jpeg', quality: 92 })
    console.log(name)
    await ctx.close()
  }
}
await shoot(DESK, { viewport: { width: 1920, height: 1080 } })
await shoot(PHONE, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })

// Cut-outs from the render studio that already ships with the project.
const X1 = (o, light = 'hero') => ({ light, items: [{ slug: 'x1', ...o }] })
export const EXPLODED = { rotation: [0.2, -0.5, 0.5], scale: 0.66, position: [-0.1, -0.2, 0] }
const CUT = [
  ['r-cover', 1600, 1600, X1({ rotation: [0.1, -0.44, 0.04], scale: 1.16 })],
  ['r-finale', 1600, 1600, X1({ rotation: [0.18, -0.72, -0.1], scale: 1.16 }, 'neon')],
  ['r-cup', 1500, 1500, X1({ rotation: [0.08, -1.2, 0.06], scale: 1.16 })],
  ['r-front', 900, 900, X1({ rotation: [0.03, 0, 0], scale: 1.12 }, 'studio')],
  ['r-side', 900, 900, X1({ rotation: [0.03, -1.5707, 0], scale: 1.12 }, 'studio')],
  ['r-three', 1600, 1600, X1({ rotation: [0.12, -0.7, 0], scale: 1.16 }, 'hero')],
  ['r-detail', 1000, 1000, { ...X1({ rotation: [0.1, -0.85, 0.12], scale: 3.6, position: [-3.6, 1.9, 0] }, 'hero'), background: '#0d0d11' }],
  ['r-exploded', 1800, 1800, X1({ ...EXPLODED, explode: 1 })],
  ['m-leather', 600, 600, { ...X1({ rotation: [0.1, -0.95, 0], scale: 5, position: [4.2, 3.2, 0] }, 'studio'), background: '#0d0d11' }],
  ['m-metal', 600, 600, { ...X1({ color: 'silver', rotation: [0.1, -1.3, 0], scale: 4.4, position: [-1.6, 3.4, 0] }, 'studio'), background: '#0d0d11' }],
  ['m-shell', 600, 600, { ...X1({ color: 'violet', finish: 'gloss', rotation: [0.1, -1.0, 0], scale: 4.2, position: [-3.4, 0.6, 0] }, 'studio'), background: '#0d0d11' }],
  ['m-ridge', 600, 600, { light: 'studio', background: '#0d0d11', items: [{ slug: 'x1-pro', color: 'silver', rotation: [0.1, -1.2, 0], scale: 3.6, position: [-2.2, 1.2, 0] }] }],
]
for (const [name, w, h, scene] of CUT.filter(([n]) => filter.test(n))) {
  const p = await b.newPage({ viewport: { width: w * 2, height: h * 2 } })
  p.on('pageerror', (e) => console.log(name, e.message))
  await p.goto(`${BASE}/scripts/render/index.html#${encodeURIComponent(JSON.stringify(scene))}`)
  await p.waitForFunction(() => window.__ready, null, { timeout: 120000 })
  const opaque = !!scene.background
  const data = await p.evaluate(({ w, h, t }) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }); const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(document.querySelector('canvas'), 0, 0, w, h); return c.toDataURL(t, 0.92).split(',')[1] }, { w, h, t: opaque ? 'image/jpeg' : 'image/png' })
  writeFileSync(new URL(`${name}.${opaque ? 'jpg' : 'png'}`, out), Buffer.from(data, 'base64'))
  await p.close()
  console.log(name)
}
await b.close()
await server.close()
process.exit(0)
