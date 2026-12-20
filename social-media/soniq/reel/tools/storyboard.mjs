// Packs ten film frames and their notes for the Figma storyboard. Usage: node tools/storyboard.mjs out.json
import { execFileSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'

const SCENES = [
  ['01 Hook', '0–3 s · 0–179', 72, 'Sound. Redefined.', 'Slow push-in on the silhouette', 'One cyan rim light travels around black', 'Hard impact on the beat'],
  ['02 Product reveal', '3–6 s · 180–359', 290, 'Feel every frequency.', 'Product turns to three-quarter view and floats', 'Studio boxes lift, violet joins cyan', 'Product shrinks, no cut'],
  ['03 Website reveal', '6–10 s · 360–599', 470, 'Beyond a website. An experience.', 'Pull back to the exact place the product holds on the real homepage', 'Matches the website hero', 'Push through the browser'],
  ['04 Scroll experience', '10–14 s · 600–839', 720, 'Every angle. Every detail.', 'The site’s own scroll-driven close-ups, full frame', 'As on the website', 'Crossfade to 3D'],
  ['05 Exploded view', '14–18 s · 840–1079', 960, 'Precision in every layer.', 'Parts separate along a vertical axis with a slow orbit, then reassemble', 'Cyan and violet rims', 'Reassembly turns into the next pose'],
  ['06 Configurator', '18–22 s · 1080–1319', 1190, 'Make it yours.', 'Steady half turn behind the colour changes', 'Studio, then neon', 'Colour changes at 18.5, 19.5 and 20.5 s, neon lighting at 21 s'],
  ['07 Sound', '22–25 s · 1320–1499', 1450, 'Sound, visualized.', 'Screens rise and settle', 'Cyan and violet landscape pulses on the beat', 'Crossfade from spectrum to listening modes'],
  ['08 Website showcase', '25–29 s · 1500–1739', 1640, 'Designed for every interaction.', 'Each page rises in perspective as the last recedes', 'Low ambient', 'A new page every 45 frames; phone enters at 26 s'],
  ['09 Finale', '29–32 s · 1740–1919', 1850, 'Beyond sound. Beyond ordinary.', 'Fast arrival, then a slow pullback', 'Strongest rims of the film', 'Light drops away'],
  ['10 Outro', '32–35 s · 1920–2099', 2030, 'SONIQ · Project 003 · Harsh Gahankar', 'Product returns to its opening position', 'Fades to black', 'Loops into scene 01'],
]
const scenes = SCENES.map(([name, time, frame, copy, camera, light, cut]) => {
  const jpg = `proof/board-${frame}.jpg`
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(frame / 60), '-i', 'output/SONIQ_Instagram_Reel_Silent.mp4', '-frames:v', '1', '-q:v', '2', jpg])
  return { name, time, copy, camera, light, cut, image: readFileSync(jpg).toString('base64') }
})
writeFileSync(process.argv[2], JSON.stringify(scenes))
console.log(scenes.length, 'frames')
