import { COLORS, categoryName } from '../data/products.js'

const haystack = (p) =>
  [p.name, p.tagline, p.short, categoryName(p.category), p.category, ...p.colors.map((c) => COLORS[c].name), ...p.features.map((f) => f.title), p.specs.anc && !p.specs.anc.startsWith('None') && 'noise cancellation anc', p.specs.connectivity, p.specs.codecs, p.specs.material]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()

/** Every word must match somewhere; matches in the name rank first. */
export function searchProducts(list, query) {
  const words = query.toLowerCase().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  return list
    .map((p) => {
      const hay = haystack(p)
      if (!words.every((w) => hay.includes(w))) return null
      return { p, score: words.filter((w) => p.name.toLowerCase().includes(w)).length }
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score)
    .map((r) => r.p)
}

export const SORTS = {
  featured: { name: 'Featured', fn: null },
  low: { name: 'Price, low to high', fn: (a, b) => a.price - b.price },
  high: { name: 'Price, high to low', fn: (a, b) => b.price - a.price },
  name: { name: 'Name', fn: (a, b) => a.name.localeCompare(b.name) },
}

export function filterProducts(list, { q = '', categories = [], colors = [], max = Infinity, sort = 'featured' }) {
  let out = q.trim() ? searchProducts(list, q) : [...list]
  if (categories.length) out = out.filter((p) => categories.includes(p.category))
  if (colors.length) out = out.filter((p) => p.colors.some((c) => colors.includes(c)))
  out = out.filter((p) => p.price <= max)
  const { fn } = SORTS[sort] ?? SORTS.featured
  return fn ? out.sort(fn) : out
}
