import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { POSE, samplePose, stage } from './stage'
import { prefersReduced } from '../utils/device'

const damp = THREE.MathUtils.damp
const euler = new THREE.Euler()
const focus = new THREE.Vector3()

/** Moves the homepage headphone between section poses and adds pointer, drag and idle motion. */
export function CameraController({ children, modelState }) {
  const ref = useRef()
  const now = useRef(null)
  const target = useRef({ ...POSE })
  const look = useRef({ x: 0, y: 0, yaw: 0, pitch: 0, zoom: 1 })
  const viewport = useThree((s) => s.viewport)
  const size = useThree((s) => s.size)
  const still = useRef(prefersReduced())

  useFrame(({ clock }, dtRaw) => {
    const dt = Math.min(dtRaw, 0.05)
    const portrait = size.width < size.height * 0.9
    const t = samplePose(window.scrollY, portrait, target.current)
    if (stage.explode === 1 && stage.open) Object.assign(t, stage.open.pose, portrait && stage.open.portrait)
    // First frame, or a long jump: arrive rather than travel.
    if (!now.current) now.current = { ...t }
    const p = now.current
    const k = still.current ? 40 : 7
    for (const key in POSE) p[key] = damp(p[key], t[key], k, dt)
    const wanted = stage.explode ?? p.e
    modelState.explode = damp(modelState.explode, wanted, 6, dt)
    if (modelState.explode < 0.0005) modelState.explode = 0

    const l = look.current
    const free = still.current ? 0 : 1 - p.i
    l.x = damp(l.x, stage.pointer.x * free, 3, dt)
    l.y = damp(l.y, stage.pointer.y * free, 3, dt)
    l.yaw = damp(l.yaw, stage.user.yaw * p.i, 8, dt)
    l.pitch = damp(l.pitch, stage.user.pitch * p.i, 8, dt)
    l.zoom = damp(l.zoom, 1 + (stage.user.zoom - 1) * p.i, 8, dt)

    const time = still.current ? 0 : clock.elapsedTime
    const g = ref.current
    const fit = portrait ? Math.min(1, viewport.width / 4.3) : Math.min(1, viewport.width / 7.4)
    const scale = p.s * fit * l.zoom
    euler.set(p.rx + l.y * 0.1 + l.pitch, p.ry + l.x * 0.28 + l.yaw + Math.sin(time * 0.35) * 0.05 * p.float, p.rz + Math.sin(time * 0.5) * 0.012 * p.float)
    g.rotation.copy(euler)
    g.scale.setScalar(scale)
    focus.set(p.fx, p.fy, p.fz).multiplyScalar(scale).applyEuler(euler)
    g.position.set(
      p.x * viewport.width - focus.x - l.x * 0.1,
      p.y * viewport.height - focus.y + Math.sin(time * 0.8) * 0.045 * p.float,
      -focus.z,
    )
  })
  return <group ref={ref}>{children}</group>
}
