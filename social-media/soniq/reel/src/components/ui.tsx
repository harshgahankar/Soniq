import React from 'react'
import { AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from 'remotion'
import { C, display, mono } from '../theme/brand'
import { gate, lin, move, pan } from '../theme/motion'

/** Headline lines rising out of a mask, then leaving through the top. Frames are film frames. */
export const KineticTypography: React.FC<{ lines: string[]; from: number; to: number; x?: number; y: number; size: number; leading?: number; stagger?: number; align?: 'left' | 'center'; upper?: boolean; weight?: number; width?: number }> = ({ lines, from, to, x = 80, y, size, leading = 0.94, stagger = 7, align = 'left', upper, weight = 600, width = 900 }) => {
  const f = useCurrentFrame()
  if (f < from || f >= to) return null
  return (
    <div style={{ ...display, position: 'absolute', left: x, top: y, width, fontSize: size, lineHeight: leading, textAlign: align, textTransform: upper ? 'uppercase' : 'none', fontWeight: weight }}>
      {lines.map((l, i) => (
        <div key={l} style={{ overflow: 'hidden', padding: '0.06em 0.08em 0.2em 0', margin: '-0.06em -0.08em -0.2em 0' }}>
          <div style={{ whiteSpace: 'nowrap', transform: `translateY(${move(f, from + i * stagger, from + i * stagger + 34, 118, 0) - pan(f, to - 18 + i * 2, to, 0, 122)}%)` }}>{l}</div>
        </div>
      ))}
    </div>
  )
}

export const Clip: React.FC<{ name: string; start: number; skip?: number; rate?: number; style?: React.CSSProperties }> = ({ name, start, skip = 0, rate = 1, style }) => (
  <Sequence from={start} layout="none"><OffthreadVideo muted src={staticFile(`recordings/${name}.mp4`)} trimBefore={skip} playbackRate={rate} style={{ display: 'block', width: '100%', ...style }} /></Sequence>
)

/** Minimal browser. The recording keeps its 16:10 shape. */
export const BrowserMockup: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; style?: React.CSSProperties; chrome?: number }> = ({ x, y, w, children, style, chrome = 1 }) => {
  const bar = w * 0.036
  return (
    <div style={{ position: 'absolute', left: x, top: y - bar, width: w, borderRadius: w * 0.014, overflow: 'hidden', boxShadow: `0 0 0 1.5px rgba(90,90,100,${0.7 * chrome}), 0 50px 110px rgba(0,0,0,${0.75 * chrome})`, ...style }}>
      <div style={{ height: bar, background: C.elevated, opacity: chrome, display: 'flex', alignItems: 'center', gap: bar * 0.26, paddingLeft: bar * 0.5 }}>{[0, 1, 2].map((i) => <i key={i} style={{ width: bar * 0.28, height: bar * 0.28, borderRadius: 99, background: '#55555f' }} />)}</div>
      <div style={{ width: w, height: w * 0.625, overflow: 'hidden' }}>{children}</div>
    </div>
  )
}

export const MobileMockup: React.FC<{ x: number; y: number; w: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ x, y, w, children, style }) => (
  <div style={{ position: 'absolute', left: x, top: y, width: w, padding: w * 0.026, borderRadius: w * 0.15, background: C.elevated, boxShadow: 'inset 0 0 0 2px #5a5a64, 0 50px 110px rgba(0,0,0,.8)', ...style }}>
    <div style={{ borderRadius: w * 0.125, overflow: 'hidden', aspectRatio: '390 / 844', background: C.deep }}>{children}</div>
  </div>
)

