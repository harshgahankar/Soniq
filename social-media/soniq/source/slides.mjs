// The carousel as plain data. build.mjs draws it to PNG; figma-builder.js turns the same data into Figma layers.
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { Camera, Heart, Layers, RotateCcw, Search, ShoppingBag } from 'lucide-react'
import { SYMBOL_BARS, SYMBOL_ROW, WORDMARK_PATHS } from '../../../src/data/brand.js'

export const COLORS = { Obsidian: '#09090B', Deep: '#050506', Graphite: '#15151A', Elevated: '#1C1C23', Cyan: '#00F5D4', Violet: '#8B5CF6', Platinum: '#F5F5F7', Titanium: '#A1A1AA', Line: '#3A3A42' }
const K = COLORS

// family, weight, size, line height px, letter spacing %
export const STYLES = {
  'Display/Cover': ['Space Grotesk', 700, 172, 152, -5.5],
  'Display/Finale': ['Space Grotesk', 700, 102, 100, -5],
  'Heading/XL': ['Space Grotesk', 500, 132, 124, -5],
  'Heading/L': ['Space Grotesk', 500, 104, 102, -4.5],
  'Heading/M': ['Space Grotesk', 500, 80, 82, -4],
  'Heading/S': ['Space Grotesk', 500, 40, 46, -3],
  'Label/L': ['Space Grotesk', 500, 30, 38, -1.5],
  'Label/M': ['Space Grotesk', 500, 26, 34, -1],
  'Body/L': ['Inter', 400, 34, 48, -1],
  'Body/M': ['Inter', 400, 26, 38, 0],
  'Technical': ['IBM Plex Mono', 400, 24, 32, 0],
  'Technical/S': ['IBM Plex Mono', 400, 20, 26, 0],
}

const T = (text, x, y, w, style, o = {}) => ({ t: 'text', name: o.name ?? text.split('\n')[0], text, x, y, w, h: STYLES[style][3] * text.split('\n').length * (o.rows ?? 1), style, color: o.color ?? K.Platinum, align: o.align ?? 'LEFT', upper: !!o.upper })
const I = (name, src, x, y, w, h = w, o = {}) => ({ t: 'image', name, src, x, y, w, h, ...o })
const R = (name, x, y, w, h, fill, o = {}) => ({ t: 'rect', name, x, y, w, h, fill, ...o })
const G = (name, cx, cy, rx, ry, color, opacity) => ({ t: 'glow', name, x: cx - rx, y: cy - ry, w: rx * 2, h: ry * 2, color, opacity })
const S = (name, x, y, w, h, svg) => ({ t: 'svg', name, x, y, w, h, svg })
const C = (comp, name, x, y, w, h, kids, props = {}) => ({ t: 'comp', comp, name, x, y, w, h, kids, props })
const F = (name, x, y, w, h, kids, o = {}) => ({ t: 'frame', name, x, y, w, h, kids, ...o })

const svg = (w, h, body, vb = `0 0 ${w} ${h}`) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${vb}" fill="none">${body}</svg>`
const wordmark = (w, color = K.Platinum) => svg(w, (w * 66) / 344, WORDMARK_PATHS.map((d) => `<path d="${d}" stroke="${color}" stroke-width="11" stroke-linejoin="round"/>`).join(''), '0 0 344 66')
const symbol = (s, color) => svg(s, s, SYMBOL_BARS.map(([x, w], i) => `<rect x="${x}" y="${SYMBOL_ROW(i)}" width="${w}" height="7" rx="3.5" fill="${color}"/>`).join(''), '0 0 64 64')
const icon = (I, s = 34, color = K.Platinum) => renderToStaticMarkup(createElement(I, { size: s, color, strokeWidth: 1.6 })).replace(/ (class|aria-hidden)="[^"]*"/g, '')
const line = (w, h, d, color = K.Titanium, sw = 1.5, extra = '') => svg(w, h, `<path d="${d}" stroke="${color}" stroke-width="${sw}" ${extra}/>`)

