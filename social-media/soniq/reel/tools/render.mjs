// node tools/render.mjs            full film, with and without sound, plus the cover
// node tools/render.mjs --proof    half-size stills; add frame numbers to choose them: --proof 90 300
// node tools/render.mjs --cover    cover only      --mix   remix sound onto the existing silent film
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync } from 'node:fs'
import { bundle } from '@remotion/bundler'
import { openBrowser, renderMedia, renderStill, selectComposition } from '@remotion/renderer'

const has = (x) => process.argv.includes(`--${x}`)
const SILENT = 'output/SONIQ_Instagram_Reel_Silent.mp4'
const FINAL = 'output/SONIQ_Instagram_Reel.mp4'
// Standard video-range BT.709, which phones and Instagram expect.
const RANGE = 'scale=in_range=full:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709,format=yuv420p'
const finish = (inputs, graph) => execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs.flatMap((i) => ['-i', i]), '-filter_complex', `${graph}${RANGE}[v]`, '-map', '[v]', '-c:v', 'libx264', '-crf', '14', '-preset', 'slow', '-g', '60', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', SILENT], { stdio: 'inherit' })
mkdirSync('output', { recursive: true })
mkdirSync('proof', { recursive: true })
const mix = () => {
  execFileSync(process.execPath, ['tools/score.mjs'], { stdio: 'inherit' })
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', SILENT, '-i', 'public/audio/Soniq.wav', '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.2:LRA=9', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-t', '35', '-movflags', '+faststart', FINAL], { stdio: 'inherit' })
}
if (has('mix')) {
  mix()
  process.exit(0)
}
const chrome = [process.env.CHROME_PATH, 'C:/Program Files/Google/Chrome/Application/chrome.exe', '/usr/bin/google-chrome'].find((p) => p && existsSync(p))
const common = { serveUrl: await bundle({ entryPoint: 'src/index.ts' }), browserExecutable: chrome, chromeMode: 'chrome-for-testing', chromiumOptions: { gl: 'angle' }, timeoutInMilliseconds: 120000 }
const comp = (id) => selectComposition({ ...common, id, inputProps: { sound: false } })

if (has('proof')) {
  const picked = process.argv.slice(2).map(Number).filter(Number.isFinite)
  const composition = await comp('SoniqReel')
  const todo = picked.length ? picked : [70, 150, 190, 290, 392, 470, 560, 660, 760, 880, 980, 1050, 1150, 1210, 1280, 1370, 1450, 1540, 1640, 1715, 1790, 1870, 1960, 2030, 2096]
  const puppeteerInstance = await openBrowser('chrome', { browserExecutable: chrome, chromeMode: 'chrome-for-testing', chromiumOptions: { gl: 'angle' } })
  await Promise.all([0, 1].map(async () => { while (todo.length) { const frame = todo.shift(); await renderStill({ ...common, puppeteerInstance, composition, frame, inputProps: { sound: false }, scale: 0.5, imageFormat: 'jpeg', jpegQuality: 90, output: `proof/${String(frame).padStart(4, '0')}.jpg` }) } }))
  await puppeteerInstance.close({ silent: true })
  console.log('proof done')
  process.exit(0)
}
// --patch 1280 1339 re-renders only those frames into the last full render (output/part.mp4)
if (has('patch')) {
  const [a, z] = process.argv.slice(2).map(Number).filter(Number.isFinite)
  await renderMedia({ ...common, composition: await comp('SoniqReel'), inputProps: { sound: false }, codec: 'h264', crf: 12, imageFormat: 'jpeg', jpegQuality: 96, muted: true, concurrency: 2, frameRange: [a, z], outputLocation: 'output/patch.mp4' })
  finish(['output/part.mp4', 'output/patch.mp4'], `[1:v]setpts=PTS-STARTPTS+${a}/60/TB[p];[0:v][p]overlay=enable='between(n,${a},${z})':eof_action=pass,`)
  mix()
  console.log('patched', a, z)
  process.exit(0)
}
await renderStill({ ...common, composition: await comp('Cover'), frame: 290, output: 'output/SONIQ_Reel_Cover.png', imageFormat: 'png' })
console.log('cover done')
if (has('cover')) process.exit(0)
let last = 0
await renderMedia({ ...common, composition: await comp('SoniqReel'), inputProps: { sound: false }, codec: 'h264', crf: 15, pixelFormat: 'yuv420p', x264Preset: 'slow', imageFormat: 'jpeg', jpegQuality: 96, muted: true, concurrency: Number(process.env.JOBS ?? 3), outputLocation: 'output/part.mp4', onProgress: ({ renderedFrames }) => { if (renderedFrames - last >= 150) { last = renderedFrames; console.log(`${renderedFrames}/2100`) } } })
finish(['output/part.mp4'], '[0:v]')
mix()
console.log('film done')
process.exit(0)
