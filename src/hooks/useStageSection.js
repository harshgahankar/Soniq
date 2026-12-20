import { useEffect, useLayoutEffect } from 'react'
import { create } from 'zustand'
import { ScrollTrigger } from '../utils/motion'
import { stage } from '../three/stage'

/** Which homepage sections currently need the 3D canvas. */
export const useStageVisibility = create(() => ({ visible: {} }))

/** Registers a section's poses. `frames` must be a module-level constant. */
export function useStageSection(id, ref, frames, { start = 'top top', end = 'bottom bottom', onProgress } = {}) {
  useLayoutEffect(() => {
    const trigger = ScrollTrigger.create({ trigger: ref.current, start, end, onUpdate: (t) => onProgress?.(t.progress), onRefresh: (t) => onProgress?.(t.progress) })
    stage.sections.set(id, { trigger, frames })
    return () => {
      trigger.kill()
      stage.sections.delete(id)
    }
    // onProgress writes to refs only, so the first instance stays valid.
    // eslint-disable-next-line
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => useStageVisibility.setState((s) => ({ visible: { ...s.visible, [id]: e.isIntersecting } })))
    io.observe(ref.current)
    return () => {
      io.disconnect()
      useStageVisibility.setState((s) => ({ visible: { ...s.visible, [id]: false } }))
    }
  }, [id, ref])
}