// ---------- components
const Header = (n) => C('Header', 'Header', 80, 72, 920, 32, [S('SONIQ wordmark', 0, 2, 146, 28, wordmark(146)), T(`${n}/10`, 720, 0, 200, 'Technical', { name: 'Slide number', align: 'RIGHT', color: K.Titanium })])
const Footer = (left = 'PROJECT 003 / CREATIVE WEB EXPERIENCE', right = 'Harsh Design Studio') => C('Footer', 'Footer', 80, 1246, 920, 32, [T(left, 0, 0, 600, 'Technical', { name: 'Left', color: K.Titanium }), T(right, 620, 0, 300, 'Technical', { name: 'Right', align: 'RIGHT', color: K.Titanium })])
const bar = 34
const Browser = (src, x, y, w, name = 'Desktop browser') => {
  const ih = Math.round((w * 9) / 16)
  return C('Desktop browser', name, x, y, w, ih + bar, [
    R('Toolbar', 0, 0, w, bar, K.Elevated), ...[0, 1, 2].map((i) => R('Control', 16 + i * 18, 12, 10, 10, '#55555F', { r: 5 })), R('Address', w / 2 - w * 0.17, 9, w * 0.34, 16, '#2C2C35', { r: 8 }),
    I('Screen', src, 0, bar, w, ih),
  ], { r: 12, stroke: K.Line, shadow: true })
}
const Phone = (src, x, y, w, name = 'Mobile phone') => {
  const iw = w - 12
  const ih = Math.round((iw * 844) / 390)
  return C('Mobile phone', name, x, y, w, ih + 12, [I('Screen', src, 6, 6, iw, ih, { r: 30 })], { r: 36, fill: K.Elevated, stroke: '#55555F', shadow: true })
}
const Button = (label, x, y, w, primary = true) => C(primary ? 'Button / Primary' : 'Button / Secondary', label, x, y, w, 72, [T(label, 24, 17, w - (primary ? 88 : 48), 'Label/M', { name: 'Label', color: primary ? K.Deep : K.Platinum, align: primary ? 'LEFT' : 'CENTER' }), ...(primary ? [S('Equaliser', w - 50, 24, 22, 24, svg(22, 24, '<path d="M3 8v8M11 2v20M19 6v12" stroke="#050506" stroke-width="3"/>'))] : [])], primary ? { fill: K.Cyan, r: 4 } : { stroke: '#55555F', r: 4 })
const SWATCH = [['Obsidian Black', '#2b2b31'], ['Arctic Silver', '#cfd3d8'], ['Electric Violet', '#7c4df0'], ['Neon Cyan', '#12cdb6']]
const ColorSelector = (x, y) => C('Colour selector', 'Colour selector', x, y, 372, 296, SWATCH.flatMap(([n, hex], i) => [
  ...(i === 2 ? [R('Selected', 24, 24 + i * 64, 56, 56, null, { r: 28, stroke: K.Platinum, sw: 2 })] : []), R(`${n} swatch`, 32, 32 + i * 64, 40, 40, hex, { r: 20 }), T(n, 104, 35 + i * 64, 250, 'Label/M', { color: i === 2 ? K.Platinum : K.Titanium }),
]), { fill: K.Graphite, stroke: K.Line, r: 6, shadow: true })
const BAND = [['Sub', 0.5], ['Bass', 0.5], ['Mid', 0.5], ['Presence', 0.5], ['Air', 0.5]]
const Player = (x, y) => C('Sound controls', 'Sound controls', x, y, 920, 252, [
  R('Play', 36, 44, 104, 104, K.Cyan, { r: 52 }), S('Play icon', 72, 76, 36, 40, svg(36, 40, '<path d="M4 3v34l29-17z" fill="#050506"/>')),
  ...['Bass', 'Balanced', 'Clarity'].map((n, i) => T(n, 196 + i * 230, 40, 230, 'Label/L', { align: 'CENTER', color: i === 1 ? K.Platinum : K.Titanium })),
  R('Track', 196, 96, 690, 1, '#55555F'), R('Selected preset', 426, 95, 230, 3, K.Cyan),
  ...BAND.flatMap(([n], i) => { const X = 196 + i * 142; return [T(n, X, 124, 140, 'Body/M', { color: K.Titanium }), R(`${n} level`, X, 190, 61, 3, K.Cyan), R(`${n} rest`, X + 61, 190, 61, 3, '#3A3A42'), R(`${n} handle`, X + 57, 176, 9, 30, K.Platinum, { r: 2 })] }),
], { fill: K.Graphite, stroke: K.Line, r: 8, shadow: true })

