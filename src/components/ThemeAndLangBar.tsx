import { useCallback } from 'react'
import { Sun, Globe, Volume2, VolumeX, Home } from 'lucide-react'
import { t } from '../config/i18n'
import type { LangId, ThemeId } from '../config/schema'
import { themes } from '../config/presets'
import { LANGUAGES, THEMES } from '../config/constants'

interface ThemeAndLangBarProps {
  theme: ThemeId
  lang: LangId
  onThemeChange: (theme: ThemeId) => void
  onLangChange: (lang: LangId) => void
  audioMuted: boolean
  onToggleAudio: () => void
  onHome?: () => void
}

export const ThemeAndLangBar = ({
  theme,
  lang,
  onThemeChange,
  onLangChange,
  audioMuted,
  onToggleAudio,
  onHome,
}: ThemeAndLangBarProps)=> {
  const themeTokens = themes.find((t) => t.id === theme)

  const handleThemeChange = useCallback(() => {
    const idx = THEMES.indexOf(theme)
    const next = THEMES[(idx + 1) % THEMES.length]
    onThemeChange(next)
  }, [theme, onThemeChange])

  const handleLangChange = useCallback(() => {
    const idx = LANGUAGES.indexOf(lang)
    const next = LANGUAGES[(idx + 1) % LANGUAGES.length]
    onLangChange(next)
  }, [lang, onLangChange])

  return (
    <div className="fixed top-4 start-4 z-50 flex flex-col gap-2 sm:flex-row sm:items-end sm:gap-3">
      <div className="flex items-center gap-2">
        <button
          onClick={onToggleAudio}
          aria-label={audioMuted ? t(lang, 'nav.unmute') : t(lang, 'nav.mute')}
          className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
        >
          {audioMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
        </button>
        <button
          onClick={handleLangChange}
          aria-label={t(lang, 'language')}
          title={t(lang, 'language')}
          className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
        >
          <Globe size={16} />
        </button>
        <button
          onClick={handleThemeChange}
          aria-label={t(lang, 'theme')}
          title={t(lang, 'theme')}
          className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
        >
          <Sun size={16} />
        </button>
        {onHome && (
          <button
            onClick={onHome}
            aria-label={t(lang, 'nav.home')}
            className="p-2 rounded-full bg-white/5 text-white hover:bg-white/10 transition border border-white/10 backdrop-blur"
          >
            <Home size={16} />
          </button>
        )}
      </div>

      {/* Visible labels on hover / desktop */}
      <div className="flex items-center gap-4 opacity-70 hover:opacity-100 transition text-xs text-white/70">
        <span>{themeTokens?.name[lang] ?? theme}</span>
        <span>{lang.toUpperCase()}</span>
      </div>
    </div>
  )
}
