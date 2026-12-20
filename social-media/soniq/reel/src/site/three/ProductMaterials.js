import * as THREE from 'three'
import { brushed, carbon, grain, knit, leather, mesh } from './textures'

// Render colours are tuned for ACES under the studio rig, so they differ from UI swatches.
export const PALETTE = {
  obsidian: { shell: '#1a1a1e', metal: '#55575e', trim: '#8b8e96', soft: '#111113', strap: '#131316', strapKnit: '#131316', ring: '#00f5d4' },
  silver: { shell: '#c4c8ce', metal: '#d9dce0', trim: '#f1f2f4', soft: '#6f747b', strap: '#9b9fa6', strapKnit: '#9b9fa6', ring: '#00f5d4' },
  violet: { shell: '#4a1fc0', metal: '#8f6cf5', trim: '#c4b1ff', soft: '#17121f', strap: '#1c1428', strapKnit: '#1c1428', ring: '#8b5cf6' },
  cyan: { shell: '#058f80', metal: '#35cbb8', trim: '#b6fff4', soft: '#0c1716', strap: '#0e1c1b', strapKnit: '#0e1c1b', ring: '#00f5d4' },
}

const FINISH = {
  matte: { roughness: 0.52, metalness: 0.15, clearcoat: 0, bump: 0.35 },
  satin: { roughness: 0.3, metalness: 0.88, clearcoat: 0, bump: 0.12 },
  gloss: { roughness: 0.22, metalness: 0.05, clearcoat: 1, bump: 0 },
}

const ROLES = {
  shell: () => ({ bumpMap: grain(), bumpScale: 0.35, roughness: 0.52, metalness: 0.15, clearcoatRoughness: 0.06 }),
  metal: () => ({ roughness: 0.34, metalness: 1, roughnessMap: brushed() }),
  trim: () => ({ roughness: 0.18, metalness: 1 }),
  mark: () => ({ color: '#e8eaee', roughness: 0.42, metalness: 0.25 }),
  soft: () => ({ bumpMap: leather(), bumpScale: 1.6, roughness: 0.58, metalness: 0 }),
  strap: () => ({ bumpMap: leather(), bumpScale: 1.2, roughness: 0.6, metalness: 0 }),
  strapKnit: () => ({ bumpMap: knit(), bumpScale: 2.2, roughness: 0.8, metalness: 0 }),
  dark: () => ({ color: '#0c0c0e', roughness: 0.6, metalness: 0.2, bumpMap: grain(), bumpScale: 0.2 }),
  cloth: () => ({ color: '#0b0b0d', roughness: 0.95, metalness: 0, bumpMap: knit(), bumpScale: 1.2 }),
  grille: () => ({ color: '#3a3b40', roughness: 0.3, metalness: 1, alphaMap: mesh(), alphaTest: 0.5 }),
  copper: () => ({ color: '#c9743a', roughness: 0.28, metalness: 1 }),
  diaphragm: () => ({ color: '#7650e8', roughness: 0.3, metalness: 0.85, roughnessMap: carbon() }),
  steel: () => ({ color: '#a8abb2', roughness: 0.22, metalness: 1 }),
  board: () => ({ color: '#0a2a2b', roughness: 0.45, metalness: 0.3 }),
  cell: () => ({ color: '#b9bcc2', roughness: 0.4, metalness: 0.9 }),
  ring: () => ({ color: '#000000', emissive: '#00f5d4', emissiveIntensity: 1.9, roughness: 0.4 }),
}

const HIGHLIGHT = new THREE.Color('#00f5d4')
const tmp = new THREE.Color()

