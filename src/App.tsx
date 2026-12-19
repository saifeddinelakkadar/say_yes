import { useState, useEffect, useCallback, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Home, Star } from 'lucide-react'
import { loadConfig, errorCardFromResult } from './lib/configLoader'
import { defaultConfig } from './config/defaultConfig'
import type { LangId, ProposalConfig, ThemeId } from './config/schema'
import { LandingChooser } from './components/LandingChooser'
import { ThemeAndLangBar } from './components/ThemeAndLangBar'
import { ConfigErrorCard } from './components/ConfigErrorCard'
import { AmbientCanvas } from './components/AmbientCanvas'
import { GateEnvelope } from './components/acts/GateEnvelope'
import { MemoryTimeline } from './components/acts/MemoryTimeline'
import { WarmupGames } from './components/acts/WarmupGames'
import { HeartCaptcha } from './components/acts/HeartCaptcha'
import { ProposalArena } from './components/acts/ProposalArena'
import { FinaleCelebration } from './components/acts/FinaleCelebration'
import { CreatorStudio } from './components/creator/CreatorStudio'
import { useHashRoute } from './hooks/useHashRoute'
import { useProposalState, proposalIdFromConfig } from './hooks/useProposalState'

const ACT_KEYS = [
  'gate',
  'timeline',
  'warmup',
  'heartCaptcha',
  'proposalArena',
  'finale',
] as const

export const App = ()=> {
  const [config, setConfig] = useState<ProposalConfig>(defaultConfig)
  const [loading, setLoading] = useState(true)
  const [audioMuted, setAudioMuted] = useState(true)
  const [error, setError] = useState<{ title: string; message: string; details?: string } | null>(null)

  const { route, navigate, goHome, goDemo, goCreate } = useHashRoute()

  const lang: LangId = config.lang
  const theme: ThemeId = config.theme

  // Apply theme + dir/lang to document
  useEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    document.documentElement.setAttribute('data-theme', theme)
  }, [lang, theme])

  useEffect(() => {
    setAudioMuted(true) // start muted until interaction
  }, [])

  // Load config based on route (priority waterfall handled in configLoader)
  useEffect(() => {
    let cancelled = false
    const run = async () => {
      setLoading(true)
      setError(null)

      let urlPayload: string | undefined
      if (route.path === '/p' && route.payload) {
        urlPayload = route.payload
      }

      const result = await loadConfig(urlPayload)
      if (cancelled) return

      if (result.error) {
        setError(errorCardFromResult(result)!)
      }
      setConfig(result.config)
      setLoading(false)
    }
    run()
    return () => {
      cancelled = true
    }
  }, [route.path, route.payload])

  // If landingMode is proposal and we're on home, jump into proposal
  useEffect(() => {
    if (route.path === '/' && config.landingMode === 'proposal') {
      navigate('/demo')
    }
  }, [route.path, config.landingMode, navigate])

  const proposalId = useMemo(() => proposalIdFromConfig(config), [config])
  const { accepted, celebrationPicks, saveAcceptance, clearAcceptance } = useProposalState({
    proposalId,
  })

  const toggleAudio = useCallback(() => {
    setAudioMuted((m) => {
      const next = !m
      ;(async () => {
        const { setMuted } = await import('./lib/soundEngine')
        setMuted(next)
      })()
      return next
    })
  }, [])

  const onConfirmed = useCallback(() => {
    saveAcceptance(celebrationPicks)
  }, [saveAcceptance, celebrationPicks])

  const onReplay = useCallback(() => {
    clearAcceptance()
    goHome()
  }, [clearAcceptance, goHome])

  // If already accepted (keepsake) and viewing a proposal, show finale keepsake
  const showKeepsake = accepted && route.path.startsWith('/p')

  // ---------- Render ----------

  if (loading) {
    return (
      <div className="fixed inset-0 bg-bg flex items-center justify-center">
        <div className="flex items-center gap-2 text-accent animate-pulse">
          <Star size={24} />
          <span className="font-heading font-bold text-text">Loading…</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <ConfigErrorCard error={error} lang={lang} onOpenDemo={goDemo} onOpenCreator={goCreate} />
    )
  }

  // Chrome bar (hidden on landing)
  const showChrome = route.path !== '/'

  return (
    <div className="flex flex-col h-full min-h-0 overflow-hidden bg-bg relative">
      <AmbientCanvas theme={theme} />

      {showChrome && (
        <ThemeAndLangBar
          theme={theme}
          lang={lang}
          onThemeChange={(next: ThemeId) => setConfig({ ...config, theme: next })}
          onLangChange={(next: LangId) => setConfig({ ...config, lang: next })}
          audioMuted={audioMuted}
          onToggleAudio={toggleAudio}
          onHome={goHome}
        />
      )}

      {route.path === '/' && (
        <LandingChooser
          theme={theme}
          lang={lang}
          onDemo={goDemo}
          onCreate={goCreate}
          onThemeChange={(next: ThemeId) => setConfig({ ...config, theme: next })}
          onLangChange={(next: LangId) => setConfig({ ...config, lang: next })}
        />
      )}

      {route.path === '/demo' && (
        <ProposalView
          config={defaultConfig}
          audioMuted={audioMuted}
          onToggleAudio={toggleAudio}
          isReceiver={false}
          onConfirmed={onConfirmed}
          onReplay={onReplay}
          showKeepsake={false}
        />
      )}

      {route.path === '/create' && (
        <CreatorStudio config={config} onConfigChange={setConfig} lang={lang} />
      )}

      {route.path === '/p' && (
        <ProposalView
          config={config}
          audioMuted={audioMuted}
          onToggleAudio={toggleAudio}
          isReceiver={true}
          onConfirmed={onConfirmed}
          onReplay={onReplay}
          showKeepsake={showKeepsake}
        />
      )}
    </div>
  )
}

