import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Calendar, MapPin, MessageCircle, Shuffle, ChevronLeft, ChevronRight } from 'lucide-react'
import { PhotoFallbackArt } from '../PhotoFallbackArt'
import { MascotSvg } from '../MascotSvg'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { t } from '../../config/i18n'
import type { LangId, PresetId, TimelineCard } from '../../config/schema'
import { getPresetWording } from '../../config/presets'

interface MemoryTimelineProps {
  config: {
    enableTimeline: boolean
    relationshipStartDate?: string
    timelineCards: TimelineCard[]
    reasonCards: { id: string; text: string }[]
    relationshipPreset: string
    theme: string
    lang: LangId
    senderName: string
    partnerName: string
  }
  onComplete: () => void
}

const pad2 = (n: number): string => String(n).padStart(2, '0')

// Renders a single digit as two stacked half-digits for a refined flip-clock feel.
const Digit = ({ value }: { value: string }) => {
  const [top, bottom] = [value[0], value[1]]
  const reduce = useReducedMotion()
  return (
    <span className="relative inline-block w-[0.9em] h-[1.05em] overflow-hidden">
      <span className="block text-[clamp(2.4rem,2rem+4vw,3.2rem)] font-display font-semibold text-text tabular-nums leading-none">
        {top}
      </span>
      <span className="block text-[clamp(2.4rem,2rem+4vw,3.2rem)] font-display font-semibold text-text tabular-nums leading-none absolute top-[0.5em] start-0 w-full">
        {bottom}
      </span>
      {!reduce && (
        <span
          className="absolute inset-0 border-t border-text/20 top-[0.5em] start-0 w-full pointer-events-none"
        />
      )}
    </span>
  )
}

