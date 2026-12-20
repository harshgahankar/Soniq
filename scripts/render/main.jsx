// Studio used by render-products.mjs: draws one still described by the query string.
import { useEffect, useMemo, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { ProductLighting } from '../../src/three/ProductLighting'
import { createMaterials } from '../../src/three/ProductMaterials'
import { ProductModel } from '../../src/three/ProductModel'
import { PackagingBox } from '../../src/three/AccessoryModels'
import { wordmark } from '../../src/three/textures'

const q = JSON.parse(decodeURIComponent(location.hash.slice(1)) || '{}')

function Ready() {
  const n = useRef(0)
  useFrame(() => { if (++n.current === 12) window.__ready = true })
  return null
}

function Item({ slug, color = 'obsidian', position, rotation, scale, explode = 0, finish = 'matte' }) {
  const m = useMemo(() => createMaterials({ color, finish }), [])
  return (
    <group position={position} scale={scale}><group rotation={rotation}>
      {slug === 'box' ? <PackagingBox materials={m} mark={wordmark()} /> : <ProductModel slug={slug} materials={m} state={{ explode }} seg={160} />}
    </group></group>
  )
}

function Cam() {
  const { camera } = useThree()
  useEffect(() => { camera.lookAt(...(q.target ?? [0, 0, 0])) }, [])
  return null
}

createRoot(document.getElementById('root')).render(
  <Canvas shadows="soft" dpr={1} gl={{ alpha: true, antialias: true, preserveDrawingBuffer: true, toneMapping: THREE.ACESFilmicToneMapping }} camera={{ position: q.camera ?? [0, 0, 11], fov: q.fov ?? 30 }}>
    {q.background && <color attach="background" args={[q.background]} />}
    {q.fog && <fog attach="fog" args={q.fog} />}
    <ProductLighting preset={q.light ?? 'studio'} resolution={512} />
    {q.items.map((it, i) => <Item key={i} {...it} />)}
    {q.floor != null && (
      <mesh rotation-x={-Math.PI / 2} position-y={q.floor} receiveShadow>
        <planeGeometry args={[80, 80]} />
        <meshStandardMaterial color={q.floorColor ?? '#08080a'} roughness={0.38} metalness={0.6} />
      </mesh>
    )}
    {q.shadow != null && <ContactShadows position-y={q.shadow} opacity={0.75} scale={12} blur={2.4} far={5} resolution={1024} frames={1} />}
    <Cam />
    <Ready />
  </Canvas>,
)
