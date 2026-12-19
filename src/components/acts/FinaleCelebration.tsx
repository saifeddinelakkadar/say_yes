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
} from 'lucide-react'
import confetti from 'canvas-confetti'
import { playCelebrationChord } from '../../lib/soundEngine'
import { generateCertificatePng } from '../../lib/certificate'
import { t } from '../../config/i18n'
import type { LangId, ThemeId } from '../../config/schema'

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
    celebration: {
      dinnerVibes: { id: string; label: string }[]
      desserts: { id: string; label: string }[]
      activities: { id: string; label: string }[]
    }
  }
  onReplay: () => void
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

export const FinaleCelebration = ({
  config,
  onReplay,
}: FinaleCelebrationProps) => {
  const [celebrated, setCelebrated] = useState(false)
  const [letterOpen, setLetterOpen] = useState(false)
  const [picks, setPicks] = useState<{
    dinner?: string
    dessert?: string
    activity?: string
  }>({})

  const [dinner, setDinner] = useState<string>('')
  const [dessert, setDessert] = useState<string>('')
  const [activity, setActivity] = useState<string>('')

  // Load saved keepsake picks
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

  const fireConfetti = useCallback(() => {
    const duration = 2 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 }

    const randomInRange = (min: number, max: number) =>
      Math.random() * (max - min) + min

    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now()
      if (timeLeft <= 0) return clearInterval(interval)

      const particleCount = 50 * (timeLeft / duration)
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 },
        colors: ['#d4af37', '#e8a0b8', '#b5833d', '#f3e9d2'],
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 },
        colors: ['#d4af37', '#e8a0b8', '#b5833d', '#f3e9d2'],
      })
    }, 250)
  }, [])

  const handleCelebrate = () => {
    setCelebrated(true)
    playCelebrationChord()
    fireConfetti()
    setTimeout(fireConfetti, 400)
    setTimeout(fireConfetti, 800)
  }

  const handleDownloadCertificate = () => {
    generateCertificatePng({
      senderName: config.senderName,
      partnerName: config.partnerName,
      headline: config.customQuestion || `Will you say yes to ${config.partnerName}?`,
      certificateTitle: config.certificateTitle,
      timestamp: new Date().toISOString(),
      theme: config.theme as ThemeId,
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

  const themeColors: Record<string, string> = {
    'midnight-velvet': '#0b0a10',
    'ivory-blush': '#fbf7f4',
    'sage-cream': '#f2f6f0',
  }

  const accentColors: Record<string, string> = {
    'midnight-velvet': '#d4af37',
    'ivory-blush': '#c97a9a',
    'sage-cream': '#b5833d',
  }

  const bgColor = themeColors[config.theme] ?? '#0b0a10'
  const accentColor = accentColors[config.theme] ?? '#d4af37'

  if (!config.enableFinale) return null

  return (
    <div className="flex flex-col h-full min-h-0 relative overflow-hidden">
      <div className={`absolute inset-0 bg-[${bgColor}]/90 pointer-events-none`} />

      {/* Confetti layer */}
      <div className="fixed inset-0 -z-10 pointer-events-none" />

      <div className="flex-1 overflow-y-auto p-6 sm:p-8 scroll-py-4">
        {!celebrated && (
          <div className="flex flex-col items-center justify-center text-center py-12">
            <div className="relative mb-8">
              {/* Ring box */}
              <motion.div
                animate={{ scale: [0.9, 1, 0.9, 1] }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-32 h-24 rounded-xl bg-[linear-gradient(135deg,#1a1a2e,#16213e)] border border-white/20 shadow-2xl flex items-center justify-center relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-white/10 rounded-xl" />
                <motion.div
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                  className="w-12 h-12 rounded-full bg-accent shadow-[0_0_30px_rgba(212,175,55,0.6)] flex items-center justify-center"
                >
                  <CheckCircle size={28} className="text-text" />
                </motion.div>
              </motion.div>
            </div>
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-text mb-2">
              {t(config.lang, 'finale.ring')}
            </h2>
            <p className="text-text-muted text-lg mb-10 max-w-sm">
              {config.customQuestion || `Will you say yes to ${config.partnerName}?`}
            </p>
            <button
              onClick={handleCelebrate}
              className="px-10 py-4 rounded-2xl bg-accent text-text font-heading font-bold text-xl shadow-[0_0_50px_rgba(212,175,55,0.6)] hover:bg-accent-hover transition transform hover:scale-105"
            >
              {t(config.lang, 'yes')}
            </button>
          </div>
        )}

        {celebrated && (
          <div className="flex flex-col items-center justify-center text-center py-8">
            <div className="mb-6 text-accent text-6xl">🎉</div>
            <h2 className="text-3xl font-heading font-bold text-text mb-2">
              {t(config.lang, 'finale.keepsake')}
            </h2>
            <p className="text-text-muted text-lg mb-8">
                {t(config.lang, 'finale.accepted')} {config.senderName}. 💍
            </p>

            {/* Love letter */}
            <div className="w-full max-w-md mb-8">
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
                  className="mt-4 p-6 rounded-xl bg-bg-surface border border-white/10 text-text-muted leading-relaxed italic text-sm"
                >
                  {config.loveLetter.split('\n').map((line, i) => (
                    <p key={i} className="mb-3 last:mb-0">
                      {line}
                    </p>
                  ))}
                </motion.div>
              )}
            </div>

            {/* Celebration date picker */}
            <div className="w-full max-w-md mb-8">
              <h3 className="text-lg font-heading font-bold text-text mb-4">
                {t(config.lang, 'finale.datePicker')}
              </h3>
              <div className="space-y-3">
                <div>
                  <label className="block text-xs text-text-muted mb-1 uppercase tracking-wider">
                    {t(config.lang, 'finale.dinner')}
                  </label>
                  <select
                    value={dinner}
                    onChange={(e) => setDinner(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text focus:outline-none focus:ring-2 focus:ring-accent transition"
                  >
                    <option value="">{t(config.lang, 'finale.dinner')}</option>
                    {config.celebration.dinnerVibes.map((o) => (
                      <option key={o.id} value={o.label}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-text-muted mb-1 uppercase tracking-wider">
                    {t(config.lang, 'finale.dessert')}
                  </label>
                  <select
                    value={dessert}
                    onChange={(e) => setDessert(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text focus:outline-none focus:ring-2 focus:ring-accent transition"
                  >
                    <option value="">{t(config.lang, 'finale.dessert')}</option>
                    {config.celebration.desserts.map((o) => (
                      <option key={o.id} value={o.label}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-text-muted mb-1 uppercase tracking-wider">
                    {t(config.lang, 'finale.activity')}
                  </label>
                  <select
                    value={activity}
                    onChange={(e) => setActivity(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text focus:outline-none focus:ring-2 focus:ring-accent transition"
                  >
                    <option value="">{t(config.lang, 'finale.activity')}</option>
                    {config.celebration.activities.map((o) => (
                      <option key={o.id} value={o.label}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <button
                onClick={() => {
                  const newPicks: { dinner?: string; dessert?: string; activity?: string } = {}
                  if (dinner) newPicks.dinner = dinner
                  if (dessert) newPicks.dessert = dessert
                  if (activity) newPicks.activity = activity
                  setPicks(newPicks)
                  saveKeepsake(newPicks)
                }}
                className="w-full py-3 rounded-xl bg-accent text-text font-medium hover:bg-accent-hover transition"
              >
                {t(config.lang, 'continue')}
              </button>
            </div>

            {/* Certificate + share */}
            <div className="w-full max-w-md mb-8 flex flex-col sm:flex-row gap-3">
              <button
                onClick={handleDownloadCertificate}
                className="flex-1 flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-white/5 text-text font-medium hover:bg-white/10 transition"
              >
                <Download size={18} />
                {t(config.lang, 'finale.download')}
              </button>
              {config.contactPhone && (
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
              )}
              {!config.contactPhone && (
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
