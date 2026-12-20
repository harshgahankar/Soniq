// Five frequency bars whose offsets trace an S. [x, width] on a 64 grid, 7 high, 11.5 pitch.
export const SYMBOL_BARS = [
  [20, 36],
  [8, 22],
  [14, 36],
  [34, 22],
  [8, 36],
]
export const SYMBOL_ROW = (i) => 5.5 + i * 11.5

// Wordmark: constant 11-unit stroke on a 60-unit cap height.
export const WORDMARK_VIEWBOX = '0 0 344 66'
export const WORDMARK_PATHS = [
  'M58 8.5H19.5a12.25 12.25 0 0 0 0 24.5h26a12.25 12.25 0 0 1 0 24.5H5',
  'M98 8.5h18a20 20 0 0 1 20 20v9a20 20 0 0 1-20 20H98a20 20 0 0 1-20-20v-9a20 20 0 0 1 20-20Z',
  'M159.5 63V8.5h7l38 49h7V3',
  'M235 3v60',
  'M338 57.5h-60a20 20 0 0 1-20-20v-9a20 20 0 0 1 20-20h22a20 20 0 0 1 20 20v9a20 20 0 0 1-5 13.2',
]
