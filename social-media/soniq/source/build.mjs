// Draws the slides to PNG and writes design.json for Figma. From the project root: node social-media/soniq/source/build.mjs [filter]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { chromium } from 'playwright-core'
import { COLORS, slides, STYLES } from './slides.mjs'

const here = (p) => new URL(p, import.meta.url)
const filter = new RegExp(process.argv[2] ?? '')
mkdirSync(here('../instagram-carousel/'), { recursive: true })
const b64 = new Map()
const uri = (f) => { if (!b64.has(f)) b64.set(f, `data:image/${f.endsWith('png') ? 'png' : 'jpeg'};base64,${readFileSync(here(`assets/${f}`)).toString('base64')}`); return b64.get(f) }
const font = (pkg, file) => readFileSync(here(`../../../node_modules/@fontsource${pkg}/files/${file}`)).toString('base64')
const FONTS = [['Space Grotesk', '300 700', '-variable/space-grotesk', 'space-grotesk-latin-wght-normal.woff2'], ['Inter', '100 900', '-variable/inter', 'inter-latin-wght-normal.woff2'], ['Space Grotesk', '300 700', '-variable/space-grotesk', 'space-grotesk-latin-ext-wght-normal.woff2', 'U+20B9'], ['IBM Plex Mono', '400', '/ibm-plex-mono', 'ibm-plex-mono-latin-400-normal.woff2']]
  .map(([f, w, p, file, range]) => `@font-face{font-family:'${f}';font-weight:${w};src:url(data:font/woff2;base64,${font(p, file)});${range ? `unicode-range:${range}` : ''}}`).join('')

const b = await chromium.launch({ channel: 'chrome' })

// Tilted homepage screens: the real captures, seen at one shared angle.
const TILT = { 't-hero': ['hero.jpg', 800, -20, 20, 40], 't-sound': ['sound.jpg', 640, -230, 390, 110], 't-reveal2': ['reveal2.jpg', 620, 320, -300, -40], 't-anc': ['anc.jpg', 600, 340, 410, 60] }
for (const [name, [src, w, x, y, z]] of Object.entries(TILT)) {
  if (existsSync(here(`assets/${name}.png`)) && process.argv[3] !== 'tilt') continue
  const p = await b.newPage({ viewport: { width: 1080, height: 1020 }, deviceScaleFactor: 2 })
  await p.setContent(`<body style="margin:0;height:1020px;perspective:2400px;display:grid;place-items:center;overflow:hidden"><div style="width:${w}px;border-radius:12px;overflow:hidden;border:1.5px solid #3a3a42;box-shadow:-30px 50px 70px #000c;transform:translate3d(${x}px,${y}px,${z}px) rotateX(24deg) rotateY(-22deg) rotateZ(9deg)"><div style="height:26px;background:#1c1c23;display:flex;gap:7px;align-items:center;padding-left:13px">${'<i style="width:8px;height:8px;border-radius:9px;background:#55555f"></i>'.repeat(3)}</div><img style="width:100%;display:block" src="${uri(src)}"></div>`)
  await p.waitForFunction(() => document.images[0].complete)
  await p.screenshot({ path: fileURLToPath(here(`assets/${name}.png`)), omitBackground: true })
  await p.close()
}
// Catalogue stills ship as WebP; Figma needs PNG.
for (const [name, f] of [['p-violet', 'x1-violet'], ['p-silver', 'x1-silver'], ['p-cyan', 'x1-cyan'], ['p-air', 'air-violet']]) {
  if (existsSync(here(`assets/${name}.png`))) continue
  const p = await b.newPage({ viewport: { width: 1200, height: 1200 } })
  await p.setContent(`<body style="margin:0"><img src="data:image/webp;base64,${readFileSync(here(`../../../public/images/products/${f}-angle-1200.webp`)).toString('base64')}">`)
  await p.waitForFunction(() => document.images[0].complete)
  await p.screenshot({ path: fileURLToPath(here(`assets/${name}.png`)), omitBackground: true })
  await p.close()
}

const design = { colors: COLORS, styles: STYLES, slides }
writeFileSync(here('design.json'), JSON.stringify(design))

