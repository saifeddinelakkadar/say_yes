import { Star, ArrowRight, Globe } from 'lucide-react'
import { useReducedMotion } from '../hooks/useReducedMotion'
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

const nextInList = <T extends string>(list: readonly T[], current: T): T => {
  const idx = list.indexOf(current)
  return list[(idx + 1) % list.length]
}

/** Bespoke fine-line crest/arch SVG: celestial/botanical arch framing a heart-seal emblem. */
const Crest = ({ size }: { size: number }) => (
  <svg
    width={size}
    height={size * 0.92}
    viewBox="0 0 400 368"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
  >
    {/* Outer arch frame */}
    <path
      d="M40 140 C40 90 120 50 200 50 S360 90 360 140"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      opacity="0.55"
    />
    {/* Inner botanical leaf left */}
    <path
      d="M70 160 Q110 110 150 140 Q130 190 110 170 Q90 180 70 160"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      fill="none"
      opacity="0.5"
    />
    {/* Inner botanical leaf right */}
    <path
      d="M330 160 Q290 110 250 140 Q270 190 290 170 Q310 180 330 160"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      fill="none"
      opacity="0.5"
    />
    {/* Arch inner line */}
    <path
      d="M56 130 C56 100 112 70 200 70 S344 100 344 130"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.35"
    />
    {/* Heart-seal center */}
    <path
      d="M200 190 C185 190 175 180 175 170 C175 155 185 145 200 145 C215 145 225 155 225 170 C225 180 215 190 200 190 Z"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      fill="none"
    />
    {/* Heart inner highlight */}
    <path
      d="M195 165 C190 165 188 158 188 152 C188 145 192 140 200 140 C208 140 212 145 212 152 C212 158 210 165 205 165"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      fill="none"
      opacity="0.7"
    />
    {/* Left flourish dot */}
    <circle cx="140" cy="130" r="2.5" fill="currentColor" opacity="0.6" />
    {/* Right flourish dot */}
    <circle cx="260" cy="130" r="2.5" fill="currentColor" opacity="0.6" />
    {/* Bottom left accent */}
    <path
      d="M60 200 Q80 210 100 200"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      fill="none"
      opacity="0.45"
    />
    {/* Bottom right accent */}
    <path
      d="M340 200 Q320 210 300 200"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      fill="none"
      opacity="0.45"
    />
  </svg>
)

export const LandingChooser = ({
  theme,
  lang,
  onDemo,
  onCreate,
  onThemeChange,
  onLangChange,
}: LandingChooserProps) => {
  const reducedMotion = useReducedMotion()
  const nextTheme = () => onThemeChange(nextInList(THEMES, theme))
  const nextLang = () => onLangChange(nextInList(LANGUAGES, lang))

  const themeNames: Record<'cinema' | 'mineral' | 'botanical', Record<LangId, string>> = {
    cinema: { en: 'Cinema Vermilion', fr: 'Cinéma Vermillon', ar: 'السينما الفيرميلية' },
    mineral: { en: 'Mineral Slate', fr: 'Ardoise Minérale', ar: 'الردهة المعدنية' },
    botanical: { en: 'Botanical Print', fr: 'Impression Botanique', ar: 'الطباعة النباتية' },
  }
  // Map stored theme ids to display keys.
  const themeKey =
    theme === 'cinema-vermilion'
      ? 'cinema'
      : theme === 'mineral-slate'
        ? 'mineral'
        : theme === 'botanical-print'
          ? 'botanical'
          : theme === 'midnight-velvet'
            ? 'cinema'
            : theme === 'ivory-blush'
              ? 'mineral'
              : 'botanical'

  return (
    <div className="fixed inset-0 z-10 flex flex-col items-center justify-center p-6 text-center overflow-hidden">
      {/* Soft radial spotlight behind the focal emblem */}
      <div
        className="absolute inset-0 -z-10 bg-[radial-gradient(60%_60%_at_50%_40%,rgba(231,195,132,0.10),transparent_70%)]"
        style={{ opacity: reducedMotion ? 0.4 : 0.7 }}
      />

      <div className="relative z-10 flex flex-col items-center justify-center gap-6 max-w-md w-full">
        <div className="flex items-center justify-center">
          <Crest size={220} />
        </div>

        <div className="flex items-center gap-2">
          <h1 className="font-display font-bold text-[clamp(2rem,1.5rem+4vw,3.5rem)] text-text tracking-tighter italic">
            Say{' '}
            <span className="font-editorial-italic">Yes</span>
          </h1>
          <span className="font-body text-[clamp(0.875rem,0.8rem+0.4vw,1rem)] text-text-muted font-medium uppercase tracking-widest">
            Studio
          </span>
        </div>

        <p className="font-body text-[clamp(0.95rem,0.85rem+0.6vw,1.25rem)] text-text/90 leading-relaxed max-w-md">
          {t(lang, 'app.subtitle')}
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center w-full">
          <button
            onClick={onDemo}
            className="btn-editorial btn-editorial-primary px-8 py-3.5 text-[clamp(1rem,0.9rem+0.4vw,1.125rem)] shadow-[0_0_40px_rgba(231,195,132,0.35)]"
            style={{ opacity: reducedMotion ? 0.9 : 1 }}
          >
            <Star size={18} className="me-2" />
            {t(lang, 'app.demo')}
          </button>
          <button
            onClick={onCreate}
            className="btn-editorial btn-editorial-outline px-8 py-3.5 text-[clamp(1rem,0.9rem+0.4vw,1.125rem)]"
          >
            <ArrowRight size={18} className="me-2" />
            {t(lang, 'app.create')}
          </button>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 text-[clamp(0.75rem,0.7rem+0.2vw,0.875rem)] text-text-muted/80">
          <span>{t(lang, 'app.privacy')}</span>
          <div className="flex items-center gap-2.5">
            <span className="hidden sm:inline">{t(lang, 'app.theme')}</span>
            <button
              onClick={nextTheme}
              className="p-1.5 rounded bg-white/5 text-text hover:bg-white/10 transition border border-white/10"
              title={t(lang, 'app.theme')}
            >
              <Star size={12} />
            </button>
            <span className="hidden sm:inline">{t(lang, 'app.language')}</span>
            <button
              onClick={nextLang}
              className="p-1.5 rounded bg-white/5 text-text hover:bg-white/10 transition border border-white/10"
              title={t(lang, 'app.language')}
            >
              <Globe size={12} />
            </button>
            <span>{themeNames[themeKey][lang]}</span>
          </div>
          <a
            href={REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-4 hover:text-accent transition ms-2"
          >
            {t(lang, 'app.fork')}
          </a>
        </div>
      </div>
    </div>
  )
}
