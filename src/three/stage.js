// The homepage keeps one headphone in one fixed canvas. Sections describe where it should
// be, and this module blends between those poses from the scroll position alone, so jumping
// anywhere on the page always lands on the right pose.

export const POSE = { x: 0, y: 0, s: 1, rx: 0, ry: 0, rz: 0, fx: 0, fy: 0, fz: 0, e: 0, i: 0, float: 1 }
const KEYS = Object.keys(POSE)

export const stage = {
  sections: new Map(), // id -> { trigger, frames: [{ at, pose, portrait }] }
  pointer: { x: 0, y: 0 },
  user: { yaw: 0, pitch: 0, zoom: 1 },
  open: null, // { pose, portrait } framing used when the visitor opens the product early
  explode: null, // overrides the scroll-driven value while the visitor is in control
  selected: null,
}

const smooth = (t) => t * t * (3 - 2 * t)

export function samplePose(scroll, portrait, out) {
  const frames = []
  stage.sections.forEach(({ trigger, frames: list }) => {
    for (const f of list) frames.push({ pos: trigger.start + (trigger.end - trigger.start) * f.at, pose: portrait && f.portrait ? { ...f.pose, ...f.portrait } : f.pose })
  })
  if (!frames.length) return Object.assign(out, POSE)
  frames.sort((a, b) => a.pos - b.pos)
  let i = frames.findIndex((f) => f.pos > scroll)
  if (i === -1) i = frames.length
  const a = frames[Math.max(0, i - 1)]
  const b = frames[Math.min(frames.length - 1, i)]
  const t = b.pos > a.pos ? smooth(Math.min(1, Math.max(0, (scroll - a.pos) / (b.pos - a.pos)))) : 0
  for (const k of KEYS) {
    const va = a.pose[k] ?? POSE[k]
    out[k] = va + ((b.pose[k] ?? POSE[k]) - va) * t
  }
  return out
}