/** Shared proposal view: runs the 6-act sequence. */
const ProposalView = ({
  config,
  audioMuted,
  onToggleAudio,
  isReceiver,
  onConfirmed,
  onReplay,
  showKeepsake,
}: {
  config: ProposalConfig
  audioMuted: boolean
  onToggleAudio: () => void
  isReceiver: boolean
  onConfirmed: () => void
  onReplay: () => void
  showKeepsake: boolean
})=> {
  const [actIndex, setActIndex] = useState(0)

  const activeAct = ACT_KEYS[actIndex]

  const advance = () => {
    if (actIndex < ACT_KEYS.length - 1) {
      setActIndex((i) => i + 1)
    }
  }

  // If kept-sake already accepted, jump to finale
  useEffect(() => {
    if (showKeepsake && actIndex !== ACT_KEYS.length - 1) {
      setActIndex(ACT_KEYS.length - 1)
    }
  }, [showKeepsake])

  const renderAct = ()=> {
    const common = {
      config: {
        enableGate: config.enableGate,
        enableTimeline: config.enableTimeline,
        enableWarmup: config.enableWarmup,
        enableHeartCaptcha: config.enableHeartCaptcha,
        enableProposalArena: config.enableProposalArena,
        enableFinale: config.enableFinale,
        gatePasscode: config.gatePasscode,
        gateHint: config.gateHint,
        audioUrl: config.audioUrl,
        theme: config.theme,
        lang: config.lang,
        senderName: config.senderName,
        partnerName: config.partnerName,
        preset: config.relationshipPreset,
        customQuestion: config.customQuestion,
        customSubtitle: config.customSubtitle,
        relationshipStartDate: config.relationshipStartDate,
        timelineCards: config.timelineCards,
        reasonCards: config.reasonCards,
        scratchSecret: config.scratchSecret,
        quizQuestions: config.quizQuestions,
        intensity: config.intensity,
        mechanics: config.mechanics,
        pleaPhrases: config.pleaPhrases,
        loveLetter: config.loveLetter,
        certificateTitle: config.certificateTitle,
        certificateNote: config.certificateNote,
        contactPhone: config.contactPhone,
        celebration: config.celebration,
      },
      onComplete: advance,
      audioMuted,
      onToggleAudio,
    }

    switch (activeAct) {
      case 'gate':
        return <GateEnvelope {...common} onUnlock={advance} />
      case 'timeline':
        return <MemoryTimeline {...common} />
      case 'warmup':
        return <WarmupGames {...common} />
      case 'heartCaptcha':
        return <HeartCaptcha {...common} />
      case 'proposalArena':
        return <ProposalArena {...common} onConfirmed={onConfirmed} />
      case 'finale':
        return <FinaleCelebration config={config} onReplay={onReplay} />
      default:
        return null
    }
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col relative overflow-hidden">
      {!isReceiver && (
        <button
          onClick={() => {
            /* go home */
          }}
          className="absolute top-4 start-4 z-20 p-2 rounded-full bg-white/5 text-text hover:bg-white/10 transition border border-white/10 backdrop-blur"
          title="Home"
        >
          <Home size={18} />
        </button>
      )}

      <AnimatePresence mode="wait">
        <motion.div
          key={actIndex}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.4 }}
          className="flex-1 min-h-0 flex flex-col items-center justify-center p-4"
        >
          {renderAct()}
        </motion.div>
      </AnimatePresence>

      <div className="absolute bottom-4 left-4 right-4 flex justify-between px-6 pointer-events-none">
        {ACT_KEYS.map((act, i) => (
          <div key={act} className="flex flex-col items-center gap-1">
            <div
              className={`w-2 h-2 rounded-full transition ${
                i < actIndex ? 'bg-accent' : i === actIndex ? 'bg-accent/50' : 'bg-white/10'
              }`}
            />
            <span className="text-[10px] text-text-muted/60">{i + 1}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
