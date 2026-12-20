let webgl
export function hasWebGL() {
  if (webgl === undefined) {
    try {
      const gl = document.createElement('canvas').getContext('webgl2')
      webgl = !!gl
      gl?.getExtension('WEBGL_lose_context')?.loseContext()
    } catch {
      webgl = false
    }
  }
  return webgl
}

export const isTouch = () => matchMedia('(pointer: coarse)').matches
export const prefersReduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Phones and small machines get fewer triangles, no post-processing and a lower pixel ratio. */
export const lowPower = () =>
  isTouch() || (navigator.hardwareConcurrency ?? 8) <= 4 || (navigator.deviceMemory ?? 8) <= 4
