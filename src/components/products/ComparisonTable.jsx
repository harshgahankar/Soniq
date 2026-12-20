import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, X } from 'lucide-react'
import { categoryName, getProduct, mainProducts } from '../../data/products'
import { SPEC_LABELS } from '../../data/specifications'
import { useAddToCart } from '../../hooks/useActions'
import { usePreferences } from '../../store/uiStore'
import { formatINR } from '../../utils/money'
import { IconButton } from '../ui/Buttons'
import { ProductImage } from './ProductImage'

const ROWS = [
  ['Price', (p) => formatINR(p.price)],
  ['Category', (p) => categoryName(p.category)],
  ...['driver', 'battery', 'weight', 'anc', 'connectivity', 'charging', 'quickCharge', 'response', 'codecs'].map((k) => [SPEC_LABELS[k], (p) => p.specs[k]]),
]

/** Up to three products side by side. The choice is remembered on this device. */
export function ComparisonTable({ rows = ROWS.length }) {
  const { compare, set } = usePreferences()
  const [diff, setDiff] = useState(false)
  const add = useAddToCart()
  const picked = compare.map(getProduct).filter(Boolean).slice(0, 3)
  const free = mainProducts.filter((p) => !compare.includes(p.slug))
  const replace = (i, slug) => set({ compare: picked.map((p, k) => (k === i ? slug : p.slug)) })
  const cols = picked.length + (picked.length < 3 ? 1 : 0)
  const col = { width: `${100 / cols}%` }

  return (
    <div>
      <label className="mb-8 inline-flex min-h-11 cursor-pointer items-center gap-3">
        <input type="checkbox" role="switch" checked={diff} onChange={(e) => setDiff(e.target.checked)} className="peer vh" />
        <span aria-hidden="true" className="relative h-6 w-11 rounded-full bg-[#3a3a42] transition-colors after:absolute after:left-1 after:top-1 after:size-4 after:rounded-full after:bg-platinum after:transition-transform peer-checked:bg-cyan peer-checked:after:translate-x-5 peer-checked:after:bg-deep peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan" />
        Highlight differences
      </label>
      <div className="overflow-x-auto" tabIndex={0} role="region" aria-label="Product comparison">
        <table className="w-full table-fixed border-collapse text-left" style={{ minWidth: cols * 168 }}>
          <caption className="vh">Comparison of {picked.map((p) => p.name).join(', ')}</caption>
          <thead>
            <tr>
              {picked.map((p, i) => (
                <th key={p.slug} scope="col" style={col} className="pb-6 pr-4 align-bottom font-normal md:pr-8">
                  <div className="relative">
                    <Link to={`/product/${p.slug}`} tabIndex={-1} aria-hidden="true"><ProductImage slug={p.slug} color={p.colors[0]} alt="" sizes="30vw" className="aspect-square w-full object-contain md:aspect-[5/4]" /></Link>
                    {picked.length > 1 && <IconButton label={`Remove ${p.name}`} className="!absolute right-0 top-0" onClick={() => set({ compare: compare.filter((s) => s !== p.slug) })}><X size={18} /></IconButton>}
                  </div>
                  <select className="field !px-3 !pr-8 font-display font-medium md:!px-4 md:text-lg" value={p.slug} aria-label={`Product ${i + 1}`} onChange={(e) => replace(i, e.target.value)}>
                    {mainProducts.map((o) => <option key={o.slug} value={o.slug} disabled={o.slug !== p.slug && compare.includes(o.slug)}>{o.name}</option>)}
                  </select>
                </th>
              ))}
              {picked.length < 3 && (
                <th scope="col" style={col} className="pb-6 align-bottom font-normal">
                  <div className="grid aspect-square place-items-center border border-dashed border-[#4a4a54] text-titanium md:aspect-[5/4]"><Plus /></div>
                  <select className="field !px-3" value="" aria-label="Add a product" onChange={(e) => set({ compare: [...picked.map((p) => p.slug), e.target.value] })}>
                    <option value="" disabled>Add a product</option>
                    {free.map((o) => <option key={o.slug} value={o.slug}>{o.name}</option>)}
                  </select>
                </th>
              )}
            </tr>
          </thead>
          <tbody>
            {ROWS.slice(0, rows).map(([name, get]) => {
              const values = picked.map(get)
              const differs = new Set(values).size > 1
              const tone = !diff ? 'text-platinum' : differs ? 'text-cyan' : 'text-[#6f6f79]'
              return (
                <tr key={name} className="border-t border-line align-top">
                  {picked.map((p, i) => (
                    <td key={p.slug} className={`py-4 pr-4 transition-colors md:py-5 md:pr-8 ${tone}`}>
                      <span className="mb-1 block text-sm text-titanium">{name}</span>
                      <span className={name === 'Price' ? 'price text-xl md:text-2xl' : 'text-[0.9375rem] md:text-lg'}>{values[i]}</span>
                    </td>
                  ))}
                  {picked.length < 3 && <td />}
                </tr>
              )
            })}
            <tr className="border-t border-line">
              {picked.map((p) => (
                <td key={p.slug} className="py-6 pr-4 md:pr-8">
                  <button type="button" onClick={() => add({ slug: p.slug, color: p.colors[0], options: p.customizable ? { finish: 'matte', cushion: 'leather' } : null })} className="h-12 w-full rounded-[3px] border border-[#4a4a54] font-medium transition-colors hover:border-cyan hover:text-cyan md:w-auto md:px-6">Add to bag</button>
                </td>
              ))}
              {picked.length < 3 && <td />}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}
