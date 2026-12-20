import * as THREE from 'three'
import { hit, smooth, track } from '../theme/motion'

// The whole film has one headphone. This file is its choreography: every value is a pure function of the frame.
type Keys = [number, number][]
const K: Record<string, Keys> = {
  // Position in pixels from the centre of the frame, y upwards.
  x: [[0, 60], [179, 10], [200, -20], [352, -20], [396, -51], [840, 40], [870, 76], [1022, 76], [1080, -20], [1319, -20], [1740, 40], [1919, 0], [2099, 60]],
  y: [[0, -230], [172, -300], [200, -40], [352, -40], [396, -64], [840, 60], [870, 190], [1022, 190], [1080, 262], [1319, 262], [1740, -120], [1919, -160], [2099, -230]],
  s: [[0, 1.0], [172, 1.16], [200, 0.71], [352, 0.75], [396, 0.303], [840, 0.8], [872, 0.46], [1022, 0.48], [1078, 0.455], [1319, 0.475], [1740, 1.4], [1775, 0.88], [1919, 0.78], [2099, 1.0]],
  rx: [[0, 0.05], [179, 0.1], [352, 0.1], [396, 0.1], [840, 0.1], [872, 0.82], [1022, 0.66], [1078, 0.08], [1740, 0.2], [1919, 0.1], [2099, 0.05]],
  ry: [[0, -1.25], [172, -0.72], [206, -0.5], [352, -0.3], [396, -0.42], [840, -0.6], [872, 0.15], [1022, 0.55], [1078, -0.75], [1319, 0.45], [1740, -1.3], [1780, -0.7], [1919, -0.45], [2099, -1.25]],
  rz: [[0, 0.06], [179, 0], [840, 0], [872, 1.28], [1022, 1.36], [1078, 0], [1740, -0.1], [1919, 0.03], [2099, 0.06]],
  e: [[856, 0], [930, 1], [1022, 1], [1068, 0]],
  // Light levels: soft boxes, coloured rims and the sun.
  soft: [[0, 0], [174, 0.02], [186, 1], [1078, 1], [1090, 1.35], [1260, 1.35], [1274, 0.35], [1319, 0.35], [1740, 0.7], [1919, 0.62], [1965, 0], [2099, 0]],
  cyan: [[0, 0], [40, 9], [174, 13], [186, 15], [1078, 13], [1090, 2], [1260, 2], [1274, 22], [1740, 24], [1919, 18], [1965, 8], [2060, 4], [2099, 0]],
  violet: [[0, 0], [100, 0], [174, 6], [186, 12], [1078, 10], [1090, 2], [1260, 2], [1274, 22], [1740, 22], [1919, 16], [1965, 4], [2099, 0]],
  // Angle of the moving rim light around the product.
  sweep: [[0, -2.5], [172, 0.5], [186, 0.25], [1740, 0.6], [1800, 0.2], [2099, 0.2]],
  glow: [[0, 0], [104, 0], [114, 1.5], [150, 0.8], [186, 1], [1919, 1], [1960, 0.5], [2080, 0]],
}
const LINEAR = new Set(['sweep'])

/** Frames where the 3D product is on screen. Elsewhere the canvas is skipped. */
export const onStage = (f: number) => f < 412 || (f >= 838 && f < 1322) || f >= 1738

export const COLORS = ['obsidian', 'silver', 'violet', 'cyan'] as const
const CHANGES: [number, string, string][] = [[1110, 'silver', 'matte'], [1170, 'violet', 'satin'], [1230, 'cyan', 'gloss']]
/** Colour changes land on the beat and take ten frames. */
export function look(f: number) {
  let from = { color: 'obsidian', finish: 'matte' }
  let to = from
  let t = 1
  if (f >= 1080 && f < 1330)
    for (const [at, color, finish] of CHANGES)
      if (f >= at) {
        from = to
        to = { color, finish }
        t = Math.min(1, (f - at) / 10)
      }
  return { from, to, t, active: to.color, hit: CHANGES.reduce((m, [at]) => Math.max(m, hit(f, at, 26)), 0) }
}

export function pose(f: number) {
  const p = Object.fromEntries(Object.entries(K).map(([k, keys]) => [k, track(f, keys, LINEAR.has(k) ? (t) => t : smooth)])) as Record<keyof typeof K, number>
  // A breath of float so nothing is ever frozen, and a nudge on each colour change.
  p.y += Math.sin(f * 0.045) * 9 * (f > 352 && f < 420 ? 0 : 1)
  p.s *= 1 + look(f).hit * 0.035 + hit(f, 180, 40) * 0.06 + hit(f, 1740, 40) * 0.05
  return p
}

export const PX = 1920 / (2 * 11 * Math.tan((15 * Math.PI) / 180)) // pixels per world unit at the product
/** Screen position of a point on the model, for annotations. */
export function project(point: [number, number, number], f: number): [number, number] {
  const p = pose(f)
  const v = new THREE.Vector3(point[0], point[1] - 0.82, point[2]).applyEuler(new THREE.Euler(p.rx, p.ry, p.rz)).multiplyScalar(p.s)
  const k = 11 / (11 - v.z)
  return [540 + (v.x * PX + p.x) * k, 960 - (v.y * PX + p.y) * k]
}
