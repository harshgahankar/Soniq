import React from 'react'
import { continueRender, delayRender, staticFile } from 'remotion'
import { SYMBOL_BARS, SYMBOL_ROW, WORDMARK_PATHS, WORDMARK_VIEWBOX } from '../site/data/brand'

export const HANDLE = '@harsh_design.studio'
export const C = { obsidian: '#09090B', deep: '#050506', graphite: '#15151A', elevated: '#1C1C23', line: '#3A3A42', cyan: '#00F5D4', violet: '#8B5CF6', platinum: '#F5F5F7', titanium: '#A1A1AA' }
export const display: React.CSSProperties = { fontFamily: 'Space Grotesk', fontWeight: 600, letterSpacing: '-0.05em', color: C.platinum }
export const mono: React.CSSProperties = { fontFamily: 'IBM Plex Mono', color: C.titanium, fontSize: 26, lineHeight: '34px' }

/** Space Instagram's own interface leaves free. */
export const SAFE = { top: 220, bottom: 350, left: 80, right: 120 }

if (typeof document !== 'undefined') {
  const wait = delayRender('Loading fonts')
  Promise.all([['Space Grotesk', 'SpaceGrotesk', '300 700'], ['Inter', 'Inter', '100 900'], ['IBM Plex Mono', 'IBMPlexMono', '400']].map(([family, file, weight]) => new FontFace(family, `url(${staticFile(`fonts/${file}.woff2`)})`, { weight }).load().then((f) => (document.fonts as any).add(f)))).then(() => continueRender(wait))
}

/** The wordmark draws itself as `p` goes from 0 to 1. */
export const Wordmark: React.FC<{ width: number; p?: number; color?: string }> = ({ width, p = 1, color = C.platinum }) => (
  <svg viewBox={WORDMARK_VIEWBOX} width={width} style={{ display: 'block', overflow: 'visible' }} fill="none" stroke={color} strokeWidth={11} strokeLinejoin="round">
    {WORDMARK_PATHS.map((d: string, i: number) => { const t = Math.min(1, Math.max(0, p * 1.8 - i * 0.2)); return <path key={i} d={d} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - t} opacity={t ? 1 : 0} /> })}
  </svg>
)
export const Symbol: React.FC<{ size: number; p?: number; color?: string }> = ({ size, p = 1, color = C.cyan }) => (
  <svg viewBox="0 0 64 64" width={size} fill={color} style={{ display: 'block' }}>
    {SYMBOL_BARS.map(([x, w]: number[], i: number) => { const t = Math.min(1, Math.max(0, p * 2 - i * 0.25)); return <rect key={i} x={x + (w * (1 - t)) / 2} y={SYMBOL_ROW(i)} width={w * t} height={7} rx={3.5} /> })}
  </svg>
)
