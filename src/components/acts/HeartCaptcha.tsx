import { useState, useCallback } from 'react'
import { motion } from 'framer-motion'
import { Info, AlertCircle } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { t } from '../../config/i18n'
import type { LangId } from '../../config/schema'
import type { TranslationKey } from '../../config/i18n'

interface HeartCaptchaProps {
  config: {
    enableHeartCaptcha: boolean
    theme: string
    lang: LangId
    senderName: string
  }
  onComplete: () => void
}

interface Tile {
  id: number
  labelKey: string
  art: React.ReactElement
  color: string
}

const tileArt: Record<number, React.ReactElement> = {
  0: (
    <g>
      {/* Coffee cup */}
      <path d="M30 62 Q26 58 26 54 Q26 50 30 50 Q34 50 34 54 Q34 58 30 62 Z" fill="#d98ea0" />
      <path d="M30 50 Q24 50 24 60 Q24 66 30 66 Q36 66 Q36 60 Q36 54 Q36 50 Q30 50 Z" fill="#f3e9d2" stroke="#c9b8a8" strokeWidth="1.2" />
      <path d="M30 54 Q32 52 34 54 Q32 56 Q30 54 Z" fill="#c9a66b" opacity="0.7" />
      {/* Steam */}
      <path d="M30 50 Q28 44 30 40 Q32 44 Q30 50 Z" fill="none" stroke="#e7c384" strokeWidth="1.4" />
    </g>
  ),
  1: (
    <g>
      {/* Two chat bubbles */}
      <path d="M42 70 Q38 70 38 66 Q38 62 42 62 Q46 62 Q46 66 Q42 66 Z" fill="#f3e9d2" stroke="#c9b8a8" strokeWidth="1.2" />
      <path d="M30 56 Q26 56 26 62 Q26 68 Q30 68 Q34 68 Q34 62 Q34 56 Z" fill="#efe5d9" stroke="#c9b8a8" strokeWidth="1.2" />
      <path d="M44 60 Q46 58 48 60 Q46 62 Q44 60 Z" fill="#c9a66b" opacity="0.6" />
      <path d="M32 58 Q34 56 36 58 Q34 60 Q32 58 Z" fill="#c9a66b" opacity="0.6" />
    </g>
  ),
  2: (
    <g>
      {/* Laughing open mouth + eyes */}
      <path d="M28 56 Q30 52 32 56 Q34 52 Q36 56 Q34 60 Q32 60 Q30 60 Z" fill="#d98ea0" />
      <ellipse cx={26} cy={50} rx={2.5} ry={2} fill="#231815" />
      <ellipse cx={34} cy={50} rx={2.5} ry={2} fill="#231815" />
    </g>
  ),
  3: (
    <g>
      {/* Musical notes */}
      <path d="M34 66 Q32 62 34 58 Q36 62 Q34 66 Z" fill="#b5833d" />
      <path d="M34 58 L34 46" stroke="#b5833d" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M40 58 Q42 54 44 58 Q46 54 Q44 50 Q42 54 Q40 58 Z" fill="#c9a66b" opacity="0.7" />
      <path d="M42 50 L42 40" stroke="#c9a66b" strokeWidth="1.6" strokeLinecap="round" />
    </g>
  ),
  4: (
    <g>
      {/* Raindrop + leaf */}
      <path d="M30 60 Q28 54 30 50 Q32 54 Q30 60 Z" fill="#be954f" opacity="0.8" />
      <path d="M30 50 L34 66 Q36 64 38 56 Q36 54 Q34 56 Q32 54 Q30 50 Z" fill="#5f8264" />
    </g>
  ),
  5: (
    <g>
      {/* Inside joke squiggle + star */}
      <path d="M28 66 Q34 58 40 66 Q46 58 Q52 66 Q46 74 Q40 66 Q34 74 Q28 66 Z" fill="#efe5d9" stroke="#c9b8a8" strokeWidth="1.4" />
      <path d="M40 70 Q38 68 40 66 Q42 68 Q40 70 Z" fill="#e7c384" opacity="0.9" />
    </g>
  ),
  6: (
    <g>
      {/* Popcorn bucket */}
      <path d="M28 70 Q26 60 26 52 Q30 52 Q34 52 Q34 62 Q34 70 Z" fill="#f3e9d2" stroke="#c9b8a8" strokeWidth="1.4" />
      <path d="M28 70 L34 70" stroke="#c9b8a8" strokeWidth="1.4" />
      <path d="M28 64 Q30 62 32 64 Q30 66 Q28 64 Z" fill="#e7c384" />
      <path d="M30 60 Q32 58 34 60 Q32 62 Q30 60 Z" fill="#d98ea0" opacity="0.7" />
    </g>
  ),
  7: (
    <g>
      {/* Hugging arms */}
      <path d="M28 60 Q22 56 22 50 Q24 46 Q28 48 Q32 46 Q34 50 Q34 56 Q28 60 Z" fill="#f3e9d2" stroke="#c9b8a8" strokeWidth="1.4" />
      <path d="M30 56 Q30 52 30 48 Q30 48" stroke="#c9b8a8" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  ),
  8: (
    <g>
      {/* Sunrise */}
      <circle cx={32} cy={56} r={6} fill="#e7c384" />
      <path d="M32 62 L32 68" stroke="#d98ea0" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M26 62 Q32 58 38 62" stroke="#d98ea0" strokeWidth="1.4" strokeLinecap="round" />
      <path d="M26 50 Q32 44 38 50" stroke="#c9a66b" strokeWidth="1.4" strokeLinecap="round" />
    </g>
  ),
}

