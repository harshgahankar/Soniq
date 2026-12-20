import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { ANATOMY } from '../data/anatomy'

const v = new THREE.Vector3()

/**
 * Keeps DOM elements on top of 3D points. Lives inside the canvas, within the group the
 * points belong to; `pins` maps an id to an element rendered beside the canvas.
 */
export function PinTracker({ points, pins }) {
  const ref = useRef()
  useFrame(({ camera, size }) => {
    for (const p of points) {
      const el = pins[p.id]
      if (!el) continue
      v.set(...p.point).applyMatrix4(ref.current.matrixWorld).project(camera)
      el.style.transform = `translate(${((v.x + 1) / 2) * size.width}px, ${((1 - v.y) / 2) * size.height}px)`
    }
  })
  return <group ref={ref} />
}

/** Fades the component labels in once the parts have separated. */
export function ExplodedTracker({ state, pins, getSelected }) {
  useFrame(() => {
    const show = Math.max(0, Math.min(1, (state.explode - 0.75) * 5))
    const current = getSelected()
    for (const { id } of ANATOMY) {
      const el = pins[id]
      if (!el) continue
      el.style.opacity = show * (!current || current === id ? 1 : 0.22)
      el.style.visibility = show ? 'visible' : 'hidden'
      el.dataset.on = current === id
    }
  })
  return <PinTracker points={ANATOMY} pins={pins} />
}

/** The label elements themselves. Buttons where they can be chosen, plain text elsewhere. */
export function ExplodedLabels({ pins, onSelect }) {
  const Tag = onSelect ? 'button' : 'div'
  return ANATOMY.map((a) => (
    <div key={a.id} ref={(el) => void (pins[a.id] = el)} className="callout absolute left-0 top-0 z-[2] hidden md:block">
      <Tag type={onSelect && 'button'} onClick={onSelect && (() => onSelect(a.id))} className={`absolute flex ${a.end ? 'right-0 items-end' : 'left-0 items-start'} ${a.point[1] > 0 ? 'bottom-0 flex-col-reverse' : 'top-0 flex-col'} ${onSelect ? '' : 'pointer-events-none'}`}>
        <i className={`callout-line ${a.tall ? 'callout-tall' : ''}`} />
        <span className="spec whitespace-nowrap !text-platinum">{a.name}</span>
      </Tag>
    </div>
  ))
}
