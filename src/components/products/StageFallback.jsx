import { useEffect, useRef } from 'react'
import { useStageVisibility } from '../../hooks/useStageSection'
import { useConfiguration } from '../../store/configurationStore'
import { samplePose } from '../../three/stage'
import { ProductImage } from './ProductImage'

/** Without WebGL a still follows the same scroll-driven path as the 3D product. */
export function StageFallback() {
  const ref = useRef()
  const color = useConfiguration((s) => s.color)
  const visible = useStageVisibility((s) => Object.values(s.visible).some(Boolean) && !s.visible.anatomy && !s.visible.configurator)
  useEffect(() => {
    const pose = {}
    const place = () => {
      const p = samplePose(scrollY, innerWidth < innerHeight * 0.9, pose)
      ref.current.style.transform = `translate(${p.x * 100}vw, ${-p.y * 100}vh) scale(${Math.min(1.6, p.s)})`
    }
    place()
    addEventListener('scroll', place, { passive: true })
    return () => removeEventListener('scroll', place)
  }, [])
  return (
    <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-[1] transition-opacity duration-300 ${visible ? '' : 'opacity-0'}`}>
      <div ref={ref} className="size-full"><ProductImage slug="x1" color={color} eager alt="" sizes="90vw" className="size-full object-contain" /></div>
    </div>
  )
}
