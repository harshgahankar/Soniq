// Speaks the narration with Kokoro (Apache 2.0), fully offline after the first model download.
// It is not a dependency of the film. To re-record: npm i --no-save kokoro-js && npm run voice
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { KokoroTTS } from 'kokoro-js'
import { LINES } from './narration.mjs'

const out = new URL(process.env.VOICE_OUT ? `file:///${process.env.VOICE_OUT}/` : '../public/audio/voice/', import.meta.url)
mkdirSync(out, { recursive: true })
const tts = await KokoroTTS.from_pretrained('onnx-community/Kokoro-82M-v1.0-ONNX', { dtype: 'q8', device: 'cpu' })
for (const l of LINES) {
  const audio = await tts.generate(l.say, { voice: process.env.VOICE ?? 'am_michael', speed: l.speed ?? 0.95 })
  await audio.save(fileURLToPath(new URL(`${l.id}.wav`, out)))
  console.log(l.id, (audio.audio.length / audio.sampling_rate).toFixed(2) + 's', l.say)
}
