import { Heart, Star, ArrowRight } from 'lucide-react'
import { t } from '../config/i18n'
import type { LangId, ThemeId } from '../config/schema'
import { REPO_URL, THEMES, LANGUAGES } from '../config/constants'

interface LandingChooserProps {
  theme: ThemeId
  lang: LangId
  onDemo: () => void
  onCreate: () => void
  onThemeChange: (next: ThemeId) => void
  onLangChange: (next: LangId) => void
}

export const LandingChooser = ({
  theme,
  lang,
  onDemo,
  onCreate,
  onThemeChange,
  onLangChange,
}: LandingChooserProps)=> {
  const nextTheme = (): ThemeId => {
    const idx = THEMES.indexOf(theme)
    return THEMES[(idx + 1) % THEMES.length]
  }
  const nextLang = (): LangId => {
    const idx = LANGUAGES.indexOf(lang)
    return LANGUAGES[(idx + 1) % LANGUAGES.length]
  }

  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center p-6 text-center">
      <div className="inline-flex items-center gap-2 rounded-full bg-white/5 px-4 py-1.5 border border-white/10 mb-8 backdrop-blur">
        <Heart size={20} className="text-rose" />
        <span className="text-sm font-heading font-semibold tracking-wider text-text">
          Say Yes Studio
        </span>
      </div>

      <p className="text-text-muted text-lg sm:text-xl mb-10 max-w-md leading-relaxed">
        {t(lang, 'app.subtitle')}
      </p>

      <div className="flex flex-col sm:flex-row gap-4 justify-center w-full max-w-md">
        <button
          onClick={onDemo}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-accent text-text font-heading font-semibold hover:bg-accent-hover transition shadow-lg"
        >
          <Star size={18} /> {t(lang, 'app.demo')}
        </button>
        <button
          onClick={onCreate}
          className="flex-1 flex items-center justify-center gap-2 px-6 py-4 rounded-xl border border-white/20 bg-white/5 text-text font-heading font-semibold hover:bg-white/10 transition"
        >
          <ArrowRight size={18} /> {t(lang, 'app.create')}
        </button>
      </div>

      <div className="mt-12 flex flex-col sm:flex-row gap-4 items-center justify-center text-xs text-text-muted">
        <span>{t(lang, 'app.privacy')}</span>
        <div className="flex items-center gap-2">
          <span>{t(lang, 'app.theme')}</span>
          <button
            onClick={() => onThemeChange(nextTheme())}
            className="ml-1 p-1 rounded bg-white/10 text-white hover:bg-white/20 transition"
            title="Theme"
          >
            <Star size={14} />
          </button>
          <button
            onClick={() => onLangChange(nextLang())}
            className="ml-1 p-1 rounded bg-white/10 text-white hover:bg-white/20 transition"
            title="Language"
          >
            <GlobeIcon size={14} />
          </button>
        </div>
        <a
          href={REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-2 underline underline-offset-4 hover:text-accent transition"
        >
          {t(lang, 'app.fork')}
        </a>
      </div>
    </div>
  )
}

const GlobeIcon = ({ size }: { size: number }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    fill="none"
    stroke="currentColor"
   
    viewBox="0 0 24 24"
  >
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z" />
  </svg>
)
