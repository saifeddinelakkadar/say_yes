import {
  useState,
  useEffect,
  useCallback,
  useMemo,
  useRef,
} from 'react'
import { motion } from 'framer-motion'
import { X, AlertCircle, Heart } from 'lucide-react'
import {
  createPersuasionState,
  handleNoClick as pureHandleNoClick,
  handleYesClick as pureHandleYesClick,
  handleHoldComplete,
  setHoldProgress,
  openSarcasticModal,
  advanceSarcasticModal,
  resetSarcasticModal,
  getDodgedNoPosition,
  isFlipTriggered,
  getMascotMood,
  flipToYesThreshold,
  type PersuasionState,
  type PersuasionConfig,
} from '../../lib/persuasion'
import { playChime, playCelebrationChord } from '../../lib/soundEngine'
import { MascotSvg } from '../MascotSvg'
import { t } from '../../config/i18n'
import type { LangId, MechanicsFlags } from '../../config/schema'
import { useReducedMotion } from '../../hooks/useReducedMotion'

interface ProposalArenaProps {
  config: {
    enableProposalArena: boolean
    intensity: 'gentle' | 'balanced' | 'chaos'
    mechanics: MechanicsFlags
    pleaPhrases: string[]
    theme: string
    lang: LangId
    senderName: string
    partnerName: string
    customQuestion?: string
    customSubtitle?: string
  }
  audioMuted: boolean
  onToggleAudio: () => void
  onConfirmed: () => void
}

const TOUCH_FLOOR = 48
// jsdom/test-safe fallback bounds when ResizeObserver isn't available.
const FALLBACK_BOUNDS = { width: 320, height: 420 }