export const MemoryTimeline = ({ config, onComplete }: MemoryTimelineProps): React.ReactElement => {
  const reducedMotion = useReducedMotion()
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

  // Live ticking count-up timer — updated once per second, cleaned up on unmount.
  useEffect(() => {
    if (!startDate) return
    setDuration(computeDuration())
    const id = setInterval(() => setDuration(computeDuration()), 1000)
    return () => clearInterval(id)
  }, [startDate])

  const wording = getPresetWording(config.relationshipPreset as PresetId, config.lang)

  const nextReason = () => {
    setFlipped(false)
    setReasonIndex((i) => (i + 1) % config.reasonCards.length)
  }
  const prevReason = () => {
    setFlipped(false)
    setReasonIndex((i) => (i - 1 + config.reasonCards.length) % config.reasonCards.length)
  }
  const shuffleReasons = () => {
    setFlipped(false)
    setReasonIndex((i) => {
      if (config.reasonCards.length <= 1) return 0
      const next = (i + 1 + Math.floor(Math.random() * (config.reasonCards.length - 1))) %
        config.reasonCards.length
      return next
    })
  }

  const cardTilt = [-2, 1.5, -1, 2, -1.5]

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto p-6 sm:p-8 scroll-py-4">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Calendar size={18} className="text-accent" />
            <h2 className="text-2xl font-display font-bold text-text">{t(config.lang, 'timeline.title')}</h2>
          </div>
          <p className="font-body text-text-muted text-sm leading-relaxed">
            {wording.subtitle}
          </p>
        </div>

        {/* Editorial Live Count-Up Clock */}
        <div className="flex flex-col items-center justify-center mb-10">
          <div className="font-body text-text-muted text-xs uppercase tracking-widest mb-2">
            {t(config.lang, 'timeline.timer')}
          </div>
          <div className="flex gap-2 sm:gap-4 items-baseline">
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-body text-text-muted/70 text-[clamp(0.7rem,0.65rem+0.2vw,0.8rem)]">
                Years
              </span>
              <Digit value={pad2(duration.y)} />
            </div>
            <span className="font-body text-text/40 text-[clamp(2rem,1.6rem+3vw,2.4rem)] leading-none mx-1">
              :
            </span>
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-body text-text-muted/70 text-[clamp(0.7rem,0.65rem+0.2vw,0.8rem)]">
                Days
              </span>
              <Digit value={pad2(duration.d)} />
            </div>
            <span className="font-body text-text/40 text-[clamp(2rem,1.6rem+3vw,2.4rem)] leading-none mx-1">
              :
            </span>
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-body text-text-muted/70 text-[clamp(0.7rem,0.65rem+0.2vw,0.8rem)]">
                Hrs
              </span>
              <Digit value={pad2(duration.h)} />
            </div>
            <span className="font-body text-text/40 text-[clamp(2rem,1.6rem+3vw,2.4rem)] leading-none mx-1">
              :
            </span>
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-body text-text-muted/70 text-[clamp(0.7rem,0.65rem+0.2vw,0.8rem)]">
                Min
              </span>
              <Digit value={pad2(duration.m)} />
            </div>
            <span className="font-body text-text/40 text-[clamp(2rem,1.6rem+3vw,2.4rem)] leading-none mx-1">
              :
            </span>
            <div className="flex flex-col items-center gap-0.5">
              <span className="font-body text-text-muted/70 text-[clamp(0.7rem,0.65rem+0.2vw,0.8rem)]">
                Sec
              </span>
              <Digit value={pad2(duration.s)} />
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 mb-6">
          <button
            onClick={() => setActiveTab('timeline')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition ${
              activeTab === 'timeline'
                ? 'bg-accent text-[#0b0711] border-accent shadow-lg'
                : 'bg-white/5 text-text border-white/10 hover:bg-white/10'
            }`}
          >
            {t(config.lang, 'timeline.title')}
          </button>
          <button
            onClick={() => setActiveTab('reasons')}
            className={`px-4 py-2.5 rounded-xl text-sm font-medium transition ${
              activeTab === 'reasons'
                ? 'bg-accent text-[#0b0711] border-accent shadow-lg'
                : 'bg-white/5 text-text border-white/10 hover:bg-white/10'
            }`}
          >
            {t(config.lang, 'timeline.reasons')}
          </button>
        </div>

        {activeTab === 'timeline' ? (
          // Polaroid timeline gallery
          <div className="space-y-8">
            {config.timelineCards.map((card, i) => {
              const tilt = cardTilt[i % cardTilt.length]
              return (
                <div key={card.id} className="group relative flex flex-col lg:flex-row gap-8 items-start">
                  <div className="w-full lg:w-48 shrink-0 relative">
                    <div className="relative">
                      {/* Polaroid frame */}
                      <div
                        className={`aspect-video rounded-xl overflow-hidden border border-white/10 shadow-2xl bg-white/5 rotate-[${tilt}deg] transition-transform duration-300 group-hover:rotate-0`}
                        style={{
                          transformOrigin:
                            i % 2 === 0 ? 'bottom left' : 'bottom right',
                        }}
                      >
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
                          <div className="w-full h-full flex flex-col items-center justify-center p-4">
                            <PhotoFallbackArt
                              kind={['cafe', 'cups', 'paperplane', 'constellation', 'vinyl', 'botanical'][i % 6] as any}
                              lang={config.lang}
                              className="w-16 h-16 mb-2 opacity-60"
                            />
                            <p className="font-body text-text-muted text-xs text-center leading-tight">
                              {card.date}
                            </p>
                          </div>
                        )}
                        {/* Date badge */}
                        <span
                          className="absolute -top-3 -start-3 bg-accent text-[#0b0711] ps-3 pe-3 pt-1 pb-1 rounded-xl text-[clamp(0.7rem,0.65rem+0.2vw,0.9rem)] font-bold shadow-lg"
                        >
                          {card.date}
                        </span>
                      </div>
                      {/* Washi tape accent */}
                      <div
                        className="absolute top-[-14px] start-[20%] w-[24px] h-[6px] bg-[#d98ea0] opacity-70 rounded-full shadow-sm"
                      />
                    </div>
                  </div>
                  <div className="flex-1 pt-2 lg:pt-0">
                    <h3 className="font-display font-bold text-[clamp(1.1rem,1rem+0.4vw,1.4rem)] text-text mb-1">
                      {card.title}
                    </h3>
                    <div className="flex items-center gap-2 font-body text-text-muted text-[clamp(0.8rem,0.75rem+0.1vw,0.9rem)] mb-3">
                      <MapPin size={14} strokeWidth={1.6} />
                      <span>{card.location}</span>
                    </div>
                    <p className="font-body text-text-muted leading-relaxed">
                      {card.caption}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>
        ) : (
          // Tactile 3D "Reasons I Choose You" Flip Deck
          <div className="flex flex-col items-center justify-center min-h-[520px]">
            <div className="relative w-full max-w-md perspective-1200">
              {/* Stacked peeking cards behind the active card */}
              {[2, 1, 0].map((offset) => {
                return (
                  <div
                    key={`peek-${offset}`}
                    className="absolute inset-0 w-full h-full"
                    style={{
                      zIndex: 10 - offset,
                      transform: `scale(${1 - offset * 0.04}) translateY(${offset * 12}px) rotate(${offset > 0 ? -0.8 : 0}deg)`,
                      opacity: offset > 0 ? 0.55 : 1,
                    }}
                  >
                    <div className="inset-0 rounded-2xl border border-white/15 bg-white/10 shadow-lg" />
                  </div>
                )
              })}
              {/* Active flip card */}
              <motion.div
                animate={{ rotateY: flipped ? 180 : 0 }}
                transition={
                  reducedMotion
                    ? { duration: 0.01 }
                    : { duration: 0.55, ease: 'easeInOut' }
                }
                className="relative w-full h-full transform-style-3d"
                style={{ transformStyle: 'preserve-3d' }}
              >
                {/* Front: numbered monogram card */}
                <div
                  className="absolute inset-0 rounded-2xl border border-white/20 bg-white/10 shadow-2xl flex flex-col items-center justify-center p-8"
                  style={{
                    transform: 'rotateY(0deg)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <div className="flex flex-col items-center justify-center text-center">
                    <span className="font-display font-bold text-[clamp(1.2rem,1rem+0.5vw,1.8rem)] text-accent mb-1">
                      Reason {reasonIndex + 1}
                    </span>
                    <div className="w-8 h-px bg-accent mx-auto my-2" />
                    <MascotSvg mood="hopeful" className="w-12 h-12 text-rose mb-3" />
                    <p className="font-body text-text font-medium text-[clamp(0.85rem,0.8rem+0.2vw,1rem)] uppercase tracking-widest">
                      {t(config.lang, 'timeline.flip')}
                    </p>
                  </div>
                </div>
                {/* Back: linen note card with the reason */}
                <div
                  className="absolute inset-0 rounded-2xl border border-white/20 bg-[#efe5d9]/90 shadow-2xl flex flex-col items-center justify-center p-8"
                  style={{
                    transform: 'rotateY(180deg)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                  }}
                >
                  <div className="flex flex-col items-center justify-center text-center">
                    <MessageCircle size={34} strokeWidth={1.8} className="text-accent mb-3" />
                    <p className="font-display font-bold italic text-[clamp(1rem,0.9rem+0.3vw,1.3rem)] text-[#2b1e1b] leading-relaxed">
                      {config.reasonCards[reasonIndex]?.text || ''}
                    </p>
                  </div>
                </div>
              </motion.div>
            </div>
            <div className="mt-10 flex items-center gap-4">
              <button
                onClick={prevReason}
                disabled={config.reasonCards.length <= 1}
                className={`p-2.5 rounded-xl transition ${
                  config.reasonCards.length <= 1
                    ? 'bg-white/5 text-text-muted/40 border-white/10 cursor-not-allowed'
                    : 'bg-white/10 text-text border-white/10 hover:bg-white/10'
                }`}
              >
                <ChevronLeft size={20} strokeWidth={2} />
              </button>
              <button
                onClick={nextReason}
                className="flex-1 px-6 py-3 rounded-xl bg-accent text-[#0b0711] font-display font-medium hover:bg-accent-hover transition"
              >
                {t(config.lang, 'timeline.next')}
              </button>
              <button
                onClick={shuffleReasons}
                className={`p-2.5 rounded-xl transition ${
                  config.reasonCards.length <= 1
                    ? 'bg-white/5 text-text-muted/40 border-white/10 cursor-not-allowed'
                    : 'bg-white/10 text-text border-white/10 hover:bg-white/10'
                }`}
              >
                <Shuffle size={20} strokeWidth={2} />
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 sm:p-6 border-t border-white/10 bg-white/5 flex justify-between items-center">
        <button
          onClick={onComplete}
          className="px-5 py-2.5 rounded-xl bg-accent text-[#0b0711] font-display font-medium hover:bg-accent-hover transition"
        >
          {t(config.lang, 'continue')} <ChevronRight size={18} strokeWidth={2} />
        </button>
      </div>
    </div>
  )
}
