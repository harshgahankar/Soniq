import { useState } from 'react'
import { Link } from 'react-router-dom'
import { mainProducts } from '../../data/products'
import { usePreferences } from '../../store/uiStore'
import { Modal } from '../ui/Dialog'
import { Wordmark } from '../ui/Logo'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const COLS = [
  { title: 'Products', links: [...mainProducts.map((p) => [p.name, `/product/${p.slug}`]), ['Accessories', '/shop?category=accessories']] },
  { title: 'Technology', links: [['Acoustic engineering', '/technology#acoustics'], ['Noise cancellation', '/technology#anc'], ['Wireless', '/technology#wireless'], ['Materials', '/technology#materials']] },
  { title: 'Support', links: [['Help centre', '/support'], ['Product setup', '/support#setup'], ['Warranty', '/support#warranty'], ['Compare products', '/compare']] },
  { title: 'SONIQ', links: [['About', '/about'], ['Configure X1', '/configurator'], ['Wishlist', '/wishlist'], ['Bag', '/cart']] },
]

// Drawn here because the icon set does not include brand marks.
const SOCIAL = [
  ['Instagram', 'https://www.instagram.com/', <g key="i"><rect x="3.5" y="3.5" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7h.01" /></g>],
  ['YouTube', 'https://www.youtube.com/', <g key="y"><rect x="2.5" y="5.5" width="19" height="13" rx="4" /><path d="m10 9.2 5 2.8-5 2.8z" fill="currentColor" /></g>],
  ['X', 'https://x.com/', <path key="x" d="m4 4 16 16M20 4 4 20" />],
]

const LEGAL = {
  privacy: {
    title: 'Privacy',
    body: [
      ['What stays with you', 'Your bag, wishlist, recent searches, colour choices, delivery preferences and newsletter preference are stored in this browser. They stay there until you clear them.'],
      ['What we do not collect', 'This site does not ask for card numbers, banking details or passwords, and it does not use advertising trackers.'],
      ['Sound', 'Audio on this site is generated in your browser and only starts when you press play. The microphone is never used.'],
    ],
  },
  terms: {
    title: 'Terms',
    body: [
      ['Prices', 'All prices are in Indian rupees and include applicable taxes. Delivery is shown separately before you review your order.'],
      ['Specifications', 'Battery life, weight and frequency response are nominal values. Results vary with volume, codec, temperature and age.'],
      ['Interactive sound', 'The listening and noise cancellation experiences illustrate how features behave. They are not recordings or measurements of a product.'],
    ],
  },
}

function Newsletter() {
  const { newsletterEmail, set } = usePreferences()
  const [value, setValue] = useState('')
  const [error, setError] = useState('')
  if (newsletterEmail)
    return (
      <div role="status">
        <p className="h3">Preference saved.</p>
        <p className="body mt-2">We’ve noted {newsletterEmail} for release news on this device.</p>
        <button type="button" onClick={() => set({ newsletterEmail: '' })} className="mt-2 min-h-11 text-titanium underline underline-offset-4 hover:text-platinum">Remove it</button>
      </div>
    )
  return (
    <form noValidate onSubmit={(e) => {
      e.preventDefault()
      if (!EMAIL.test(value.trim())) return setError('Enter an email address like name@example.com.')
      set({ newsletterEmail: value.trim() })
    }}>
      <label htmlFor="news" className="h3 block">News worth hearing.</label>
      <p className="body mt-2">New products and tuning notes, a few times a year.</p>
      <div className="mt-5 flex gap-2">
        <input id="news" type="email" autoComplete="email" placeholder="Email address" className="field" value={value} onChange={(e) => { setValue(e.target.value); setError('') }} aria-invalid={!!error} aria-describedby={error ? 'news-error' : undefined} />
        <button className="h-[52px] shrink-0 rounded-[3px] bg-platinum px-5 font-medium text-deep transition-colors hover:bg-cyan">Save</button>
      </div>
      {error && <p id="news-error" role="alert" className="mt-2 text-sm text-error">{error}</p>}
    </form>
  )
}

export function Footer() {
  const [legal, setLegal] = useState(null)
  return (
    <footer className="relative z-[3] overflow-hidden border-t border-line bg-deep">
      <div className="wrap grid gap-14 py-16 md:py-24 lg:grid-cols-[1fr_1.9fr] lg:gap-20">
        <div className="max-w-md"><Newsletter /></div>
        <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 gap-y-10 md:grid-cols-4">
          {COLS.map((c) => (
            <div key={c.title}>
              <h2 className="mb-3 font-display font-medium">{c.title}</h2>
              <ul>{c.links.map(([name, to]) => <li key={name}><Link to={to} className="inline-flex min-h-10 items-center text-[0.9375rem] text-titanium transition-colors hover:text-platinum">{name}</Link></li>)}</ul>
            </div>
          ))}
        </nav>
      </div>
      <div className="wrap"><Wordmark className="w-full text-elevated" aria-hidden="true" /></div>
      <div className="wrap flex flex-col gap-4 py-8 text-sm text-titanium md:flex-row md:items-center md:justify-between">
        <p>© {new Date().getFullYear()} SONIQ. Hear beyond ordinary.</p>
        <div className="-mx-3 flex flex-wrap items-center">
          {Object.entries(LEGAL).map(([id, l]) => <button key={id} type="button" onClick={() => setLegal(id)} className="min-h-11 px-3 hover:text-platinum">{l.title}</button>)}
          {SOCIAL.map(([name, href, icon]) => (
            <a key={name} href={href} target="_blank" rel="noreferrer" aria-label={`${name} (opens in a new tab)`} className="grid size-11 place-items-center transition-colors hover:text-cyan">
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">{icon}</svg>
            </a>
          ))}
        </div>
      </div>
      <Modal open={!!legal} onClose={() => setLegal(null)} title={LEGAL[legal]?.title ?? ''}>
        <div className="max-w-[62ch] space-y-6">{legal && LEGAL[legal].body.map(([h, t]) => <div key={h}><h3 className="h3">{h}</h3><p className="body mt-2">{t}</p></div>)}</div>
      </Modal>
    </footer>
  )
}
