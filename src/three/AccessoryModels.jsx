import { useMemo } from 'react'
import * as THREE from 'three'
import { SYMBOL_BARS, SYMBOL_ROW } from '../data/brand'
import { fillet, loft, squircle } from './geometry'

const V = (...p) => new THREE.Vector3(...p)

/** The S symbol standing on a surface facing +Z. */
function Mark({ material, size = 0.4, ...props }) {
  const k = size / 64
  return (
    <group {...props}>
      {SYMBOL_BARS.map(([x, w], i) => (
        <mesh key={i} position={[(x + w / 2 - 32) * k, (32 - SYMBOL_ROW(i) - 3.5) * k, 0]} rotation-z={Math.PI / 2} scale={[1, 1, 0.3]} material={material}>
          <capsuleGeometry args={[3.5 * k, (w - 7) * k, 6, 12]} />
        </mesh>
      ))}
    </group>
  )
}

function Bud({ m, side = 1, ...props }) {
  const g = useMemo(() => {
    const L = (p, o) => loft(fillet(p, o?.fillet ?? 0.04), { seg: 72, ...o })
    return {
      // X is the axis from the ear (-) to the outside (+).
      body: L([[-0.3, 0.12], [-0.22, 0.28, 0.1], [0, 0.42, 0.16], [0.2, 0.43, 0.1], [0.3, 0.36]], { az: 0.94, ay: 1.06, n: 2.2 }),
      face: L([[0.28, 0.365], [0.32, 0.355], [0.335, 0.32], [0.325, 0.1], [0.322, 0]], { az: 0.94, ay: 1.06, n: 2.2, tile: [1, 14], fillet: 0.012 }),
      light: L([[0.296, 0.375], [0.3, 0.372], [0.302, 0.362]], { az: 0.94, ay: 1.06, n: 2.2, fillet: 0 }),
      nozzle: L([[0, 0.15], [-0.2, 0.13], [-0.24, 0.12]], { seg: 40 }),
      tip: L([[-0.1, 0.17], [-0.13, 0.25, 0.03], [-0.2, 0.245], [-0.34, 0.17, 0.08], [-0.37, 0.1, 0.02], [-0.33, 0.085], [-0.2, 0.08]], { seg: 56, az: 0.92, ay: 1.06 }),
      stem: squircle(0.15, 0.42, 0.14, { n: 3, seg: 48, rows: 28 }),
    }
  }, [])
  return (
    <group {...props}>
      <mesh geometry={g.body} material={m.get('shell', 'shell')} castShadow receiveShadow />
      <mesh geometry={g.face} material={m.get('metal', 'shell')} castShadow />
      <mesh geometry={g.light} material={m.get('ring', 'shell')} />
      <mesh geometry={g.stem} position={[0.14, -0.42, 0.06]} rotation={[0.16, 0, 0.1]} material={m.get('shell', 'shell')} castShadow receiveShadow />
      <mesh position={[0.18, -0.83, -0.01]} rotation={[0.16, 0, 0.1]} material={m.get('trim', 'housing')}>
        <capsuleGeometry args={[0.035, 0.06, 6, 16]} />
      </mesh>
      <group position={[-0.16, 0.05, 0.04]} rotation={[0, 0.35, -0.18]}>
        <mesh geometry={g.nozzle} material={m.get('trim', 'housing')} />
        <mesh geometry={g.tip} position-x={-0.08} material={m.get('soft', 'cushion')} castShadow />
        <mesh position-x={-0.405} rotation-y={Math.PI / 2} material={m.get('grille', 'housing')}><circleGeometry args={[0.085, 24]} /></mesh>
      </group>
      <Mark material={m.get('mark', 'shell')} size={0.26} position={[0.33, 0, 0]} rotation-y={Math.PI / 2} scale-x={side} />
    </group>
  )
}

