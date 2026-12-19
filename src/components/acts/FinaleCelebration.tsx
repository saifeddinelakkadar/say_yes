import { useState, useEffect, useCallback } from 'react'
import { motion } from 'framer-motion'
import {
  RefreshCw,
  Download,
  MessageCircle,
  Copy,
  CheckCircle,
  Phone,
  ChevronDown,
  Sparkles,
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { playCelebrationChord } from '../../lib/soundEngine'
import { generateCertificatePng } from '../../lib/certificate'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { t } from '../../config/i18n'
import type { LangId, ThemeId } from '../../config/schema'
import type { TranslationKey } from '../../config/i18n'

interface FinaleCelebrationProps {
  config: {
    enableFinale: boolean
    theme: ThemeId
    lang: LangId
    senderName: string
    partnerName: string
    customQuestion?: string
    loveLetter: string
    certificateTitle: string
    certificateNote?: string
    contactPhone?: string
    relationshipPreset: string
    celebration: {
      dinnerVibes: { id: string; label: string }[]
      desserts: { id: string; label: string }[]
      activities: { id: string; label: string }[]
    }
    }
    onReplay: () => void
  }

const CONFETTI_PALETTES: Record<ThemeId, string[]> = {
  'cinema-vermilion': ['#e7c384', '#f8f2e8', '#d98ea0', '#2d1b3e'],
  'mineral-slate': ['#b55d69', '#c9a66b', '#faf4ec', '#2b1e1b'],
  'botanical-print': ['#be954f', '#5f8264', '#f4f6f0', '#1a2b22'],
}

const THEME_COLORS: Record<ThemeId, string> = {
  'cinema-vermilion': '#0b0711',
  'mineral-slate': '#0d1b1e',
  'botanical-print': '#f4f6f0',
}

const ACCENT_COLORS: Record<ThemeId, string> = {
  'cinema-vermilion': '#e7c384',
  'mineral-slate': '#c9a66b',
  'botanical-print': '#be954f',
}

const ROSE_COLORS: Record<ThemeId, string> = {
  'cinema-vermilion': '#d98ea0',
  'mineral-slate': '#b55d69',
  'botanical-print': '#5f8264',
}

const isKeepsake = (): boolean => {
  try {
    return localStorage.getItem('say-yes-accepted') === 'true'
  } catch {
    return false
  }
}

const saveKeepsake = (picks: { dinner?: string; dessert?: string; activity?: string }): void => {
  try {
    localStorage.setItem('say-yes-accepted', 'true')
    localStorage.setItem('say-yes-accepted-at', new Date().toISOString())
    localStorage.setItem('say-yes-picks', JSON.stringify(picks))
  } catch { /* silent */ }
}

const segmentText = (text: string): string[] => {
  if (typeof Intl !== 'undefined' && Intl.Segmenter) {
    try {
      return Array.from(
        new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text),
        (s) => s.segment,
      )
    } catch { /* fall through */ }
  }
  return Array.from(text)
}

