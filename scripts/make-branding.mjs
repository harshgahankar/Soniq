// Writes the SVG logo files in public/branding from the geometry in src/data/brand.js.
import { writeFileSync } from 'node:fs'
import { SYMBOL_BARS, SYMBOL_ROW, WORDMARK_PATHS, WORDMARK_VIEWBOX } from '../src/data/brand.js'

const bars = (fill) =>
  SYMBOL_BARS.map(([x, w], i) => `<rect x="${x}" y="${SYMBOL_ROW(i)}" width="${w}" height="7" rx="3.5" fill="${fill}"/>`).join('')
const mark = (stroke) =>
  WORDMARK_PATHS.map((d) => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="11" stroke-linejoin="round"/>`).join('')
const save = (name, viewBox, body) =>
  writeFileSync(
    new URL(`../public/branding/${name}.svg`, import.meta.url),
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox}">${body}</svg>\n`,
  )

save('soniq-symbol', '0 0 64 64', bars('#F5F5F7'))
save('soniq-symbol-cyan', '0 0 64 64', bars('#00F5D4'))
save('soniq-wordmark', WORDMARK_VIEWBOX, mark('#F5F5F7'))
save('soniq-wordmark-dark', WORDMARK_VIEWBOX, mark('#09090B'))
save('favicon', '-10 -10 84 84', `<rect x="-10" y="-10" width="84" height="84" rx="16" fill="#09090B"/>${bars('#00F5D4')}`)
