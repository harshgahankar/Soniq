import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { SYMBOL_BARS, SYMBOL_ROW } from '../data/brand'
import { archFrame, fillet, loft, squircle, strip, superR, sweep } from './geometry'
import { wordmark } from './textures'

const STYLES = {
  x1: { az: 0.95, ay: 1.14, n: 2.35, face: 'ring', band: 'solid', shell: 'shell' },
  'x1-pro': { az: 1.0, ay: 1.16, n: 2.9, face: 'ridge', band: 'solid', shell: 'metal' },
  studio: { az: 1.05, ay: 1.05, n: 2, face: 'grille', band: 'rods', shell: 'shell' },
}

const HALF_WIDTH = 1.58
const TILT = -0.075
const cache = new Map()
const lerp = THREE.MathUtils.lerp
const smooth = THREE.MathUtils.smoothstep

const scaleUV = (g, k) => {
  const uv = g.attributes.uv
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * k, uv.getY(i) * k)
  return g
}

function buildGeometry(key, seg) {
  const id = `${key}:${seg}`
  if (cache.has(id)) return cache.get(id)
  const s = STYLES[key]
  const foot = { az: s.az, ay: s.ay, n: s.n, seg }
  const L = (pts, opt = {}) => loft(fillet(pts, opt.fillet ?? 0.02), { ...foot, ...opt })
  const C = (pts, opt = {}) => L(pts, { az: 1, ay: 1, n: 2, ...opt })
  const yTop = s.ay * 1.1

  // Headband arch, right to left.
  const H = 1.62
  const arch = archFrame((t) => {
    const a = Math.PI * t
    const r = superR(a, HALF_WIDTH, H, 2.3)
    return [Math.cos(a) * r, yTop + Math.sin(a) * r]
  })
  // Yoke, front pivot over the top to the rear pivot.
  const yoke = (t) => {
    const at = (u) => {
      const a = lerp(-0.1, Math.PI + 0.1, u)
      const r = superR(a, s.az * 1.11, s.ay * 1.1, s.n)
      return [Math.sin(a) * r, Math.cos(a) * r]
    }
    const [y, z] = at(t)
    const [y0, z0] = at(t - 1e-3)
    const [y1, z1] = at(t + 1e-3)
    const l = Math.hypot(y1 - y0, z1 - z0)
    return { p: [0, y, z], n: [0, -(z1 - z0) / l, (y1 - y0) / l], b: [1, 0, 0] }
  }

  const g = {
    housing: L([[-0.2, 0.95], [-0.2, 1.0], [0.02, 1.015, 0.08], [0.1, 1.0], [0.1, 0.96], [0.03, 0.94], [0.03, 0]]),
    trim: L([[0.095, 0.97], [0.095, 1.012], [0.135, 1.012], [0.135, 0.97]], { fillet: 0.01 }),
    board: C([[0.035, 0.82], [0.065, 0.82], [0.065, 0.46], [0.035, 0.46]], { fillet: 0.005 }),
    trace: [0.52, 0.58, 0.7, 0.76].map((r) => C([[0.066, r - 0.006], [0.07, r], [0.066, r + 0.006]], { fillet: 0 })),
    cell: squircle(0.07, 0.34, 0.26, { n: 6, seg: 48, rows: 24 }),
    baffle: L([[-0.2, 0.96], [-0.24, 0.93], [-0.24, 0.62], [-0.18, 0.6]], { tile: [10, 4] }),
    basket: C([[-0.21, 0.66], [-0.14, 0.64], [-0.08, 0.5], [0.0, 0.42], [0.0, 0.34]]),
    magnet: C([[-0.04, 0.37], [0.14, 0.37, 0.03], [0.14, 0.29], [0.11, 0.27], [0.11, 0.12], [0.15, 0.1], [0.15, 0]]),
    coil: C([[-0.02, 0.43], [0.05, 0.43], [0.05, 0.37], [-0.02, 0.37]], { closed: true }),
    cone: C([[-0.2, 0.6], [-0.25, 0.57, 0.03], [-0.27, 0.52, 0.04], [-0.23, 0.47, 0.02], [-0.16, 0.24], [-0.17, 0.2], [-0.25, 0.12, 0.08], [-0.265, 0]], { tile: [10, 5] }),
    pad: loft(
      Array.from({ length: 40 }, (_, i) => {
        const a = (i / 40) * Math.PI * 2
        const r = superR(a, 0.25, 0.23, 2.5)
        return [-0.475 + Math.cos(a) * r, 0.785 + Math.sin(a) * r * (1 - 0.12 * Math.max(0, -Math.cos(a)))]
      }),
      { ...foot, closed: true, tile: [7, 1.6] },
    ),
    seam: L([[-0.25, 0.985], [-0.235, 1.005], [-0.215, 1.005], [-0.2, 0.985]], { fillet: 0.008 }),
    cloth: L([[-0.33, 0.66], [-0.36, 0.5], [-0.365, 0]], { tile: [14, 10] }),
    yoke: sweep(yoke, (t) => [0.034, 0.075 + 0.05 * Math.pow(Math.abs(t - 0.5) * 2, 6) + 0.03 * Math.exp(-Math.pow((t - 0.5) * 9, 2))], { steps: seg, n: 5, tile: [1, 2] }),
    button: squircle(0.045, 0.03, 0.13, { n: 4, seg: 32, rows: 16 }),
    port: squircle(0.045, 0.02, 0.1, { n: 3, seg: 32, rows: 12 }),
    pill: squircle(0.02, 0.012, 0.055, { n: 2.4, seg: 20, rows: 10 }),
  }

  if (s.face === 'ring') {
    g.shell = L([[0.14, 1.0], [0.2, 1.005, 0.06], [0.33, 0.965, 0.12], [0.43, 0.83, 0.1], [0.465, 0.685], [0.43, 0.672], [0.43, 0.64]])
    g.light = L([[0.42, 0.676], [0.448, 0.67], [0.455, 0.655], [0.448, 0.64], [0.42, 0.634]], { fillet: 0 })
    g.plate = L([[0.42, 0.632], [0.47, 0.628], [0.478, 0.6], [0.462, 0.3, 0.2], [0.455, 0]], { tile: [1, 14] })
  } else if (s.face === 'ridge') {
    const ridges = []
    for (let i = 0; i < 6; i++) {
      const r = 0.9 - i * 0.062
      const x = 0.3 + i * 0.022
      ridges.push([x, r, 0.006], [x + 0.032, r - 0.012, 0.01], [x + 0.034, r - 0.044, 0.01], [x + 0.008, r - 0.052, 0.006])
    }
    g.shell = L([[0.14, 1.0], [0.24, 1.0, 0.06], [0.28, 0.95, 0.04], ...ridges, [0.44, 0.52]], { tile: [1, 10] })
    g.light = L([[0.42, 0.526], [0.452, 0.522], [0.458, 0.514], [0.452, 0.506], [0.42, 0.504]], { fillet: 0 })
    g.plate = L([[0.42, 0.505], [0.475, 0.5], [0.485, 0.47], [0.475, 0]], { tile: [1, 14] })
  } else {
    g.shell = L([[0.14, 1.0], [0.24, 1.0, 0.06], [0.36, 0.9, 0.06], [0.4, 0.84], [0.4, 0.8], [0.34, 0.78]])
    g.light = null
    g.plate = C([[0.38, 0.8], [0.415, 0.785], [0.415, 0.76], [0.36, 0.755]], { fillet: 0.008 })
    g.hub = C([[0.36, 0.3], [0.42, 0.29], [0.43, 0.26], [0.42, 0]])
    g.mesh = scaleUV(new THREE.CircleGeometry(0.82, 64), 7)
    g.spokes = squircle(0.014, 0.25, 0.018, { n: 6, seg: 16, rows: 8 })
  }

  if (s.band === 'solid') {
    const w = (t) => Math.sin(Math.PI * t)
    g.slider = sweep(arch, () => [0.028, 0.115], { t0: -0.005, t1: 0.32, steps: 40, n: 6, tile: [1, 3] })
    g.band = sweep(arch, (t) => [lerp(0.06, 0.075, w(t)), lerp(0.16, 0.36, smooth(w(t), 0.25, 1))], { t0: 0.115, t1: 0.885, steps: seg, n: 4.5, tile: [4, 30] })
    g.collar = sweep(arch, () => [0.07, 0.175], { t0: 0.102, t1: 0.132, steps: 6, n: 4.5, tile: [1, 2] })
    g.rest = sweep(
      arch,
      (t) => [0.085 * smooth(Math.min(t - 0.2, 0.8 - t), -0.02, 0.06) * (0.93 + 0.07 * Math.pow(Math.abs(Math.sin(((t - 0.2) / 0.6) * Math.PI * 6)), 0.5)) + 0.02, lerp(0.17, 0.335, smooth(w(t), 0.5, 1))],
      { t0: 0.2, t1: 0.8, steps: seg * 2, n: 2.8, offset: () => -0.115, tile: [3, 14] },
    )
    g.print = strip(arch, 0.165, 0.265, 0.05, 0.066)
  } else {
    const rod = (z) => (t) => {
      const f = arch(t)
      return { ...f, p: [f.p[0], f.p[1], z * (0.45 + 0.55 * smooth(Math.sin(Math.PI * t), 0, 0.5))] }
    }
    g.rods = [0.26, -0.26].map((z) => sweep(rod(z), () => [0.034, 0.034], { t0: 0.02, t1: 0.98, steps: seg, n: 2, seg: 16 }))
    g.slider = sweep(arch, () => [0.05, 0.17], { t0: -0.005, t1: 0.13, steps: 16, n: 5, tile: [1, 3] })
    const low = archFrame((t) => {
      const a = Math.PI * t
      const r = superR(a, HALF_WIDTH * 0.95, H * 0.8, 2.3)
      return [Math.cos(a) * r, yTop + 0.04 + Math.sin(a) * r]
    })
    g.rest = sweep(low, (t) => [0.04, lerp(0.14, 0.4, smooth(Math.sin(Math.PI * t), 0.2, 0.9))], { t0: 0.1, t1: 0.9, steps: seg, n: 4, tile: [3, 14] })
    g.band = null
    g.print = strip(arch, 0.02, 0.115, 0.048, 0.052)
  }
  cache.set(id, g)
  return g
}