export const HeartCaptcha = ({ config, onComplete }: HeartCaptchaProps): React.ReactElement | null => {
  const reducedMotion = useReducedMotion()
  const [selected, setSelected] = useState<boolean[]>(Array(9).fill(false))
  const [shaking, setShaking] = useState(false)

  const toggle = useCallback((i: number) => {
    setSelected((prev) => {
      const next = [...prev]
      next[i] = !next[i]
      return next
    })
  }, [])

  const allSelected = selected.every(Boolean)

  if (!config.enableHeartCaptcha) {
    onComplete()
    return null
  }

  const handleContinue = () => {
    if (!allSelected) {
      setShaking(true)
      setTimeout(() => setShaking(false), 500)
      return
    }
    onComplete()
  }

  const tiles: Tile[] = [
    { id: 0, labelKey: 'captcha.tile0', art: tileArt[0]!, color: '#d98ea0' },
    { id: 1, labelKey: 'captcha.tile1', art: tileArt[1]!, color: '#c9a66b' },
    { id: 2, labelKey: 'captcha.tile2', art: tileArt[2]!, color: '#d98ea0' },
    { id: 3, labelKey: 'captcha.tile3', art: tileArt[3]!, color: '#be954f' },
    { id: 4, labelKey: 'captcha.tile4', art: tileArt[4]!, color: '#be954f' },
    { id: 5, labelKey: 'captcha.tile5', art: tileArt[5]!, color: '#e7c384' },
    { id: 6, labelKey: 'captcha.tile6', art: tileArt[6]!, color: '#e7c384' },
    { id: 7, labelKey: 'captcha.tile7', art: tileArt[7]!, color: '#d98ea0' },
    { id: 8, labelKey: 'captcha.tile8', art: tileArt[8]!, color: '#be954f' },
  ]

  return (
    <div className={`flex flex-col h-full min-h-0 ${shaking ? 'animate-shake' : ''}`}>
      <div className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Info size={18} className="text-accent" />
            <h2 className="font-display font-bold text-[clamp(1.5rem,1.3rem+0.6vw,2rem)] text-text">
              {t(config.lang, 'captcha.title')}
            </h2>
          </div>
          <p className="font-body text-text text-lg mb-2 leading-relaxed">
            {t(config.lang, 'captcha.instruction')}
          </p>
          <p className="font-body text-text-muted text-sm italic">
            {t(config.lang, 'captcha.selectAll')}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-md mx-auto mb-10">
          {tiles.map((tile) => {
            const isSelected = selected[tile.id]
            return (
              <motion.button
                key={tile.id}
                onClick={() => toggle(tile.id)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.96 }}
                animate={{ scale: isSelected ? 1.02 : 1 }}
                transition={reducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 300, damping: 22 }}
                className={`aspect-square rounded-xl flex flex-col items-center justify-center gap-2 transition border ${
                  isSelected
                    ? `bg-[${tile.color}]/15 border-2 border-[${tile.color}] shadow-[0_0_20px_${tile.color.replace('#','')}_30]`
                    : 'bg-white/5 border-white/10 text-text-muted hover:bg-white/10 hover:text-text'
                }`}
              >
                <div className="w-10 h-10 flex items-center justify-center rounded-lg bg-white/10">
                  {tile.art}
                </div>
                <span className="font-body text-[clamp(0.8rem,0.75rem+0.15vw,0.9rem)] font-medium text-center leading-tight">
                  {t(config.lang, tile.labelKey as TranslationKey)}
                </span>
              </motion.button>
            )
          })}
        </div>

        {!allSelected && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={reducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 300, damping: 22 }}
            className="mb-6 flex items-center gap-2"
          >
            <AlertCircle size={14} className="text-rose" />
            <p className="font-body text-xs text-rose/90 italic">
              {t(config.lang, 'captcha.cheeky')}
            </p>
          </motion.div>
        )}
      </div>

      <div className="p-4 sm:p-6 border-t border-white/10 bg-white/5 flex flex-col sm:flex-row gap-3 justify-between items-center">
        <button
          onClick={handleContinue}
          disabled={!allSelected}
          className={`px-6 py-3 rounded-xl text-sm font-medium transition ${
            !allSelected
              ? 'bg-white/5 text-text border-white/10 hover:bg-white/10'
              : 'bg-accent text-[#0b0711] font-display font-medium hover:bg-accent-hover'
          }`}
        >
          {t(config.lang, 'captcha.continue')}
        </button>
      </div>
    </div>
  )
}
