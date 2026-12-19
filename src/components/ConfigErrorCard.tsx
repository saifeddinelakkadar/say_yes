import { ArrowRight, RefreshCw } from 'lucide-react'
import { t } from '../config/i18n'
import type { LangId } from '../config/schema'
import type { ValidationErrorCard } from '../lib/configLoader'

interface ConfigErrorCardProps {
  error: ValidationErrorCard
  lang: LangId
  onOpenDemo: () => void
  onOpenCreator: () => void
}

export const ConfigErrorCard = ({
  error,
  lang,
  onOpenDemo,
  onOpenCreator,
}: ConfigErrorCardProps)=> {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg/95 backdrop-blur-sm p-6">
      <div className="max-w-md w-full card-surface p-8 text-center rounded-2xl border border-white/10">
        <div className="mb-4">
          <span className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-rose/10 text-rose mx-auto mb-3">
            <ArrowRight size={24} />
          </span>
          <h2 className="text-xl font-heading font-semibold text-text">{t(lang, 'error.title')}</h2>
        </div>
        <p className="text-text-muted mb-6 leading-relaxed">
          {error.message}
        </p>
        {error.details && (
          <p className="text-xs text-text-muted mb-8 italic">{error.details}</p>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button
            onClick={onOpenDemo}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-accent text-text font-medium hover:bg-accent-hover transition"
          >
            <RefreshCw size={16} /> {t(lang, 'error.demo')}
          </button>
          <button
            onClick={onOpenCreator}
            className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-white/20 bg-white/5 text-text font-medium hover:bg-white/10 transition"
          >
            {t(lang, 'creator')}
          </button>
        </div>
      </div>
    </div>
  )
}
