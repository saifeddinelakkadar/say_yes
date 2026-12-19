import { vi } from 'vitest'

// Silence Web Audio API in tests
Object.defineProperty(window, 'AudioContext', {
  writable: true,
  value: vi.fn(() => ({
    createOscillator: () => ({
      connect: () => {},
      start: () => {},
      stop: () => {},
      frequency: { setValueAtTime: () => {} },
      type: 'sine',
    }),
    createGain: () => ({
      connect: () => {},
      gain: { setValueAtTime: () => {}, linearRampToValueAtTime: () => {}, exponentialRampToValueAtTime: () => {} },
    }),
    createBufferSource: () => ({
      connect: () => {},
      start: () => {},
      stop: () => {},
      loop: false,
      buffer: null,
    }),
    decodeAudioData: async () => ({}),
    currentTime: 0,
    state: 'running',
    resume: async () => {},
    destination: {},
  })),
})
