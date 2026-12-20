import { COLORS, getProduct, productImage } from '../../data/products'

export function ProductImage({ slug, color, view = 'angle', sizes = '(min-width: 1024px) 33vw, 90vw', eager = false, className = '', alt }) {
  return (
    <img
      src={productImage(slug, color, view, 600)}
      srcSet={`${productImage(slug, color, view, 600)} 600w, ${productImage(slug, color, view, 1200)} 1200w`}
      sizes={sizes}
      width="1200"
      height="1200"
      alt={alt ?? `${getProduct(slug).name} in ${COLORS[color].name}`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      className={className}
    />
  )
}
