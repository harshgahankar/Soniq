// Original generative audio. Everything is synthesised with the Web Audio API on demand,
// so nothing plays, downloads or asks for permission until the visitor presses play.

export const BANDS = [
  { id: 'sub', name: 'Sub', hz: 60, type: 'lowshelf' },
  { id: 'bass', name: 'Bass', hz: 180, type: 'peaking' },
  { id: 'mid', name: 'Mid', hz: 900, type: 'peaking' },
  { id: 'presence', name: 'Presence', hz: 3600, type: 'peaking' },
  { id: 'air', name: 'Air', hz: 9500, type: 'highshelf' },
]
export const PRESETS = {
  bass: { name: 'Bass', note: 'Weight below 200 Hz, held in check so voices stay clear.', gains: [9, 5, -2, -1, 1] },
  balanced: { name: 'Balanced', note: 'Level from end to end. The place to start.', gains: [0, 0, 0, 0, 0] },
  clarity: { name: 'Clarity', note: 'Presence and air lifted for voices, strings and detail.', gains: [-4, -2, 1, 5, 6] },
}

const BPM = 92
const STEP = 60 / BPM / 4
// A minor 9, F major 7, C major 9, G6
const CHORDS = [
  { root: 55, pad: [220, 261.63, 329.63, 493.88] },
  { root: 43.65, pad: [174.61, 261.63, 329.63, 440] },
  { root: 65.41, pad: [196, 246.94, 329.63, 587.33] },
  { root: 49, pad: [196, 246.94, 293.66, 440] },
]
const PLUCKS = [0, 3, 1, 2, 3, 2, 0, 3]

let ctx
let nodes
let timer
let step = 0
let nextTime = 0
const listeners = new Set()

export const audio = {
  playing: false, // music
  ambient: false, // room soundscape
  mode: 'anc',
  volume: 0.6,
  gains: [0, 0, 0, 0, 0],
}
const emit = () => listeners.forEach((l) => l())
export const subscribe = (l) => (listeners.add(l), () => listeners.delete(l))

function noiseBuffer(seconds, brown) {
  const b = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate)
  const d = b.getChannelData(0)
  let last = 0
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1
    last = (last + 0.02 * w) / 1.02
    d[i] = brown ? last * 3.5 : w
  }
  return b
}

function setup() {
  if (ctx) return
  ctx = new (window.AudioContext || window.webkitAudioContext)()
  const master = new GainNode(ctx, { gain: audio.volume })
  const limiter = new DynamicsCompressorNode(ctx, { threshold: -10, ratio: 8, attack: 0.004, release: 0.2 })
  const analyser = new AnalyserNode(ctx, { fftSize: 2048, smoothingTimeConstant: 0.82, minDecibels: -92, maxDecibels: -14 })
  const music = new GainNode(ctx, { gain: 0 })
  const bands = BANDS.map((b, i) => new BiquadFilterNode(ctx, { type: b.type, frequency: b.hz, Q: 0.8, gain: audio.gains[i] }))
  ;[music, ...bands, limiter, analyser, master, ctx.destination].reduce((a, b) => (a.connect(b), b))

  // Room: low rumble, mid murmur and occasional bright detail.
  const room = new GainNode(ctx, { gain: 0 })
  const makeRoom = (brown, type, frequency, Q, gain) => {
    const src = new AudioBufferSourceNode(ctx, { buffer: noiseBuffer(4, brown), loop: true })
    const f = new BiquadFilterNode(ctx, { type, frequency, Q })
    const g = new GainNode(ctx, { gain })
    src.connect(f).connect(g).connect(room)
    src.start()
    return g
  }
  const rumble = makeRoom(true, 'lowpass', 190, 0.7, 0.9)
  const murmur = makeRoom(false, 'bandpass', 620, 1.6, 0.16)
  const hiss = makeRoom(false, 'highpass', 4200, 0.5, 0.018)
  const lfo = new OscillatorNode(ctx, { frequency: 0.23 })
  lfo.connect(new GainNode(ctx, { gain: 0.06 })).connect(murmur.gain)
  lfo.start()
  room.connect(limiter)

  // Short synthetic hall for the plucks and pad.
  const len = ctx.sampleRate * 2.2
  const ir = ctx.createBuffer(2, len, ctx.sampleRate)
  for (let c = 0; c < 2; c++) {
    const d = ir.getChannelData(c)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3)
  }
  const reverb = new ConvolverNode(ctx, { buffer: ir })
  const wet = new GainNode(ctx, { gain: 0.35 })
  reverb.connect(wet).connect(music)
  nodes = { master, analyser, music, bands, room, rumble, murmur, hiss, reverb, noise: noiseBuffer(1, false) }
}

const env = (param, t, peak, attack, decay) => {
  param.setValueAtTime(0.0001, t)
  param.linearRampToValueAtTime(peak, t + attack)
  param.exponentialRampToValueAtTime(0.0001, t + attack + decay)
}

function voice(type, freq, t, peak, attack, decay, { cutoff = 18000, wet = false, detune = 0 } = {}) {
  const o = new OscillatorNode(ctx, { type, frequency: freq, detune })
  const f = new BiquadFilterNode(ctx, { type: 'lowpass', frequency: cutoff, Q: 0.6 })
  const g = new GainNode(ctx, { gain: 0 })
  env(g.gain, t, peak, attack, decay)
  o.connect(f).connect(g).connect(nodes.music)
  if (wet) g.connect(nodes.reverb)
  o.start(t)
  o.stop(t + attack + decay + 0.05)
  return o
}

