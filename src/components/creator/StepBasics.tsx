import { useCallback } from 'react'
import { ShieldCheck } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, PresetId, ThemeId, ProposalConfig } from '../../config/schema'
import { presets, themes, getPresetLabel } from '../../config/presets'
import { PRESETS, THEMES, LANGUAGES } from '../../config/constants'

interface StepBasicsProps {
  config: ProposalConfig
  update: (patch: Partial<ProposalConfig>) => void
  lang: LangId
}

export const StepBasics = ({
  config,
  update,
  lang,
}: StepBasicsProps)=> {
  const wording = (() => {
    try {
      const p = presets.find((pr) => pr.id === config.relationshipPreset)
      return p?.wording[lang] ?? { question: '', subtitle: '', certificateHeadline: '' }
    } catch {
      return { question: '', subtitle: '', certificateHeadline: '' }
    }
  })()

  const handlePresetChange = useCallback(
    (id: PresetId) => {
      const p = presets.find((pr) => pr.id === id)
      update({
        relationshipPreset: id,
        customQuestion: p?.wording[lang].question ?? '',
        customSubtitle: p?.wording[lang].subtitle ?? '',
      })
    },
    [lang, update]
  )

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-heading font-bold text-text">{t(lang, 'creator.step1')}</h2>
        <p className="text-sm text-text-muted">
          {t(lang, 'creator.sender')} & {t(lang, 'creator.partner')}
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <label className="text-sm font-medium text-text">{t(lang, 'creator.sender')}</label>
          <input
            value={config.senderName}
            onChange={(e) => update({ senderName: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
            placeholder="Alex"
          />
        </div>
        <div className="space-y-2">
          <label className="text-sm font-medium text-text">{t(lang, 'creator.partner')}</label>
          <input
            value={config.partnerName}
            onChange={(e) => update({ partnerName: e.target.value })}
            className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
            placeholder="Sam"
          />
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.preset')}</label>
        <div className="flex gap-2">
          {PRESETS.map((id: string) => (
            <button
              key={id}
              onClick={() => handlePresetChange(id as PresetId)}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition border ${
                config.relationshipPreset === id
                  ? 'bg-accent text-text border-accent shadow-lg'
                  : 'bg-white/5 text-text border-white/10 hover:bg-white/10'
              }`}
            >
              {getPresetLabel(id as PresetId, lang)}
            </button>
          ))}
        </div>
        <p className="text-xs text-text-muted">
          {getPresetLabel(config.relationshipPreset, lang)} preset selected.
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.question')}</label>
        <input
          value={config.customQuestion ?? wording.question}
          onChange={(e) => update({ customQuestion: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder={wording.question}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.subtitle')}</label>
        <input
          value={config.customSubtitle ?? wording.subtitle}
          onChange={(e) => update({ customSubtitle: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder={wording.subtitle}
        />
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.theme')}</label>
        <div className="flex gap-2">
          {THEMES.map((id: string) => {
            const tkn = themes.find((t) => t.id === id)
            return (
              <button
                key={id}
                onClick={() => update({ theme: id as ThemeId })}
                className={`px-4 py-2.5 rounded-lg text-sm font-medium transition border flex items-center gap-2 ${
                  config.theme === id
                    ? 'bg-accent text-text border-accent shadow-lg'
                    : 'bg-white/5 text-text border-white/10 hover:bg-white/10'
                }`}
              >
                <div className="w-4 h-4 rounded-full" style={{ backgroundColor: id === 'midnight-velvet' ? '#0b0a10' : id === 'ivory-blush' ? '#fbf7f4' : '#f2f6f0' }} />
                {tkn?.name[lang]}
              </button>
            )
          })}
        </div>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.lang')}</label>
        <div className="flex gap-2">
          {LANGUAGES.map((l: string) => (
            <button
              key={l}
              onClick={() => update({ lang: l as LangId })}
              className={`px-4 py-2.5 rounded-lg text-sm font-medium transition border ${
                config.lang === l
                  ? 'bg-accent text-text border-accent shadow-lg'
                  : 'bg-white/5 text-text border-white/10 hover:bg-white/10'
              }`}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-3 p-4 rounded-xl bg-white/5 border border-white/10">
        <input
          id="badge"
          type="checkbox"
          checked={config.showCreatorBadge}
          onChange={() => update({ showCreatorBadge: !config.showCreatorBadge })}
          className="rounded bg-white/5 border-white/10 text-accent focus:ring-accent"
        />
        <label htmlFor="badge" className="text-sm text-text cursor-pointer">
          {t(lang, 'creator.badge')}
        </label>
        <span className="ml-auto text-xs text-text-muted">
          <ShieldCheck size={14} /> Playful only
        </span>
      </div>
    </div>
  )
}