export const FinaleCelebration = ({
  config,
  onReplay,
}: FinaleCelebrationProps) => {
  const reducedMotion = useReducedMotion()
  const [celebrated, setCelebrated] = useState(false)
  const [letterOpen, setLetterOpen] = useState(false)
  const [segments, setSegments] = useState<string[]>([])
  const [segmentIdx, setSegmentIdx] = useState(0)
  const [letterComplete, setLetterComplete] = useState(false)
  const [picks, setPicks] = useState<{ dinner?: string; dessert?: string; activity?: string }>({})
  const [dinner, setDinner] = useState<string>('')
  const [dessert, setDessert] = useState<string>('')
  const [activity, setActivity] = useState<string>('')

  useEffect(() => {
    if (isKeepsake()) {
      try {
        const saved = JSON.parse(localStorage.getItem('say-yes-picks') || '{}')
        setPicks(saved)
        setDinner(saved.dinner ?? '')
        setDessert(saved.dessert ?? '')
        setActivity(saved.activity ?? '')
      } catch { /* silent */ }
    }
  }, [])

  useEffect(() => {
    if (!letterOpen) return
    if (segments.length === 0) {
      setSegments(segmentText(config.loveLetter))
    }
    if (segmentIdx < segments.length && !letterComplete) {
      const t = setTimeout(() => {
        setSegmentIdx((i) => {
          const next = i + 1
          if (next >= segments.length) setLetterComplete(true)
          return next
        })
      }, segmentIdx === 0 ? 0 : charsPerFrameMs(segments[segmentIdx]))
      return () => clearTimeout(t)
    }
  }, [letterOpen, config.loveLetter, segmentIdx, letterComplete, reducedMotion])

  const charsPerFrameMs = (ch: string): number => {
    if (/[.!?،؟]/.test(ch)) return 450
    if (ch === '\n') return 300
    if (/,;:/.test(ch)) return 180
    return 60
  }

  const fireConfetti = useCallback(() => {
    if (reducedMotion) return
    const duration = 2 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }
    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min
    const colors = CONFETTI_PALETTES[config.theme]

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now()
      if (timeLeft <= 0) return clearInterval(interval)
      const particleCount = 40 * (timeLeft / duration)
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors,
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors,
      })
    }, 200)
    setTimeout(() => clearInterval(interval), duration)
  }, [config.theme, reducedMotion])

  const handleCelebrate = () => {
    setCelebrated(true)
    playCelebrationChord()
    fireConfetti()
    setTimeout(fireConfetti, 700)
    setTimeout(fireConfetti, 1400)
  }

  const handleDownloadCertificate = () => {
    generateCertificatePng({
      senderName: config.senderName,
      partnerName: config.partnerName,
      headline: config.customQuestion || `Will you say yes to ${config.partnerName}?`,
      certificateTitle: config.certificateTitle,
      timestamp: new Date().toISOString(),
      theme: config.theme,
      lang: config.lang,
      celebrationPicks: picks,
      note: config.certificateNote,
    })
  }

  const handleShareWhatsApp = () => {
    const text = `Yes! I said yes to ${config.senderName}. ${config.customQuestion || ''}`
    const url = `https://wa.me/${config.contactPhone}?text=${encodeURIComponent(text)}`
    window.open(url, '_blank')
  }

  const handleShareSms = () => {
    const text = `Yes! I said yes to ${config.senderName}.`
    window.location.href = `sms:${config.contactPhone}?body=${encodeURIComponent(text)}`
  }

  const handleCopyAnswer = () => {
    const text = `Yes! I said yes to ${config.senderName}. ${config.customQuestion || ''}`
    navigator.clipboard.writeText(text).catch(() => { /* silent */ })
  }

  const bgColor = THEME_COLORS[config.theme] ?? '#0b0711'
  const accentColor = ACCENT_COLORS[config.theme] ?? '#e7c384'
  const roseColor = ROSE_COLORS[config.theme] ?? '#d98ea0'

  const presetIsMarriage =
    config.relationshipPreset === 'marriage' ||
    config.relationshipPreset === 'vow-renewal'

  const acceptedAt = localStorage.getItem('say-yes-accepted-at')
  const acceptedDisplay = acceptedAt
    ? new Date(acceptedAt).toLocaleDateString(undefined, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : ''

  const choiceCards: {
    key: 'dinnerVibes' | 'desserts' | 'activities'
    labelKey: TranslationKey
    options: { id: string; label: string }[]
    value: string
    setValue: (v: string) => void
  }[] = [
    {
      key: 'dinnerVibes',
      labelKey: 'finale.dinner',
      options: config.celebration.dinnerVibes,
      value: dinner,
      setValue: setDinner,
    },
    {
      key: 'desserts',
      labelKey: 'finale.dessert',
      options: config.celebration.desserts,
      value: dessert,
      setValue: setDessert,
    },
    {
      key: 'activities',
      labelKey: 'finale.activity',
      options: config.celebration.activities,
      value: activity,
      setValue: setActivity,
    },
  ]

  if (!config.enableFinale) return null

  return (
    <div className="flex flex-col h-full min-h-0 relative overflow-hidden">
      <div className={`absolute inset-0 bg-[${bgColor}]/95 pointer-events-none`} />
      <div className={`absolute inset-0 bg-[${roseColor}]/10 pointer-events-none`} />

      <div className="fixed inset-0 -z-10 pointer-events-none" />

      <div className="flex-1 overflow-y-auto p-6 sm:p-8 scroll-py-4">
        {!celebrated && (
          <div className="flex flex-col items-center justify-center text-center py-12">
            <div className="relative mb-8">
              <div className="absolute inset-0 bg-[${bgColor}]/40 rounded-[28%] backdrop-blur-md" />
              <motion.div
                initial={{ rotateX: 0 }}
                animate={{ rotateX: reducedMotion ? 0 : -15 }}
                transition={reducedMotion ? { duration: 0.01 } : { duration: 0.8 }}
                className="w-40 h-24 rounded-2xl border border-white/20 shadow-2xl flex items-center justify-center relative overflow-hidden"
              >
                <motion.div
                  initial={{ rotateX: 0 }}
                  animate={celebrated ? { rotateX: -110 } : { rotateX: 0 }}
                  transition={
                    reducedMotion
                      ? { duration: 0.01 }
                      : { duration: 0.6, ease: 'easeInOut' }
                  }
                  className="absolute top-0 start-0 w-full h-full bg-[${bgColor}] border-t border-white/10"
                  style={{
                    transformOrigin: 'top center',
                    zIndex: 20,
                  }}
                />
                <div className="absolute inset-0 bg-[linear-gradient(135deg,#1a1a2e,#16213e)] rounded-2xl shadow-inner" />
                <div className="relative z-10 flex items-center justify-center">
                  {presetIsMarriage ? (
                    <div
                      className="w-14 h-14 rounded-full bg-[${accentColor}] shadow-[0_0_40px_${accentColor}] flex items-center justify-center relative overflow-hidden animate-pulse"
                    >
                      <div className="absolute inset-4 border-2 border-white rounded-full" />
                      <path
                        d="M7 7 L7 14 L14 14 L14 7 Z"
                        fill="none"
                        stroke="white"
                        strokeWidth="2"
                        transform="translate(7, 7) scale(0.7)"
                      />
                    </div>
                  ) : (
                    <div
                      className="w-14 h-14 rounded-full bg-[${roseColor}] shadow-[0_0_40px_${roseColor}] flex items-center justify-center relative overflow-hidden animate-pulse"
                    >
                      <path
                        d="M12 2 C8.5 2 5.5 5.5 5.5 9 C5.5 11 7.5 13 9.5 14 C11.5 13 13.5 11 13.5 9 C13.5 5.5 10.5 2 7 2 Z M7 2 C4.5 2 2.5 5.5 2.5 9 C2.5 11 4.5 13 6.5 14 C8.5 13 10.5 11 10.5 9 C10.5 5.5 8.5 2 7 2 Z"
                        fill="white"
                        transform="translate(3.5, 3) scale(0.35)"
                      />
                    </div>
                  )}
                </div>
              </motion.div>
            </div>

            <h2 className="font-display font-bold text-[clamp(2rem,1.6rem+2vw,2.75rem)] text-text mb-2">
              {t(config.lang, 'finale.ring')}
            </h2>
            <p className="font-body text-text/90 text-[clamp(1rem,0.9rem+0.4vw,1.2rem)] leading-relaxed max-w-md">
              {config.customQuestion || `Will you say yes to ${config.partnerName}?`}
            </p>

            <button
              onClick={handleCelebrate}
              className={`px-10 py-4 rounded-2xl bg-[${accentColor}] text-[${bgColor}] font-display font-bold text-xl shadow-[0_0_50px_${accentColor}] hover:bg-[${accentColor}] transition transform hover:scale-105`}
            >
              {t(config.lang, 'yes')}
            </button>
          </div>
        )}

        {celebrated && (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <div className="max-w-md p-6 rounded-2xl border-2 border-white/20 bg-white/5 shadow-2xl mb-8">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Sparkles size={20} className="text-[${accentColor}]" />
                  <span className="font-display font-bold text-[clamp(1.1rem,1rem+0.3vw,1.3rem)] text-text">
                    {t(config.lang, 'finale.keepsake')}
                  </span>
                </div>
                <span className="text-sm text-text-muted/70">{acceptedDisplay}</span>
              </div>
              <div className="h-px bg-white/10 my-4" />
              <div className="flex flex-wrap gap-2">
                {picks.dinner && (
                  <span className="px-3 py-1.5 rounded-full bg-white/10 text-[${accentColor}] text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] font-medium">
                    {picks.dinner}
                  </span>
                )}
                {picks.dessert && (
                  <span className="px-3 py-1.5 rounded-full bg-white/10 text-[${accentColor}] text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] font-medium">
                    {picks.dessert}
                  </span>
                )}
                {picks.activity && (
                  <span className="px-3 py-1.5 rounded-full bg-white/10 text-[${accentColor}] text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] font-medium">
                    {picks.activity}
                  </span>
                )}
              </div>
              <div className="mt-4 pt-4 border-t border-white/10 flex items-center justify-between">
                <div className="text-sm text-text-muted">
                  {t(config.lang, 'finale.accepted')} {config.senderName}.
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDownloadCertificate}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 text-text text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] hover:bg-white/10 transition"
                  >
                    <Download size={14} />
                    {t(config.lang, 'finale.download')}
                  </button>
                  {config.contactPhone ? (
                    <>
                      <button
                        onClick={handleShareWhatsApp}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 text-text text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] hover:bg-white/10 transition"
                      >
                        <MessageCircle size={14} />
                      </button>
                      <button
                        onClick={handleShareSms}
                        className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 text-text text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] hover:bg-white/10 transition"
                      >
                        <Phone size={14} />
                      </button>
                    </>
                  ) : (
                    <button
                      onClick={handleCopyAnswer}
                      className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 text-text text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] hover:bg-white/10 transition"
                    >
                      <Copy size={14} />
                      {t(config.lang, 'finale.copyAnswer')}
                    </button>
                  )}
                  <button
                    onClick={onReplay}
                    className="flex items-center gap-1 px-3 py-2 rounded-xl bg-white/10 text-text text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] hover:bg-white/10 transition"
                  >
                    <RefreshCw size={14} />
                    {t(config.lang, 'finale.replay')}
                  </button>
                </div>
              </div>
            </div>

            <div className="max-w-md mb-8">
              <button
                onClick={() => setLetterOpen(!letterOpen)}
                className="w-full flex items-center justify-between px-6 py-4 rounded-xl bg-white/5 border border-white/10 text-start hover:bg-white/10 transition"
              >
                <div>
                  <div className="font-medium text-text">{t(config.lang, 'finale.letter')}</div>
                  <div className="text-xs text-text-muted">
                    {letterOpen ? t(config.lang, 'finale.hideLetter') : t(config.lang, 'finale.readLetter')}
                  </div>
                </div>
                <ChevronDown size={18} />
              </button>
              {letterOpen && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 p-6 rounded-xl bg-white/5 border border-white/10 text-text-muted leading-relaxed italic text-[clamp(0.95rem,0.9rem+0.2vw,1.1rem)]"
                >
                  {segments.slice(0, segmentIdx).join('')}
                  {letterComplete && (
                    <button
                      onClick={() => setSegmentIdx(segments.length)}
                      className={`mt-3 text-xs text-[${accentColor}] font-medium hover:underline`}
                    >
                      {t(config.lang, 'finale.readLetter')}
                    </button>
                  )}
                </motion.div>
              )}
            </div>

            <div className="max-w-md mb-8">
              <h3 className="font-display font-bold text-[clamp(1.1rem,1rem+0.3vw,1.3rem)] text-text mb-4">
                {t(config.lang, 'finale.datePicker')}
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {choiceCards.map((choice) => {
                  const options = choice.options
                  const selected = (picks as Record<string, string>)[choice.key]
                  const isSelected = (opt: { id: string; label: string }) =>
                    selected === opt.label
                  return (
                    <div key={choice.key} className="flex flex-col gap-2">
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs text-text-muted uppercase tracking-wider">
                          {t(config.lang, choice.labelKey)}
                        </label>
                      </div>
                      {options.map((opt: { id: string; label: string }) => (
                        <button
                          key={opt.id}
                          onClick={() => {
                            choice.setValue(opt.label)
                            const next = {
                              ...picks,
                              [choice.key]: opt.label,
                            } as Record<string, string>
                            setPicks(next)
                            saveKeepsake(next)
                          }}
                          className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-start transition ${
                            isSelected(opt)
                              ? `bg-[${accentColor}] text-[${bgColor}] border-[${accentColor}] shadow-md`
                              : 'bg-white/5 border-white/10 text-text hover:bg-white/10'
                          }`}
                        >
                          <div className="w-5 h-5 rounded-full flex items-center justify-center shrink-0">
                            {isSelected(opt) ? (
                              <CheckCircle size={10} strokeWidth={2} />
                            ) : (
                              <Sparkles size={10} strokeWidth={1.5} />
                            )}
                          </div>
                          <span className="text-[clamp(0.85rem,0.8rem+0.1vw,0.95rem)] font-medium">
                            {opt.label}
                          </span>
                        </button>
                      ))}
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="max-w-md mb-8 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDownloadCertificate}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-white/5 text-text font-medium hover:bg-white/10 transition"
              >
                <Download size={18} />
                {t(config.lang, 'finale.download')}
              </button>
              {config.contactPhone ? (
                <>
                  <button
                    onClick={handleShareWhatsApp}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-text font-medium hover:opacity-90 transition"
                    style={{ backgroundColor: accentColor }}
                  >
                    <MessageCircle size={18} />
                    {t(config.lang, 'finale.shareWhatsApp')}
                  </button>
                  <button
                    onClick={handleShareSms}
                    className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-white/5 text-text font-medium hover:bg-white/10 transition"
                  >
                    <Phone size={18} />
                    {t(config.lang, 'finale.shareSms')}
                  </button>
                </>
              ) : (
                <button
                  onClick={handleCopyAnswer}
                  className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-white/5 text-text font-medium hover:bg-white/10 transition"
                >
                  <Copy size={18} />
                  {t(config.lang, 'finale.copyAnswer')}
                </button>
              )}
            </div>

            <div className="mt-8 flex items-center justify-center gap-3 text-xs text-text-muted/70">
              <button
                onClick={onReplay}
                className="flex items-center gap-1.5 hover:text-text transition"
              >
                <RefreshCw size={16} />
                {t(config.lang, 'finale.replay')}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