/** A finish-aware material set. Each (role, component) pair is its own instance so a component can be singled out. */
export function createMaterials(initial = {}) {
  const all = new Map()
  const state = { color: 'obsidian', finish: 'matte', cushion: 'leather', selected: null, glow: 1, ...initial }
  let settled = false

  const baseColor = (role, m) => (PALETTE[state.color][role] ? tmp.set(PALETTE[state.color][role]) : tmp.copy(m.userData.own))

  const step = (k) => {
    let moving = false
    all.forEach((m) => {
      const { role, component } = m.userData
      const dim = state.selected && state.selected !== component ? 0.28 : 1
      if (role === 'ring') {
        tmp.set(PALETTE[state.color].ring)
        m.emissive.lerp(tmp, k)
        const target = 1.9 * state.glow * (dim < 1 ? 0.15 : 1)
        m.emissiveIntensity += (target - m.emissiveIntensity) * k
        if (Math.abs(target - m.emissiveIntensity) > 0.01) moving = true
        return
      }
      baseColor(role, m).multiplyScalar(dim)
      if (Math.abs(m.color.r - tmp.r) + Math.abs(m.color.g - tmp.g) + Math.abs(m.color.b - tmp.b) > 0.002) moving = true
      m.color.lerp(tmp, k)
      const glow = state.selected && state.selected === component ? 0.07 : 0
      m.emissive.copy(HIGHLIGHT)
      m.emissiveIntensity += (glow - m.emissiveIntensity) * k
      if (Math.abs(glow - m.emissiveIntensity) > 0.001) moving = true
      if (role === 'shell') {
        const f = FINISH[state.finish]
        m.roughness += (f.roughness - m.roughness) * k
        m.metalness += (f.metalness - m.metalness) * k
        m.clearcoat += (f.clearcoat - m.clearcoat) * k
        m.bumpScale += (f.bump - m.bumpScale) * k
        if (Math.abs(f.roughness - m.roughness) + Math.abs(f.metalness - m.metalness) > 0.003) moving = true
      }
      if (role === 'soft') {
        const isKnit = state.cushion === 'knit'
        m.bumpMap = isKnit ? knit() : leather()
        m.bumpScale = isKnit ? 2.4 : 1.6
        m.roughness = isKnit ? 0.95 : 0.58
      }
    })
    settled = !moving
  }

  return {
    get(role, component = 'shell') {
      const key = `${role}:${component}`
      if (!all.has(key)) {
        // Only the shell has a clear coat; everything else shares the cheaper shader.
        const Type = role === 'shell' ? THREE.MeshPhysicalMaterial : THREE.MeshStandardMaterial
        const m = new Type({ side: THREE.DoubleSide, ...ROLES[role]() })
        m.userData = { role, component, own: m.color.clone() }
        if (role !== 'ring') m.emissiveIntensity = 0
        // A hair of clearcoat compiles the gloss branch up front, so switching finish never stalls.
        if (role === 'shell') m.clearcoat = 0.001
        all.set(key, m)
        step(1)
      }
      return all.get(key)
    },
    /** Film only: an exact blend between two colours and finishes, with no easing state between frames. */
    mix(from, to, t, { glow = 1, selected = null } = {}) {
      const A = PALETTE[from.color]
      const B = PALETTE[to.color]
      const fa = FINISH[from.finish ?? 'matte']
      const fb = FINISH[to.finish ?? 'matte']
      all.forEach((m) => {
        const { role, component, own } = m.userData
        const dim = selected && selected !== component ? 0.3 : 1
        if (role === 'ring') {
          m.emissive.set(A.ring).lerp(tmp.set(B.ring), t)
          m.emissiveIntensity = 1.9 * glow * (dim < 1 ? 0.2 : 1)
          return
        }
        if (A[role]) m.color.set(A[role]).lerp(tmp.set(B[role]), t)
        else m.color.copy(own)
        m.color.multiplyScalar(dim)
        m.emissive.copy(HIGHLIGHT)
        m.emissiveIntensity = selected === component ? 0.08 : 0
        if (role === 'shell') for (const k of ['roughness', 'metalness', 'clearcoat']) m[k] = fa[k] + (fb[k] - fa[k]) * t
      })
    },
    set(next) {
      Object.assign(state, next)
      settled = false
    },
    state,
    update(dt) {
      if (!settled) step(1 - Math.exp(-6 * Math.min(dt, 0.05)))
      return !settled
    },
    dispose: () => all.forEach((m) => m.dispose()),
  }
}
