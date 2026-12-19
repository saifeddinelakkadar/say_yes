import { useState, useCallback, useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { Lock, Key, Volume2, VolumeX } from 'lucide-react'
import { initAudio, playBackgroundMusic } from '../../lib/soundEngine'
import { MascotSvg } from '../MascotSvg'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { t } from '../../config/i18n'
import type { LangId } from '../../config/schema'

interface GateEnvelopeProps {
  config: {
    enableGate: boolean
    gatePasscode?: string
    gateHint?: string
    audioUrl?: string
    theme: string
    lang: LangId
    senderName: string
    partnerName: string
  }
  onUnlock: () => void
  audioMuted: boolean
  onToggleAudio: () => void
}

const WAX_CRACK_DURATION = 700

export const GateEnvelope = ({
  config,
  onUnlock,
  audioMuted,
  onToggleAudio,
}: GateEnvelopeProps) => {
  const reducedMotion = useReducedMotion()

  const [stage, setStage] = useState<'sealed' | 'unsealing'>('sealed')
  const [passcode, setPasscode] = useState('')
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const passcodeRef = useRef<HTMLInputElement>(null)

  const initials = `${config.senderName?.charAt(0) ?? 'A'}&${config.partnerName?.charAt(0) ?? 'S'}`

  const hintShown = wrongAttempts >= 2 && !!config.gateHint

  // Init audio context on first gesture.
  useEffect(() => {
    initAudio()
  }, [])

  const handleUnlock = useCallback(() => {
    if (!config.enableGate) {
      beginUnseal()
      return
    }
    if (config.gatePasscode) {
      const trimmed = passcode.trim()
      if (trimmed.toLowerCase() === config.gatePasscode.toLowerCase()) {
        setWrongAttempts(0)
        beginUnseal()
      } else {
        setWrongAttempts((n) => n + 1)
        if (passcodeRef.current) passcodeRef.current.focus()
      }
    } else {
      beginUnseal()
    }
  }, [config, passcode, onUnlock])

  const beginUnseal = () => {
    setStage('unsealing')
  }

  const handleSealComplete = () => {
    // Start background music once the seal breaks (fails silently if absent).
    if (config.audioUrl && !audioMuted) {
      playBackgroundMusic(config.audioUrl)
    }
    onUnlock()
  }

  // Auto-advance to Act 2 once the unseal choreography finishes.
  useEffect(() => {
    if (stage !== 'unsealing') return
    const t = setTimeout(() => {
      handleSealComplete()
    }, WAX_CRACK_DURATION + 700)
    return () => clearTimeout(t)
  }, [stage, handleSealComplete])

  const handlePasscodeKey = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter') handleUnlock()
    },
    [handleUnlock],
  )

  // Variants for the choreographed open sequence.
  const flapVariants = {
    closed: { rotateX: 0, zIndex: 25 },
    open: {
      rotateX: reducedMotion ? 0 : 110,
      zIndex: 2,
      transition: { duration: 0.6, ease: 'easeInOut' as const },
    },
  } as const

  if (stage === 'unsealing') {
    // Still rendering the envelope mid-choreography; the timeout above advances.
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg p-6">
      {/* Mute toggle pinned top */}
      <div className="absolute top-4 end-4 z-50">
        <button
          onClick={onToggleAudio}
          aria-label={audioMuted ? 'Unmute' : 'Mute'}
          className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
        >
          {audioMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      <div className="relative w-full max-w-md aspect-square flex items-center justify-center overflow-hidden">
        {/* Envelope back panel */}
        <div
          className="absolute inset-0 bg-bg-surface/70 backdrop-blur-md rounded-[22%] border border-white/10"
          style={{ transform: 'rotate(-3deg)' }}
        />
        {/* Envelope front panel */}
        <div
          className="absolute inset-8 bg-bg-surface/50 backdrop-blur-sm rounded-[20%] border border-white/6"
          style={{ transform: 'rotate(2deg)' }}
        />

        {/* Vellum letter peeking from the top of the pocket */}
        <div
          className="absolute top-[8%] left-[12%] right-[12%] h-[34%] bg-white/6 rounded-xl border border-white/10 shadow-inner flex items-center justify-center overflow-hidden"
        >
          <div className="text-text/30 text-6xl font-display italic select-none">
            {initials.replace('&', '&amp;')}
          </div>
        </div>

        {/* Top triangular flap — hinges open during unseal */}
        <motion.div
          initial={{ rotateX: 0 }}
          animate={stage === 'unsealing' ? 'open' : 'closed'}
          variants={flapVariants}
          className="absolute top-0 left-0 w-full h-[48%] bg-bg-surface/60 border-t border-white/8"
          style={{
            transformOrigin: 'top center',
            clipPath: 'polygon(0 0, 100% 0, 50% 60%, 0 0)',
            zIndex: 25,
          }}
        />

        {/* Left flap */}
        <div
          className="absolute top-[48%] left-0 h-[26%] w-[18%] bg-bg-surface/55 border-l border-white/6"
        />
        {/* Right flap */}
        <div
          className="absolute top-[48%] right-0 h-[26%] w-[18%] bg-bg-surface/55 border-r border-white/6"
        />
        {/* Bottom flap */}
        <div
          className="absolute bottom-0 left-0 w-full h-[22%] bg-bg-surface/60 border-b border-white/6"
        />

        {/* Wax seal — clickable centerpiece */}
        <motion.div
          initial={{ scale: 0.9 }}
          animate={stage === 'unsealing' ? { scale: 0.85, rotate: reducedMotion ? 0 : 8, y: -14 } : { scale: 1, rotate: 0, y: 0 }}
          transition={{ type: 'spring', stiffness: 300, damping: 22 }}
          className="relative z-30 cursor-pointer group"
          onClick={handleUnlock}
          onKeyDown={(e) => { if (e.key === 'Enter') handleUnlock() }}
          tabIndex={0}
          role="button"
          aria-label={t(config.lang, 'gate.seal')}
        >
          {/* Wax crack / split animation on lift */}
          {stage === 'unsealing' && (
            <motion.div
              initial={{ scale: 1, opacity: 1 }}
              animate={{
                scale: 1.05,
                opacity: 0,
                rotate: reducedMotion ? 0 : 12,
              }}
              transition={{
                duration: WAX_CRACK_DURATION / 1000,
                ease: 'easeOut',
              }}
              className="absolute inset-0 rounded-full bg-rose/30 border-4 border-rose/60"
            />
          )}
          <div
            className="w-32 h-32 rounded-full bg-rose border-4 border-white/20 shadow-[0_0_45px_rgba(217,142,160,0.45)] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
          >
            <div className="w-17 h-17 rounded-full bg-bg-surface/80 border-2 border-white/30 flex items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-seal flex items-center justify-center text-text font-bold text-xl">
                <Lock size={20} strokeWidth={2} />
              </div>
            </div>
          </div>
          <p className="mt-3 text-text font-display text-sm uppercase tracking-widest">
            {t(config.lang, 'gate.seal')}
          </p>
        </motion.div>

        {/* Passcode ribbon note — appears when passcode configured and seal engaged */}
        {config.gatePasscode && stage === 'sealed' && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="absolute bottom-[14%] left-[8%] right-[8%] flex flex-col items-center gap-2 pointer-events-none"
          >
            <div className="pointer-events-auto flex flex-col items-center gap-2 w-full max-w-sm">
              <label className="text-text-sm text-text">
                {t(config.lang, 'gate.passcode')}
              </label>
              <input
                ref={passcodeRef}
                type="password"
                value={passcode}
                onChange={(e) => setPasscode(e.target.value)}
                onKeyDown={handlePasscodeKey}
                placeholder={t(config.lang, 'gate.passcode')}
                className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
              />
              <button
                onClick={handleUnlock}
                disabled={passcode.trim().length === 0}
                className="w-full py-3 rounded-xl bg-accent text-[#0b0711] font-medium hover:bg-accent-hover transition disabled:opacity-50"
              >
                {t(config.lang, 'gate.unlock')}
              </button>
            </div>
            {hintShown && (
              <div className="pointer-events-auto mt-2 text-xs text-rose/80 flex items-center gap-1">
                <Key size={14} />
                {t(config.lang, 'gate.hint')}: {config.gateHint}
              </div>
            )}
            {wrongAttempts > 0 && !hintShown && config.gateHint && (
              <div className="mt-1 text-xs text-text-muted italic">
                {t(config.lang, 'gate.wrong')}
              </div>
            )}
          </motion.div>
        )}
      </div>

      <div className="mt-8 flex items-center gap-2 text-xs text-text-muted">
        <MascotSvg mood="hopeful" className="w-5 h-5" />
        <span>{t(config.lang, 'gate.audioUnlock')}</span>
      </div>
    </div>
  )
}
