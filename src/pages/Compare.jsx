import { SectionHeading } from '../components/animation/Reveal'
import { ComparisonTable } from '../components/products/ComparisonTable'
import { Meta } from '../components/ui/Meta'

const GUIDE = [
  ['For travel and every day', 'X1', 'Adaptive cancellation, 40 hours and the lightest over-ear frame in the range.'],
  ['For the most demanding listeners', 'X1 Pro', 'A 45 mm driver in rigid aluminium, with wired lossless when you sit down to listen.'],
  ['For movement', 'Air', 'Pocketable, cancelling and 5.2 grams an ear.'],
  ['For making music', 'Studio', 'Neutral tuning and a vented stage, with no processing in the way.'],
]

export default function Compare() {
  return (
    <div className="page-top pb-[var(--section)]">
      <Meta title="Compare headphones and earbuds" description="Compare SONIQ X1, X1 Pro, Air and Studio side by side: price, drivers, battery, weight, noise cancellation and connectivity." />
      <div className="wrap">
        <SectionHeading as="h1" lines={['Find your', 'perfect sound.']} className="display !text-[clamp(3rem,9vw,9rem)]" />
        <div className="mt-12 md:mt-20"><ComparisonTable /></div>
        <section className="mt-28 md:mt-40" aria-label="Which one is for you">
          <h2 className="h2">In a sentence</h2>
          <dl className="mt-8">
            {GUIDE.map(([who, name, why]) => <div key={name} className="grid gap-2 border-t border-line py-7 md:grid-cols-[1.1fr_0.7fr_1.6fr] md:items-baseline md:gap-8"><dt className="text-titanium">{who}</dt><dd className="h2">{name}</dd><dd className="body">{why}</dd></div>)}
          </dl>
        </section>
      </div>
    </div>
  )
}
