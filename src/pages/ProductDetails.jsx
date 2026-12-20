import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion, useInView } from 'motion/react'
import { useRef } from 'react'
import { SectionHeading } from '../components/animation/Reveal'
import { ProductCard } from '../components/products/ProductCard'
import { ProductGallery } from '../components/products/ProductGallery'
import { ProductImage } from '../components/products/ProductImage'
import { WishlistButton } from '../components/products/WishlistButton'
import { Accordion } from '../components/ui/Accordion'
import { PrimaryButton, SecondaryButton, TextLink } from '../components/ui/Buttons'
import { ColorSelector, QuantitySelector, Segmented } from '../components/ui/Controls'
import { Meta } from '../components/ui/Meta'
import { categoryName, COLORS, CUSHIONS, FINISHES, getProduct, productImage } from '../data/products'
import { SPEC_LABELS } from '../data/specifications'
import { useAddToCart } from '../hooks/useActions'
import { useConfiguration } from '../store/configurationStore'
import { formatINR, FREE_SHIPPING_FROM, SHIPPING_METHODS } from '../utils/money'
import NotFound from './NotFound'

function Details({ product }) {
  const [params, setParams] = useSearchParams()
  const config = useConfiguration()
  const [qty, setQty] = useState(1)
  const add = useAddToCart()
  const navigate = useNavigate()
  const buyRef = useRef()
  const buyVisible = useInView(buyRef, { initial: true })

  const asked = params.get('color')
  const color = product.colors.includes(asked) ? asked : product.customizable ? config.color : product.colors[0]
  const options = product.customizable ? { finish: config.finish, cushion: config.cushion } : null
  const setColor = (c) => {
    setParams({ color: c }, { replace: true, preventScrollReset: true })
    if (product.customizable) config.set({ color: c })
  }
  // Arriving with a colour in the link makes it the working configuration.
  useEffect(() => {
    if (product.customizable && asked && product.colors.includes(asked)) config.set({ color: asked })
  }, []) // eslint-disable-line
  const line = { slug: product.slug, color, qty, options }

  const info = [
    { title: 'What’s in the box', content: <ul className="space-y-1.5">{product.box.map((b) => <li key={b}>{b}</li>)}</ul> },
    { title: 'Delivery', content: <p>{SHIPPING_METHODS.standard.name} takes {SHIPPING_METHODS.standard.window} and is free from {formatINR(FREE_SHIPPING_FROM)}. {SHIPPING_METHODS.express.name} takes {SHIPPING_METHODS.express.window} for {formatINR(SHIPPING_METHODS.express.price)}.</p> },
    { title: 'Warranty and care', content: <p>Covered for {product.category === 'accessories' ? 'one year' : 'two years'} against defects in materials and workmanship. Wipe with a soft, slightly damp cloth and avoid alcohol. <TextLink to="/support#care" className="!min-h-0 text-platinum">Read the care guide</TextLink></p> },
  ]

  return (
    <div className="pt-[var(--nav-h)]">
      <Meta title={`${product.name}: ${product.tagline}`} description={`${product.short} ${formatINR(product.price)}.`} image={productImage(product.slug, color)} />
      <div className="wrap grid gap-x-12 gap-y-10 lg:grid-cols-[1.45fr_minmax(380px,1fr)] xl:gap-x-20">
        <ProductGallery product={product} color={color} options={options} />
        <div className="pb-10 lg:pt-[8vh]">
          <p className="text-titanium">{categoryName(product.category)}</p>
          <h1 className="h1 mt-2 !text-[clamp(2.75rem,5vw,5rem)]">{product.name}</h1>
          <p className="mt-4 font-display text-xl font-medium tracking-tight md:text-2xl">{product.tagline}</p>
          <p className="body mt-5 max-w-[56ch]">{product.description}</p>
          <p className="price mt-8 text-3xl">{formatINR(product.price)}</p>
          <p className="mt-1 text-sm text-titanium">Including taxes. {product.price >= FREE_SHIPPING_FROM ? 'Free standard delivery.' : `Delivery from ${formatINR(SHIPPING_METHODS.standard.price)}.`}</p>

          <div className="mt-8 border-t border-line pt-6">
            <p><span className="text-titanium">Colour</span> <span className="ml-2 font-medium">{COLORS[color].name}</span></p>
            <div className="-ml-1.5 mt-1"><ColorSelector colors={product.colors} value={color} onChange={setColor} /></div>
          </div>
          {product.customizable && (
            <div className="mt-5 space-y-5">
              <div><p className="text-titanium">Shell finish</p><Segmented label="Shell finish" options={Object.values(FINISHES)} value={config.finish} onChange={(finish) => config.set({ finish })} className="[&_label]:!px-1" /></div>
              <div><p className="text-titanium">Cushions</p><Segmented label="Cushions" options={Object.values(CUSHIONS)} value={config.cushion} onChange={(cushion) => config.set({ cushion })} /></div>
              <TextLink to="/configurator">Open the 3D configurator</TextLink>
            </div>
          )}
          <div ref={buyRef} className="mt-8 grid grid-cols-[auto_1fr] gap-3">
            <QuantitySelector value={qty} onChange={setQty} />
            <PrimaryButton onClick={() => add(line)}>Add to bag</PrimaryButton>
            <SecondaryButton className="col-span-2" onClick={() => { add(line, { open: false }); navigate('/checkout') }}>Buy now</SecondaryButton>
          </div>
          <WishlistButton product={product} color={color} options={options ?? undefined} withLabel className="mt-4" />
          <div className="mt-8"><Accordion items={info} heading="h2" /></div>
        </div>
      </div>

      <section className="sec" aria-label="Features">
        <div className="wrap grid gap-x-12 lg:grid-cols-[1fr_1.45fr] xl:gap-x-20">
          <div className="relative mb-10 hidden lg:block"><div className="sticky top-28 overflow-hidden bg-graphite"><ProductImage slug={product.slug} color={color} view="detail" alt="" sizes="40vw" className="aspect-[4/5] w-full object-cover" /></div></div>
          <div>
            {product.features.map((f) => (
              <div key={f.title} className="border-t border-line py-8 first:border-t-0 first:pt-0 md:py-12">
                <h2 className="h2 max-w-[18ch]">{f.title}</h2>
                <p className="lead mt-4 max-w-[46ch]">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec bg-deep" aria-label="Specifications">
        <div className="wrap">
          <SectionHeading lines={['Specifications']} className="h2" />
          <dl className="mt-10 grid gap-x-12 md:grid-cols-2">
            {Object.entries(product.specs).filter(([k]) => SPEC_LABELS[k]).map(([k, v]) => <div key={k} className="grid grid-cols-[9.5rem_1fr] gap-4 border-t border-line py-4"><dt className="text-titanium">{SPEC_LABELS[k]}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
          {product.category !== 'accessories' && <TextLink to="/compare" className="mt-6">Compare with other models</TextLink>}
        </div>
      </section>

      <section className="sec" aria-label="Related products">
        <div className="wrap">
          <h2 className="h2">Goes well with</h2>
          <div className="mt-10 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">{product.related.map((s) => <ProductCard key={s} product={getProduct(s)} color={getProduct(s).colors.includes(color) ? color : undefined} />)}</div>
        </div>
      </section>

      <AnimatePresence>
        {!buyVisible && (
          <motion.div initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.35, ease: [0.2, 0.8, 0.2, 1] }} className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-obsidian/95 backdrop-blur">
            <div className="wrap flex items-center justify-between gap-4 py-3">
              <div className="flex min-w-0 items-center gap-4"><ProductImage slug={product.slug} color={color} alt="" sizes="56px" className="hidden size-14 object-contain sm:block" /><div className="min-w-0"><p className="truncate font-display font-medium">{product.name}</p><p className="truncate text-sm text-titanium">{COLORS[color].name}, <span className="price">{formatINR(product.price)}</span></p></div></div>
              <PrimaryButton size="md" onClick={() => add(line)}>Add to bag</PrimaryButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function ProductDetails() {
  const { slug } = useParams()
  const product = getProduct(slug)
  return product ? <Details key={slug} product={product} /> : <NotFound />
}