export const ProposalArena = ({
  config,
  audioMuted,
  onToggleAudio,
  onConfirmed,
}: ProposalArenaProps) => {
  const reducedMotion = useReducedMotion()
  const arenaRef = useRef<HTMLDivElement>(null)
  const [bounds, setBounds] = useState<{ width: number; height: number }>(
    FALLBACK_BOUNDS,
  )

  // Measure the live arena container so bounds clamp to the real viewport.
  // ResizeObserver with a setTimeout fallback keeps jsdom tests deterministic.
  useEffect(() => {
    const el = arenaRef.current
    if (!el) return
    const measure = () => {
      const rect = el.getBoundingClientRect()
      const w = Math.max(TOUCH_FLOOR * 2, rect.width)
      const h = Math.max(TOUCH_FLOOR * 2, rect.height)
      setBounds({ width: w, height: h })
    }
    measure()
    let raf: number
    const loop = () => {
      measure()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const mechanicsConfig: PersuasionConfig = useMemo(
    () => ({
      intensity: config.intensity,
      mechanics: config.mechanics,
      bounds,
      pleaPhrases: config.pleaPhrases,
    }),
    [config.intensity, config.mechanics, config.pleaPhrases, bounds],
  )

  const [state, setState] = useState<PersuasionState>(() =>
    createPersuasionState(mechanicsConfig),
  )
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null)
  const [holdStart, setHoldStart] = useState<number | null>(null)

  // Recreate state when config or bounds change.
  useEffect(() => {
    setState(createPersuasionState(mechanicsConfig))
  }, [mechanicsConfig])

  // Pointer tracking for magnetic dodge (desktop hover + touch)
  const handlePointerMove = useCallback(
    (e: React.PointerEvent | MouseEvent | TouchEvent) => {
      let cx: number, cy: number
      if ('touches' in e) {
        cx = e.touches[0].clientX
        cy = e.touches[0].clientY
      } else {
        cx = e.clientX
        cy = e.clientY
      }
      setCursor({ x: cx, y: cy })
    },
    []
  )

  const handlePointerLeave = useCallback(() => setCursor(null), [])

  const handleNoPointerDown = useCallback(() => {
    setState((s) => pureHandleNoClick(s, mechanicsConfig))
    playChime()
  }, [mechanicsConfig])

  const handleNoClick = useCallback(() => {
    setState((s) => {
      const next = pureHandleNoClick(s, mechanicsConfig)
      if (config.mechanics.sarcasticModal && !next.flipTriggered) {
        return openSarcasticModal(next)
      }
      return next
    })
    playChime()
  }, [mechanicsConfig, config.mechanics.sarcasticModal])

  const handleYesClick = useCallback(() => {
    setState((s) => pureHandleYesClick(s))
    playCelebrationChord()
  }, [])

  const handleHoldStart = useCallback(() => {
    setHoldStart(Date.now())
  }, [])

  const handleHoldEnd = useCallback(() => {
    if (!holdStart) return
    const elapsed = Date.now() - holdStart
    const progress = Math.min(elapsed / 1200, 1)
    setState((s) => setHoldProgress(s, progress))
    if (progress >= 1) {
      setState(handleHoldComplete)
      onConfirmed()
    }
    setHoldStart(null)
  }, [holdStart, onConfirmed])

  const dodgedNo = useMemo(
    () => getDodgedNoPosition(state, cursor ? { x: cursor.x, y: cursor.y } : null, mechanicsConfig),
    [state, cursor, mechanicsConfig]
  )

  if (!config.enableProposalArena) {
    onConfirmed()
    return null
  }

  const threshold = flipToYesThreshold(config.intensity)
  const flipped = isFlipTriggered(state)
  const mood = getMascotMood(state)
  const noScale = Math.max(0.4, 1 - state.attempt * 0.12)
  const yesScale = Math.min(1.6, 1 + state.attempt * 0.1)
  const noRotate = config.mechanics.physicsWobble ? Math.sin(state.attempt * 0.8) * 8 : 0
  const noLabel = flipped ? 'Okay fine, YES' : state.lastNoLabel

  const sarcasticSteps = [
    { title: t(config.lang, 'arena.sure'), body: "That button doesn't work here." },
    { title: t(config.lang, 'arena.notFound'), body: "We've relocated it." },
    { title: t(config.lang, 'arena.correcting'), body: 'Returning you to the arena…' },
  ]

  const question =
    config.customQuestion ||
    (config.partnerName ? `Will you say yes to ${config.partnerName}?` : 'Will you say yes?')

  const subtitle = config.customSubtitle || 'One little word changes everything.'

  return (
    <div className="relative flex flex-col h-full min-h-0">
      <div className="absolute top-4 end-4 z-20">
        <button
          onClick={onToggleAudio}
          aria-label={audioMuted ? 'Unmute' : 'Mute'}
          className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
        >
          {audioMuted ? <X size={18} /> : <Heart size={18} />}
        </button>
      </div>

      <div
        ref={arenaRef}
        className="relative flex-1 w-full max-w-md mx-auto items-center justify-center overflow-hidden min-h-[300px]"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        onTouchStart={(e) => {
          e.preventDefault()
          handlePointerMove(e as unknown as React.PointerEvent)
        }}
        onTouchMove={(e) => {
          e.preventDefault()
          handlePointerMove(e as unknown as React.PointerEvent)
        }}
      >
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ width: bounds.width, height: bounds.height }}
        >
          {state.decoyClones.map((clone) => (
            <div
              key={clone.id + '-floor'}
              style={{
                position: 'absolute',
                left: clone.x - TOUCH_FLOOR / 2,
                top: clone.y - TOUCH_FLOOR / 2,
                width: TOUCH_FLOOR,
                height: TOUCH_FLOOR,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <motion.button
                key={clone.id}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 + Math.sin(Date.now() / 300) * 0.1 }}
                transition={{ type: 'spring', stiffness: 200, damping: 12 }}
                onClick={handleYesClick}
                className="px-3 py-1.5 rounded-full text-[10px] font-bold bg-accent text-text shadow-lg border border-white/20"
                style={{
                  transform: `scale(${1 + Math.sin(Date.now() / 400) * 0.08})`,
                }}
              >
                Yes!
              </motion.button>
            </div>
          ))}

          <div
            style={{
              position: 'absolute',
              left: state.yesPosition.x - TOUCH_FLOOR / 2,
              top: state.yesPosition.y - TOUCH_FLOOR / 2,
              width: TOUCH_FLOOR,
              height: TOUCH_FLOOR,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
            }}
          >
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              animate={{ scale: yesScale }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              onClick={handleYesClick}
              onPointerDown={handleHoldStart}
              onPointerUp={handleHoldEnd}
              onPointerLeave={handleHoldEnd}
              onTouchStart={(e) => { e.preventDefault(); handleHoldStart() }}
              onTouchEnd={(e) => { e.preventDefault(); handleHoldEnd() }}
              className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-rose text-white font-heading font-bold text-xl shadow-[0_0_40px_rgba(232,160,184,0.6)] border border-white/30 hover:bg-rose-dark transition disabled:opacity-60"
              disabled={state.confirmed || flipped}
              style={{
                transform: `scale(${yesScale})`,
              }}
            >
              {state.confirmed ? 'Yes!' : t(config.lang, 'arena.yes')}
            </motion.button>
          </div>

          {flipped ? (
            <div
              style={{
                position: 'absolute',
                left: state.noPosition.x - TOUCH_FLOOR / 2,
                top: state.noPosition.y - TOUCH_FLOOR / 2,
                width: TOUCH_FLOOR,
                height: TOUCH_FLOOR,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
                perspective: 600,
              }}
            >
              <motion.div
                initial={{ rotateY: 0 }}
                animate={{ rotateY: 180 }}
                transition={
                  reducedMotion
                    ? { duration: 0.01 }
                    : { duration: 0.6, ease: 'easeInOut' }
                }
                style={{
                  transformStyle: 'preserve-3d',
                  backfaceVisibility: 'hidden',
                  WebkitBackfaceVisibility: 'hidden',
                }}
                className="flex items-center justify-center gap-2 px-10 py-5 rounded-2xl bg-accent text-text font-heading font-bold text-2xl shadow-[0_0_50px_rgba(212,175,55,0.6)] border border-white/40 hover:bg-accent-hover transition"
                onClick={handleYesClick}
                onPointerDown={handleHoldStart}
                onPointerUp={handleHoldEnd}
                onPointerLeave={handleHoldEnd}
                onTouchStart={(e) => { e.preventDefault(); handleHoldStart() }}
                onTouchEnd={(e) => { e.preventDefault(); handleHoldEnd() }}
              >
                {t(config.lang, 'arena.okayYes')}
              </motion.div>
            </div>
          ) : (
            <div
              style={{
                position: 'absolute',
                left: dodgedNo.x - TOUCH_FLOOR / 2,
                top: dodgedNo.y - TOUCH_FLOOR / 2,
                width: TOUCH_FLOOR,
                height: TOUCH_FLOOR,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                pointerEvents: 'none',
              }}
            >
              <motion.button
                whileHover={{ scale: 0.98 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                    scale: noScale,
                    rotate: noRotate,
                    x: dodgedNo.x - state.noPosition.x,
                    y: dodgedNo.y - state.noPosition.y,
                  }}
                  transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                  onClick={handleNoClick}
                  onPointerDown={handleNoPointerDown}
                  onTouchStart={(e) => { e.preventDefault(); handleNoPointerDown() }}
                  className="flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-white/5 text-text border border-white/20 font-heading font-bold text-xl hover:bg-white/10 transition disabled:opacity-60"
                  disabled={state.confirmed || flipped}
                >
                {noLabel}
              </motion.button>
            </div>
          )}
        </div>

        {holdStart !== null && !state.confirmed && (
          <div
            className="absolute flex items-center justify-center"
            style={{
              left: state.yesPosition.x,
              top: state.yesPosition.y,
              transform: `translate(${state.yesPosition.x}px, ${state.yesPosition.y}px)`,
            }}
          >
            <motion.circle
              animate={{ opacity: 1 }}
              initial={{ opacity: 0 }}
              className="w-14 h-14 rounded-full border-4 border-accent/30"
              style={{ transform: `scale(${1 + state.holdProgress * 0.4})` }}
            />
            <motion.circle
              animate={{ rotate: state.holdProgress * 360 }}
              transition={{ duration: 0.1, repeat: Infinity, ease: 'linear' }}
              className="w-14 h-14 rounded-full border-4 border-accent border-t-transparent"
              style={{ transform: `scale(${1 + state.holdProgress * 0.4})` }}
            />
          </div>
        )}
      </div>

      <div className="p-6 sm:p-8 text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <MascotSvg mood={mood} className="w-10 h-10" />
          <span className="text-lg font-heading font-medium text-text">{question}</span>
        </div>
        <p className="text-text-muted text-sm mb-6">{subtitle}</p>
        <p className="text-text-sm text-text/80 italic mb-2">
          Attempt {state.attempt} / {threshold}
        </p>
        <p className="text-accent text-sm font-medium animate-pulse">
          {config.mechanics.guiltTripCopy && state.attempt > 0 && state.attempt < threshold
            ? state.lastNoLabel
            : ''}
        </p>
      </div>

      {state.sarcasticOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/90 backdrop-blur p-6">
          <div className="card-surface p-8 text-center max-w-sm rounded-2xl border border-white/10">
            <AlertCircle size={32} className="mx-auto mb-4 text-rose" />
            <h3 className="text-xl font-heading font-bold text-text mb-2">
              {sarcasticSteps[state.sarcasticStep].title}
            </h3>
            <p className="text-text-muted text-sm mb-6">
              {sarcasticSteps[state.sarcasticStep].body}
            </p>
            {state.sarcasticStep === 2 ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-accent animate-pulse" style={{ width: '70%' }} />
                </div>
                <p className="text-xs text-text-muted mt-2">Correcting typo…</p>
              </div>
            ) : null}
            <button
              onClick={() => {
                setState((s) => advanceSarcasticModal(s))
                if (state.sarcasticStep === 2) {
                  setTimeout(() => setState(resetSarcasticModal), 900)
                }
              }}
              className="px-6 py-2.5 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition mt-4"
            >
              {state.sarcasticStep === 2 ? 'Back to the arena' : 'Got it'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
