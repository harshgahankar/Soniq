import { useState } from 'react'
import { COLORS, DEFAULT_OPTIONS } from '../../data/products'
import { SPEC_LABELS } from '../../data/specifications'
import { useAddToCart } from '../../hooks/useActions'
import { formatINR } from '../../utils/money'
import { PrimaryButton, SecondaryButton } from '../ui/Buttons'
import { ColorSelector } from '../ui/Controls'
import { Modal } from '../ui/Dialog'
import { ProductImage } from './ProductImage'

function Body({ product, initial, onClose }) {
  const [color, setColor] = useState(initial)
  const add = useAddToCart()
  return (
    <div className="grid gap-8 md:grid-cols-2">
      <ProductImage slug={product.slug} color={color} sizes="440px" eager className="aspect-square w-full bg-graphite object-contain" />
      <div className="flex flex-col">
        <p className="lead !text-platinum">{product.tagline}</p>
        <p className="price mt-3 text-2xl">{formatINR(product.price)}</p>
        <dl className="mt-5">
          {Object.entries(product.specs).filter(([k]) => SPEC_LABELS[k]).slice(0, 4).map(([k, v]) => <div key={k} className="flex justify-between gap-6 border-t border-line py-2.5 text-[0.9375rem]"><dt className="text-titanium">{SPEC_LABELS[k]}</dt><dd className="text-right">{v}</dd></div>)}
        </dl>
        <div className="mt-4 flex items-center gap-3"><div className="-ml-1.5"><ColorSelector colors={product.colors} value={color} onChange={setColor} /></div><span className="text-titanium">{COLORS[color].name}</span></div>
        <div className="mt-auto flex flex-wrap gap-2 pt-5">
          <PrimaryButton size="md" onClick={() => { onClose(); add({ slug: product.slug, color, options: product.customizable ? DEFAULT_OPTIONS : null }) }}>Add to bag</PrimaryButton>
          <SecondaryButton size="md" to={`/product/${product.slug}?color=${color}`} onClick={onClose}>Full details</SecondaryButton>
        </div>
      </div>
    </div>
  )
}

export function QuickView({ item, onClose }) {
  return <Modal open={!!item} onClose={onClose} title={item?.product.name ?? ''}>{item && <Body product={item.product} initial={item.color} onClose={onClose} />}</Modal>
}
