import { useRef } from 'react'
import { useCanvasLoop } from '../../hooks/useCanvasLoop'
import { audio, BANDS, readSpectrum } from '../../utils/audio'

const POINTS = 110
const ROWS = 30
const CYAN = [0, 245, 212]
const VIOLET = [139, 92, 246]
const bandAt = BANDS.map((b) => Math.log(b.hz / 30) / Math.log(16000 / 30))
// The EQ curve in 0–1, so the resting shape already shows what a preset does.
const tilt = (x) => BANDS.reduce((s, _, i) => s + (audio.gains[i] / 12) * Math.exp(-Math.pow((x - bandAt[i]) / 0.13, 2)), 0)

/** Spectrum history as receding ridgelines. Live FFT data while playing, the EQ shape at rest. */
export function AudioVisualizer({ className = '' }) {
  const rows = useRef(Array.from({ length: ROWS }, () => new Float32Array(POINTS)))
  const clock = useRef(0)
  const live = useRef(new Float32Array(POINTS))
  const ref = useCanvasLoop((c, w, h, t, dt) => {
    const now = live.current
    const playing = readSpectrum(now)
    if (!playing)
      for (let i = 0; i < POINTS; i++) {
        const x = i / (POINTS - 1)
        const env = Math.pow(Math.sin(Math.PI * x), 0.8)
        now[i] = env * Math.max(0.02, 0.17 + tilt(x) * 0.3 + 0.07 * Math.sin(x * 21 - t * 1.3) * Math.sin(x * 8 + t * 0.7) + 0.035 * Math.sin(x * 60 + t * 2.1))
      }
    clock.current += dt / 0.055
    while (clock.current >= 1) {
      clock.current -= 1
      const r = rows.current.pop()
      r.set(now)
      rows.current.unshift(r)
    }
    c.clearRect(0, 0, w, h)
    c.lineJoin = 'round'
    const small = w < 700
    for (let j = ROWS - 1; j >= 0; j--) {
      const d = (j + clock.current) / ROWS
      const row = j === 0 ? now : rows.current[j]
      const half = (w / 2) * (1 - d * 0.42) * (small ? 1.12 : 1)
      const base = h * (0.93 - 0.62 * Math.pow(d, 0.82))
      const amp = h * (0.52 - 0.3 * d)
      const fade = Math.pow(1 - d, 1.15)
      const mix = Math.min(1, d * 1.5)
      const rgb = CYAN.map((a, k) => Math.round(a + (VIOLET[k] - a) * mix))
      const line = new Path2D()
      for (let i = 0; i < POINTS; i++) {
        const u = i / (POINTS - 1)
        line.lineTo(w / 2 + (u * 2 - 1) * half, base - Math.pow(row[i], 1.5) * amp * Math.min(1, Math.sin(Math.PI * u) * 5))
      }
      // Fill below each ridge first, so nearer ridges hide farther ones.
      const body = new Path2D(line)
      body.lineTo(w / 2 + half, base + 4)
      body.lineTo(w / 2 - half, base + 4)
      c.fillStyle = 'rgba(5,5,6,0.86)'
      c.fill(body)
      c.strokeStyle = `rgba(${rgb},${0.12 + 0.88 * fade})`
      c.lineWidth = j === 0 ? 2.25 : 1
      c.stroke(line)
    }
  })
  return <canvas ref={ref} className={`block ${className}`} role="img" aria-label="Live frequency spectrum, low frequencies on the left and high frequencies on the right" />
}
