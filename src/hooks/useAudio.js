import { useSyncExternalStore } from 'react'
import { audio, subscribe } from '../utils/audio'

const snapshot = () => `${audio.playing}|${audio.ambient}|${audio.mode}|${audio.volume}|${audio.gains.join()}`
/** Re-renders whenever the audio engine's state changes. */
export function useAudio() {
  useSyncExternalStore(subscribe, snapshot)
  return audio
}