// The same data packed as a Figma plugin: the window hands over the images, then the builder runs.
const used = new Set()
JSON.stringify(design, (k, v) => (k === 'src' && used.add(v), v))
mkdirSync(here('../figma-plugin/'), { recursive: true })
writeFileSync(here('../figma-plugin/manifest.json'), JSON.stringify({ name: 'SONIQ carousel builder', id: 'soniq-carousel-builder', api: '1.0.0', main: 'code.js', ui: 'ui.html', editorType: ['figma'], documentAccess: 'dynamic-page', networkAccess: { allowedDomains: ['none'] } }, null, 2))
writeFileSync(here('../figma-plugin/code.js'), `${readFileSync(here('figma-builder.js'), 'utf8')}
const design = ${JSON.stringify(design)}
figma.showUI(__html__, { visible: false })
figma.ui.onmessage = (images) => buildSoniq(figma, design, images).then((r) => figma.closePlugin(\`SONIQ: \${r.slides.length} slides added to "\${r.page}"\`), (e) => figma.closePlugin(e.message))
`)
writeFileSync(here('../figma-plugin/ui.html'), `<script>const d=${JSON.stringify(Object.fromEntries([...used].map((f) => [f, readFileSync(here(`assets/${f}`)).toString('base64')])))};const o={};for(const k in d)o[k]=Uint8Array.from(atob(d[k]),c=>c.charCodeAt(0));parent.postMessage({pluginMessage:o},'*')</script>`)

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const box = (n, extra = '') => `position:absolute;left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px;${extra}`
const paint = (n) => `${n.fill ? `background:${n.fill};` : ''}${n.stroke ? `box-shadow:inset 0 0 0 ${n.sw ?? 1.5}px ${n.stroke}${n.shadow ? ',0 30px 60px #000a' : ''};` : n.shadow ? 'box-shadow:0 30px 60px #000a;' : ''}${n.r ? `border-radius:${n.r}px;` : ''}${n.opacity != null ? `opacity:${n.opacity};` : ''}`
const draw = (n) => {
  if (n.t === 'text') { const [f, w, size, lh, ls] = STYLES[n.style]; return `<div class="t" data-name="${esc(n.name)}" style="${box(n)}font:${w} ${size}px/${lh}px '${f}';letter-spacing:${ls / 100}em;color:${n.color};text-align:${n.align.toLowerCase()};white-space:pre-wrap;${n.upper ? 'text-transform:uppercase' : ''}">${esc(n.text)}</div>` }
  if (n.t === 'image') return `<img src="${uri(n.src)}" style="${box(n, `object-fit:cover;object-position:top;${n.r ? `border-radius:${n.r}px` : ''}`)}">`
  if (n.t === 'glow') return `<div style="${box(n)}background:radial-gradient(closest-side,${n.color},transparent);opacity:${n.opacity}"></div>`
  if (n.t === 'fade') return `<div style="${box(n)}background:linear-gradient(transparent,${n.color} 70%)"></div>`
  if (n.t === 'svg') return `<div style="${box(n)}">${n.svg}</div>`
  if (n.t === 'rect') return `<div style="${box(n)}${paint(n)}"></div>`
  const p = { ...n, ...n.props }
  return `<div style="${box(n)}${paint(p)}${p.open ? '' : 'overflow:hidden;'}">${n.kids.map(draw).join('')}${p.stroke && !p.open ? `<div style="position:absolute;inset:0;box-shadow:inset 0 0 0 1.5px ${p.stroke};border-radius:${p.r ?? 0}px"></div>` : ''}</div>`
}
let bad = 0
for (const s of design.slides.filter((s) => filter.test(s.file))) {
  const p = await b.newPage({ viewport: { width: 1080, height: 1350 } })
  await p.setContent(`<style>${FONTS}*{box-sizing:border-box}body{margin:0;position:relative;width:1080px;height:1350px;overflow:hidden;-webkit-font-smoothing:antialiased}</style>${s.kids.map(draw).join('')}`)
  await p.evaluate(async () => { await document.fonts.ready; await Promise.all([...document.images].map((i) => i.decode())) })
  // Text must fit its own box, or it would reflow in Figma.
  const over = await p.evaluate(() => [...document.querySelectorAll('.t')].filter((e) => e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 40 || e.scrollHeight > e.clientHeight * 1.7).map((e) => `${e.dataset.name} ${e.scrollWidth}/${e.clientWidth} ${e.scrollHeight}/${e.clientHeight}`))
  if (over.length) { bad++; console.log(s.file, 'TEXT OVERFLOW', over.join(' | ')) }
  await p.screenshot({ path: fileURLToPath(here(`../instagram-carousel/${s.file}.png`)) })
  await p.close()
}
await b.close()
console.log(bad ? `${bad} slides have overflowing text` : 'all text fits')
