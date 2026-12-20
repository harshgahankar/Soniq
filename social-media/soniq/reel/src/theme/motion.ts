import { Easing, interpolate, spring } from 'remotion'

// Easing helpers carried over from the Farmitra and Tabby reels.
export const ease = Easing.bezier(0.19, 0.86, 0.24, 1)
export const smooth = Easing.bezier(0.65, 0.01, 0.26, 1)
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const
export const lin = (f: number, a: number, b: number, x = 0, y = 1) => interpolate(f, [a, b], [x, y], clamp)
export const move = (f: number, a: number, b: number, x = 0, y = 1, e = ease) => interpolate(f, [a, b], [x, y], { easing: e, ...clamp })
export const pan = (f: number, a: number, b: number, x = 0, y = 1) => move(f, a, b, x, y, smooth)
export const pop = (f: number, start = 0, duration = 40, damping = 19) => spring({ frame: f - start, fps: 60, durationInFrames: duration, config: { mass: 0.84, damping, stiffness: 160 } })
/** Fades in at a, out before b. */
export const gate = (f: number, a: number, b: number, d = 14) => move(f, a, a + d) * (1 - pan(f, b - d, b))

/** Keyframes: [[frame, value], ...], eased between neighbours. */
export const track = (f: number, keys: [number, number][], e: (t: number) => number = smooth) => {
  if (f <= keys[0][0]) return keys[0][1]
  for (let i = 1; i < keys.length; i++) if (f <= keys[i][0]) return interpolate(f, [keys[i - 1][0], keys[i][0]], [keys[i - 1][1], keys[i][1]], { easing: e, ...clamp })
  return keys[keys.length - 1][1]
}
/** Decaying hit on a beat. */
export const hit = (f: number, at: number, length = 24) => (f < at ? 0 : Math.pow(Math.max(0, 1 - (f - at) / length), 2))
