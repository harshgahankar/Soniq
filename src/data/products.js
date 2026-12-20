import { SPECS } from './specifications.js'

// Single source of truth for names, prices, colours, copy and images.
// Prices are integer paise.
export const COLORS = {
  obsidian: { id: 'obsidian', name: 'Obsidian Black', hex: '#2b2b31' },
  silver: { id: 'silver', name: 'Arctic Silver', hex: '#cfd3d8' },
  violet: { id: 'violet', name: 'Electric Violet', hex: '#7c4df0' },
  cyan: { id: 'cyan', name: 'Neon Cyan', hex: '#12cdb6' },
}

export const FINISHES = {
  matte: { id: 'matte', name: 'Matte polymer', note: 'Soft-touch, fingerprint resistant' },
  satin: { id: 'satin', name: 'Satin metal', note: 'Bead-blasted metallic sheen' },
  gloss: { id: 'gloss', name: 'Ceramic gloss', note: 'Deep, mirror-like clear coat' },
}
export const CUSHIONS = {
  leather: { id: 'leather', name: 'Protein leather', note: 'Closest seal, strongest isolation' },
  knit: { id: 'knit', name: 'Breathable knit', note: 'Cooler over long sessions' },
}
export const DEFAULT_OPTIONS = { finish: 'matte', cushion: 'leather' }

export const CATEGORIES = [
  { id: 'over-ear', name: 'Over-ear headphones' },
  { id: 'earbuds', name: 'Wireless earbuds' },
  { id: 'studio', name: 'Studio headphones' },
  { id: 'accessories', name: 'Accessories' },
]