const bg = (...g) => [R('Background', 0, 0, 1080, 1350, K.Obsidian), ...g]
const slide = (n, file, name, kids, footer) => ({ file, name, kids: [...kids, Header(String(n).padStart(2, '0')), footer ?? Footer()] })

// ---------- artwork
function ridges(w, h, rows = 26) {
  const mix = (t) => [0, 245, 212].map((a, i) => Math.round(a + ([139, 92, 246][i] - a) * t)).join()
  let out = ''
  for (let j = rows - 1; j >= 0; j--) {
    const d = j / rows
    const half = (w / 2) * (1.06 - d * 0.42)
    const base = h * (0.96 - 0.66 * Math.pow(d, 0.85))
    const pts = []
    for (let i = 0; i <= 120; i++) {
      const u = i / 120
      const env = Math.pow(Math.sin(Math.PI * u), 0.9)
      const v = env * (0.16 + 0.5 * Math.exp(-Math.pow((u - 0.24) / 0.1, 2)) * (0.75 + 0.25 * Math.sin(j * 0.8)) + 0.55 * Math.abs(Math.sin(u * 34 + j * 0.55)) * Math.exp(-Math.pow((u - 0.5) / 0.17, 2)) + 0.09 * Math.abs(Math.sin(u * 71 - j * 0.9)))
      pts.push(`${(w / 2 + (u * 2 - 1) * half).toFixed(1)} ${(base - v * h * (0.62 - 0.34 * d)).toFixed(1)}`)
    }
    const p = `M${pts.join('L')}`
    out += `<path d="${p}L${(w / 2 + half).toFixed(1)} ${base + 5}L${(w / 2 - half).toFixed(1)} ${base + 5}Z" fill="#09090B" fill-opacity=".88"/><path d="${p}" stroke="rgb(${mix(Math.min(1, d * 1.4))})" stroke-opacity="${(0.18 + 0.82 * Math.pow(1 - d, 1.2)).toFixed(2)}" stroke-width="${j ? 1.5 : 3.5}" stroke-linejoin="round"/>`
  }
  return svg(w, h, out)
}
const turntable = svg(760, 190, '<ellipse cx="380" cy="80" rx="372" ry="74" stroke="#3A3A42" stroke-width="1.5"/><path d="M60 118A372 74 0 0 0 640 133" stroke="#00F5D4" stroke-width="2.5"/><path d="m622 124 20 8-14 17" stroke="#00F5D4" stroke-width="2.5"/>' + Array.from({ length: 48 }, (_, i) => { const a = (i / 48) * Math.PI * 2; const r = i % 4 ? 0.955 : 0.92; return `<path d="M${380 + Math.cos(a) * 372} ${80 + Math.sin(a) * 74}L${380 + Math.cos(a) * 372 * r} ${80 + Math.sin(a) * 74 * r}" stroke="#55555F"/>` }).join(''))

