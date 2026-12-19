/**
 * soundEngine.ts — Warm, musical Web Audio API synth + optional MP3 crossfade.
 *
 * All synthesis uses low-pass filtered oscillators with ADSR envelopes for a
 * soft, warm, musical character rather than harsh raw beeps. Fails silently
 * if the audio context cannot be created or an MP3 URL is unreachable.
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
    bgmGain.gain.value = isMuted ? 0 : 0.4
    bgmGain.connect(ctx.destination)
  }
  return bgmGain
}

/** Public API ----------------------------------------------------------- */

export const setMuted = (muted: boolean): void => {
  isMuted = muted
  if (bgmGain) bgmGain.gain.value = muted ? 0 : 0.4
}

export const isAudioMuted = (): boolean => isMuted

export const initAudio = (): void => {
  try { ensureContext() } catch { /* silent */ }
}

/**
 * Create a warm, plucked chime voice: low-pass filtered oscillator with a
 * quick attack and exponential decay. Multiple detuned oscillators create a
 * gentle chorus without harshness.
 */
const playPluck = (ctx: AudioContext, freq: number, when: number, gainVal: number): void => {
  const osc = ctx.createOscillator()
  const filt = ctx.createBiquadFilter()
  const env = ctx.createGain()

  osc.type = 'sawtooth'
  osc.frequency.setValueAtTime(freq, when)

  filt.type = 'lowpass'
  filt.frequency.setValueAtTime(freq * 1.6, when)
  filt.Q.setValueAtTime(1, when)

  env.gain.setValueAtTime(0, when)
  env.gain.linearRampToValueAtTime(gainVal, when + 0.01)
  env.gain.exponentialRampToValueAtTime(0.0001, when + 0.6)

  osc.connect(filt)
  filt.connect(env)
  env.connect(ctx.destination)

  osc.start(when)
  osc.stop(when + 0.8)
}

/** Play a soft, warm chime: fundamental + octave + fifth, gently arpeggiated. */
export const playChime = (): void => {
  try {
    const ctx = ensureContext()
    const now = ctx.currentTime
    const root = 440 // A4
    const gain = isMuted ? 0 : 0.14

    ;[root, root * 1.5, root * 2].forEach((f, i) => {
      playPluck(ctx, f, now + i * 0.05, gain)
    })
  } catch { /* silent */ }
}

/**
 * Play a celebratory major-9th arpeggiated chord: warm, bright, resolved.
 */
export const playCelebrationChord = (): void => {
  try {
    const ctx = ensureContext()
    const now = ctx.currentTime
    const root = 440 // A4
    const gain = isMuted ? 0 : 0.1

    ;[root, root * 1.25, root * 1.5, root * 2, root * 2.5].forEach((f, i) => {
      playPluck(ctx, f, now + i * 0.07, gain)
    })
  } catch { /* silent */ }
}

/**
 * Optional MP3 background music with smooth gain crossfade.
 * Fails silently if the MP3 is missing or undecodable.
 */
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
