import { Component, lazy, Suspense, useState } from 'react'
import { hasWebGL } from '../../utils/device'
import { ProductImage } from './ProductImage'

const ProductScene = lazy(() => import('../../three/ProductScene'))

/** If 3D fails at any point the still takes over and the page carries on. */
export class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

export function ProductViewer({ slug, color, className = '', still = 'angle', ...scene }) {
  const [ready, setReady] = useState(false)
  const image = <ProductImage slug={slug} color={color} view={still} eager sizes="(min-width: 1024px) 60vw, 100vw" className="absolute inset-0 size-full object-contain" />
  return (
    <div className={`relative ${className}`}>
      {hasWebGL() ? (
        <SceneBoundary fallback={image}>
          <div className={`absolute inset-0 transition-opacity duration-500 ${ready ? 'opacity-0' : 'opacity-100'}`} aria-hidden={ready}>{image}</div>
          <Suspense fallback={null}>
            <div className={`absolute inset-0 transition-opacity duration-700 ${ready ? 'opacity-100' : 'opacity-0'}`}>
              <ProductScene slug={slug} color={color} onReady={() => setReady(true)} {...scene} />
            </div>
          </Suspense>
        </SceneBoundary>
      ) : image}
    </div>
  )
}
