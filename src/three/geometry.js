import * as THREE from 'three'

// Earcup axis is X (outwards positive), Y is up, Z is towards the viewer.

/** Round the corners of a polyline. Points are [x, r, radius?]. */
export function fillet(points, radius = 0.02, steps = 5) {
  const out = []
  points.forEach((p, i) => {
    const prev = points[i - 1]
    const next = points[i + 1]
    if (!prev || !next) return out.push([p[0], p[1]])
    const a = [prev[0] - p[0], prev[1] - p[1]]
    const b = [next[0] - p[0], next[1] - p[1]]
    const la = Math.hypot(...a)
    const lb = Math.hypot(...b)
    const r = Math.min(p[2] ?? radius, la * 0.48, lb * 0.48)
    if (r < 1e-4) return out.push([p[0], p[1]])
    const s = [p[0] + (a[0] / la) * r, p[1] + (a[1] / la) * r]
    const e = [p[0] + (b[0] / lb) * r, p[1] + (b[1] / lb) * r]
    for (let k = 0; k <= steps; k++) {
      const t = k / steps
      const u = 1 - t
      out.push([u * u * s[0] + 2 * u * t * p[0] + t * t * e[0], u * u * s[1] + 2 * u * t * p[1] + t * t * e[1]])
    }
  })
  return out
}

/** Build an indexed grid, then weld the normals on seams that meet. */
function grid(rows, cols, at, uvAt, { closeRows = false, closeCols = false, flip = false } = {}) {
  const pos = []
  const uv = []
  const idx = []
  for (let j = 0; j <= rows; j++)
    for (let i = 0; i <= cols; i++) {
      pos.push(...at(i, j))
      uv.push(...uvAt(i, j))
    }
  const w = cols + 1
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const a = j * w + i
      const b = a + 1
      const c = a + w
      const d = c + 1
      if (flip) idx.push(a, b, c, b, d, c)
      else idx.push(a, c, b, b, c, d)
    }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2))
  g.setIndex(idx)
  g.computeVertexNormals()
  const n = g.attributes.normal
  const weld = (a, b) => {
    const v = new THREE.Vector3(n.getX(a) + n.getX(b), n.getY(a) + n.getY(b), n.getZ(a) + n.getZ(b)).normalize()
    n.setXYZ(a, v.x, v.y, v.z)
    n.setXYZ(b, v.x, v.y, v.z)
  }
  if (closeCols) for (let j = 0; j <= rows; j++) weld(j * w, j * w + cols)
  if (closeRows) for (let i = 0; i <= cols; i++) weld(i, rows * w + i)
  return g
}

/** Radius of a unit superellipse at angle t. */
export const superR = (t, az, ay, n) =>
  Math.pow(Math.pow(Math.abs(Math.cos(t) / az), n) + Math.pow(Math.abs(Math.sin(t) / ay), n), -1 / n)

/** Sweep a profile of [x, r] around X on a superellipse footprint. */
export function loft(profile, { az = 1, ay = 1, n = 2, seg = 96, closed = false, tile = [6, 2] } = {}) {
  const pts = closed ? [...profile, profile[0]] : profile
  const len = [0]
  for (let j = 1; j < pts.length; j++) len.push(len[j - 1] + Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]))
  // Orientation: make faces point away from the profile's inside.
  return grid(
    pts.length - 1,
    seg,
    (i, j) => {
      const t = (i / seg) * Math.PI * 2
      const r = superR(t, az, ay, n) * pts[j][1]
      return [pts[j][0], Math.sin(t) * r, Math.cos(t) * r]
    },
    (i, j) => [(i / seg) * tile[0], len[j] * tile[1]],
    { closeCols: true, closeRows: closed },
  )
}

/** Sweep a superellipse section along a planar curve. frame(t) -> {p, n, b}; size(t) -> [halfN, halfB]. */
export function sweep(frame, size, { t0 = 0, t1 = 1, steps = 96, seg = 28, n = 4, cap = true, offset = () => 0, tile = [1, 8], flip = false } = {}) {
  // Extra rows shrink to a point at each end so the solid is closed with a soft edge.
  const ease = [0, 0.55, 0.8, 0.93, 1]
  const rows = []
  if (cap) ease.forEach((k) => rows.push([t0, k]))
  for (let j = 0; j <= steps; j++) rows.push([t0 + ((t1 - t0) * j) / steps, 1])
  if (cap) [...ease].reverse().forEach((k) => rows.push([t1, k]))
  return grid(
    rows.length - 1,
    seg,
    (i, j) => {
      const [t, k] = rows[j]
      const f = frame(t)
      const [hn, hb] = size(t)
      const a = (i / seg) * Math.PI * 2
      // Keep end rounding small on both axes instead of scaling proportionally.
      const inset = (1 - k) * Math.min(hn, hb)
      const sx = k === 0 ? 0 : Math.max(hn - inset, 0)
      const sy = k === 0 ? 0 : Math.max(hb - inset, 0)
      const r = superR(a, 1, 1, n)
      const u = Math.cos(a) * r * sx + offset(t)
      const v = Math.sin(a) * r * sy
      return [f.p[0] + f.n[0] * u + f.b[0] * v, f.p[1] + f.n[1] * u + f.b[1] * v, f.p[2] + f.n[2] * u + f.b[2] * v]
    },
    (i, j) => [(i / seg) * tile[0], rows[j][0] * tile[1]],
    { closeCols: true, flip },
  )
}

/** Open strip lying on the outside of a frame, used for printed marks. */
export function strip(frame, t0, t1, halfB, offset, steps = 24) {
  return grid(
    steps,
    1,
    (i, j) => {
      const f = frame(t0 + ((t1 - t0) * j) / steps)
      const v = (i ? 1 : -1) * halfB
      return [0, 1, 2].map((k) => f.p[k] + f.n[k] * offset + f.b[k] * v)
    },
    (i, j) => [j / steps, i],
    { flip: true },
  )
}

/** Planar frame from a 2D curve function in the XY plane with the normal pointing away from the head. */
export const archFrame = (fn) => (t) => {
  const e = 1e-3
  const [x, y] = fn(t)
  const [x0, y0] = fn(t - e)
  const [x1, y1] = fn(t + e)
  const l = Math.hypot(x1 - x0, y1 - y0) || 1
  return { p: [x, y, 0], n: [(y1 - y0) / l, -(x1 - x0) / l, 0], b: [0, 0, 1] }
}

/** Squircle solid: a superellipsoid, optionally only the half above or below a cut. */
export function squircle(hx, hy, hz, { n = 3.2, from = -1, to = 1, seg = 72, rows = 40 } = {}) {
  return grid(
    rows,
    seg,
    (i, j) => {
      const lat = (from + ((to - from) * j) / rows) * (Math.PI / 2)
      const lon = (i / seg) * Math.PI * 2
      const dx = Math.cos(lat) * Math.cos(lon)
      const dy = Math.sin(lat)
      const dz = Math.cos(lat) * Math.sin(lon)
      const r = Math.pow(Math.pow(Math.abs(dx) / hx, n) + Math.pow(Math.abs(dy) / hy, n) + Math.pow(Math.abs(dz) / hz, n), -1 / n)
      return [dx * r, dy * r, dz * r]
    },
    (i, j) => [(i / seg) * 6, (j / rows) * 3],
    { closeCols: true },
  )
}
