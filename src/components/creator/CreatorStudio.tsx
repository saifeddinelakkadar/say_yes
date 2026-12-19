import { useState, useCallback } from 'react'
import { Edit, Eye, Heart } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, ProposalConfig } from '../../config/schema'
import { StepBasics } from './StepBasics'
import { StepStory } from './StepStory'
import { StepPersuasion } from './StepPersuasion'
import { StepFinale } from './StepFinale'
import { ExportHub } from './ExportHub'

const STEPS = [
  { id: 'basics', labelKey: 'creator.step1' },
  { id: 'story', labelKey: 'creator.step2' },
  { id: 'persuasion', labelKey: 'creator.step3' },
  { id: 'finale', labelKey: 'creator.step4' },
  { id: 'export', labelKey: 'creator.step5' },
] as const

interface CreatorStudioProps {
  config: ProposalConfig
  onConfigChange: (config: ProposalConfig) => void
  lang: LangId
}

export const CreatorStudio = ({
  config,
  onConfigChange,
  lang,
}: CreatorStudioProps) => {
  const [stepIndex, setStepIndex] = useState(0)
  const [isSplit, setIsSplit] = useState(true)
  const [previewMode, setPreviewMode] = useState<'form' | 'preview'>('form')

  const step = STEPS[stepIndex]
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const update = useCallback((patch: Partial<ProposalConfig>) => {
    onConfigChange({ ...config, ...patch })
  }, [config, onConfigChange])

  return (
    <div className="flex flex-col h-full min-h-0 relative overflow-hidden bg-bg">
      <div className="p-4 sm:p-6 border-b border-white/10 bg-white/5 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center text-text font-bold">
            <Edit size={16} />
          </div>
          <h1 className="font-heading font-bold text-text text-lg">{t(lang, 'creator.title')}</h1>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsSplit((s) => !s)}
            className="p-2 rounded-lg bg-white/10 text-text hover:bg-white/20 transition border border-white/10"
            title={isSplit ? 'Preview only' : 'Split view'}
          >
            {isSplit ? <Edit size={16} /> : <Eye size={16} />}
          </button>
          <button
            onClick={() => setPreviewMode((p) => (p === 'form' ? 'preview' : 'form'))}
            className="p-2 rounded-lg bg-white/10 text-text hover:bg-white/20 transition border border-white/10"
            title={previewMode === 'form' ? 'Preview' : 'Edit'}
          >
            <Eye size={16} />
          </button>
        </div>
      </div>

      {!isMobile && (
        <div className="border-b border-white/5 bg-white/3 px-6">
          <div className="flex gap-1 overflow-x-auto pb-2">
            {STEPS.map((s, i) => {
              const active = i === stepIndex
              const completed = i < stepIndex
              return (
                <button
                  key={s.id}
                  onClick={() => setStepIndex(i)}
                  className={`flex flex-col items-center gap-1 px-3 py-2 text-xs transition ${
                    active
                      ? 'text-accent border-b-2 border-accent'
                      : completed
                        ? 'text-text-muted'
                        : 'text-text-muted/50'
                  }`}
                >
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
                    active ? 'bg-accent text-text' : 'bg-white/5 border border-white/10'
                  }`}>
                    {completed ? '✓' : String(i + 1)}
                  </div>
                  <span className={active ? 'font-medium' : ''}>{t(lang, s.labelKey)}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      <div className="flex-1 flex min-h-0">
        {!isMobile || previewMode === 'form' ? (
          <div className="hidden lg:flex flex-1 max-w-[45%] border-r border-white/10 bg-white/3 overflow-y-auto">
            <div className="p-6">
              {step.id === 'basics' && <StepBasics config={config} update={update} lang={lang} />}
              {step.id === 'story' && <StepStory config={config} update={update} lang={lang} />}
              {step.id === 'persuasion' && (
                <StepPersuasion config={config} update={update} lang={lang} />
              )}
              {step.id === 'finale' && <StepFinale config={config} update={update} lang={lang} />}
              {step.id === 'export' && <ExportHub config={config} lang={lang} />}
            </div>
            <div className="p-6 border-t border-white/10 flex gap-2">
              {stepIndex > 0 && (
                <button
                  onClick={() => setStepIndex((i) => i - 1)}
                  className="flex-1 py-2.5 rounded-lg bg-white/5 text-text hover:bg-white/10 transition border border-white/10 text-sm"
                >
                  ← {t(lang, 'back')}
                </button>
              )}
              {stepIndex < STEPS.length - 1 && (
                <button
                  onClick={() => setStepIndex((i) => i + 1)}
                  className="flex-1 py-2.5 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition"
                >
                  {t(lang, 'next')} →
                </button>
              )}
            </div>
          </div>
        ) : null}

        <div className="flex-1 min-w-0 relative">
          {isMobile ? (
            <div className="flex flex-col h-full">
              <div className="border-b border-white/10 bg-white/3">
                <div className="flex">
                  <button
                    onClick={() => setPreviewMode('form')}
                    className={`flex-1 py-3 border-b-2 ${
                      previewMode === 'form'
                        ? 'border-accent text-accent bg-accent/10'
                        : 'text-text-muted hover:text-text'
                    } text-sm font-medium transition`}
                  >
                    {t(lang, 'creator.edit')}
                  </button>
                  <button
                    onClick={() => setPreviewMode('preview')}
                    className={`flex-1 py-3 border-b-2 ${
                      previewMode === 'preview'
                        ? 'border-accent text-accent bg-accent/10'
                        : 'text-text-muted hover:text-text'
                    } text-sm font-medium transition`}
                  >
                    {t(lang, 'creator.preview')}
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-4">
                {previewMode === 'form' ? (
                  <div className="p-2">
                    {step.id === 'basics' && <StepBasics config={config} update={update} lang={lang} />}
                    {step.id === 'story' && <StepStory config={config} update={update} lang={lang} />}
                    {step.id === 'persuasion' && (
                      <StepPersuasion config={config} update={update} lang={lang} />
                    )}
                    {step.id === 'finale' && (
                      <StepFinale config={config} update={update} lang={lang} />
                    )}
                    {step.id === 'export' && <ExportHub config={config} lang={lang} />}
                  </div>
                ) : (
                  <div className="p-4">
                    <div className="card-surface p-6 bg-bg-surface">
                      <div className="text-xs text-text-muted uppercase tracking-wider mb-4">
                        Live Preview
                      </div>
                      <PreviewPlaceholder config={config} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="hidden lg:flex flex-1 min-w-0 border-l border-white/10 bg-white/3 overflow-y-auto relative group">
              <div className="absolute top-4 end-4 z-10 opacity-0 group-hover:opacity-100 transition">
                <button
                  onClick={() => setPreviewMode('preview')}
                  className="p-2 rounded-lg bg-white/5 text-text hover:bg-white/20 transition border border-white/10 backdrop-blur"
                  title="Preview"
                >
                  <Eye size={16} />
                </button>
              </div>
              <div className="p-6">
                <div className="text-xs text-text-muted uppercase tracking-wider mb-4">
                  Live Preview
                </div>
                <PreviewPlaceholder config={config} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const PreviewPlaceholder = ({ config }: { config: ProposalConfig }) => (
  <div className="flex flex-col items-center justify-center h-full p-8">
    <div className="w-24 h-24 rounded-full bg-accent/20 flex items-center justify-center mb-4 text-accent">
      <Heart size={24} />
    </div>
    <h3 className="text-xl font-heading font-bold text-text">{config.senderName} + {config.partnerName}</h3>
    <p className="text-text-muted text-center mt-2">
      {config.customSubtitle || 'A lifetime of yeses starts with one word.'}
    </p>
    <div className="mt-8 p-4 rounded-xl bg-white/5 border border-white/10 text-xs text-text-muted text-center">
      Preview uses your theme: {config.theme}. Link will be generated in Export Hub.
    </div>
  </div>
)
