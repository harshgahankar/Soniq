import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { SectionHeading } from '../components/animation/Reveal'
import { ProductCard } from '../components/products/ProductCard'
import { QuickView } from '../components/products/QuickView'
import { PrimaryButton, SecondaryButton } from '../components/ui/Buttons'
import { Range } from '../components/ui/Controls'
import { Meta } from '../components/ui/Meta'
import { EmptyState } from '../components/ui/States'
import { CATEGORIES, COLORS, products } from '../data/products'
import { filterProducts, SORTS } from '../utils/catalog'
import { formatINR } from '../utils/money'

const CEILING = 3500000
const list = (v) => (v ? v.split(',') : [])

export default function Shop() {
  // Filters live in the URL, so a filtered view can be shared and survives going back.
  const [params, setParams] = useSearchParams()
  const [panel, setPanel] = useState(false)
  const [quick, setQuick] = useState(null)
  const q = params.get('q') ?? ''
  const categories = list(params.get('category')).filter((c) => CATEGORIES.some((x) => x.id === c))
  const colors = list(params.get('color')).filter((c) => COLORS[c])
  const max = Math.min(CEILING, Number(params.get('max')) || CEILING)
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured'

  const patch = (next) =>
    setParams((prev) => {
      const p = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(next)) v ? p.set(k, v) : p.delete(k)
      return p
    }, { replace: true, preventScrollReset: true })
  const toggle = (key, current, id) => patch({ [key]: (current.includes(id) ? current.filter((x) => x !== id) : [...current, id]).join(',') })

  const shown = useMemo(() => filterProducts(products, { q, categories, colors, max, sort }), [params]) // eslint-disable-line
  const active = categories.length + colors.length + (max < CEILING) + !!q.trim()
  const clear = () => setParams({}, { replace: true, preventScrollReset: true })

  const check = 'grid size-5 shrink-0 place-items-center rounded-[2px] border border-[#55555f] transition-colors peer-checked:border-cyan peer-checked:bg-cyan peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-cyan [&_path]:opacity-0 peer-checked:[&_path]:opacity-100'
  const filters = (
    <div className="space-y-9">
      <label className="relative block">
        <span className="vh">Search products</span>
        <Search size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-titanium" />
        <input type="search" value={q} onChange={(e) => patch({ q: e.target.value })} placeholder="Search" className="field !pl-11" />
      </label>
      <fieldset>
        <legend className="mb-2 font-medium">Category</legend>
        {CATEGORIES.map((c) => (
          <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-titanium transition-colors hover:text-platinum has-checked:text-platinum">
            <input type="checkbox" className="peer vh" checked={categories.includes(c.id)} onChange={() => toggle('category', categories, c.id)} />
            <span className={check} aria-hidden="true"><svg viewBox="0 0 12 10" className="w-3" fill="none" stroke="#050506" strokeWidth="2"><path d="m1 5 3.5 3.5L11 1" /></svg></span>
            <span className="flex-1">{c.name}</span>
            <span className="spec">{products.filter((p) => p.category === c.id).length}</span>
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend className="mb-2 font-medium">Colour</legend>
        {Object.values(COLORS).map((c) => (
          <label key={c.id} className="flex min-h-11 cursor-pointer items-center gap-3 text-titanium transition-colors hover:text-platinum has-checked:text-platinum">
            <input type="checkbox" className="peer vh" checked={colors.includes(c.id)} onChange={() => toggle('color', colors, c.id)} />
            <span aria-hidden="true" className="size-5 rounded-full border border-white/25 outline-2 outline-offset-2 outline-transparent peer-checked:outline-cyan peer-focus-visible:outline-platinum" style={{ background: c.hex }} />
            {c.name}
          </label>
        ))}
      </fieldset>
      <div>
        <div className="mb-1 flex justify-between"><span className="font-medium">Price up to</span><span className="price">{formatINR(max)}</span></div>
        <Range label="Maximum price" min={100000} max={CEILING} step={50000} value={max} onChange={(v) => patch({ max: v >= CEILING ? '' : String(v) })} aria-valuetext={formatINR(max)} />
      </div>
      {active > 0 && <button type="button" onClick={clear} className="min-h-11 font-medium underline underline-offset-4 hover:text-cyan">Clear filters</button>}
    </div>
  )

  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Shop headphones, earbuds and accessories" description="The full SONIQ collection: X1 and X1 Pro headphones, Air earbuds, Studio monitors and accessories, from ₹1,499." />
      <div className="wrap">
        <div className="grid items-end gap-6 md:grid-cols-[1fr_24rem]">
          <SectionHeading as="h1" lines={['The collection']} className="display" />
          <p className="lead">Four ways to listen and four things that make them last longer. One tuning philosophy.</p>
        </div>
        <div className="mt-12 grid gap-x-12 md:mt-20 lg:grid-cols-[240px_1fr] xl:gap-x-16">
          <aside className="hidden lg:block"><div className="sticky top-28">{filters}</div></aside>
          <div>
            <div className="flex min-h-14 items-center justify-between gap-4 border-b border-line pb-4">
              <p role="status" className="whitespace-nowrap"><span className="price text-lg">{shown.length}</span> <span className="text-titanium">{shown.length === 1 ? 'product' : 'products'}</span></p>
              <div className="flex items-center gap-2">
                <button type="button" aria-expanded={panel} onClick={() => setPanel(!panel)} className="inline-flex h-11 items-center gap-2 rounded-[3px] border border-[#3a3a42] px-4 lg:hidden">{panel ? <X size={17} /> : <SlidersHorizontal size={17} />}Filters{active > 0 && ` (${active})`}</button>
                <select aria-label="Sort by" className="field !h-11 !w-auto max-sm:max-w-32" value={sort} onChange={(e) => patch({ sort: e.target.value === 'featured' ? '' : e.target.value })}>{Object.entries(SORTS).map(([id, s]) => <option key={id} value={id}>{s.name}</option>)}</select>
              </div>
            </div>
            <AnimatePresence initial={false}>
              {panel && <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }} className="overflow-hidden lg:hidden"><div className="border-b border-line py-6">{filters}</div></motion.div>}
            </AnimatePresence>
            {shown.length ? (
              <ul className="mt-8 grid gap-x-6 gap-y-14 sm:grid-cols-2">
                {shown.map((p, i) => (
                  // With nothing filtered the flagship opens the grid at full width.
                  <motion.li layout="position" key={p.slug} transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }} className={i === 0 && !active && sort === 'featured' ? 'sm:col-span-2' : ''}>
                    <ProductCard product={p} headingLevel="h2" color={colors.find((c) => p.colors.includes(c))} key={`${p.slug}-${colors.join()}`} big={i === 0 && !active && sort === 'featured'} stage={i === 0 && !active && sort === 'featured' ? 'aspect-square sm:aspect-[2/1]' : 'aspect-square'} sizes="(min-width: 1024px) 38vw, (min-width: 640px) 46vw, 92vw" onQuickView={(product, color) => setQuick({ product, color })} />
                  </motion.li>
                ))}
              </ul>
            ) : (
              <div className="mt-10">
                <EmptyState title="No signal here." text={q ? `Nothing in the collection matches “${q}” with these filters.` : 'No product fits this combination of filters.'}>
                  <PrimaryButton size="md" onClick={clear}>Clear filters</PrimaryButton>
                  <SecondaryButton size="md" to="/product/x1">View SONIQ X1</SecondaryButton>
                </EmptyState>
              </div>
            )}
          </div>
        </div>
      </div>
      <QuickView item={quick} onClose={() => setQuick(null)} />
    </div>
  )
}
