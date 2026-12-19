import { useState } from 'react'
import { Heart, Info, AlertCircle } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId } from '../../config/schema'

interface HeartCaptchaProps {
  config: {
    enableHeartCaptcha: boolean
    theme: string
    lang: LangId
    senderName: string
  }
  onComplete: () => void
}

export const HeartCaptcha = ({ config, onComplete }: HeartCaptchaProps)=> {
  const [selected, setSelected] = useState<boolean[]>(Array(9).fill(false))
  const [shaking, setShaking] = useState(false)

  if (!config.enableHeartCaptcha) {
    onComplete()
    return null
  }

  const allSelected = selected.every(Boolean)

  const toggle = (i: number) => {
    setSelected((prev) => {
      const next = [...prev]
      next[i] = !next[i]
      return next
    })
  }

  const handleContinue = () => {
    if (!allSelected) {
      setShaking(true)
      setTimeout(() => setShaking(false), 500)
      return
    }
    onComplete()
  }

  const tiles = [
    { id: 0, label: 'Your laugh' },
    { id: 1, label: 'Your kindness' },
    { id: 2, label: 'Your patience' },
    { id: 3, label: 'Your curiosity' },
    { id: 4, label: 'Your strength' },
    { id: 5, label: 'Your dreams' },
    { id: 6, label: 'Your quirks' },
    { id: 7, label: 'Your calm' },
    { id: 8, label: 'Your yes' },
  ]

  return (
    <div className={`flex flex-col h-full min-h-0 ${shaking ? 'animate-shake' : ''}`}>
      <div className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Info size={18} className="text-accent" />
            <h2 className="text-2xl font-heading font-bold text-text">{t(config.lang, 'captcha.title')}</h2>
          </div>
          <p className="text-lg text-text mb-2">{t(config.lang, 'captcha.instruction')}</p>
          <p className="text-text-muted text-sm italic">{t(config.lang, 'captcha.selectAll')}</p>
        </div>

        <div className="grid grid-cols-3 gap-3 w-full max-w-md mx-auto mb-8">
          {tiles.map((tile) => (
            <button
              key={tile.id}
              onClick={() => toggle(tile.id)}
              className={`aspect-square rounded-2xl flex flex-col items-center justify-center gap-2 transition ${
                selected[tile.id]
                  ? 'bg-accent text-text border-2 border-accent shadow-[0_0_20px_rgba(212,175,55,0.4)]'
                  : 'bg-white/5 border border-white/10 text-text-muted hover:bg-white/10 hover:text-text'
              }`}
            >
              <Heart size={20} className="text-rose" />
              <span className="text-xs font-medium">{tile.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-4 sm:p-6 border-t border-white/10 bg-white/5 flex flex-col sm:flex-row gap-3 justify-between items-center">
        {!allSelected && (
          <p className="text-xs text-rose/80 flex items-center gap-1">
            <AlertCircle size={14} />
            {t(config.lang, 'captcha.cheeky')}
          </p>
        )}
        <button
          onClick={handleContinue}
          disabled={!allSelected}
          className="px-6 py-2.5 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t(config.lang, 'captcha.continue')}
        </button>
      </div>
    </div>
  )
}
