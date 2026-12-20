import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

/**
 * Compiles shaders in the background and keeps its children hidden until they are ready,
 * so the page never freezes on a driver that is slow to link programs.
 */
export function Warmup({ effects, onReady, children }) {
  const group = useRef()
  const s = useRef({ frame: 0, shown: 0, pending: null }).current
  useFrame(({ gl, scene, camera }) => {
    if (s.shown > 2) return
    if (s.shown) {
      if (++s.shown === 3) onReady?.()
      return
    }
    s.frame++
    // The studio environment is drawn on the first frames and is part of every program.
    if (s.frame === 3) {
      const target = effects ? new THREE.WebGLRenderTarget(1, 1) : null
      const previous = gl.getRenderTarget()
      gl.setRenderTarget(target)
      s.pending = [...gl.compile(scene, camera)]
      gl.setRenderTarget(previous)
      target?.dispose()
    }
    if (!s.pending) return
    s.pending = s.pending.filter((m) => gl.properties.get(m).currentProgram?.isReady() === false)
    if (!s.pending.length || s.frame > 600) {
      group.current.visible = true
      s.shown = 1
    }
  })
  return <group ref={group} visible={false}>{children}</group>
}