// Labels and the point on the exploded render each one refers to, placed by eye on the artwork.
const PARTS = [['Headband', 400, 478, 80, 392], ['Yoke', 326, 650, 80, 560], ['Outer shell', 978, 622, 1000, 412, 1], ['Housing', 868, 916, 1000, 968, 1], ['Acoustic driver', 742, 906, 1000, 1040, 1], ['Ear cushions', 612, 962, 1000, 1112, 1]]
const callout = ([name, px, py, lx, ly, right]) => {
  const w = name.length * 15 + 12
  const ex = right ? lx - w : lx + w
  const [sx, sy] = name === 'Outer shell' ? [lx - 20, ly + 44] : [ex, ly + 20]
  const x0 = Math.min(px, sx) - 6
  const y0 = Math.min(py, sy) - 6
  const W = Math.abs(px - sx) + 12
  const H = Math.abs(py - sy) + 12
  return [S(`${name} leader`, x0, y0, W, H, svg(W, H, `<path d="M${sx - x0} ${sy - y0}L${px - x0} ${py - y0}" stroke="#F5F5F7" stroke-opacity=".7" stroke-width="1.5"/><circle cx="${px - x0}" cy="${py - y0}" r="5" fill="#00F5D4"/>`)), T(name, right ? lx - 330 : lx, ly, 330, 'Label/L', { align: right ? 'RIGHT' : 'LEFT' })]
}

const cell = (name, x, y, w, h, kids) => F(name, x, y, w, h, kids, { fill: K.Graphite, r: 8 })
const PALETTE = [['Obsidian', K.Obsidian], ['Graphite', '#24242C'], ['Cyan', K.Cyan], ['Violet', K.Violet], ['Platinum', K.Platinum], ['Titanium', K.Titanium]]

