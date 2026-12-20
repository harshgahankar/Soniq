import { SectionHeading } from '../components/animation/Reveal'
import { ProductCard } from '../components/products/ProductCard'
import { TextLink } from '../components/ui/Buttons'
import { accessories, getProduct } from '../data/products'

export function ProductCollection() {
  return (
    <section id="collection" className="sec relative z-[2] bg-obsidian">
      <div className="wrap">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading lines={['Find your frequency.']} />
          <TextLink to="/shop">See all products</TextLink>
        </div>
        {/* Offset columns: each product gets its own scale and height. */}
        <div className="mt-12 grid gap-x-6 gap-y-16 md:mt-20 md:grid-cols-12 md:gap-y-24">
          <div className="md:col-span-7"><ProductCard big product={getProduct('x1')} stage="aspect-square md:aspect-[6/5]" sizes="(min-width: 768px) 58vw, 92vw" /></div>
          <div className="md:col-span-5 md:mt-[32%]"><ProductCard product={getProduct('x1-pro')} color="silver" sizes="(min-width: 768px) 40vw, 92vw" /></div>
          <div className="md:col-span-5"><ProductCard product={getProduct('air')} color="violet" stage="aspect-square" imageClass="!p-[7%]" sizes="(min-width: 768px) 40vw, 92vw" /></div>
          <div className="md:col-span-7 md:mt-[14%]"><ProductCard big product={getProduct('studio')} stage="aspect-square md:aspect-[6/5]" sizes="(min-width: 768px) 58vw, 92vw" /></div>
        </div>
        <h3 className="h2 mt-24 md:mt-36">The quiet essentials</h3>
        <div className="mt-8 grid grid-cols-1 gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-12 lg:grid-cols-4">
          {accessories.map((p) => <ProductCard key={p.slug} product={p} headingLevel="h4" sizes="(min-width: 1024px) 23vw, (min-width: 640px) 46vw, 92vw" />)}
        </div>
      </div>
    </section>
  )
}