/** Places children on the cup rim at angle t with local +Y pointing outwards. */
function OnRim({ t, style, x = 0, r = 1.0, children }) {
  const R = superR(t, style.az, style.ay, style.n) * r
  return (
    <group position={[x, Math.sin(t) * R, Math.cos(t) * R]} rotation-x={Math.PI / 2 - t}>
      {children}
    </group>
  )
}

function Symbol3D({ material, side, x, size = 0.5 }) {
  const k = size / 64
  return SYMBOL_BARS.map(([bx, w], i) => (
    <mesh key={i} position={[x, (32 - SYMBOL_ROW(i) - 3.5) * k, -side * (bx + w / 2 - 32) * k]} rotation-x={Math.PI / 2} scale={[0.35, 1, 1]} material={material}>
      <capsuleGeometry args={[3.5 * k, (w - 7) * k, 6, 12]} />
    </mesh>
  ))
}

const CHIPS = [
  [0.4, 0.14, 0.11], [1.15, 0.1, 0.08], [2.0, 0.12, 0.16], [2.7, 0.08, 0.08],
  [3.5, 0.15, 0.1], [4.3, 0.09, 0.12], [5.1, 0.12, 0.09], [5.8, 0.07, 0.07],
]

function Cup({ g, s, m, side, parts, detail }) {
  const M = (role, comp) => m.get(role, comp)
  return (
    <group position-x={side * HALF_WIDTH} scale-x={side} rotation-z={side * TILT}>
      <group ref={(o) => (parts[`shell${side}`] = o)}>
        <mesh geometry={g.shell} material={M(s.shell, 'shell')} castShadow receiveShadow />
        {g.light && <mesh geometry={g.light} material={M('ring', 'shell')} />}
        <mesh geometry={g.plate} material={M('metal', 'shell')} castShadow receiveShadow />
        {g.mesh && (
          <>
            <mesh geometry={g.mesh} material={M('grille', 'shell')} position-x={0.37} rotation-y={Math.PI / 2} />
            <mesh geometry={g.mesh} material={M('dark', 'shell')} position-x={0.22} rotation-y={Math.PI / 2} />
            <mesh geometry={g.hub} material={M('metal', 'shell')} castShadow />
            {[0, 1, 2].map((i) => (
              <group key={i} rotation-x={(i * Math.PI * 2) / 3}>
                <mesh geometry={g.spokes} position={[0.385, 0.53, 0]} material={M('metal', 'shell')} castShadow />
              </group>
            ))}
          </>
        )}
        <Symbol3D material={M('mark', 'shell')} side={side} x={s.face === 'ring' ? 0.462 : s.face === 'ridge' ? 0.482 : 0.428} size={s.face === 'grille' ? 0.3 : 0.46} />
      </group>

      <group ref={(o) => (parts[`housing${side}`] = o)}>
        <mesh geometry={g.housing} material={M('dark', 'housing')} castShadow receiveShadow />
        <mesh geometry={g.trim} material={M('trim', 'housing')} />
        {detail && (
          <>
            <mesh geometry={g.board} material={M('board', 'housing')} />
            {g.trace.map((t, i) => <mesh key={i} geometry={t} material={M('copper', 'housing')} />)}
            {CHIPS.map(([a, w, h], i) => (
              <mesh key={i} position={[0.085, Math.sin(a) * 0.64, Math.cos(a) * 0.64]} rotation-x={-a} material={M(i % 3 ? 'dark' : 'steel', 'housing')}>
                <boxGeometry args={[0.045, w, h]} />
              </mesh>
            ))}
            <mesh geometry={g.cell} position-x={0.06} material={M('cell', 'housing')} />
          </>
        )}
        {/* Microphone openings */}
        {[0.35, 0.75, 2.4, 2.8].map((t) => (
          <OnRim key={t} t={t} style={s} x={-0.09} r={1.006}><mesh geometry={g.pill} material={M('trim', 'housing')} /></OnRim>
        ))}
        {side === 1 ? (
          <>
            {[2.62, 2.98, 3.34].map((t, i) => (
              <OnRim key={t} t={t + 0.35} style={s} x={-0.06} r={1.012}>
                <mesh geometry={g.button} material={M('metal', 'housing')} scale={i === 1 ? [1, 1, 1.15] : 1} castShadow />
              </OnRim>
            ))}
            <OnRim t={-1.25} style={s} x={-0.06} r={1.004}>
              <mesh geometry={g.port} material={M('trim', 'housing')} scale={[1.18, 0.8, 1.12]} />
              <mesh geometry={g.port} material={M('cloth', 'housing')} position-y={0.006} />
            </OnRim>
          </>
        ) : (
          <OnRim t={-1.35} style={s} x={-0.06} r={1.0}>
            <mesh material={M('trim', 'housing')}><cylinderGeometry args={[0.06, 0.06, 0.04, 28]} /></mesh>
            <mesh material={M('cloth', 'housing')} position-y={0.004}><cylinderGeometry args={[0.042, 0.042, 0.04, 24]} /></mesh>
          </OnRim>
        )}
        {s.face === 'ridge' && side === 1 && (
          <OnRim t={0.95} style={s} x={-0.04} r={1.03}>
            <mesh rotation-z={0} material={M('trim', 'housing')} castShadow><cylinderGeometry args={[0.1, 0.1, 0.1, 36]} /></mesh>
          </OnRim>
        )}
      </group>

      <group ref={(o) => (parts[`driver${side}`] = o)}>
        <mesh geometry={g.baffle} material={M('dark', 'driver')} />
        {detail && (
          <>
            <mesh geometry={g.basket} material={M('steel', 'driver')} castShadow />
            <mesh geometry={g.magnet} material={M('steel', 'driver')} castShadow />
            <mesh geometry={g.coil} material={M('copper', 'driver')} />
            <mesh geometry={g.cone} material={M('diaphragm', 'driver')} />
          </>
        )}
      </group>

      <group ref={(o) => (parts[`cushion${side}`] = o)}>
        <mesh geometry={g.pad} material={M('soft', 'cushion')} castShadow receiveShadow />
        <mesh geometry={g.seam} material={M('dark', 'cushion')} />
        <mesh geometry={g.cloth} material={M('cloth', 'cushion')} />
      </group>
    </group>
  )
}

