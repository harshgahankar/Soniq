// Composes the soundtrack from scratch: 35 s at 120 BPM, so every scene change lands on a beat.
// Synthesised in Chrome's offline audio engine, then mixed with the narration. Writes public/audio/Soniq.wav
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { chromium } from 'playwright-core'
import { LINES } from './narration.mjs'

mkdirSync('public/audio', { recursive: true })
const voice = LINES.filter((l) => existsSync(`public/audio/voice/${l.id}.wav`)).map((l) => ({ ...l, data: readFileSync(`public/audio/voice/${l.id}.wav`).toString('base64') }))
const b = await chromium.launch({ channel: 'chrome' })
const page = await b.newPage()
const out = await page.evaluate(async (voice) => {
  const SR = 48000
  const LEN = 35
  const c = new OfflineAudioContext(2, SR * LEN, SR)
  let seed = 20260003
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const noise = c.createBuffer(1, SR * 4, SR)
  noise.getChannelData(0).forEach((_, i, d) => (d[i] = rnd() * 2 - 1))
  const gain = (v, to) => { const g = new GainNode(c, { gain: v }); g.connect(to); return g }
  const limiter = new DynamicsCompressorNode(c, { threshold: -7, knee: 5, ratio: 14, attack: 0.003, release: 0.14 })
  const master = gain(0.92, c.destination)
  limiter.connect(master)
  const duck = gain(1, limiter) // narration pushes everything else down
  const pump = gain(1, duck) // the kick pushes the tonal parts down
  const fx = gain(0.9, duck)
  const drums = gain(0.9, duck)
  const ir = c.createBuffer(2, SR * 3.2, SR)
  for (let ch = 0; ch < 2; ch++) ir.getChannelData(ch).forEach((_, i, d) => (d[i] = (rnd() * 2 - 1) * Math.pow(1 - i / d.length, 3.2)))
  const hall = new ConvolverNode(c, { buffer: ir })
  hall.connect(gain(0.34, duck))

  const env = (p, t, peak, a, d) => { p.setValueAtTime(0.0001, t); p.exponentialRampToValueAtTime(peak, t + a); p.exponentialRampToValueAtTime(0.0001, t + a + d) }
  const osc = (type, f, t, peak, a, d, to, { cut, q = 0.7, end, wet = 0, detune = 0, pan = 0 } = {}) => {
    const o = new OscillatorNode(c, { type, frequency: f, detune })
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + a + d * 0.7), o.frequency.setValueAtTime(f, t)
    const g = new GainNode(c, { gain: 0 })
    const s = new StereoPannerNode(c, { pan })
    env(g.gain, t, peak, a, d)
    let n = o
    if (cut) n = n.connect(new BiquadFilterNode(c, { type: 'lowpass', frequency: cut, Q: q }))
    n.connect(g).connect(s).connect(to)
    if (wet) s.connect(gain(wet, hall))
    o.start(t)
    o.stop(t + a + d + 0.05)
  }
  const burst = (t, peak, a, d, to, { type = 'bandpass', f = 2000, q = 1, end, wet = 0, pan = 0 } = {}) => {
    const s = new AudioBufferSourceNode(c, { buffer: noise })
    const fl = new BiquadFilterNode(c, { type, frequency: f, Q: q })
    if (end) fl.frequency.setValueAtTime(f, t), fl.frequency.exponentialRampToValueAtTime(end, t + a + d)
    const g = new GainNode(c, { gain: 0 })
    const p = new StereoPannerNode(c, { pan })
    env(g.gain, t, peak, a, d)
    s.connect(fl).connect(g).connect(p).connect(to)
    if (wet) p.connect(gain(wet, hall))
    s.start(t, rnd() * 2)
    s.stop(t + a + d + 0.05)
  }

  // ---- Effects
  const impact = (t, v = 1) => { osc('sine', 92, t, 0.95 * v, 0.004, 1.9, fx, { end: 31 }); osc('triangle', 180, t, 0.3 * v, 0.002, 0.25, fx, { end: 50 }); burst(t, 0.4 * v, 0.002, 0.9, fx, { type: 'lowpass', f: 2600, end: 180, wet: 0.7 }) }
  const whoosh = (t, v = 0.3) => burst(t - 0.42, v, 0.42, 0.34, fx, { f: 320, end: 5200, q: 0.8, wet: 0.35 })
  const riser = (a, z, v = 0.2) => { burst(a, v, z - a, 0.04, fx, { f: 300, end: 8200, q: 1.4, wet: 0.2 }); osc('sawtooth', 110, a, 0.06, z - a, 0.04, fx, { end: 440, cut: 1800 }) }
  const servo = (t, up = true) => { osc('sawtooth', up ? 150 : 340, t, 0.05, 0.05, 0.34, fx, { end: up ? 340 : 150, cut: 1500, q: 5, wet: 0.2 }); burst(t, 0.18, 0.001, 0.03, fx, { f: 3400, q: 5 }); burst(t + 0.36, 0.24, 0.001, 0.05, fx, { f: 1500, q: 4, wet: 0.25 }) }
  const tick = (t, f = 2100, v = 0.12) => { osc('sine', f, t, v, 0.002, 0.06, fx, { wet: 0.15 }); burst(t, 0.07, 0.001, 0.02, fx, { f: 6000, q: 3 }) }
  const chime = (t, f, v = 0.12) => [1, 1.5, 2].forEach((m, i) => osc('sine', f * m, t + i * 0.03, v / (i + 1), 0.004, 1.1, fx, { wet: 0.6, pan: i * 0.4 - 0.4 }))

  impact(0.02, 1)
  ;[0.7, 1.8].forEach((t) => burst(t - 0.25, 0.12, 0.25, 0.2, fx, { f: 500, end: 2600, wet: 0.5 }))
  impact(1.8, 0.45)
  riser(1.9, 3)
  ;[3, 14, 29].forEach((t) => impact(t, 1))
  ;[6, 10, 18, 22, 25].forEach((t) => impact(t, 0.5))
  ;[3, 6, 10, 14, 18, 22, 25, 29].forEach((t) => whoosh(t))
  ;[14.28, 14.5, 14.72, 14.95, 15.2].forEach((t) => servo(t))
  ;[17.05, 17.25, 17.45].forEach((t) => servo(t, false))
  osc('square', 70, 17.75, 0.22, 0.002, 0.12, fx, { cut: 700, wet: 0.3 })
  ;[[18.5, 660], [19.5, 784], [20.5, 988]].forEach(([t, f]) => chime(t, f))
  tick(21)
  ;[22.75, 23.75].forEach((t) => tick(t, 1500))
  ;[25, 25.75, 26.5, 27.25, 28].forEach((t) => (whoosh(t + 0.1, 0.16), tick(t + 0.1, 1800, 0.08)))
  riser(27.6, 29, 0.24)
  impact(32, 0.85)
  chime(32.05, 440, 0.16)

  // ---- Music: A minor, F, C, G
  const CH = [[55, 220, 261.63, 329.63], [43.65, 174.61, 220, 261.63], [65.41, 196, 261.63, 329.63], [49, 196, 246.94, 293.66]]
  const at = (bar) => CH[((bar % 4) + 4) % 4]
  // Opening and closing drone
  for (const [t, d] of [[0, 3.4], [31.6, 3.3]]) { osc('sawtooth', 55, t, 0.16, 1.2, d - 1.2, pump, { cut: 190, q: 2 }); osc('sine', 55, t, 0.3, 0.8, d - 0.9, pump); osc('sawtooth', 110.4, t, 0.05, 1.6, d - 1.7, pump, { cut: 520, wet: 0.5 }) }
  // Subtle pulse under the silhouette
  for (let t = 0.5; t < 3; t += 0.5) osc('sine', 62, t, 0.28, 0.005, 0.18, fx, { end: 40 })
  const kick = (t, v = 0.9) => { osc('sine', 155, t, v, 0.002, 0.3, drums, { end: 44 }); burst(t, 0.16, 0.001, 0.012, drums, { type: 'highpass', f: 3500 }); pump.gain.setValueAtTime(0.3, t); pump.gain.linearRampToValueAtTime(1, t + 0.3) }
  for (let t = 3, n = 0; t < 32 - 1e-6; t += 0.125, n++) {
    const bar = Math.floor((t - 3) / 2)
    const [root, ...tri] = at(bar)
    const s = n % 16
    const full = t >= 6 && !(t >= 14 && t < 15) && !(t >= 28.5 && t < 29)
    const peak = t >= 18 && t < 32
    if (s === 0) tri.forEach((f, i) => [-7, 7].forEach((d) => osc('sawtooth', f, t, 0.028, 0.35, 1.75, pump, { cut: t < 6 ? 700 : peak ? 2400 : 1300, detune: d, wet: 0.5, pan: (i - 1) * 0.5 })))
    if (full && n % 4 === 0) kick(t)
    else if (t < 6 && s % 8 === 0) kick(t, 0.6)
    // Rolling bass between the kicks
    if (full && n % 4 !== 0) osc('sawtooth', root * (s === 14 ? 2 : 1), t, 0.3, 0.004, 0.11, pump, { cut: peak ? 520 : 340, q: 6 }), osc('sine', root, t, 0.34, 0.004, 0.12, pump)
    if (full && n % 8 === 4) { burst(t, 0.3, 0.001, 0.13, drums, { f: 1900, q: 0.9, wet: 0.22 }); burst(t + 0.012, 0.16, 0.001, 0.08, drums, { f: 2900, q: 1 }) }
    if (t >= 7 && full && n % 2 === 0) burst(t, n % 4 === 2 ? 0.13 : 0.05, 0.001, n % 4 === 2 ? 0.07 : 0.03, drums, { type: 'highpass', f: 8200, pan: 0.15 })
    if (t >= 10 && full && n % 2) burst(t, 0.028, 0.001, 0.02, drums, { type: 'highpass', f: 9500, pan: -0.3 })
    // Arpeggio enters with the close-ups and opens up for the configurator
    if (t >= 10 && full) { const k = [0, 2, 1, 2, 0, 1, 2, 1][n % 8]; osc('triangle', tri[k] * (n % 16 > 7 ? 4 : 2), t, peak ? 0.06 : 0.04, 0.003, 0.2, pump, { cut: peak ? 5200 : 2600, wet: 0.4, pan: n % 2 ? 0.45 : -0.45 }) }
  }

  // ---- Narration, on top
  const vox = new BiquadFilterNode(c, { type: 'highpass', frequency: 75 })
  const warm = new BiquadFilterNode(c, { type: 'lowshelf', frequency: 190, gain: 2.5 })
  const clear = new BiquadFilterNode(c, { type: 'peaking', frequency: 3400, Q: 0.8, gain: 2.5 })
  const level = new DynamicsCompressorNode(c, { threshold: -24, ratio: 3.5, attack: 0.006, release: 0.16 })
  vox.connect(warm).connect(clear).connect(level).connect(gain(1.5, limiter))
  level.connect(gain(0.16, hall))
  const report = []
  for (const l of voice) {
    const raw = Uint8Array.from(atob(l.data), (x) => x.charCodeAt(0)).buffer
    const buf = await c.decodeAudioData(raw)
    // Trim silence so each line starts exactly on its cue.
    const d = buf.getChannelData(0)
    let i0 = 0
    let i1 = d.length - 1
    let top = 0
    for (const v of d) top = Math.max(top, Math.abs(v))
    while (i0 < i1 && Math.abs(d[i0]) < top * 0.02) i0++
    while (i1 > i0 && Math.abs(d[i1]) < top * 0.02) i1--
    const from = Math.max(0, i0 / buf.sampleRate - 0.02)
    const dur = (i1 - i0) / buf.sampleRate + 0.1
    const s = new AudioBufferSourceNode(c, { buffer: buf })
    s.connect(gain(0.75 / top, vox))
    s.start(l.at, from, dur)
    duck.gain.setTargetAtTime(0.42, l.at - 0.06, 0.05)
    duck.gain.setTargetAtTime(1, l.at + dur - 0.02, 0.14)
    report.push({ id: l.id, at: l.at, ends: +(l.at + dur).toFixed(2), over: dur > l.room })
  }
  master.gain.setValueAtTime(0.92, 34.4)
  master.gain.linearRampToValueAtTime(0.0001, 34.98)

  const r = await c.startRendering()
  const L = r.getChannelData(0)
  const R = r.getChannelData(1)
  let peak = 0
  for (let i = 0; i < L.length; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]))
  const k = 0.89 / peak
  const pcm = new Int16Array(L.length * 2)
  for (let i = 0; i < L.length; i++) (pcm[i * 2] = L[i] * k * 32767), (pcm[i * 2 + 1] = R[i] * k * 32767)
  const bytes = new Uint8Array(pcm.buffer)
  let str = ''
  for (let i = 0; i < bytes.length; i += 32768) str += String.fromCharCode(...bytes.subarray(i, i + 32768))
  return { pcm: btoa(str), peak, report }
}, voice)
await b.close()
const pcm = Buffer.from(out.pcm, 'base64')
const h = Buffer.alloc(44)
h.write('RIFF', 0); h.writeUInt32LE(36 + pcm.length, 4); h.write('WAVEfmt ', 8); h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(2, 22); h.writeUInt32LE(48000, 24); h.writeUInt32LE(192000, 28); h.writeUInt16LE(4, 32); h.writeUInt16LE(16, 34); h.write('data', 36); h.writeUInt32LE(pcm.length, 40)
writeFileSync('public/audio/Soniq.wav', Buffer.concat([h, pcm]))
console.log('score', (pcm.length / 192000).toFixed(2) + 's', 'raw peak', out.peak.toFixed(2), voice.length, 'voice lines')
out.report.forEach((r) => console.log(r.id, r.at, '->', r.ends, r.over ? 'TOO LONG' : ''))