export const slides = [
  slide(1, '01_SONIQ_Cover', '01 Cover', [
    ...bg(G('Cyan rim light', 830, 520, 430, 430, K.Cyan, 0.26), G('Violet ambient', 180, 800, 480, 460, K.Violet, 0.3)),
    T('Feel every', 76, 150, 1000, 'Display/Cover', { upper: true }), T('Frequency.', 76, 302, 1000, 'Display/Cover', { upper: true }),
    I('SONIQ X1', 'r-cover.png', 94, 376, 820), Browser('hero.jpg', 432, 862, 568, 'Homepage'),
    T('An immersive\naudio experience.', 80, 1108, 340, 'Label/L'),
  ]),
  slide(2, '02_SONIQ_Experience', '02 Experience', [
    ...bg(G('Cyan rim light', 900, 340, 420, 380, K.Cyan, 0.2), G('Violet ambient', 420, 620, 420, 300, K.Violet, 0.24)),
    I('SONIQ X1', 'r-cup.png', 440, 150, 860),
    T('Beyond a website.\nAn experience.', 80, 152, 800, 'Heading/M'),
    T('An immersive digital experience combining premium audio branding, interactive 3D and cinematic storytelling.', 80, 356, 500, 'Body/M', { name: 'Supporting copy', rows: 5, color: K.Platinum }),
    Browser('hero.jpg', 80, 690, 906, 'Homepage hero'),
  ]),
  slide(3, '03_SONIQ_Homepage', '03 Homepage', [
    ...bg(G('Cyan rim light', 820, 760, 460, 420, K.Cyan, 0.17), G('Violet ambient', 200, 980, 460, 380, K.Violet, 0.24)),
    I('Noise cancellation section', 't-anc.png', 0, 330, 1080, 1020), I('Product reveal section', 't-reveal2.png', 0, 330, 1080, 1020), I('Sound section', 't-sound.png', 0, 330, 1080, 1020), I('Homepage hero', 't-hero.png', 0, 330, 1080, 1020),
    { t: 'fade', name: 'Footer fade', x: 0, y: 1060, w: 1080, h: 290, color: K.Obsidian },
    T('Designed\nto immerse.', 80, 152, 900, 'Heading/XL'),
  ]),
  slide(4, '04_SONIQ_Interactive_3D', '04 Interactive 3D', [
    ...bg(G('Cyan rim light', 860, 560, 420, 420, K.Cyan, 0.2), G('Violet ambient', 420, 640, 420, 400, K.Violet, 0.22)),
    S('Rotation guide', 272, 826, 760, 190, turntable), I('Three-quarter view', 'r-three.png', 270, 244, 730),
    T('Every angle.\nEvery detail.', 80, 152, 800, 'Heading/L'),
    ...[['Rotate', 'Drag or arrow keys'], ['Zoom', 'In, out and reset'], ['Camera', 'Front, side, inside, top']].flatMap(([a, b], i) => [R('Rule', 80, 440 + i * 124, 236, 1, '#55555F'), T(a, 80, 454 + i * 124, 240, 'Label/L'), T(b, 80, 492 + i * 124, 240, 'Technical/S', { color: K.Titanium, rows: 2 })]),
    ...[['Front', 'r-front.png'], ['Side', 'r-side.png'], ['Detail', 'r-detail.jpg']].map(([n, src], i) => F(`${n} view`, 80 + i * 312, 980, 296, 246, [I(`${n} render`, src, i < 2 ? 36 : 0, i < 2 ? 12 : 0, i < 2 ? 224 : 296, i < 2 ? 224 : 296), T(n, 20, 202, 200, 'Label/M')], { fill: K.Graphite, r: 8 })),
  ]),
  slide(5, '05_SONIQ_Product_Anatomy', '05 Product anatomy', [
    ...bg(G('Cyan rim light', 780, 540, 440, 420, K.Cyan, 0.16), G('Violet ambient', 300, 900, 440, 380, K.Violet, 0.24)),
    I('X1 exploded view', 'r-exploded.png', -30, 206, 1140),
    T('Precision in\nevery layer.', 80, 152, 800, 'Heading/L'),
    ...PARTS.flatMap(callout),
  ]),
  slide(6, '06_SONIQ_Configurator', '06 Configurator', [
    ...bg(G('Violet ambient', 540, 560, 520, 400, K.Violet, 0.34), G('Cyan rim light', 980, 480, 300, 300, K.Cyan, 0.16)),
    T('Make it yours.', 80, 148, 1000, 'Heading/XL'),
    I('Arctic Silver', 'p-silver.png', -40, 320, 480), I('Neon Cyan', 'p-cyan.png', 640, 320, 480), I('Electric Violet', 'p-violet.png', 190, 262, 700),
    Browser('configurator.jpg', 80, 800, 728, '3D configurator'), ColorSelector(628, 930),
  ]),
  slide(7, '07_SONIQ_Sound_Experience', '07 Sound in motion', [
    ...bg(G('Cyan rim light', 300, 600, 460, 320, K.Cyan, 0.15), G('Violet ambient', 820, 420, 460, 360, K.Violet, 0.3)),
    S('Frequency landscape', 0, 296, 1080, 400, ridges(1080, 400)),
    T('Sound,\nvisualized.', 80, 148, 900, 'Heading/XL'),
    Player(80, 690),
    F('Noise cancellation', 80, 958, 920, 264, [I('Transparency mode', 'anc.jpg', 0, -150, 920, 518)], { r: 8, stroke: K.Line }),
  ]),
  slide(8, '08_SONIQ_Shopping', '08 Shopping', [
    ...bg(G('Violet ambient', 320, 560, 480, 400, K.Violet, 0.24), G('Cyan rim light', 900, 900, 380, 380, K.Cyan, 0.14)),
    T('Premium from discovery\nto checkout.', 80, 152, 960, 'Heading/M'),
    Browser('shop.jpg', -80, 352, 800, 'Product collection'), Browser('compare.jpg', 560, 520, 600, 'Product comparison'),
    Phone('m-product.jpg', 80, 700, 236, 'Product details'), Phone('m-cart.jpg', 422, 700, 236, 'Shopping bag'), Phone('m-checkout.jpg', 764, 700, 236, 'Checkout'),
  ]),
  slide(9, '09_SONIQ_Design_System', '09 Design system', [
    ...bg(),
    T('Built with precision.', 80, 140, 960, 'Heading/M'),
    cell('Wordmark', 80, 252, 604, 196, [S('SONIQ wordmark', 72, 54, 460, 88, wordmark(460))]), cell('Symbol', 696, 252, 304, 196, [S('SONIQ symbol', 92, 38, 120, 120, symbol(120, K.Cyan))]),
    cell('Colour', 80, 460, 920, 176, PALETTE.flatMap(([n, hex], i) => [R(n, 24 + i * 147, 24, 135, 76, hex, { r: 4, stroke: i === 0 ? K.Line : undefined }), T(n, 24 + i * 147, 110, 140, 'Body/M')])),
    cell('Typography', 80, 648, 454, 276, [T('Aa', 28, 18, 200, 'Heading/XL'), T('Space Grotesk', 28, 148, 400, 'Label/L'), T('Inter for reading', 28, 186, 400, 'Body/M', { color: K.Titanium }), T('IBM Plex Mono for data', 28, 226, 400, 'Technical', { color: K.Titanium })]),
    cell('Interface', 546, 648, 454, 276, [Button('Explore X1', 28, 28, 232), Button('Configure', 270, 28, 172, false),
      ...['Shop', 'Compare', 'About'].map((n, i) => T(n, 28 + [0, 112, 262][i], 124, 150, 'Label/M', { color: i ? K.Titanium : K.Platinum })), R('Active route', 28, 164, 62, 2, K.Cyan),
      ...[Search, Heart, ShoppingBag, Layers, RotateCcw, Camera].map((ic, i) => S(ic.displayName ?? 'Icon', 28 + i * 72, 204, 40, 40, icon(ic, 40)))]),
    cell('Product card', 80, 936, 296, 290, [I('SONIQ Air', 'p-air.png', 48, 0, 200), T('SONIQ Air', 24, 196, 250, 'Label/L'), T('₹12,999', 24, 236, 250, 'Label/M', { color: K.Titanium })]),
    cell('Specification', 388, 936, 146, 290, [T('40', 20, 24, 120, 'Heading/M'), T('mm', 22, 104, 100, 'Label/L', { color: K.Titanium }), T('driver', 22, 232, 110, 'Technical', { color: K.Titanium })]),
    F('Materials', 546, 936, 221, 290, [I('Protein leather', 'm-leather.jpg', 0, 0, 108, 143, { r: 6 }), I('Ceramic gloss', 'm-shell.jpg', 113, 0, 108, 143, { r: 6 }), I('Spun metal', 'm-metal.jpg', 0, 148, 108, 142, { r: 6 }), I('Machined ridges', 'm-ridge.jpg', 113, 148, 108, 142, { r: 6 })]),
    cell('Technology', 779, 936, 221, 290, [T('React JS\nVite\nThree.js\nGSAP\nMotion\nTailwind', 24, 30, 180, 'Body/M', { name: 'Stack' })]),
  ]),
  slide(10, '10_SONIQ_Final_Showcase', '10 Finale', [
    ...bg(G('Cyan rim light', 860, 560, 480, 460, K.Cyan, 0.28), G('Violet ambient', 200, 620, 480, 460, K.Violet, 0.4)),
    T('Beyond sound.\nBeyond ordinary.', 78, 146, 1000, 'Display/Finale', { upper: true }),
    I('SONIQ X1', 'r-finale.png', 130, 306, 800),
    Browser('hero.jpg', 80, 776, 480, 'Desktop website'), Phone('m-hero.jpg', 778, 560, 222, 'Mobile website'),
    T('Designed & Developed by Harsh Gahankar', 80, 1090, 920, 'Label/L'), T('Harsh Design Studio  @Harsh_desgin_studio', 80, 1132, 920, 'Body/M', { color: K.Titanium }), T('Follow for more digital design explorations.', 80, 1174, 920, 'Body/M', { color: K.Cyan }),
  ], Footer('Creative Development / 3D Web / UI/UX', 'PROJECT 003')),
]
