import { SectionHeading } from '../components/animation/Reveal'
import { ComparisonTable } from '../components/products/ComparisonTable'
import { TextLink } from '../components/ui/Buttons'

export function HomeComparison() {
  return (
    <section id="compare" className="sec relative z-[2] border-t border-line bg-obsidian">
      <div className="wrap">
        <SectionHeading lines={['Find your', 'perfect sound.']} />
        <div className="mt-12 md:mt-16"><ComparisonTable rows={8} /></div>
        <TextLink to="/compare" className="mt-6">Open the full comparison</TextLink>
      </div>
    </section>
  )
}
