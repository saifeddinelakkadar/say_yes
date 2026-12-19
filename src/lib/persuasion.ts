/**
 * persuasion.ts — Pure, framework-agnostic 10-stage persuasion state machine.
 *
 * Manages attempt count, active stage, enabled mechanics flags, intensity,
 * safe bounded coordinates, mascot mood, and button states. No React, no DOM.
 */

import type { MechanicsFlags, Intensity } from '../config/schema'

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type MascotMood = 'hopeful' | 'curious' | 'shocked' | 'pleading' | 'dramatic' | 'ecstatic'

export type Stage =
  | 'initial'
  | 'dodging'
  | 'shrinking'
  | 'swapping'
  | 'cloning'
  | 'wobbling'
  | 'flipping'
  | 'confirmed'

export interface Point { x: number; y: number }

export interface DecoyClone { id: string; x: number; y: number }

export interface PersuasionConfig {
  intensity: Intensity
  mechanics: MechanicsFlags
  bounds: { width: number; height: number }
  pleaPhrases: string[]
}

export interface PersuasionState {
  attempt: number
  stage: Stage
  maxAttempts: number
  yesClicked: boolean
  confirmed: boolean
  flipTriggered: boolean
  sarcasticOpen: boolean
  sarcasticStep: 0 | 1 | 2
  holdProgress: number // 0 -> 1
  noPosition: Point
  yesPosition: Point
  decoyClones: DecoyClone[]
  mascotMood: MascotMood
  lastNoLabel: string
  bounds: { width: number; height: number }
}

// ---------------------------------------------------------------------------
// Constants
// ---------------------------------------------------------------------------

const MARGIN = 40 // px safe margin so buttons never leave the viewport
const DODGE_RADIUS = 140
const DODGE_DISTANCE = 120
const FLIP_THRESHOLDS: Record<Intensity, number> = { gentle: 5, balanced: 3, chaos: 2 }
const MAX_DECOY_CLONES = 6
const MOBILE_MAX_DECOY_CLONES = 2
// Minimum center-to-center distance so decoys never overlap the primary buttons or each other.
export const DECOY_MIN_DIST = 78

const PLEA_BY_ATTEMPT: Record<number, string> = {
  1: "Please? I'm asking nicely.",
  2: 'Pretty please with a cherry on top.',
  3: 'I pinky-promise forever.',
  4: 'One yes and I never ask again.',
  5: 'I will bring you coffee every morning.',
  6: 'Okay, fine — I will do all the dishes for a year.',
  7: 'You are breaking my poor little heart.',
  8: 'Say yes and I will be your biggest fan.',
  9: 'Please say yes before I implode.',
  10: 'Okay fine, YES',
}

// ---------------------------------------------------------------------------
// Helpers (pure)
// ---------------------------------------------------------------------------

const clamp = (value: number, min: number, max: number): number =>
  Math.min(Math.max(value, min), max)

const clampPoint = (p: Point, bounds: { width: number; height: number }): Point => ({
  x: clamp(p.x, MARGIN, Math.max(MARGIN, bounds.width - MARGIN)),
  y: clamp(p.y, MARGIN, Math.max(MARGIN, bounds.height - MARGIN)),
})

const dist = (a: Point, b: Point): number =>
  Math.hypot(a.x - b.x, a.y - b.y)

/** Spawn a decoy clone at a random safe point that avoids the Yes/No buttons
 *  and every existing decoy by at least DECOY_MIN_DIST px. Retries up to 40
 *  times; falls back to a point pushed away from Yes if crowded.
 */
