import { Zap, Shield, RotateCcw, ShieldAlert, Clock, Star } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, ProposalConfig } from '../../config/schema'

interface StepPersuasionProps {
  config: ProposalConfig
  update: (patch: Partial<ProposalConfig>) => void
  lang: LangId
}

const INTENSITY_LABELS: Record<string, string> = {
  gentle: 'Gentle',
  balanced: 'Balanced',
  chaos: 'Chaos',
}

const INTENSITY_DESC: Record<string, string> = {
  gentle: 'No runs away slowly. Easy yes.',
  balanced: 'Classic playful dodge. Fair challenge.',
  chaos: 'Fast dodges, clones, swaps. Only the persistent win.',
}

const INTENSITY_LEVELS = ['gentle', 'balanced', 'chaos'] as const
type IntensityLevel = (typeof INTENSITY_LEVELS)[number]

export const StepPersuasion = ({
  config,
  update,
  lang,
}: StepPersuasionProps)=> {
  const toggleMechanic = (key: keyof ProposalConfig['mechanics']) => {
    update({
      mechanics: { ...config.mechanics, [key]: !config.mechanics[key] },
    })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-heading font-bold text-text">{t(lang, 'creator.step3')}</h2>
        <p className="text-sm text-text-muted">
          How hard should it be to say no? Pick your intensity and mechanics.
        </p>
      </div>

      {/* Intensity */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.intensity')}</label>
        <div className="grid gap-2 sm:grid-cols-3">
          {INTENSITY_LEVELS.map((level) => (
            <button
              key={level}
              onClick={() => update({ intensity: level as IntensityLevel })}
              className={`p-4 rounded-xl text-sm font-medium transition border flex flex-col gap-2 ${
                config.intensity === level
                  ? 'bg-accent text-text border-accent shadow-lg'
                  : 'bg-white/5 text-text border-white/10 hover:bg-white/10'
              }`}
            >
              <div className="flex items-center justify-center gap-2">
                {level === 'gentle' && <Zap size={18} />}
                {level === 'balanced' && <Shield size={18} />}
                {level === 'chaos' && <Star size={18} />}
                <span>{INTENSITY_LABELS[level]}</span>
              </div>
              <span className="text-xs text-text/80">{INTENSITY_DESC[level]}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Mechanics */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.mechanics')}</label>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            { key: 'magneticDodge', label: 'Magnetic dodge', icon: <RotateCcw size={16} />, desc: '"No" flees when you get close' },
            { key: 'guiltTripCopy', label: 'Guilt-trip copy', icon: <ShieldAlert size={16} />, desc: 'Escalating playful pleas' },
            { key: 'inverseScale', label: 'Inverse scale', icon: <Clock size={16} />, desc: '"No" shrinks, "Yes" grows' },
            { key: 'baitAndSwitch', label: 'Bait & switch', icon: <Shield size={16} />, desc: 'Buttons swap places' },
            { key: 'decoyClones', label: 'Decoy clones', icon: <Star size={16} />, desc: 'Extra "Yes!" buttons appear' },
            { key: 'physicsWobble', label: 'Physics wobble', icon: <RotateCcw size={16} />, desc: '"No" wobbles nervously' },
            { key: 'sarcasticModal', label: 'Sarcastic modal', icon: <ShieldAlert size={16} />, desc: '"Are you sure?" fallback' },
            { key: 'flipToYes', label: 'Flip to yes', icon: <RotateCcw size={16} />, desc: '"No" flips into YES' },
            { key: 'holdToConfirm', label: 'Hold to confirm', icon: <Clock size={16} />, desc: 'Hold the Yes button' },
          ].map((m) => (
            <div
              key={m.key}
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <div className="flex items-center gap-3 cursor-pointer" onClick={() => toggleMechanic(m.key as any)}>
                <div className={`w-5 h-5 rounded flex items-center justify-center shrink-0 ${
                  config.mechanics[m.key as keyof typeof config.mechanics]
                    ? 'bg-accent text-text border-accent'
                    : 'bg-white/3 border-white/10 text-text-muted'
                } border`}>
                  {config.mechanics[m.key as keyof typeof config.mechanics] ? '✓' : ''}
                </div>
                <div>
                  <div className="text-sm font-medium text-text">{m.label}</div>
                  <div className="text-xs text-text-muted">{m.desc}</div>
                </div>
              </div>
              {m.icon}
            </div>
          ))}
        </div>
      </div>

      {/* Plea phrases */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text">{t(lang, 'creator.pleas')}</label>
        <p className="text-xs text-text-muted">
          Editable playful phrases shown on failed attempts (when guilt-trip copy is on).
        </p>
        <div className="space-y-2">
          {config.pleaPhrases.map((phrase, i) => (
            <div key={i} className="flex gap-2">
              <input
                value={phrase}
                onChange={(e) => {
                  const pleas = [...config.pleaPhrases]
                  pleas[i] = e.target.value
                  update({ pleaPhrases: pleas })
                }}
                className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
                placeholder="Please say yes…"
              />
              <button
                onClick={() => {
                  const pleas = config.pleaPhrases.filter((_, j) => j !== i)
                  update({ pleaPhrases: pleas })
                }}
                className="p-1.5 rounded text-text-muted hover:text-rose"
              >
                <span className="text-[10px]">×</span>
              </button>
            </div>
          ))}
          <button
            onClick={() =>
              update({ pleaPhrases: [...config.pleaPhrases, ''] })
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-white/20 bg-white/5 text-text hover:bg-white/10 transition"
          >
            <span className="text-[12px]">+</span> Add phrase
          </button>
        </div>
      </div>
    </div>
  )
}
