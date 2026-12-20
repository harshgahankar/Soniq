import { Suspense, useEffect, useImperativeHandle, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { lowPower, prefersReduced } from '../utils/device'
import { Effects } from './Effects'
import { ExplodedLabels, ExplodedTracker, PinTracker } from './ExplodedView'
import { HOTSPOTS, ProductHotspots } from './ProductHotspots'
import { ProductLighting } from './ProductLighting'
import { createMaterials } from './ProductMaterials'
import { ProductModel } from './ProductModel'
import { Warmup } from './Warmup'

const HOME = new THREE.Vector3(0, 0.6, 11)

function Controls({ api, wheelZoom, spin }) {
  const ref = useRef()
  const { camera, size } = useThree()
  const goal = useRef(null)
  // Portrait canvases step back so the whole product stays in frame.
  const fit = Math.max(1, 0.9 / (size.width / size.height))

  useEffect(() => {
    camera.position.copy(HOME).multiplyScalar(fit)
  }, [camera, fit])

  useImperativeHandle(api, () => ({
    zoom: (f) => {
      const dir = camera.position.clone().sub(ref.current.target)
      const d = THREE.MathUtils.clamp((goal.current ?? camera.position).clone().sub(ref.current.target).length() * f, 5 * fit, 16 * fit)
      goal.current = ref.current.target.clone().add(dir.setLength(d))
    },
    reset: () => {
      goal.current = HOME.clone().multiplyScalar(fit)
      ref.current.target.set(0, 0, 0)
    },
    view: (x, y, z) => {
      goal.current = new THREE.Vector3(x, y, z).setLength(camera.position.length())
    },
  }))

  useFrame((_, dt) => {
    if (!goal.current) return
    // Travel along the sphere, never through the product.
    const from = new THREE.Spherical().setFromVector3(camera.position)
    const to = new THREE.Spherical().setFromVector3(goal.current)
    let dTheta = to.theta - from.theta
    dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta))
    const k = 1 - Math.exp(-6 * Math.min(dt, 0.05))
    from.theta += dTheta * k
    from.phi += (to.phi - from.phi) * k
    from.radius += (to.radius - from.radius) * k
    camera.position.setFromSpherical(from)
    ref.current.update()
    if (camera.position.distanceTo(goal.current) < 0.02) goal.current = null
  })

  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan={false}
      enableZoom={wheelZoom}
      minDistance={5 * fit}
      maxDistance={16 * fit}
      minPolarAngle={0.35}
      maxPolarAngle={2.5}
      dampingFactor={0.07}
      autoRotate={spin}
      autoRotateSpeed={0.9}
      onStart={() => (goal.current = null)}
    />
  )
}

function Product({ slug, color, finish = 'matte', cushion = 'leather', explode, selected, labels, hotspots, pins }) {
  const materials = useMemo(() => createMaterials({ color, finish, cushion }), [slug]) // eslint-disable-line
  const state = useRef({ explode: 0 }).current
  const pick = useRef(null)
  pick.current = selected ?? null
  useEffect(() => materials.set({ color, finish, cushion }), [materials, color, finish, cushion])
  useEffect(() => materials.set({ selected }), [materials, selected])
  useEffect(() => () => materials.dispose(), [materials])
  useFrame((_, dt) => {
    state.explode = THREE.MathUtils.damp(state.explode, explode, 5, Math.min(dt, 0.05))
    if (Math.abs(state.explode - explode) < 0.0005) state.explode = explode
    materials.update(dt)
  })
  return (
    <group rotation-y={-0.55}>
      <ProductModel slug={slug} materials={materials} state={state} seg={lowPower() ? 64 : 128} />
      {hotspots && explode === 0 && HOTSPOTS[slug] && <PinTracker points={HOTSPOTS[slug]} pins={pins} />}
      {labels && (
        <group position-y={-0.82}>
          <ExplodedTracker state={state} pins={pins} getSelected={() => pick.current} />
        </group>
      )}
    </group>
  )
}

/** The opened product is wide, so it backs off further on narrow canvases. */
function Shrink({ explode, children }) {
  const ref = useRef()
  const aspect = useThree((s) => s.size.width / s.size.height)
  const open = Math.min(0.74, 0.62 * Math.max(0.9, aspect))
  useFrame((_, dt) => {
    const s = THREE.MathUtils.damp(ref.current.scale.x, explode ? open : 1, 5, Math.min(dt, 0.05))
    ref.current.scale.setScalar(s)
  })
  return <group ref={ref}>{children}</group>
}

/** Orbitable viewer for one product. One of these is mounted per page at most. */
export default function ProductScene({ slug, lighting = 'studio', explode = 0, wheelZoom = false, autoRotate = true, api, capture = false, onReady, ...product }) {
  const lite = useMemo(lowPower, [])
  const [held, setHeld] = useState(false)
  const [visible, setVisible] = useState(true)
  const box = useRef()
  const pins = useRef({}).current
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting))
    io.observe(box.current)
    return () => io.disconnect()
  }, [])
  const spin = autoRotate && !held && !explode && !prefersReduced()
  return (
    <div ref={box} className="viewer absolute inset-0 cursor-grab touch-pan-y active:cursor-grabbing" onPointerDown={() => setHeld(true)}>
      <Canvas
        frameloop={visible ? 'always' : 'never'}
        dpr={lite ? [1, 1.5] : [1, 2]}
        shadows={lite ? false : 'percentage'}
        camera={{ position: HOME.toArray(), fov: 30, near: 0.5, far: 60 }}
        gl={{ alpha: true, antialias: lite, preserveDrawingBuffer: capture, toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={({ gl }) => (gl.debug.checkShaderErrors = import.meta.env.DEV)}
        style={{ touchAction: 'pan-y' }}
      >
        <Suspense fallback={null}>
          <ProductLighting preset={lighting} shadows={!lite} />
          <Shrink explode={explode}>
            <Warmup key={slug} effects={!lite} onReady={onReady}><Product slug={slug} explode={explode} pins={pins} {...product} /></Warmup>
          </Shrink>
          {!lite && !explode && <ContactShadows position-y={-2.35} opacity={0.6} scale={11} blur={2.6} far={4.5} resolution={512} color="#000000" />}
        </Suspense>
        <Controls api={api} wheelZoom={wheelZoom} spin={spin} />
        {!lite && <Effects bloom={lighting === 'neon' ? 0.8 : 0.45} />}
      </Canvas>
      {product.labels && <ExplodedLabels pins={pins} onSelect={product.onSelect} />}
      {product.hotspots && !explode && <ProductHotspots slug={slug} pins={pins} />}
    </div>
  )
}
