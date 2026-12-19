import {
  useState,
  useCallback,
  useMemo,
} from 'react'
import { Edit, Eye } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, ProposalConfig } from '../../config/schema'
import type { TranslationKey } from '../../config/i18n'
import { StepBasics } from './StepBasics'
import { StepStory } from './StepStory'
import { StepPersuasion } from './StepPersuasion'
import { StepFinale } from './StepFinale'
import { ExportHub } from './ExportHub'
import { LandingChooser } from '../LandingChooser'
import { GateEnvelope } from '../acts/GateEnvelope'
import { MemoryTimeline } from '../acts/MemoryTimeline'
import { WarmupGames } from '../acts/WarmupGames'
import { HeartCaptcha } from '../acts/HeartCaptcha'
import { ProposalArena } from '../acts/ProposalArena'
import { FinaleCelebration } from '../acts/FinaleCelebration'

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
  const [previewAct] = useState<'landing' | 'gate' | 'timeline' | 'warmup' | 'heartCaptcha' | 'proposalArena' | 'finale'>('landing')
  const step = STEPS[stepIndex]
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768

  const update = useCallback((patch: Partial<ProposalConfig>) => {
    onConfigChange({ ...config, ...patch })
  }, [config, onConfigChange])

  const previewConfig = useMemo<ProposalConfig>(() => ({ ...config }), [config])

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
            title={isSplit ? t(lang, 'creator.preview.only') : t(lang, 'creator.preview.split')}
          >
            {isSplit ? <Eye size={16} /> : <Edit size={16} />}
          </button>
          <button
            onClick={() => setPreviewMode((p) => (p === 'form' ? 'preview' : 'form'))}
            className="p-2 rounded-lg bg-white/10 text-text hover:bg-white/20 transition border border-white/10"
            title={previewMode === 'form' ? t(lang, 'creator.preview') : t(lang, 'creator.edit')}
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
                      <div className="aspect-[390/844] bg-bg rounded-2xl border border-white/10 overflow-hidden">
                        <LivePreview config={previewConfig} lang={lang} act={previewAct} actPreviewKey={actPreviewKey} />
                      </div>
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
                <div className="w-full aspect-[390/844] bg-bg rounded-2xl border border-white/10 overflow-hidden">
                  <LivePreview config={previewConfig} lang={lang} act={previewAct} actPreviewKey={actPreviewKey} />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

const actPreviewKey: Record<'landing' | 'gate' | 'timeline' | 'warmup' | 'heartCaptcha' | 'proposalArena' | 'finale', TranslationKey> = {
  landing: 'creator.preview.cover',
  gate: 'creator.preview.gate',
  timeline: 'creator.preview.timeline',
  warmup: 'creator.preview.warmup',
  heartCaptcha: 'creator.preview.captcha',
  proposalArena: 'creator.preview.arena',
  finale: 'creator.preview.finale',
}

const LivePreview = ({
  config,
  lang,
  act,
  actPreviewKey,
}: {
  config: ProposalConfig
  lang: LangId
  act: 'landing' | 'gate' | 'timeline' | 'warmup' | 'heartCaptcha' | 'proposalArena' | 'finale'
  actPreviewKey: Record<'landing' | 'gate' | 'timeline' | 'warmup' | 'heartCaptcha' | 'proposalArena' | 'finale', TranslationKey>
}) => {
  return (
    <div className="flex flex-col h-full w-full bg-[${config.theme === 'midnight-velvet' ? '#0b0711' : config.theme === 'ivory-blush' ? '#faf4ec' : '#f4f6f0'}] text-[${config.theme === 'midnight-velvet' ? '#f8f2e8' : '#2b1e1b'}]">
      <h2 className="text-xs text-text-muted uppercase tracking-wider p-2 text-center">
        {t(lang, actPreviewKey[act])}
      </h2>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="w-full h-full">
          {act === 'landing' && (
            <LandingChooser theme={config.theme} lang={lang} onDemo={() => {}} onCreate={() => {}} onThemeChange={() => {}} onLangChange={() => {}} />
          )}
          {act === 'gate' && <GateEnvelope config={config} onUnlock={() => {}} audioMuted={true} onToggleAudio={() => {}} />}
          {act === 'timeline' && <MemoryTimeline config={config} onComplete={() => {}} />}
          {act === 'warmup' && <WarmupGames config={config} onComplete={() => {}} />}
          {act === 'heartCaptcha' && <HeartCaptcha config={config} onComplete={() => {}} />}
          {act === 'proposalArena' && <ProposalArena config={config} audioMuted={true} onToggleAudio={() => {}} onConfirmed={() => {}} />}
          {act === 'finale' && <FinaleCelebration config={config} onReplay={() => {}} />}
        </div>
      </div>
    </div>
  )
}
