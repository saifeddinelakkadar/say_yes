import { Cake, Gift, ShieldCheck, Phone } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, ProposalConfig } from '../../config/schema'

interface StepFinaleProps {
  config: ProposalConfig
  update: (patch: Partial<ProposalConfig>) => void
  lang: LangId
}

export const StepFinale = ({ config, update, lang }: StepFinaleProps)=> {
  const addChoice = (key: 'dinnerVibes' | 'desserts' | 'activities') => {
    const next = [...config.celebration[key], { id: Date.now().toString(), label: '' }]
    update({ celebration: { ...config.celebration, [key]: next } })
  }

  const updateChoice = (
    key: 'dinnerVibes' | 'desserts' | 'activities',
    index: number,
    patch: Partial<{ id: string; label: string }>
  ) => {
    const next = config.celebration[key].map((item, i) =>
      i === index ? { ...item, ...patch } : item
    )
    update({ celebration: { ...config.celebration, [key]: next } })
  }

  const removeChoice = (key: 'dinnerVibes' | 'desserts' | 'activities', index: number) => {
    const next = config.celebration[key].filter((_, i) => i !== index)
    update({ celebration: { ...config.celebration, [key]: next } })
  }

  const choiceEditor = (
    key: 'dinnerVibes' | 'desserts' | 'activities',
    label: string,
    icon: React.ReactElement,
  ) => {
    const items = config.celebration[key]
    return (
      <div className="space-y-2">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-sm font-medium text-text">{label}</span>
        </div>
        <div className="space-y-2">
          {items.map((item, i) => (
            <div key={item.id} className="flex gap-2">
              <input
                value={item.label}
                onChange={(e) => updateChoice(key, i, { label: e.target.value })}
                className="flex-1 px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
                placeholder="Option"
              />
              <button
                onClick={() => removeChoice(key, i)}
                className="p-1 rounded text-text-muted hover:text-rose"
                disabled={items.length <= 1}
              >
                <span className="text-[10px]">×</span>
              </button>
            </div>
          ))}
          <button
            onClick={() => addChoice(key)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs border border-white/20 bg-white/5 text-text hover:bg-white/10 transition"
          >
            <span className="text-[12px]">+</span> Add
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-heading font-bold text-text">{t(lang, 'creator.step4')}</h2>
        <p className="text-sm text-text-muted">
          Love letter, celebration choices, and sharing options.
        </p>
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.letter')}</label>
        <textarea
          value={config.loveLetter}
          onChange={(e) => update({ loveLetter: e.target.value })}
          rows={8}
          className="w-full px-4 py-4 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder="My love, from the moment we met…"
        />
      </div>

      <div className="space-y-3">
        <h3 className="text-sm font-medium text-text">Celebration date picker options</h3>
        <p className="text-xs text-text-muted">
          Choices the receiver picks in the finale (dinner, dessert, activity).
        </p>
        {choiceEditor('dinnerVibes', 'Dinner vibes', <Cake size={18} />)}
        {choiceEditor('desserts', 'Desserts', <Cake size={18} />)}
        {choiceEditor('activities', 'Activities', <Gift size={18} />)}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.certificateTitle')}</label>
        <input
          value={config.certificateTitle}
          onChange={(e) => update({ certificateTitle: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder="Official Yes Certificate"
        />
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.certificateNote')}</label>
        <input
          value={config.certificateNote ?? ''}
          onChange={(e) => update({ certificateNote: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder="A keepsake for your journey together."
        />
      </div>

      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <Phone size={18} className="text-accent" />
          <h3 className="text-sm font-medium text-text">WhatsApp / SMS number</h3>
        </div>
        <input
          value={config.contactPhone ?? ''}
          onChange={(e) => update({ contactPhone: e.target.value })}
          placeholder="+1 555 000 0000"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
        />
        <p className="mt-2 text-xs text-text-muted">
          Stored inside the share link. Optional — leave blank to hide share buttons.
        </p>
      </div>

      <div className="p-4 rounded-xl bg-rose/10 border border-rose/20">
        <ShieldCheck size={16} className="mr-2 text-rose" />
        <span className="text-xs text-rose/80">
          The phone number is embedded in the shareable URL hash — nothing is stored on a server.
        </span>
      </div>
    </div>
  )
}
