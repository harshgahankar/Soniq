import { useMemo, useState } from 'react'
import { Search } from 'lucide-react'
import { SectionHeading } from '../components/animation/Reveal'
import { ProductImage } from '../components/products/ProductImage'
import { Accordion } from '../components/ui/Accordion'
import { PrimaryButton } from '../components/ui/Buttons'
import { Segmented } from '../components/ui/Controls'
import { Meta } from '../components/ui/Meta'
import { EmptyState } from '../components/ui/States'
import { FAQ_TOPICS, SETUP_GUIDES } from '../data/faq'
import { scrollTo } from '../utils/motion'

export default function Support() {
  const [q, setQ] = useState('')
  const [guide, setGuide] = useState('x1')
  const topics = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return FAQ_TOPICS.map((t) => ({ ...t, items: t.items.filter((i) => words.every((w) => `${t.name} ${i.q} ${i.a}`.toLowerCase().includes(w))) })).filter((t) => t.items.length)
  }, [q])
  const searching = !!q.trim()
  const count = topics.reduce((n, t) => n + t.items.length, 0)
  const current = SETUP_GUIDES.find((g) => g.slug === guide)
  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Support" description="Set up, connect, charge and care for your SONIQ products. Answers to common questions, warranty information and troubleshooting." />
      <div className="wrap">
        <SectionHeading as="h1" lines={['How can we help?']} className="display !text-[clamp(3rem,9vw,9rem)]" />
        <label className="relative mt-10 block max-w-3xl md:mt-14">
          <span className="vh">Search help</span>
          <Search className="pointer-events-none absolute left-5 top-1/2 -translate-y-1/2 text-titanium" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pairing, LDAC, cushions" className="field !h-16 !pl-14 text-lg" />
        </label>
        <p className="mt-3 min-h-6 text-titanium" role="status">{searching ? `${count} ${count === 1 ? 'answer' : 'answers'}` : ''}</p>

        {!searching && (
          <section className="mt-12 bg-graphite md:mt-16" aria-labelledby="guides">
            <div className="grid lg:grid-cols-2">
              <div className="p-6 md:p-12">
                <h2 id="guides" className="h2">Get set up</h2>
                <Segmented label="Product" options={SETUP_GUIDES.map((g) => ({ id: g.slug, name: g.title }))} value={guide} onChange={setGuide} className="mt-6" />
                <ol className="mt-6">
                  {current.steps.map((s, i) => <li key={s} className="flex gap-5 border-b border-line py-4"><span className="price w-5 shrink-0 text-cyan">{i + 1}</span><span>{s}</span></li>)}
                </ol>
              </div>
              <div className="relative min-h-[300px]"><ProductImage key={guide} slug={guide} color="obsidian" sizes="(min-width: 1024px) 45vw, 90vw" className="absolute inset-0 size-full object-contain p-4" /></div>
            </div>
          </section>
        )}

        <div className="mt-16 grid gap-x-16 gap-y-10 md:mt-24 lg:grid-cols-[220px_1fr]">
          <nav aria-label="Help topics" className="hidden lg:block">
            <ul className="sticky top-28">{topics.map((t) => <li key={t.id}><button type="button" onClick={() => scrollTo(t.id, { offset: -100 })} className="min-h-11 text-titanium transition-colors hover:text-platinum">{t.name}</button></li>)}</ul>
          </nav>
          <div className="space-y-20">
            {topics.map((t) => (
              <section key={t.id} id={t.id} aria-labelledby={`${t.id}-h`}>
                <h2 id={`${t.id}-h`} className="h2 mb-6">{t.name}</h2>
                <Accordion key={q} defaultOpen={searching ? 0 : null} items={t.items.map((i) => ({ title: i.q, content: <p>{i.a}</p> }))} />
              </section>
            ))}
            {!topics.length && <EmptyState title="No answer for that." text={`Nothing mentions “${q}”. Try a single word such as pairing, charging or cushions.`}><PrimaryButton size="md" onClick={() => setQ('')}>Show all topics</PrimaryButton></EmptyState>}
          </div>
        </div>
      </div>
    </div>
  )
}
