import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing'
import { useThree } from '@react-three/fiber'
import { ThreeCanvas } from '@remotion/three'
import { ToneMappingMode } from 'postprocessing'
import React, { useLayoutEffect, useMemo } from 'react'
import { useCurrentFrame } from 'remotion'
import * as THREE from 'three'
// The site's own headphone, copied unchanged apart from one frame-exact colour blend.
import { HeadphoneModel } from '../site/three/HeadphoneModel'
import { createMaterials } from '../site/three/ProductMaterials'
import { look, onStage, pose, PX } from './stage'

/** A studio of soft boxes rebuilt for every frame, so reflections travel as the lights move. */
function useStudio() {
  const gl = useThree((s) => s.gl)
  return useMemo(() => {
    const scene = new THREE.Scene()
    scene.background = new THREE.Color('#010102')
    const box = (w: number, h: number, color: string, at: [number, number, number]) => {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }))
      m.position.set(...at)
      m.lookAt(0, 0, 0)
      scene.add(m)
      return (level: number) => (m.material as THREE.MeshBasicMaterial).color.set(color).multiplyScalar(level)
    }
    const top = box(9, 2.4, '#ffffff', [0, 7, 1])
    const key = box(3.2, 6, '#f4f6ff', [5, 2.5, 6])
    const left = box(1.2, 7, '#ffffff', [-6, 1, 4.5])
    const fill = box(14, 8, '#c9cfe0', [0, -1, 9])
    const sides = [1, -1].map((x) => box(5, 5, '#ffffff', [x * 9, 2.5, 1.5]))
    const violet = box(2, 8, '#8b5cf6', [-7, 0, -4])
    const rim = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 9), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }))
    scene.add(rim)
    const pmrem = new THREE.PMREMGenerator(gl)
    let last: THREE.WebGLRenderTarget | null = null
    return (p: ReturnType<typeof pose>) => {
      top(8 * p.soft)
      key(3.8 * p.soft)
      left(2.6 * p.soft)
      fill(0.5 * p.soft)
      sides.forEach((s) => s(0.95 * p.soft))
      violet(p.violet)
      const a = p.sweep
      rim.position.set(Math.cos(a) * 8, 1, -Math.abs(Math.sin(a)) * 7 - 1.5)
      rim.lookAt(0, 0, 0)
      ;(rim.material as THREE.MeshBasicMaterial).color.set('#00f5d4').multiplyScalar(p.cyan)
      const next = pmrem.fromScene(scene, 0, 0.1, 100)
      last?.dispose()
      last = next
      return next.texture
    }
  }, [gl])
}

const Product: React.FC = () => {
  const f = useCurrentFrame()
  const p = pose(f)
  const scene = useThree((s) => s.scene)
  const studio = useStudio()
  const materials = useMemo(() => createMaterials({}), [])
  const state = useMemo(() => ({ explode: 0 }), [])
  state.explode = p.e
  useLayoutEffect(() => {
    if (!onStage(f)) return
    scene.environment = studio(p)
    const l = look(f)
    materials.mix(l.from, l.to, l.t, { glow: p.glow })
  })
  return (
    <>
      <directionalLight position={[3.5, 6, 5]} intensity={1.7 * p.soft} castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-5, 5, 5, -5, 0.1, 22]} />
      </directionalLight>
      <group visible={onStage(f)} position={[p.x / PX, p.y / PX, 0]} rotation={[p.rx, p.ry, p.rz]} scale={p.s}>
        <group position-y={-0.82}>
          <HeadphoneModel variant="x1" materials={materials} state={state} seg={144} />
        </group>
      </group>
    </>
  )
}

export const ProductScene: React.FC<{ width?: number; height?: number }> = ({ width = 1080, height = 1920 }) => {
  const active = onStage(useCurrentFrame())
  return (
  <ThreeCanvas width={width} height={height} shadows="percentage" camera={{ position: [0, 0, 11], fov: 30, near: 0.5, far: 40 }} gl={{ alpha: true, antialias: false, preserveDrawingBuffer: true }} style={{ position: 'absolute', inset: 0 }}>
    <Product />
    <EffectComposer multisampling={4} enabled={active}>
      <Bloom mipmapBlur luminanceThreshold={1.05} luminanceSmoothing={0.15} intensity={0.6} radius={0.6} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  </ThreeCanvas>
  )
}