export const spawnDecoyClone = (
  state: PersuasionState,
  config: PersuasionConfig,
): DecoyClone => {
  const { width, height } = config.bounds
  const tryPoint = (p: Point): boolean => {
    if (dist(p, state.yesPosition) < DECOY_MIN_DIST) return false
    if (dist(p, state.noPosition) < DECOY_MIN_DIST) return false
    for (const c of state.decoyClones) {
      if (dist(p, c) < DECOY_MIN_DIST) return false
    }
    return true
  }
  let attempt = 0
  let p: Point
  do {
    p = {
      x: MARGIN + Math.random() * Math.max(1, width - 2 * MARGIN),
      y: MARGIN + Math.random() * Math.max(1, height - 2 * MARGIN),
    }
    attempt++
  } while (!tryPoint(p) && attempt < 40)
  if (!tryPoint(p)) {
    const dx = state.noPosition.x - state.yesPosition.x
    const dy = state.noPosition.y - state.yesPosition.y
    const mag = Math.hypot(dx, dy) || 1
    p = {
      x: clamp(state.yesPosition.x + (dx / mag) * DECOY_MIN_DIST, MARGIN, width - MARGIN),
      y: clamp(state.yesPosition.y + (dy / mag) * DECOY_MIN_DIST, MARGIN, height - MARGIN),
    }
  }
  return {
    id: `decoy-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    x: p.x,
    y: p.y,
  }
}

const mascotMoodForAttempt = (attempt: number): MascotMood => {
  if (attempt === 0) return 'hopeful'
  if (attempt === 1) return 'curious'
  if (attempt === 2) return 'shocked'
  if (attempt === 3) return 'pleading'
  if (attempt >= 4) return 'dramatic'
  return 'hopeful'
}

const getNoLabel = (attempt: number, config: PersuasionConfig): string => {
  if (!config.mechanics.guiltTripCopy) return 'No'
  if (attempt >= flipToYesThreshold(config.intensity)) return 'Okay fine, YES'
  const phrase = config.pleaPhrases[attempt % config.pleaPhrases.length] ?? PLEA_BY_ATTEMPT[attempt]
  return phrase ?? 'No'
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------

export const flipToYesThreshold = (intensity: Intensity): number =>
  FLIP_THRESHOLDS[intensity]

export const maxDecoyClones = (isMobile: boolean): number =>
  isMobile ? MOBILE_MAX_DECOY_CLONES : MAX_DECOY_CLONES

/**
 * Create the initial persuasion state.
 */
export const createPersuasionState = (config: PersuasionConfig): PersuasionState => {
  const centerX = config.bounds.width / 2
  const centerY = config.bounds.height / 2
  return {
    attempt: 0,
    stage: 'initial',
    maxAttempts: flipToYesThreshold(config.intensity),
    yesClicked: false,
    confirmed: false,
    flipTriggered: false,
    sarcasticOpen: false,
    sarcasticStep: 0,
    holdProgress: 0,
    noPosition: clampPoint({ x: centerX + 120, y: centerY }, config.bounds),
    yesPosition: clampPoint({ x: centerX - 120, y: centerY }, config.bounds),
    decoyClones: [],
    mascotMood: 'hopeful',
    lastNoLabel: 'No',
    bounds: config.bounds,
  }
}

/**
 * Handle a "No" click / activation. Returns the next state.
 * Applies: attempt++, guilt copy, inverse scale, magnetic dodge reset,
 * bait-and-switch swap, decoy clones, physics wobble, flip-to-yes threshold.
 */
export const handleNoClick = (state: PersuasionState, config: PersuasionConfig): PersuasionState => {
  if (state.confirmed || state.flipTriggered) return state

  const attempt = state.attempt + 1
  const maxAttempts = flipToYesThreshold(config.intensity)
  const flipTriggered = attempt >= maxAttempts && config.mechanics.flipToYes

  // Base positions
  const centerX = config.bounds.width / 2
  const centerY = config.bounds.height / 2

  let noPosition = state.noPosition
  let yesPosition = state.yesPosition
  let decoyClones: DecoyClone[] = state.decoyClones
  let stage: Stage = state.stage

  // 1. magneticDodge — nudge No away from center on each failed attempt (simulates dodge target)
  if (config.mechanics.magneticDodge) {
    const awayFromCenter: Point = {
      x: state.noPosition.x > centerX ? centerX + DODGE_DISTANCE : centerX - DODGE_DISTANCE,
      y: centerY + (Math.random() - 0.5) * 60,
    }
    noPosition = clampPoint(awayFromCenter, config.bounds)
    stage = 'dodging'
  }

  // 2. inverseScale — shrink No, grow Yes (handled visually by component via attempt)
  if (config.mechanics.inverseScale) {
    stage = 'shrinking'
  }

  // 3. baitAndSwitch — occasional spring swap of Yes/No positions
  if (config.mechanics.baitAndSwitch && attempt % 3 === 0) {
    const tmp = noPosition
    noPosition = yesPosition
    yesPosition = tmp
    stage = 'swapping'
  }

  // 4. decoyClones — spawn extra mini Yes buttons around the arena
  if (config.mechanics.decoyClones && attempt % 2 === 0) {
    const cap = maxDecoyClones(config.bounds.width < 640)
    const newClone = spawnDecoyClone(state, config)
    decoyClones = [...state.decoyClones, newClone].slice(-cap)
    stage = 'cloning'
  }

  // 5. physicsWobble — No wobbles nervously
  if (config.mechanics.physicsWobble) {
    stage = 'wobbling'
  }

  return {
    ...state,
    attempt,
    stage,
    maxAttempts,
    flipTriggered,
    noPosition,
    yesPosition,
    decoyClones,
    mascotMood: attempt >= maxAttempts ? 'ecstatic' : mascotMoodForAttempt(attempt),
    lastNoLabel: getNoLabel(attempt, config),
  }
}

/**
 * Handle a "Yes" click / activation.
 */
export const handleYesClick = (state: PersuasionState): PersuasionState => {
  if (state.confirmed) return state
  return {
    ...state,
    yesClicked: true,
    confirmed: true,
    stage: 'confirmed',
    mascotMood: 'ecstatic',
  }
}

/**
 * Handle hold-to-confirm completion.
 */
export const handleHoldComplete = (state: PersuasionState): PersuasionState =>
  handleYesClick(state)

/**
 * Update hold progress (0 -> 1). Pure.
 */
export const setHoldProgress = (state: PersuasionState, progress: number): PersuasionState => ({
  ...state,
  holdProgress: clamp(progress, 0, 1),
})

/**
 * Open the sarcastic modal.
 */
export const openSarcasticModal = (state: PersuasionState): PersuasionState => ({
  ...state,
  sarcasticOpen: true,
  sarcasticStep: 0,
  stage: state.stage,
})

/**
 * Advance the sarcastic modal step. After step 2, resets back to the arena.
 */
export const advanceSarcasticModal = (state: PersuasionState): PersuasionState => {
  if (state.sarcasticStep === 2) {
    // Recovery: close modal, reset positions to safe center, back to arena.
    return {
      ...state,
      sarcasticOpen: false,
      sarcasticStep: 0,
      stage: 'initial',
      noPosition: clampPoint(
        { x: state.bounds.width / 2 + 120, y: state.bounds.height / 2 },
        state.bounds,
      ),
      yesPosition: clampPoint(
        { x: state.bounds.width / 2 - 120, y: state.bounds.height / 2 },
        state.bounds,
      ),
      decoyClones: [],
      holdProgress: 0,
    }
  }
  return { ...state, sarcasticStep: (state.sarcasticStep + 1) as 0 | 1 | 2 }
}

/**
 * Reset / close the sarcastic modal and return to the arena.
 */
export const resetSarcasticModal = (state: PersuasionState): PersuasionState => ({
  ...state,
  sarcasticOpen: false,
  sarcasticStep: 0,
  stage: 'initial',
  holdProgress: 0,
})

/**
 * Compute the dodged No position when the cursor/pointer approaches (magneticDodge).
 * Returns the current position if not dodging, or a safe bounded point away from cursor.
 */
export const getDodgedNoPosition = (
  state: PersuasionState,
  cursor: Point | null,
  config: PersuasionConfig,
): Point => {
  if (!config.mechanics.magneticDodge || !cursor) return state.noPosition
  if (dist(state.noPosition, cursor) > DODGE_RADIUS) return state.noPosition

  // Move away from cursor along the same axis, clamped to bounds.
  const dx = state.noPosition.x - cursor.x
  const dy = state.noPosition.y - cursor.y
  const magnitude = Math.hypot(dx, dy) || 1
  const away: Point = {
    x: state.noPosition.x + (dx / magnitude) * DODGE_DISTANCE,
    y: state.noPosition.y + (dy / magnitude) * DODGE_DISTANCE,
  }
  return clampPoint(away, config.bounds)
}

/**
 * Get the mascot mood for the current state.
 */
export const getMascotMood = (state: PersuasionState): MascotMood => state.mascotMood

/**
 * Check whether flipToYes has triggered.
 */
export const isFlipTriggered = (state: PersuasionState): boolean => state.flipTriggered