export const products = [
  {
    slug: 'x1',
    name: 'SONIQ X1',
    category: 'over-ear',
    price: 2499900,
    tagline: 'Immersive sound. Uncompromising precision.',
    short: 'Flagship wireless over-ear headphones with adaptive noise cancellation.',
    description:
      'X1 is the headphone everything else at SONIQ is measured against. A 40 mm composite driver sits inside a sealed acoustic chamber, a machined yoke keeps clamp pressure even, and eight microphones hold the room at a distance.',
    colors: ['obsidian', 'silver', 'violet', 'cyan'],
    customizable: true,
    features: [
      { title: 'Adaptive noise cancellation', text: 'Eight microphones sample the room and the ear canal, so cancellation follows you from a cabin to a café.' },
      { title: '40 mm composite driver', text: 'A stiff dome and a compliant surround move as one, from sub-bass weight to cymbal decay.' },
      { title: '40 hours between charges', text: 'With noise cancellation on. Ten minutes on the cable returns five hours.' },
      { title: 'Held by metal, not tension', text: 'A floating aluminium yoke spreads 264 grams so evenly that pressure points never form.' },
    ],
    box: ['SONIQ X1 headphones', 'Moulded carrying case', 'USB-C charging cable, 1.2 m', '3.5 mm audio cable, 1.2 m', 'Quick start guide'],
    related: ['x1-pro', 'carrying-case', 'headphone-stand'],
  },
  {
    slug: 'x1-pro',
    name: 'SONIQ X1 Pro',
    category: 'over-ear',
    price: 3499900,
    tagline: 'Sound without limits.',
    short: 'Larger drivers, machined aluminium cups and wired lossless over USB-C.',
    description:
      'X1 Pro takes the X1 architecture and removes the compromises. The cups are machined aluminium, the driver grows to 45 mm, and a direct USB-C connection carries lossless audio with no wireless link in between.',
    colors: ['obsidian', 'silver'],
    features: [
      { title: '45 mm carbon-weave driver', text: 'More surface, less travel. Low frequencies stay controlled at any level.' },
      { title: 'Lossless over USB-C', text: 'Connect the supplied cable for a wired digital path at up to 24-bit / 96 kHz.' },
      { title: 'Machined aluminium cups', text: 'A rigid enclosure with concentric ridges and a tactile volume crown.' },
      { title: '50 hours of listening', text: 'The largest cell in the X1 family, with noise cancellation on.' },
    ],
    box: ['SONIQ X1 Pro headphones', 'Moulded carrying case', 'Braided USB-C audio cable, 1.8 m', '3.5 mm audio cable, 1.2 m', 'Quick start guide'],
    related: ['x1', 'studio', 'headphone-stand'],
  },
  {
    slug: 'air',
    name: 'SONIQ Air',
    category: 'earbuds',
    price: 1299900,
    tagline: 'Extraordinary sound. Effortlessly portable.',
    short: 'Wireless earbuds at 5.2 grams each, with noise cancellation.',
    description:
      'Air puts SONIQ tuning into 5.2 grams per ear. An 11 mm driver, three microphones per bud and a pocket-smooth case that carries another twenty-four hours.',
    colors: ['obsidian', 'silver', 'violet', 'cyan'],
    features: [
      { title: '5.2 grams per bud', text: 'Light enough to forget, shaped to stay put when you move.' },
      { title: '32 hours with the case', text: 'Eight in the buds, twenty-four more in your pocket.' },
      { title: 'Noise cancellation, in miniature', text: 'Three microphones per side and a vented silicone seal.' },
      { title: 'Four tip sizes', text: 'From extra small to large, because the seal is half the sound.' },
    ],
    box: ['SONIQ Air earbuds', 'Charging case', 'Silicone tips in XS, S, M and L', 'USB-C charging cable, 0.5 m', 'Quick start guide'],
    related: ['x1', 'charging-cable', 'carrying-case'],
  },
  {
    slug: 'studio',
    name: 'SONIQ Studio',
    category: 'studio',
    price: 1999900,
    tagline: 'Hear every detail.',
    short: 'Neutral over-ear monitors with 50 mm drivers for mixing and long sessions.',
    description:
      'Studio is tuned to tell the truth. Vented 50 mm drivers open the stage, velour cushions keep you comfortable into the last hour, and a locking cable takes latency out of the conversation.',
    colors: ['obsidian', 'silver'],
    features: [
      { title: 'Neutral reference tuning', text: 'A level response that shows you the mix, not our opinion of it.' },
      { title: 'Vented acoustic housing', text: 'Perforated cups let pressure escape, for a wider and more natural stage.' },
      { title: 'Suspended headband', text: 'Twin steel rods carry the load while a floating strap meets your head.' },
      { title: 'Wired when it matters', text: 'A locking 3.5 mm cable for zero-latency monitoring, Bluetooth for everything else.' },
    ],
    box: ['SONIQ Studio headphones', 'Locking 3.5 mm cable, 3 m', '6.3 mm adapter', 'USB-C charging cable, 1.2 m', 'Quick start guide'],
    related: ['x1-pro', 'headphone-stand', 'carrying-case'],
  },
  {
    slug: 'carrying-case',
    name: 'SONIQ Carrying Case',
    category: 'accessories',
    price: 349900,
    tagline: 'A hard shell for the road.',
    short: 'Moulded hard-shell case for every SONIQ over-ear headphone.',
    description: 'A compression-moulded shell wrapped in woven textile, with a soft cradle inside shaped around the earcups and a pocket for cables.',
    colors: ['obsidian', 'silver'],
    features: [
      { title: 'Moulded protection', text: 'A rigid EVA shell resists knocks in overhead lockers and backpacks.' },
      { title: 'Shaped cradle', text: 'Brushed lining holds the cups apart so nothing rubs.' },
      { title: 'Weather-resistant zip', text: 'Coated coils keep light rain and dust outside.' },
    ],
    box: ['Carrying case', 'Wrist loop'],
    related: ['x1', 'charging-cable', 'ear-cushions'],
  },
  {
    slug: 'charging-cable',
    name: 'SONIQ Charging Cable',
    category: 'accessories',
    price: 149900,
    tagline: 'Braided, reinforced, two metres.',
    short: 'Two-metre braided USB-C cable for charging and digital audio.',
    description: 'A tightly braided jacket over reinforced conductors, finished with slim aluminium connectors. Charges every SONIQ product and carries lossless audio to X1 Pro.',
    colors: ['obsidian', 'silver'],
    features: [
      { title: 'Two metres', text: 'Long enough to listen while you charge at a desk or bedside.' },
      { title: 'Braided jacket', text: 'Resists fraying and refuses to tangle.' },
      { title: 'Audio ready', text: 'Carries USB-C digital audio as well as power.' },
    ],
    box: ['USB-C to USB-C cable, 2 m', 'Cable tie'],
    related: ['x1-pro', 'air', 'carrying-case'],
  },
  {
    slug: 'ear-cushions',
    name: 'SONIQ Ear Cushions',
    category: 'accessories',
    price: 299900,
    tagline: 'A fresh seal in seconds.',
    short: 'Replacement memory-foam cushions for X1 and X1 Pro.',
    description: 'Slow-recovery foam under protein leather, on the same magnetic carrier as the originals. Lift the old pair off, let the new pair find its place.',
    colors: ['obsidian', 'silver'],
    features: [
      { title: 'Magnetic carrier', text: 'No clips and no tools. Alignment takes care of itself.' },
      { title: 'Slow-recovery foam', text: 'Adapts to glasses, hair and jaw line to keep the acoustic seal.' },
      { title: 'Matched to the tuning', text: 'The same density and depth the headphones were voiced with.' },
    ],
    box: ['One pair of ear cushions', 'Cleaning cloth'],
    related: ['x1', 'x1-pro', 'carrying-case'],
  },
  {
    slug: 'headphone-stand',
    name: 'SONIQ Headphone Stand',
    category: 'accessories',
    price: 499900,
    tagline: 'Give them a place to rest.',
    short: 'Weighted aluminium stand with a soft contact saddle.',
    description: 'A single aluminium arc rising from a weighted base. The padded saddle follows the curve of a SONIQ headband, so the cushions keep their shape overnight.',
    colors: ['obsidian', 'silver'],
    features: [
      { title: 'Weighted base', text: 'Solid steel under a satin aluminium skin.' },
      { title: 'Soft saddle', text: 'A silicone contact surface that will not mark leather or polymer.' },
      { title: 'Cable channel', text: 'Routes a charging cable cleanly out of the back.' },
    ],
    box: ['Headphone stand', 'Silicone saddle, fitted'],
    related: ['x1', 'x1-pro', 'studio'],
  },
].map((p) => ({ ...p, specs: SPECS[p.slug] }))

const bySlug = new Map(products.map((p) => [p.slug, p]))
export const getProduct = (slug) => bySlug.get(slug)
export const mainProducts = products.filter((p) => p.category !== 'accessories')
export const accessories = products.filter((p) => p.category === 'accessories')
export const categoryName = (id) => CATEGORIES.find((c) => c.id === id)?.name ?? ''

export const PRODUCT_VIEWS = ['angle', 'front', 'detail']
export const productImage = (slug, color, view = 'angle', size = 1200) =>
  `/images/products/${slug}-${color}-${view}-${size}.webp`