const OUT = { shell: 1.75, housing: 0.95, driver: 0.2, cushion: -0.5 }

/** Original SONIQ headphone. `state.explode` (0–1) is read every frame, so it can be driven without re-rendering. */
export function HeadphoneModel({ variant = 'x1', materials, state, seg = 96, detail = true, ...props }) {
  const s = STYLES[variant]
  const g = useMemo(() => buildGeometry(variant, seg), [variant, seg])
  const parts = useRef({}).current
  const printMat = useMemo(() => new THREE.MeshBasicMaterial({ map: wordmark(), transparent: true, opacity: 0.62, polygonOffset: true, polygonOffsetFactor: -2, side: THREE.DoubleSide, toneMapped: false }), [])
  const M = (role, comp) => materials.get(role, comp)

  useFrame(() => {
    const e = state?.explode ?? 0
    if (parts.last === e) return
    parts.last = e
    // Outer parts leave first, so the sequence reads as a disassembly.
    const at = (from) => smooth(e, from, from + 0.6)
    for (const side of [1, -1]) {
      parts[`shell${side}`].position.x = OUT.shell * at(0)
      parts[`housing${side}`].position.x = OUT.housing * at(0.12)
      parts[`driver${side}`].position.x = OUT.driver * at(0.25)
      parts[`cushion${side}`].position.x = OUT.cushion * at(0.2)
    }
    parts.headband.position.y = 0.72 * at(0.3)
    parts.adjust.position.y = 0.16 * at(0.3)
  })

  return (
    <group dispose={null} {...props}>
      <Cup {...{ g, s, parts, detail }} m={materials} side={1} />
      <Cup {...{ g, s, parts, detail }} m={materials} side={-1} />

      <group ref={(o) => (parts.adjust = o)}>
        {[1, -1].map((side) => (
          <group key={side} scale-x={side}>
            <group position-x={HALF_WIDTH}>
              <mesh geometry={g.yoke} material={M('metal', 'adjust')} castShadow receiveShadow />
              {[1, -1].map((z) => (
                <mesh key={z} position-z={z * s.az * 1.085} rotation-x={Math.PI / 2} material={M('trim', 'adjust')} castShadow>
                  <cylinderGeometry args={[0.085, 0.085, 0.16, 32]} />
                </mesh>
              ))}
            </group>
            <mesh geometry={g.slider} material={M('metal', 'adjust')} castShadow />
            {g.collar && <mesh geometry={g.collar} material={M('trim', 'headband')} ref={(o) => (parts[`collar${side}`] = o)} />}
          </group>
        ))}
        {/* Printed on the right slider so it reads along the arm */}
        {s.band === 'rods' && <mesh geometry={g.print} material={printMat} />}
      </group>

      <group ref={(o) => (parts.headband = o)}>
        {g.band && <mesh geometry={g.band} material={M(s.shell === 'metal' ? 'metal' : 'shell', 'headband')} castShadow receiveShadow />}
        {g.rods?.map((r, i) => <mesh key={i} geometry={r} material={M('steel', 'headband')} castShadow />)}
        <mesh geometry={g.rest} material={M('strap', 'headband')} castShadow receiveShadow />
        {s.band === 'solid' && <mesh geometry={g.print} material={printMat} />}
      </group>
    </group>
  )
}

/** One cushion pair, sold as an accessory. */
export function CushionPair({ materials, ...props }) {
  const g = useMemo(() => buildGeometry('x1', 96), [])
  const one = (
    <group position-x={0.475}>
      <mesh geometry={g.pad} material={materials.get('soft', 'cushion')} castShadow receiveShadow />
      <mesh geometry={g.seam} material={materials.get('trim', 'cushion')} />
      <mesh geometry={g.cloth} material={materials.get('cloth', 'cushion')} />
    </group>
  )
  return (
    <group dispose={null} {...props}>
      <group position={[-0.62, 0.1, 0]} rotation={[0, Math.PI / 2 + 0.35, 0]}>{one}</group>
      <group position={[0.78, -0.1, 0.35]} rotation={[0, Math.PI / 2 - 0.5, 0]}>{one}</group>
    </group>
  )
}