/** SONIQ Air: open charging case with both earbuds lifted clear. */
export function Earbuds({ materials: m, ...props }) {
  const g = useMemo(
    () => ({
      base: squircle(1.25, 0.82, 0.62, { n: 3, from: -1, to: 0.12, seg: 96, rows: 44 }),
      lid: squircle(1.25, 0.72, 0.62, { n: 3, from: 0.02, to: 1, seg: 96, rows: 36 }),
      lidIn: squircle(1.17, 0.62, 0.55, { n: 3, from: 0.02, to: 1, seg: 72, rows: 24 }),
      deck: squircle(1.19, 0.06, 0.57, { n: 4, seg: 72, rows: 12 }),
      well: squircle(0.4, 0.05, 0.36, { n: 2.4, seg: 48, rows: 10 }),
      rim: new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3(
          Array.from({ length: 80 }, (_, i) => {
            const a = (i / 80) * Math.PI * 2
            const r = Math.pow(Math.pow(Math.abs(Math.cos(a) / 1.235), 3) + Math.pow(Math.abs(Math.sin(a) / 0.612), 3), -1 / 3)
            return V(Math.cos(a) * r, 0, Math.sin(a) * r)
          }),
          true,
        ), 160, 0.018, 8, true),
    }),
    [],
  )
  return (
    <group dispose={null} {...props}>
      <group position-y={-0.75}>
        <mesh geometry={g.base} material={m.get('shell', 'shell')} castShadow receiveShadow />
        <mesh geometry={g.rim} position-y={0.14} material={m.get('trim', 'shell')} />
        <mesh geometry={g.deck} position-y={0.1} material={m.get('dark', 'housing')} receiveShadow />
        {[-0.52, 0.52].map((x) => <mesh key={x} geometry={g.well} position={[x, 0.135, 0.02]} material={m.get('cloth', 'housing')} />)}
        <mesh position={[0, -0.26, 0.602]} material={m.get('ring', 'shell')} rotation-z={Math.PI / 2}><capsuleGeometry args={[0.014, 0.11, 6, 12]} /></mesh>
        <group position={[0, 0.16, -0.56]} rotation-x={-1.28}>
          <group position={[0, 0, 0.56]}>
            <mesh geometry={g.lid} material={m.get('shell', 'shell')} castShadow receiveShadow />
            <mesh geometry={g.lidIn} material={m.get('dark', 'housing')} />
            <mesh geometry={g.rim} position-y={0.02} material={m.get('trim', 'shell')} />
          </group>
        </group>
      </group>
      <Bud m={m} side={1} position={[0.74, 0.72, 0.5]} rotation={[0.1, -0.75, -0.12]} scale={0.92} />
      <group scale-x={-1}><Bud m={m} side={-1} position={[0.74, 0.98, 0.32]} rotation={[0.05, -0.75, -0.2]} scale={0.92} /></group>
    </group>
  )
}

export function CarryingCase({ materials: m, ...props }) {
  const g = useMemo(() => {
    const foot = { az: 1.5, ay: 1.72, n: 2.7, seg: 112 }
    return {
      shell: loft(fillet([[0.03, 1], [0.2, 1, 0.1], [0.42, 0.9, 0.2], [0.56, 0.6, 0.3], [0.6, 0]], 0.02, 8), { ...foot, tile: [14, 9] }),
      lip: loft(fillet([[-0.035, 0.985], [-0.03, 1.02], [0.03, 1.02], [0.035, 0.985]], 0.01), foot),
      zip: loft(fillet([[-0.012, 1.015], [-0.01, 1.032], [0.01, 1.032], [0.012, 1.015]], 0.004), foot),
      ridge: loft(fillet([[0.53, 0.74], [0.55, 0.72], [0.555, 0.7]], 0), foot),
      loop: new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0, 0), V(0.1, 0.35, 0.05), V(0.05, 0.85, 0.12), V(-0.12, 0.9, 0.1), V(-0.14, 0.4, 0.02), V(0, 0.02, 0)]), 64, 0.04, 10),
      tab: squircle(0.06, 0.16, 0.02, { n: 4, seg: 24, rows: 12 }),
    }
  }, [])
  return (
    <group dispose={null} {...props}>
      <group rotation-y={-Math.PI / 2}>
        {[1, -1].map((s) => (
          <group key={s} scale-x={s}>
            <mesh geometry={g.shell} material={m.get('strap', 'cushion')} castShadow receiveShadow />
            <mesh geometry={g.ridge} material={m.get('metal', 'shell')} />
          </group>
        ))}
        <mesh geometry={g.lip} material={m.get('dark', 'housing')} />
        <mesh geometry={g.zip} material={m.get('steel', 'housing')} />
      </group>
      <Mark material={m.get('mark', 'shell')} size={0.66} position={[0, 0, 0.6]} />
      <group position={[1.24, 1.33, 0]} rotation-z={-0.5}>
        <mesh geometry={g.tab} position={[0.02, 0.12, 0]} material={m.get('trim', 'shell')} castShadow />
        <mesh geometry={g.loop} position-y={0.2} material={m.get('soft', 'cushion')} castShadow />
      </group>
    </group>
  )
}

