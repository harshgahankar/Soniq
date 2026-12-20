import { SYMBOL_BARS, SYMBOL_ROW, WORDMARK_PATHS, WORDMARK_VIEWBOX } from '../../data/brand'

export function Wordmark({ className = '', ...props }) {
  return (
    <svg viewBox={WORDMARK_VIEWBOX} className={className} fill="none" stroke="currentColor" strokeWidth="11" strokeLinejoin="round" role="img" aria-label="SONIQ" {...props}>
      {WORDMARK_PATHS.map((d) => <path key={d} d={d} />)}
    </svg>
  )
}

export function Symbol({ className = '', ...props }) {
  return (
    <svg viewBox="0 0 64 64" className={className} fill="currentColor" aria-hidden="true" {...props}>
      {SYMBOL_BARS.map(([x, w], i) => <rect key={i} x={x} y={SYMBOL_ROW(i)} width={w} height="7" rx="3.5" />)}
    </svg>
  )
}
