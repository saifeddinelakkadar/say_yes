/**
 * soundEngine.ts — Web Audio API chime synth + optional MP3 crossfade.
 *
 * Zero dependencies beyond the browser's Web Audio API. Fails silently if the
 * audio context cannot be created or an MP3 URL is unreachable.
 */

let audioContext: AudioContext | null = null
let bgmGain: GainNode | null = null
let bgmSource: AudioBufferSourceNode | null = null
let bgmBuffer: AudioBuffer | null = null
let isMuted = false

const ensureContext = (): AudioContext => {
  if (!audioContext) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) throw new Error('Web Audio API not supported')
    audioContext = new Ctor()
  }
  if (audioContext.state === 'suspended') {
    audioContext.resume().catch(() => { /* ignore */ })
  }
  return audioContext
}

const getBgmGain = (): GainNode => {
  if (!bgmGain) {
    const ctx = ensureContext()
    bgmGain = ctx.createGain()
    bgmGain.gain.value = isMuted ? 0 : 0.5
    bgmGain.connect(ctx.destination)
  }
  return bgmGain
}

/** Public API ----------------------------------------------------------- */

export const setMuted = (muted: boolean): void => {
  isMuted = muted
  if (bgmGain) bgmGain.gain.value = muted ? 0 : 0.5
}

export const isAudioMuted = (): boolean => isMuted

export const initAudio = (): void => {
  try { ensureContext() } catch { /* silent */ }
}

/** Play a short cheerful chime (arpeggiated major triad). */
export const playChime = (): void => {
  try {
    const ctx = ensureContext()
    const now = ctx.currentTime
    const notes = [523.25, 659.25, 783.99, 1046.5] // C5 E5 G5 C6
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(freq, now + i * 0.06)
      gain.gain.setValueAtTime(0, now + i * 0.06)
      gain.gain.linearRampToValueAtTime(isMuted ? 0 : 0.12, now + i * 0.06 + 0.02)
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.06 + 0.5)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now + i * 0.06)
      osc.stop(now + i * 0.06 + 0.6)
    })
  } catch { /* silent */ }
}

/** Play a celebratory chord (big major wash + arpeggio). */
export const playCelebrationChord = (): void => {
  try {
    const ctx = ensureContext()
    const now = ctx.currentTime
    const chord = [523.25, 659.25, 783.99, 1046.5, 1318.51]
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = i === 0 ? 'triangle' : 'sine'
      osc.frequency.setValueAtTime(freq, now)
      gain.gain.setValueAtTime(isMuted ? 0 : 0.06, now)
      gain.gain.exponentialRampToValueAtTime(0.001, now + 1.2)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start(now)
      osc.stop(now + 1.2)
    })
    // Arpeggio top
    setTimeout(() => {
      try {
        const ctx2 = ensureContext()
        const n2 = ctx2.currentTime
        ;([1046.5, 1318.51, 1567.98, 2093] as number[]).forEach((f: number, j: number) => {
          const osc = ctx2.createOscillator()
          const gain = ctx2.createGain()
          osc.type = 'sine'
          osc.frequency.setValueAtTime(f, n2 + j * 0.05)
          gain.gain.setValueAtTime(isMuted ? 0 : 0.08, n2 + j * 0.05)
          gain.gain.exponentialRampToValueAtTime(0.001, n2 + j * 0.05 + 0.6)
          osc.connect(gain)
          gain.connect(ctx2.destination)
          osc.start(n2 + j * 0.05)
          osc.stop(n2 + j * 0.05 + 0.7)
        })
      } catch { /* silent */ }
    }, 300)
  } catch { /* silent */ }
}

/** Optional MP3 background music with crossfade. Fails silently if missing. */
export const playBackgroundMusic = async (mp3Url?: string): Promise<void> => {
  if (!mp3Url || isMuted) return
  try {
    const ctx = ensureContext()
    if (!bgmBuffer) {
      const res = await fetch(mp3Url)
      if (!res.ok) return
      const arrayBuffer = await res.arrayBuffer()
      bgmBuffer = await ctx.decodeAudioData(arrayBuffer)
    }
    if (bgmSource) {
      bgmSource.stop()
      bgmSource.disconnect()
    }
    const source = ctx.createBufferSource()
    source.buffer = bgmBuffer
    source.loop = true
    source.connect(getBgmGain())
    source.start(0)
    bgmSource = source
  } catch { /* silent — MP3 absent or undecodable */ }
}

export const stopBackgroundMusic = (): void => {
  if (bgmSource) {
    try { bgmSource.stop() } catch { /* silent */ }
    bgmSource.disconnect()
    bgmSource = null
  }
}
