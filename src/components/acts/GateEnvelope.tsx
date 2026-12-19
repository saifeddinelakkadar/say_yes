import { useState, useRef, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Lock, Key, Volume2, VolumeX } from 'lucide-react'
import { initAudio, playBackgroundMusic } from '../../lib/soundEngine'
import { MascotSvg } from '../MascotSvg'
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

export const GateEnvelope = ({ config, onUnlock, audioMuted, onToggleAudio }: GateEnvelopeProps)=> {
  const [unlocked, setUnlocked] = useState(false)
  const [passcode, setPasscode] = useState('')
  const [wrongAttempts, setWrongAttempts] = useState(0)
  const [audioInitialized, setAudioInitialized] = useState(false)
  const passcodeRef = useRef<HTMLInputElement>(null)

  const handleUnlock = useCallback(() => {
    if (!config.enableGate) {
      setUnlocked(true)
      onUnlock()
      return
    }
    if (config.gatePasscode) {
      const trimmed = passcode.trim()
      if (trimmed.toLowerCase() === config.gatePasscode.toLowerCase()) {
        setUnlocked(true)
        setWrongAttempts(0)
        onUnlock()
      } else {
        setWrongAttempts((n) => n + 1)
        if (passcodeRef.current) passcodeRef.current.focus()
      }
    } else {
      setUnlocked(true)
      onUnlock()
    }
  }, [config, passcode, onUnlock])

  // Init audio on first interaction
  useEffect(() => {
    if (!audioInitialized && !unlocked) {
      initAudio()
      setAudioInitialized(true)
    }
  }, [audioInitialized, unlocked])

  // Auto-play background music once unlocked + audio init
  useEffect(() => {
    if (unlocked && config.audioUrl && !audioMuted) {
      playBackgroundMusic(config.audioUrl)
    }
  }, [unlocked, config.audioUrl, audioMuted])

  const handlePasscodeKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleUnlock()
  }

  const wrongCount = wrongAttempts
  const hintRevealed = wrongCount >= 2 && !!config.gateHint

  if (unlocked) return null

  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-bg p-6">
      {/* Mute toggle pinned top */}
      <div className="absolute top-4 end-4 z-10">
        <button
          onClick={onToggleAudio}
          aria-label={audioMuted ? 'Unmute' : 'Mute'}
          className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
        >
          {audioMuted ? <VolumeX size={18} /> : <Volume2 size={18} />}
        </button>
      </div>

      <div className="relative w-full max-w-md aspect-square flex items-center justify-center overflow-hidden">
        {/* Envelope backdrop */}
        <div className="absolute inset-0 bg-bg-surface/80 backdrop-blur-md rounded-[40%] rotate-6 border border-white/10" />
        <div className="absolute inset-0 bg-bg-surface/40 backdrop-blur-sm rounded-[45%] rotate-[-4deg] border border-white/5" />

        {/* Wax seal */}
        <div
          className="relative z-10 cursor-pointer group"
          onClick={handleUnlock}
          onKeyDown={(e) => { if (e.key === 'Enter') handleUnlock() }}
          tabIndex={0}
          role="button"
          aria-label="Break the wax seal"
        >
          <div className="relative flex flex-col items-center justify-center p-8">
            <div
              className="w-32 h-32 rounded-full bg-rose border-4 border-white/20 shadow-[0_0_40px_rgba(232,160,184,0.4)] flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
            >
              <div className="w-16 h-16 rounded-full bg-bg-surface border-2 border-white/30 flex items-center justify-center">
                <div className="w-10 h-10 rounded-full bg-seal flex items-center justify-center text-text font-bold text-xl">
                  <Lock size={20} />
                </div>
              </div>
            </div>
            <p className="mt-4 text-text font-medium text-sm uppercase tracking-widest">
              {t(config.lang, 'gate.seal')}
            </p>
          </div>
        </div>

        {/* Passcode overlay (appears after first click) */}
        {wrongAttempts > 0 || !!config.gatePasscode && !unlocked ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="absolute bottom-16 flex flex-col items-center gap-3 pointer-events-none"
          >
            <div className="pointer-events-auto flex flex-col items-center gap-2 w-full max-w-sm">
              <label className="text-text-sm text-text">
                {config.gatePasscode ? t(config.lang, 'gate.passcode') : t(config.lang, 'gate.locked')}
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
                disabled={!config.gatePasscode && wrongAttempts === 0}
                className="w-full py-3 rounded-xl bg-accent text-text font-medium hover:bg-accent-hover transition disabled:opacity-50"
              >
                {t(config.lang, 'gate.unlock')}
              </button>
            </div>

            {hintRevealed && (
              <div className="pointer-events-auto mt-3 text-xs text-rose/80 flex items-center gap-1">
                <Key size={14} />
                {t(config.lang, 'gate.hint')}: {config.gateHint}
              </div>
            )}
            {wrongAttempts > 0 && !hintRevealed && config.gateHint && (
              <div className="mt-2 text-xs text-text-muted italic">
                {t(config.lang, 'gate.wrong')}
              </div>
            )}
          </motion.div>
        ) : null}
      </div>

      <div className="mt-8 flex items-center gap-2 text-xs text-text-muted">
        <MascotSvg mood="hopeful" className="w-5 h-5" />
        <span>{t(config.lang, 'gate.audioUnlock')}</span>
      </div>
    </div>
  )
}