/** Leader line and label that follow a moving point. */
export const TechnicalAnnotation: React.FC<{ to: [number, number]; at: [number, number]; label: string; from: number; until: number }> = ({ to, at, label, from, until }) => {
  const f = useCurrentFrame()
  if (f < from || f >= until) return null
  const p = move(f, from, from + 26)
  const o = gate(f, from, until, 12)
  const sx = at[0] + label.length * 18.5 + 16
  return (
    <div style={{ opacity: o }}>
      <svg width={1080} height={1920} style={{ position: 'absolute', inset: 0 }}>
        <path d={`M${sx} ${at[1]}L${sx + (to[0] - sx) * p} ${at[1] + (to[1] - at[1]) * p}`} stroke={C.platinum} strokeOpacity={0.75} strokeWidth={2} />
        <circle cx={to[0]} cy={to[1]} r={7 * p} fill={C.cyan} />
      </svg>
      <div style={{ ...display, position: 'absolute', left: at[0], top: at[1] - 22, fontSize: 36, lineHeight: '44px', letterSpacing: '-0.02em', fontWeight: 500 }}>{label}</div>
    </div>
  )
}

/** A frequency landscape: `level` drives its height. */
export const SoundWave: React.FC<{ y: number; h: number; level: number; opacity?: number; rows?: number }> = ({ y, h, level, opacity = 1, rows = 22 }) => {
  const f = useCurrentFrame()
  return (
    <svg width={1080} height={h} viewBox={`0 0 1080 ${h}`} style={{ position: 'absolute', left: 0, top: y, opacity, overflow: 'visible' }} fill="none">
      {Array.from({ length: rows }, (_, k) => {
        const j = rows - 1 - k
        const d = j / rows
        const half = 540 * (1.08 - d * 0.45)
        const base = h * (0.97 - 0.7 * Math.pow(d, 0.85))
        let path = ''
        for (let i = 0; i <= 90; i++) {
          const u = i / 90
          const t = f * 0.09 - j * 0.42
          const env = Math.pow(Math.sin(Math.PI * u), 0.9)
          const v = env * (0.1 + level * (0.5 * Math.exp(-Math.pow((u - 0.25) / 0.1, 2)) * (0.7 + 0.3 * Math.sin(t)) + 0.5 * Math.abs(Math.sin(u * 30 + t)) * Math.exp(-Math.pow((u - 0.52) / 0.18, 2)) + 0.14 * Math.abs(Math.sin(u * 70 - t * 1.7))))
          path += `${i ? 'L' : 'M'}${(540 + (u * 2 - 1) * half).toFixed(1)} ${(base - v * h * (0.62 - 0.34 * d)).toFixed(1)}`
        }
        const m = Math.min(1, d * 1.4)
        return <path key={j} d={path} fill={C.obsidian} fillOpacity={0.85} stroke={`rgb(${Math.round(139 * m)},${Math.round(245 - 153 * m)},${Math.round(212 + 34 * m)})`} strokeOpacity={0.15 + 0.85 * Math.pow(1 - d, 1.2)} strokeWidth={j ? 2 : 4} strokeLinejoin="round" />
      })}
    </svg>
  )
}

/** A bright edge that crosses the frame on a cut. */
export const LightingSweep: React.FC<{ at: number; color?: string; length?: number }> = ({ at, color = C.cyan, length = 26 }) => {
  const f = useCurrentFrame()
  if (f < at - 6 || f > at + length) return null
  const p = lin(f, at - 6, at + length)
  return <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: Math.sin(Math.PI * p) * 0.5, background: `linear-gradient(100deg, transparent ${p * 140 - 50}%, ${color}66 ${p * 140 - 22}%, #ffffff55 ${p * 140 - 20}%, transparent ${p * 140 + 6}%)` }} />
}

export const Still: React.FC<{ src: string; style?: React.CSSProperties }> = ({ src, style }) => <Img src={staticFile(src)} style={style} />
export const Note: React.FC<{ children: React.ReactNode; x?: number; y: number; from: number; to: number }> = ({ children, x = 80, y, from, to }) => {
  const f = useCurrentFrame()
  return f < from || f >= to ? null : <div style={{ ...mono, position: 'absolute', left: x, top: y, opacity: gate(f, from, to) }}>{children}</div>
}
