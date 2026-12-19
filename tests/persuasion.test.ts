import { describe, it, expect } from 'vitest'
import {
  createPersuasionState,
  handleNoClick,
  handleYesClick,
  handleHoldComplete,
  setHoldProgress,
  openSarcasticModal,
  advanceSarcasticModal,
  resetSarcasticModal,
  getDodgedNoPosition,
  isFlipTriggered,
  getMascotMood,
  flipToYesThreshold,
  spawnDecoyClone,
  DECOY_MIN_DIST,
  type PersuasionConfig,
} from '../src/lib/persuasion'

const baseBounds = { width: 800, height: 600 }

const baseConfig = (intensity: 'gentle' | 'balanced' | 'chaos' = 'balanced'): PersuasionConfig => ({
  intensity,
  mechanics: {
    magneticDodge: true,
    guiltTripCopy: true,
    inverseScale: true,
    baitAndSwitch: true,
    decoyClones: true,
    physicsWobble: true,
    sarcasticModal: true,
    flipToYes: true,
    heartCaptcha: true,
    holdToConfirm: true,
  },
  bounds: baseBounds,
  pleaPhrases: ['Please?', 'Pretty please?', 'One more?', 'Okay fine.'],
})

describe('persuasion state machine', () => {
  it('starts at initial state with attempt 0', () => {
    const s = createPersuasionState(baseConfig('balanced'))
    expect(s.attempt).toBe(0)
    expect(s.stage).toBe('initial')
    expect(s.confirmed).toBe(false)
    expect(s.flipTriggered).toBe(false)
    expect(s.noPosition.x).toBeGreaterThanOrEqual(40)
    expect(s.noPosition.x).toBeLessThanOrEqual(760)
    expect(s.yesPosition.x).toBeGreaterThanOrEqual(40)
    expect(s.yesPosition.x).toBeLessThanOrEqual(760)
  })

  it('progresses attempts and flips at threshold for gentle (5)', () => {
    const config = baseConfig('gentle')
    const threshold = flipToYesThreshold('gentle')
    expect(threshold).toBe(5)

    let state = createPersuasionState(config)
    for (let i = 0; i < threshold - 1; i++) {
      state = handleNoClick(state, config)
    }
    expect(isFlipTriggered(state)).toBe(false)
    expect(state.attempt).toBe(threshold - 1)

    state = handleNoClick(state, config)
    expect(isFlipTriggered(state)).toBe(true)
    expect(state.flipTriggered).toBe(true)
  })

  it('progresses attempts and flips at threshold for balanced (3)', () => {
    const config = baseConfig('balanced')
    expect(flipToYesThreshold('balanced')).toBe(3)
    let state = createPersuasionState(config)
    state = handleNoClick(state, config)
    state = handleNoClick(state, config)
    expect(isFlipTriggered(state)).toBe(false)
    state = handleNoClick(state, config)
    expect(isFlipTriggered(state)).toBe(true)
  })

  it('progresses attempts and flips at threshold for chaos (2)', () => {
    const config = baseConfig('chaos')
    expect(flipToYesThreshold('chaos')).toBe(2)
    let state = createPersuasionState(config)
    state = handleNoClick(state, config)
    expect(isFlipTriggered(state)).toBe(false)
    state = handleNoClick(state, config)
    expect(isFlipTriggered(state)).toBe(true)
  })

  it('never yields NaN or out-of-bounds positions', () => {
    const config = baseConfig('chaos')
    let state = createPersuasionState(config)
    for (let i = 0; i < 20; i++) {
      state = handleNoClick(state, config)
      expect(Number.isFinite(state.noPosition.x)).toBe(true)
      expect(Number.isFinite(state.noPosition.y)).toBe(true)
      expect(Number.isFinite(state.yesPosition.x)).toBe(true)
      expect(Number.isFinite(state.yesPosition.y)).toBe(true)
      expect(state.noPosition.x).toBeGreaterThanOrEqual(40)
      expect(state.noPosition.x).toBeLessThanOrEqual(760)
      expect(state.noPosition.y).toBeGreaterThanOrEqual(40)
      expect(state.noPosition.y).toBeLessThanOrEqual(560)
      expect(state.yesPosition.x).toBeGreaterThanOrEqual(40)
      expect(state.yesPosition.x).toBeLessThanOrEqual(760)
      expect(state.yesPosition.y).toBeGreaterThanOrEqual(40)
      expect(state.yesPosition.y).toBeLessThanOrEqual(560)
    }
  })

  it('flipToYes turns No into a glowing Yes button state', () => {
    const config = baseConfig('chaos') // threshold 2
    let state = createPersuasionState(config)
    state = handleNoClick(state, config)
    state = handleNoClick(state, config)
    expect(isFlipTriggered(state)).toBe(true)
    expect(state.mascotMood).toBe('ecstatic')
  })

  it('disabled mechanics are skipped (no crash, state still advances)', () => {
    const config = baseConfig('balanced')
    config.mechanics.magneticDodge = false
    config.mechanics.decoyClones = false
    config.mechanics.baitAndSwitch = false
    let state = createPersuasionState(config)
    state = handleNoClick(state, config)
    expect(state.attempt).toBe(1)
    expect(state.decoyClones).toEqual([])
  })

  it('sarcasticModal opens, advances, and recovers', () => {
    const config = baseConfig('balanced')
    let state = createPersuasionState(config)
    state = handleNoClick(state, config)
    state = openSarcasticModal(state)
    expect(state.sarcasticOpen).toBe(true)
    expect(state.sarcasticStep).toBe(0)

    state = advanceSarcasticModal(state)
    expect(state.sarcasticStep).toBe(1)
    state = advanceSarcasticModal(state)
    expect(state.sarcasticStep).toBe(2)

    // Advance once more triggers recovery
    state = advanceSarcasticModal(state)
    expect(state.sarcasticOpen).toBe(false)
    expect(state.sarcasticStep).toBe(0)
    expect(state.stage).toBe('initial')
    expect(state.decoyClones).toEqual([])
    expect(state.holdProgress).toBe(0)
  })

  it('resetSarcasticModal closes and returns to arena', () => {
    const config = baseConfig('balanced')
    let state = createPersuasionState(config)
    state = openSarcasticModal(state)
    state = resetSarcasticModal(state)
    expect(state.sarcasticOpen).toBe(false)
    expect(state.sarcasticStep).toBe(0)
    expect(state.holdProgress).toBe(0)
  })

  it('yes click confirms and hold complete confirms', () => {
    const config = baseConfig('balanced')
    let state = createPersuasionState(config)
    state = handleYesClick(state)
    expect(state.confirmed).toBe(true)
    expect(state.yesClicked).toBe(true)

    state = createPersuasionState(config)
    state = handleHoldComplete(state)
    expect(state.confirmed).toBe(true)
  })

  it('setHoldProgress clamps between 0 and 1', () => {
    const config = baseConfig('balanced')
    const state = createPersuasionState(config)
    const p1 = setHoldProgress(state, -0.5)
    expect(p1.holdProgress).toBe(0)
    const p2 = setHoldProgress(state, 1.5)
    expect(p2.holdProgress).toBe(1)
    const p3 = setHoldProgress(state, 0.42)
    expect(p3.holdProgress).toBe(0.42)
  })

  it('getDodgedNoPosition clamps to bounds', () => {
    const config = baseConfig('balanced')
    const state = createPersuasionState(config)
    // Cursor far away -> unchanged
    const far = getDodgedNoPosition(state, { x: -1000, y: -1000 }, config)
    expect(far).toEqual(state.noPosition)
    // Cursor on top -> moved away but clamped
    const near = getDodgedNoPosition(state, { x: state.noPosition.x, y: state.noPosition.y }, config)
    expect(near.x).toBeGreaterThanOrEqual(40)
    expect(near.x).toBeLessThanOrEqual(760)
    expect(near.y).toBeGreaterThanOrEqual(40)
    expect(near.y).toBeLessThanOrEqual(560)
  })

  it('getMascotMood reflects attempt and flip', () => {
    const config = baseConfig('balanced')
    let state = createPersuasionState(config)
    expect(getMascotMood(state)).toBe('hopeful')
    state = handleNoClick(state, config)
    expect(getMascotMood(state)).toBe('curious')
    state = handleNoClick(state, config)
    expect(getMascotMood(state)).toBe('shocked')
    state = handleNoClick(state, config) // threshold 3 -> flip
    expect(getMascotMood(state)).toBe('ecstatic')
  })

  it('decoy clones obey collision avoidance vs Yes/No buttons (desktop)', () => {
    const config = baseConfig('balanced')
    config.mechanics.baitAndSwitch = false
    let state = createPersuasionState(config)
    const yes = state.yesPosition
    const no = state.noPosition
    const decoys: Array<{ x: number; y: number }> = []
    for (let i = 0; i < 12; i++) {
      state = handleNoClick(state, config)
      const c = spawnDecoyClone(state, config)
      decoys.push(c)
    }
    // Every decoy must keep a safe distance from both primary buttons.
    for (const c of decoys) {
      expect(Math.hypot(c.x - yes.x, c.y - yes.y)).toBeGreaterThanOrEqual(DECOY_MIN_DIST - 1)
      expect(Math.hypot(c.x - no.x, c.y - no.y)).toBeGreaterThanOrEqual(DECOY_MIN_DIST - 1)
    }
    expect(decoys.length).toBeGreaterThan(0)
  })

  it('decoy clones obey collision avoidance on narrow mobile arena (350x420)', () => {
    const mobileConfig = baseConfig('balanced')
    mobileConfig.mechanics.baitAndSwitch = false
    mobileConfig.mechanics.magneticDodge = false
    mobileConfig.bounds = { width: 350, height: 420 }
    const yes = { x: 100, y: 210 }
    const no = { x: 260, y: 210 }
    const decoys: Array<{ x: number; y: number }> = []
    let state = { ...createPersuasionState(mobileConfig), yesPosition: yes, noPosition: no }
    for (let i = 0; i < 6; i++) {
      state = handleNoClick(state, mobileConfig)
      const c = spawnDecoyClone(state, mobileConfig)
      decoys.push(c)
    }
    for (const c of decoys) {
      expect(Math.hypot(c.x - yes.x, c.y - yes.y)).toBeGreaterThanOrEqual(DECOY_MIN_DIST - 1)
      expect(Math.hypot(c.x - no.x, c.y - no.y)).toBeGreaterThanOrEqual(DECOY_MIN_DIST - 1)
    }
  })

  it('never yields NaN or out-of-bounds positions on tiny container (240x240)', () => {
    const tinyConfig = baseConfig('chaos')
    tinyConfig.bounds = { width: 240, height: 240 }
    let state = createPersuasionState(tinyConfig)
    for (let i = 0; i < 30; i++) {
      state = handleNoClick(state, tinyConfig)
      expect(Number.isFinite(state.noPosition.x)).toBe(true)
      expect(Number.isFinite(state.noPosition.y)).toBe(true)
      expect(Number.isFinite(state.yesPosition.x)).toBe(true)
      expect(Number.isFinite(state.yesPosition.y)).toBe(true)
      expect(state.noPosition.x).toBeGreaterThanOrEqual(40)
      expect(state.noPosition.x).toBeLessThanOrEqual(200)
      expect(state.noPosition.y).toBeGreaterThanOrEqual(40)
      expect(state.noPosition.y).toBeLessThanOrEqual(200)
      expect(state.yesPosition.x).toBeGreaterThanOrEqual(40)
      expect(state.yesPosition.x).toBeLessThanOrEqual(200)
      expect(state.yesPosition.y).toBeGreaterThanOrEqual(40)
      expect(state.yesPosition.y).toBeLessThanOrEqual(200)
    }
  })

  it('flipToYes triggers cleanly across gentle/balanced/chaos', () => {
    for (const intensity of ['gentle', 'balanced', 'chaos'] as const) {
      const config = baseConfig(intensity)
      const threshold = flipToYesThreshold(intensity)
      let state = createPersuasionState(config)
      for (let i = 0; i < threshold - 1; i++) {
        state = handleNoClick(state, config)
      }
      expect(isFlipTriggered(state)).toBe(false)
      state = handleNoClick(state, config)
      expect(isFlipTriggered(state)).toBe(true)
      expect(state.flipTriggered).toBe(true)
    }
  })
})