function hat(t, peak, decay) {
  const s = new AudioBufferSourceNode(ctx, { buffer: nodes.noise })
  const f = new BiquadFilterNode(ctx, { type: 'highpass', frequency: 7800 })
  const g = new GainNode(ctx, { gain: 0 })
  env(g.gain, t, peak, 0.001, decay)
  s.connect(f).connect(g).connect(nodes.music)
  s.start(t, Math.random() * 0.5)
  s.stop(t + decay + 0.05)
}

function schedule() {
  while (nextTime < ctx.currentTime + 0.15) {
    const t = nextTime
    const s = step % 16
    const bar = Math.floor(step / 16) % 4
    const c = CHORDS[bar]
    if (s === 0) c.pad.forEach((f, i) => [-6, 6].forEach((d) => voice('sawtooth', f, t, 0.032, 0.5, STEP * 17, { cutoff: 900 + i * 260, wet: true, detune: d })))
    if (s === 0 || s === 7 || s === 10) voice('sine', c.root, t, 0.5, 0.012, s === 0 ? 0.7 : 0.34), voice('triangle', c.root * 2, t, 0.09, 0.008, 0.25, { cutoff: 500 })
    if (s % 4 === 0) voice('sine', 120, t, 0.62, 0.002, 0.2).frequency.exponentialRampToValueAtTime(42, t + 0.11)
    if (s % 2 === 0) hat(t, s % 4 === 2 ? 0.1 : 0.045, s % 4 === 2 ? 0.09 : 0.035)
    if (s % 2 === 1 || s === 4) voice('triangle', c.pad[PLUCKS[(s + bar) % 8]] * 2, t, 0.075, 0.004, 0.42, { cutoff: 5200, wet: true })
    step++
    nextTime += STEP
  }
}

// Illustrative mix per mode: how much of the room reaches you.
const ROOM = { anc: [0.04, 0.05, 0.1], transparency: [0.5, 1.15, 1.5], standard: [0.95, 0.5, 0.25] }
function applyRoom(time = 0.5) {
  const t = ctx.currentTime
  const [low, mid, high] = ROOM[audio.mode]
  nodes.rumble.gain.setTargetAtTime(0.9 * low, t, time / 3)
  nodes.murmur.gain.setTargetAtTime(0.16 * mid, t, time / 3)
  nodes.hiss.gain.setTargetAtTime(0.018 * high, t, time / 3)
}

const updateMusic = () => {
  // Under the room scene the music sits lower so the change in the room is what you notice.
  const level = audio.playing ? 0.9 : audio.ambient ? 0.34 : 0
  nodes.music.gain.setTargetAtTime(level, ctx.currentTime, 0.08)
  clearInterval(timer)
  if (level) {
    nextTime = Math.max(nextTime, ctx.currentTime + 0.05)
    timer = setInterval(schedule, 40)
    schedule()
  } else {
    step = 0
  }
}

export async function setPlaying(on) {
  setup()
  await ctx.resume()
  audio.playing = on
  if (on) {
    audio.ambient = false
    nodes.room.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
  }
  updateMusic()
  emit()
}

export async function setAmbient(on) {
  setup()
  await ctx.resume()
  audio.ambient = on
  if (on) audio.playing = false
  applyRoom(0.1)
  nodes.room.gain.setTargetAtTime(on ? 0.9 : 0, ctx.currentTime, 0.15)
  updateMusic()
  emit()
}

export function setMode(mode) {
  audio.mode = mode
  if (ctx) applyRoom()
  emit()
}

export function setGains(gains) {
  audio.gains = gains
  if (ctx) nodes.bands.forEach((b, i) => b.gain.setTargetAtTime(gains[i], ctx.currentTime, 0.06))
  emit()
}

export function setVolume(v) {
  audio.volume = v
  if (ctx) nodes.master.gain.setTargetAtTime(v, ctx.currentTime, 0.03)
  emit()
}

export function stopAudio() {
  if (!ctx || (!audio.playing && !audio.ambient)) return
  audio.playing = audio.ambient = false
  nodes.room.gain.setTargetAtTime(0, ctx.currentTime, 0.1)
  updateMusic()
  emit()
}

const bins = new Uint8Array(1024)
/** Fills `out` with 0–1 levels on a log axis from 30 Hz to 16 kHz. Returns false when silent. */
export function readSpectrum(out) {
  if (!ctx || !(audio.playing || audio.ambient)) return false
  nodes.analyser.getByteFrequencyData(bins)
  const hz = ctx.sampleRate / 2048
  for (let i = 0; i < out.length; i++) {
    const at = (30 * Math.pow(16000 / 30, i / (out.length - 1))) / hz
    const lo = Math.floor(at)
    const hi = Math.min(1023, lo + 1)
    // Music falls off with frequency; a gentle tilt keeps treble detail visible.
    out[i] = Math.min(1, ((bins[lo] + (bins[hi] - bins[lo]) * (at - lo)) / 255) * (0.82 + (0.5 * i) / out.length))
  }
  return true
}
