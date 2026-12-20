// Records the real website. The page clock is advanced exactly one video frame per screenshot,
// so scrolling and 3D stay smooth at 60 fps however slow the capture is.
// Start the site first (npm run dev in the SONIQ root), then: npm run capture [-- name]
import { spawn } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { once } from 'node:events'
import { chromium } from 'playwright-core'

const BASE = process.env.SITE ?? 'http://localhost:5173'
const only = new RegExp(process.argv[2] ?? '')
mkdirSync('public/recordings', { recursive: true })
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t))
const seg = (i, a, b) => ease((i - a) / (b - a))
const at = (p, id, f = 0) => p.evaluate(([id, f]) => { const r = document.getElementById(id).getBoundingClientRect(); return r.top + scrollY + Math.max(0, r.height - innerHeight) * f }, [id, f])
const go = (p, y) => p.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), y)
const pick = (p, role, name) => p.getByRole(role, { name, exact: true }).first()
const DESK = { viewport: { width: 1600, height: 1000 } }
const TALL = { viewport: { width: 540, height: 960 }, deviceScaleFactor: 2 }
const PHONE = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true }
const drift = (from, to, n) => async (p, i) => go(p, from + (to - from) * seg(i, 0, n))
const bag = JSON.stringify({ state: { lines: [{ id: 'x1|violet|gloss|leather', slug: 'x1', color: 'violet', options: { finish: 'gloss', cushion: 'leather' }, qty: 1 }, { id: 'headphone-stand|obsidian', slug: 'headphone-stand', color: 'obsidian', options: null, qty: 1 }] }, version: 0 })

const CLIPS = [
  { name: 'hero', view: DESK, path: '/', n: 240, setup: async (p) => ({ a: 0, b: await at(p, 'reveal', 0.3) }), step: (p, i, c) => go(p, c.a + (c.b - c.a) * seg(i, 70, 235)) },
  { name: 'angles', view: TALL, path: '/', n: 250, setup: async (p) => { const c = { a: await at(p, 'reveal', 0.16), b: await at(p, 'reveal', 0.93) }; await go(p, c.a); return c }, step: (p, i, c) => go(p, c.a + (c.b - c.a) * (i / 250)) },
  { name: 'config', view: DESK, path: '/configurator', n: 240, setup: (p) => pick(p, 'radio', 'Obsidian Black').check({ force: true }), step: async (p, i) => {
    const c = { 56: 'Arctic Silver', 116: 'Electric Violet', 176: 'Neon Cyan' }[i]
    if (c) await pick(p, 'radio', c).check({ force: true })
    if (i === 206) await pick(p, 'radio', 'Neon').check({ force: true })
  } },
  { name: 'sound', view: DESK, path: '/', n: 180, setup: async (p) => { await go(p, await at(p, 'sound')); await pick(p, 'button', 'Play').click(); await go(p, await at(p, 'sound')) }, step: async (p, i) => { const c = { 50: 'Bass', 110: 'Clarity' }[i]; if (c) await pick(p, 'radio', c).check({ force: true }) } },
  { name: 'anc', view: DESK, path: '/', n: 180, setup: async (p) => go(p, await at(p, 'noise', 0.5)), step: async (p, i) => { const c = { 40: 'Transparency', 120: 'Noise cancellation' }[i]; if (c) await p.locator('#noise').getByRole('radio', { name: c }).check({ force: true }) } },
  { name: 'shop', view: DESK, path: '/shop', n: 90, step: drift(320, 980, 90) },
  { name: 'product', view: DESK, path: '/product/x1?color=violet', n: 90, step: async () => {} },
  { name: 'specs', view: DESK, path: '/', n: 90, setup: async (p) => ({ a: await at(p, 'specifications') }), step: (p, i, c) => go(p, c.a + 520 * seg(i, 0, 90)) },
  { name: 'compare', view: DESK, path: '/compare', n: 90, step: drift(380, 760, 90) },
  { name: 'cart', view: DESK, path: '/cart', n: 60, bag, step: async () => {} },
  { name: 'phone', view: PHONE, path: '/product/x1?color=violet', n: 120, step: drift(0, 760, 110) },
  { name: 'phonehome', view: PHONE, path: '/', n: 120, setup: async (p) => ({ b: await at(p, 'reveal', 0.35) }), step: (p, i, c) => go(p, c.b * seg(i, 20, 118)) },
]

const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--ignore-gpu-blocklist', '--enable-gpu', '--autoplay-policy=no-user-gesture-required', '--mute-audio'] })
async function record(c) {
  const ctx = await b.newContext(c.view)
  const p = await ctx.newPage()
  const errors = []
  p.on('pageerror', (e) => errors.push(e.message))
  await p.clock.install()
  await p.addInitScript((bag) => { sessionStorage.setItem('soniq-opened', '1'); if (bag) localStorage.setItem('soniq-cart', bag) }, c.bag)
  await p.goto(BASE + c.path)
  await p.waitForSelector('main h1', { state: 'attached' })
  if (/^\/($|product|configurator)/.test(c.path)) await p.waitForFunction(() => { let n = document.querySelector('main canvas'); if (!n || n.width < 300) return false; while (n !== document.body) { if (getComputedStyle(n).opacity < 0.99) return false; n = n.parentElement } return true }, null, { timeout: 60000 })
  const ctxData = await c.setup?.(p)
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => { i.loading = 'eager'; return i.decode().catch(() => {}) })) })
  await p.clock.pauseAt(await p.evaluate(() => Date.now() + 2500))
  const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-crf', '13', '-preset', 'fast', '-g', '15', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', `public/recordings/${c.name}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] })
  for (let i = 0; i < c.n; i++) {
    await c.step(p, i, ctxData)
    await p.clock.runFor(i % 3 ? 17 : 16)
    const shot = await p.screenshot({ type: 'jpeg', quality: 94 })
    if (!ff.stdin.write(shot)) await once(ff.stdin, 'drain')
  }
  ff.stdin.end()
  await once(ff, 'close')
  await ctx.close()
  console.log(c.name, c.n, errors.join(' | ') || 'ok')
}
const todo = CLIPS.filter((c) => only.test(c.name))
await Promise.all([0, 1, 2].map(async () => { while (todo.length) { const c = todo.shift(); await record(c).catch((e) => { console.log(c.name, 'FAILED', e.message.split('\n')[0]); process.exitCode = 1 }) } }))
await b.close()
