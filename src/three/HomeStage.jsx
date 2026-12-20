import { Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { AdaptiveDpr, PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import { useStageVisibility } from '../hooks/useStageSection'
import { useConfiguration } from '../store/configurationStore'
import { useLoad } from '../store/uiStore'
import { lowPower } from '../utils/device'
import { CameraController } from './CameraController'
import { Effects } from './Effects'
import { ExplodedLabels, ExplodedTracker } from './ExplodedView'
import { HeadphoneModel } from './HeadphoneModel'
import { ProductLighting } from './ProductLighting'
import { createMaterials } from './ProductMaterials'
import { stage } from './stage'
import { Warmup } from './Warmup'

const firstFrame = () => useLoad.getState().set({ frame: 1 })

/** Reading link status stalls the page while shaders compile, so production skips it. */
const prepare = ({ gl }) => {
  gl.setClearColor(0x000000, 0)
  gl.debug.checkShaderErrors = import.meta.env.DEV
}

const getSelected = () => stage.selected

function Product({ lite, pins }) {
  const { color, finish, cushion } = useConfiguration()
  const materials = useMemo(() => createMaterials({ color, finish, cushion }), []) // eslint-disable-line
  const state = useRef({ explode: 0 }).current
  useEffect(() => materials.set({ color, finish, cushion }), [materials, color, finish, cushion])
  useEffect(() => () => materials.dispose(), [materials])
  useFrame((_, dt) => {
    const selected = state.explode > 0.4 ? stage.selected : null
    if (selected !== materials.state.selected) materials.set({ selected })
    materials.update(dt)
  })
  return (
    <CameraController modelState={state}>
      <group position-y={-0.82}>
        <HeadphoneModel variant="x1" materials={materials} state={state} seg={lite ? 56 : 112} />
        <ExplodedTracker state={state} pins={pins} getSelected={getSelected} />
      </group>
    </CameraController>
  )
}

export default function HomeStage() {
  const lite = useMemo(lowPower, [])
  const pins = useRef({}).current
  const [effects, setEffects] = useState(!lite)
  const drawn = useLoad((s) => s.frame)
  const visible = useStageVisibility((s) => s.visible)
  const any = Object.values(visible).some(Boolean)
  const lighting = useConfiguration((s) => s.lighting)
  const preset = visible.configurator && !visible.anatomy && !visible.final ? lighting : 'hero'

  useEffect(() => {
    const move = (e) => {
      if (e.pointerType !== 'mouse') return
      stage.pointer.x = (e.clientX / innerWidth) * 2 - 1
      stage.pointer.y = (e.clientY / innerHeight) * 2 - 1
    }
    addEventListener('pointermove', move, { passive: true })
    return () => removeEventListener('pointermove', move)
  }, [])

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[1] h-[100lvh] transition-opacity duration-700" aria-hidden="true" style={{ visibility: any ? 'visible' : 'hidden', opacity: drawn }}>
      <Canvas
        frameloop={any ? 'always' : 'never'}
        dpr={lite ? [1, 1.5] : [1, 1.75]}
        shadows={lite ? false : 'percentage'}
        camera={{ position: [0, 0, 11], fov: 30, near: 0.5, far: 40 }}
        gl={{ alpha: true, antialias: !effects, powerPreference: 'high-performance', toneMapping: THREE.ACESFilmicToneMapping }}
        onCreated={prepare}
      >
        <PerformanceMonitor onDecline={() => setEffects(false)} flipflops={1} bounds={() => [32, 58]}>
          <Suspense fallback={null}>
            <ProductLighting preset={preset} shadows={!lite} resolution={lite ? 128 : 256} />
            <Warmup effects={effects} onReady={firstFrame}><Product lite={lite} pins={pins} /></Warmup>
          </Suspense>
          {effects && <Effects />}
        </PerformanceMonitor>
        <AdaptiveDpr />
      </Canvas>
      <ExplodedLabels pins={pins} />
    </div>
  )
}