export function ChargingCable({ materials: m, ...props }) {
  const g = useMemo(() => {
    const pts = []
    for (let i = 0; i <= 190; i++) {
      const a = (i / 190) * Math.PI * 2 * 3.6 + 0.4
      const r = 1.28 + 0.07 * Math.sin(i * 0.11)
      pts.push(V(Math.cos(a) * r, Math.sin(a) * r, -0.22 + (i / 190) * 0.44 + 0.04 * Math.sin(a * 3)))
    }
    const first = pts[0]
    const last = pts.at(-1)
    const path = [V(first.x + 0.3, first.y - 1.35, -0.16), V(first.x + 0.28, first.y - 0.9, -0.18), V(first.x + 0.14, first.y - 0.45, -0.22), ...pts, V(last.x + 0.25, last.y - 0.4, 0.3), V(last.x + 0.62, last.y - 0.85, 0.34), V(last.x + 0.72, last.y - 1.25, 0.34)]
    const curve = new THREE.CatmullRomCurve3(path)
    const tube = new THREE.TubeGeometry(curve, 900, 0.052, 12)
    const uv = tube.attributes.uv
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 170, uv.getY(i) * 2)
    return { tube, ends: [path[0], path.at(-1)], shell: squircle(0.12, 0.26, 0.075, { n: 4.5, seg: 48, rows: 28 }), plug: squircle(0.085, 0.13, 0.034, { n: 3.4, seg: 36, rows: 16 }), tie: new THREE.TorusGeometry(0.2, 0.05, 12, 40) }
  }, [])
  return (
    <group dispose={null} {...props}>
      <mesh geometry={g.tube} material={m.get('strapKnit', 'cushion')} castShadow receiveShadow />
      {g.ends.map((p, i) => (
        <group key={i} position={p} rotation-z={i ? 0.12 : -0.03}>
          <mesh position-y={-0.2} geometry={g.shell} material={m.get('metal', 'shell')} castShadow />
          <mesh position-y={-0.5} geometry={g.plug} material={m.get('steel', 'housing')} castShadow />
          <Mark material={m.get('mark', 'shell')} size={0.12} position={[0, -0.2, 0.076]} />
        </group>
      ))}
      <mesh geometry={g.tie} position={[-1.2, 0.42, 0]} rotation={[Math.PI / 2, 0.36, 0]} scale={[1, 1.5, 2]} material={m.get('soft', 'cushion')} castShadow />
    </group>
  )
}

export function HeadphoneStand({ materials: m, ...props }) {
  const g = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([V(0, -1.72, -0.34), V(0, -1.1, -0.42), V(0, -0.1, -0.44), V(0, 0.85, -0.34), V(0, 1.36, -0.05), V(0, 1.5, 0.3)])
    const shape = new THREE.Shape()
    const w = 0.17
    const h = 0.05
    shape.moveTo(-h, -w + h)
    shape.absarc(0, -w + h, h, Math.PI, 0, false)
    shape.lineTo(h, w - h)
    shape.absarc(0, w - h, h, 0, Math.PI, false)
    return {
      arm: new THREE.ExtrudeGeometry(shape, { steps: 120, extrudePath: curve, curveSegments: 10 }),
      base: loft(fillet([[0.02, 0], [0.02, 0.92], [0.06, 1.0], [0.12, 1.0], [0.16, 0.95], [0.17, 0.3], [0.17, 0]], 0.025), { seg: 112, tile: [1, 10] }),
      pad: loft(fillet([[0, 0], [0, 0.96], [0.02, 0.97], [0.03, 0.9]], 0.01), { seg: 96 }),
      groove: loft([[0.168, 0.8], [0.173, 0.795], [0.168, 0.79]], { seg: 112 }),
      saddle: loft(fillet([[0, 0], [0, 0.94], [0.07, 1, 0.06], [0.17, 0.92, 0.12], [0.235, 0.4, 0.3], [0.24, 0]], 0.03, 10), { az: 0.42, ay: 0.54, n: 2.5, seg: 112 }),
      top: loft(fillet([[-0.06, 0], [-0.05, 0.6], [0, 1.02], [0.05, 1.02], [0.05, 0.9]], 0.02), { az: 0.42, ay: 0.54, n: 2.5, seg: 112, tile: [1, 10] }),
    }
  }, [])
  return (
    <group dispose={null} {...props}>
      <group position-y={-1.9} rotation-z={Math.PI / 2}>
        <mesh geometry={g.base} material={m.get('metal', 'shell')} castShadow receiveShadow />
        <mesh geometry={g.pad} material={m.get('cloth', 'housing')} />
        <mesh geometry={g.groove} material={m.get('ring', 'shell')} />
      </group>
      <mesh geometry={g.arm} material={m.get('metal', 'shell')} castShadow receiveShadow />
      <group position={[0, 1.46, 0.12]} rotation-x={0.08}>
        <mesh geometry={g.top} rotation-z={Math.PI / 2} material={m.get('trim', 'shell')} castShadow />
        <mesh geometry={g.saddle} rotation-z={Math.PI / 2} position-y={0.05} material={m.get('strap', 'cushion')} castShadow receiveShadow />
      </group>
      <Mark material={m.get('mark', 'shell')} size={0.26} position={[0, -1.725, 0.55]} rotation-x={-Math.PI / 2} />
    </group>
  )
}

/** Retail box used in editorial stills. */
export function PackagingBox({ materials: m, mark, ...props }) {
  return (
    <group dispose={null} {...props}>
      <mesh material={m.get('dark', 'housing')} castShadow receiveShadow><boxGeometry args={[2.9, 3.4, 1.15]} /></mesh>
      <mesh position-y={-1.32} material={m.get('ring', 'shell')}><boxGeometry args={[2.906, 0.02, 1.156]} /></mesh>
      <Mark material={m.get('mark', 'shell')} size={0.9} position={[0, 0.25, 0.58]} />
      <mesh position={[0, -1.52, 0.579]}><planeGeometry args={[0.95, 0.182]} /><meshBasicMaterial map={mark} transparent /></mesh>
    </group>
  )
}
