import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { History, Search, X } from 'lucide-react'
import { products } from '../../data/products'
import { usePreferences, useUI } from '../../store/uiStore'
import { searchProducts } from '../../utils/catalog'
import { formatINR } from '../../utils/money'
import { ProductImage } from '../products/ProductImage'
import { IconButton } from '../ui/Buttons'
import { Dialog } from '../ui/Dialog'

const SUGGESTIONS = ['Noise cancellation', 'Earbuds', 'Electric Violet', 'LDAC', 'Accessories']

function Panel({ close }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(-1)
  const query = useDeferredValue(q.trim())
  const { recentSearches, addSearch, set } = usePreferences()
  const navigate = useNavigate()
  const input = useRef()
  const results = useMemo(() => searchProducts(products, query), [query])
  const shown = query ? results : products.slice(0, 4)

  useEffect(() => input.current.focus(), [])
  useEffect(() => setActive(-1), [query])

  const go = (p) => {
    if (query) addSearch(query)
    close()
    navigate(`/product/${p.slug}`)
  }
  const onKey = (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!shown.length) return
      const n = e.key === 'ArrowDown' ? (active + 1) % shown.length : (Math.max(active, 0) - 1 + shown.length) % shown.length
      setActive(n)
      document.getElementById(`result-${n}`)?.scrollIntoView({ block: 'nearest' })
    } else if (e.key === 'Enter') {
      e.preventDefault()
      if (shown[active]) go(shown[active])
      else if (query && results.length) {
        addSearch(query)
        close()
        navigate(`/shop?q=${encodeURIComponent(query)}`)
      }
    }
  }
  const pick = (t) => {
    setQ(t)
    input.current.focus()
  }

  return (
    <div className="wrap pb-16 pt-5">
      <div className="flex justify-end"><IconButton label="Close search" className="-mr-2.5" onClick={close}><X size={24} /></IconButton></div>
      <div className="mt-[4vh] flex items-center gap-4 border-b border-platinum/60 focus-within:border-cyan">
        <Search className="shrink-0 text-titanium" strokeWidth={1.5} />
        <input
          ref={input} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={onKey}
          type="text" role="combobox" aria-expanded="true" aria-controls="results" aria-activedescendant={active >= 0 ? `result-${active}` : undefined} aria-label="Search products"
          placeholder="Search products" autoComplete="off" spellCheck="false" enterKeyHint="search"
          className="h2 w-full min-w-0 bg-transparent py-5 !leading-tight outline-none placeholder:text-[#6b6b75]"
        />
        {q && <IconButton label="Clear" onClick={() => pick('')}><X size={20} /></IconButton>}
      </div>
      <p className="vh" role="status">{query ? `${results.length} results` : ''}</p>
      <div className="grid gap-12 pt-10 lg:grid-cols-[280px_1fr]">
        <div className="order-2 space-y-10 lg:order-1">
          <div>
            <h3 className="mb-4 font-medium">Try searching for</h3>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((t) => <button key={t} type="button" onClick={() => pick(t)} className="min-h-11 rounded-[3px] border border-[#3a3a42] px-4 text-[0.9375rem] text-titanium transition-colors hover:border-platinum hover:text-platinum">{t}</button>)}
            </div>
          </div>
          {recentSearches.length > 0 && (
            <div>
              <div className="mb-2 flex items-center justify-between">
                <h3 className="font-medium">Recent</h3>
                <button type="button" onClick={() => set({ recentSearches: [] })} className="min-h-11 text-[0.9375rem] text-titanium underline underline-offset-4 hover:text-platinum">Clear history</button>
              </div>
              <ul>{recentSearches.map((r) => <li key={r}><button type="button" onClick={() => pick(r)} className="flex min-h-11 w-full items-center gap-3 text-left text-titanium hover:text-platinum"><History size={16} />{r}</button></li>)}</ul>
            </div>
          )}
        </div>
        <div className="order-1 lg:order-2">
          {query && !results.length ? (
            <div className="py-8">
              <p className="h3">Nothing matches “{query}”</p>
              <p className="body mt-2">Check the spelling, or search for a product, colour or feature such as noise cancellation.</p>
            </div>
          ) : (
            <ul id="results" role="listbox" aria-label={query ? 'Results' : 'Popular products'}>
              {shown.map((p, i) => (
                <li key={p.slug} id={`result-${i}`} role="option" aria-selected={active === i} onClick={() => go(p)} onPointerMove={() => setActive(i)} className="flex cursor-pointer items-center gap-5 border-b border-line py-2 transition-colors aria-selected:bg-graphite md:pr-6">
                  <ProductImage slug={p.slug} color={p.colors[0]} alt="" sizes="96px" className="size-20 object-contain md:size-24" />
                  <div className="min-w-0 flex-1">
                    <p className="font-display text-lg font-medium md:text-xl">{p.name}</p>
                    <p className="truncate text-[0.9375rem] text-titanium">{p.short}</p>
                  </div>
                  <p className="price shrink-0">{formatINR(p.price)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  )
}

export function SearchOverlay() {
  const { searchOpen, set } = useUI()
  const close = () => set({ searchOpen: false })
  useEffect(() => {
    const onKey = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        set({ searchOpen: true })
      }
    }
    addEventListener('keydown', onKey)
    return () => removeEventListener('keydown', onKey)
  }, [set])
  return <Dialog open={searchOpen} onClose={close} variant="full" label="Search"><Panel close={close} /></Dialog>
}
