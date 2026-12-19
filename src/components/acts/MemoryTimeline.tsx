import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, MapPin, MessageCircle, Shuffle, ChevronLeft, ChevronRight } from 'lucide-react'
import { MascotSvg } from '../MascotSvg'
import { t } from '../../config/i18n'
import type { LangId, PresetId, TimelineCard } from '../../config/schema'
import { getPresetWording } from '../../config/presets'

interface MemoryTimelineProps {
  config: {
    enableTimeline: boolean
    relationshipStartDate?: string
    timelineCards: TimelineCard[]
    reasonCards: { id: string; text: string }[]
    preset: string
    theme: string
    lang: LangId
    senderName: string
    partnerName: string
  }
  onComplete: () => void
}

export const MemoryTimeline = ({ config, onComplete }: MemoryTimelineProps)=> {
  const [activeTab, setActiveTab] = useState<'timeline' | 'reasons'>('timeline')
  const [reasonIndex, setReasonIndex] = useState(0)
  const [flipped, setFlipped] = useState(false)
  const [duration, setDuration] = useState<{ y: number; d: number; h: number; m: number; s: number }>({
    y: 0, d: 0, h: 0, m: 0, s: 0,
  })

  const startDate = config.relationshipStartDate ? new Date(config.relationshipStartDate) : null

  const computeDuration = (): { y: number; d: number; h: number; m: number; s: number } => {
    if (!startDate || Number.isNaN(startDate.getTime())) return { y: 0, d: 0, h: 0, m: 0, s: 0 }
    const now = new Date()
    let diff = now.getTime() - startDate.getTime()
    if (diff < 0) diff = 0
    const s = Math.floor((diff / 1000) % 60)
    const m = Math.floor((diff / (1000 * 60)) % 60)
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24)
    const d = Math.floor((diff / (1000 * 60 * 60 * 24)) % 30)
    const y = Math.floor(diff / (1000 * 60 * 60 * 24 * 365))
    return { y, d, h, m, s }
  }

  // Real ticking count-up timer — updates once per second, cleaned up on unmount.
  useEffect(() => {
    if (!startDate) return
    setDuration(computeDuration())
    const id = setInterval(() => setDuration(computeDuration()), 1000)
    return () => clearInterval(id)
  }, [startDate])

  if (!config.enableTimeline) {
    onComplete()
    return null
  }

  const wording = getPresetWording(config.preset as PresetId, config.lang)

  const flipCard = () => setFlipped((f) => !f)
  const nextReason = () => {
    setFlipped(false)
    setReasonIndex((i) => (i + 1) % config.reasonCards.length)
  }
  const prevReason = () => {
    setFlipped(false)
    setReasonIndex((i) => (i - 1 + config.reasonCards.length) % config.reasonCards.length)
  }
  const shuffleReasons = () => {
    // simple deterministic shuffle by index rotation
    setReasonIndex((i) => (i + 1 + Math.floor(Math.random() * (config.reasonCards.length - 1))) % config.reasonCards.length)
    setFlipped(false)
  }

  if (!config.enableTimeline) return null

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 scroll-py-4">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={18} className="text-accent" />
            <h2 className="text-2xl font-heading font-bold text-text">{t(config.lang, 'timeline.title')}</h2>
          </div>
          <p className="text-text-muted text-sm">{wording.subtitle}</p>
        </div>

        {/* Timer */}
        <div className="flex flex-col items-center justify-center mb-10">
          <div className="text-text-muted text-xs uppercase tracking-wider mb-2">
            {t(config.lang, 'timeline.timer')}
          </div>
          <div className="flex gap-2 sm:gap-4 text-center">
            <div>
              <div className="text-3xl sm:text-5xl font-heading font-bold text-text">{duration.y}</div>
              <div className="text-text-muted text-xs uppercase">Years</div>
            </div>
            <div className="text-text/50 text-xl">:</div>
            <div>
              <div className="text-3xl sm:text-5xl font-heading font-bold text-text">{String(duration.d).padStart(2, '0')}</div>
              <div className="text-text-muted text-xs uppercase">Days</div>
            </div>
            <div className="text-text/50 text-xl">:</div>
            <div>
              <div className="text-3xl sm:text-5xl font-heading font-bold text-text">{String(duration.h).padStart(2, '0')}</div>
              <div className="text-text-muted text-xs uppercase">Hrs</div>
            </div>
            <div className="text-text/50 text-xl">:</div>
            <div>
              <div className="text-3xl sm:text-5xl font-heading font-bold text-text">{String(duration.m).padStart(2, '0')}</div>
              <div className="text-text-muted text-xs uppercase">Min</div>
            </div>
            <div className="text-text/50 text-xl">:</div>
            <div>
              <div className="text-3xl sm:text-5xl font-heading font-bold text-text">{String(duration.s).padStart(2, '0')}</div>
              <div className="text-text-muted text-xs uppercase">Sec</div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === 'timeline'
                ? 'bg-accent text-text shadow-lg'
                : 'bg-white/5 text-text-muted border border-white/10 hover:bg-white/10'
            }`}
          >
            {t(config.lang, 'timeline.title')}
          </button>
          <button
            onClick={() => setActiveTab('reasons')}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition ${
              activeTab === 'reasons'
                ? 'bg-accent text-text shadow-lg'
                : 'bg-white/5 text-text-muted border border-white/10 hover:bg-white/10'
            }`}
          >
            {t(config.lang, 'timeline.reasons')}
          </button>
        </div>

        {activeTab === 'timeline' ? (
          // Polaroid timeline cards
          <div className="space-y-6">
            {config.timelineCards.map((card) => (
              <div key={card.id} className="group relative flex flex-col lg:flex-row gap-6 items-start">
                <div className="w-full lg:w-48 shrink-0 relative">
                  <div className="aspect-video rounded-xl overflow-hidden border border-white/10 bg-bg-surface shadow-lg">
                    {card.imageUrl ? (
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          ;(e.target as HTMLImageElement).src = ''
                        }}
                      />
                    ) : (
                      <div className="w-full h-full placeholder-img">
                        <Calendar size={24} className="mx-auto mb-2 text-text-muted/50" />
                        <p className="text-xs text-text-muted text-center">{card.date}</p>
                      </div>
                    )}
                  </div>
                  <span className="absolute -top-3 -start-3 bg-accent text-text ps-3 pe-3 pt-1 pb-1 rounded-lg text-xs font-bold shadow-lg">
                    {card.date}
                  </span>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-heading font-bold text-text mb-1">{card.title}</h3>
                  <div className="flex items-center gap-2 text-xs text-text-muted mb-3">
                    <MapPin size={14} />
                    <span>{card.location}</span>
                  </div>
                  <p className="text-text-muted leading-relaxed">{card.caption}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          // Reasons flip deck
          <div className="flex flex-col items-center justify-center min-h-[400px]">
            <div className="relative w-full max-w-md aspect-[3/4] perspective-1000">
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={{ duration: 0.5, ease: 'easeInOut' }}
                className="relative w-full h-full transform-style-3d"
              >
                {/* Front */}
                <div
                  className="absolute inset-0 bg-ivory rounded-2xl border border-white/20 shadow-2xl flex flex-col items-center justify-center p-8 backface-hidden"
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <MascotSvg mood="hopeful" className="w-16 h-16 mb-4 text-rose" />
                  <p className="text-text font-medium text-sm uppercase tracking-widest mb-2">
                    {t(config.lang, 'timeline.flip')}
                  </p>
                  <button
                    onClick={flipCard}
                    className="px-6 py-2 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition"
                  >
                    {t(config.lang, 'yes')}
                  </button>
                </div>
                {/* Back */}
                <div
                  className="absolute inset-0 bg-bg-surface rounded-2xl border border-white/20 shadow-2xl flex flex-col items-center justify-center p-8 backface-hidden"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <MessageCircle size={32} className="text-accent mb-4" />
                  <p className="text-xl font-heading font-bold text-text italic text-center leading-relaxed">
                    {config.reasonCards[reasonIndex]?.text || ''}
                  </p>
                </div>
              </motion.div>
            </div>
            <div className="mt-8 flex items-center gap-4">
              <button onClick={prevReason} className="p-2 rounded-lg bg-white/10 text-text hover:bg-white/20 transition disabled:opacity-30">
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={nextReason}
                className="flex-1 px-6 py-2 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition"
              >
                {t(config.lang, 'timeline.next')}
              </button>
              <button onClick={shuffleReasons} className="p-2 rounded-lg bg-white/10 text-text hover:bg-white/20 transition">
                <Shuffle size={20} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6 border-t border-white/10 bg-white/5 flex justify-between items-center">
        <button
          onClick={onComplete}
          className="px-5 py-2 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition"
        >
          {t(config.lang, 'continue')} <ChevronRight size={18} />
        </button>
      </div>
    </div>
  )
}
