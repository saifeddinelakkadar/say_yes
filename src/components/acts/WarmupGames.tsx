import { useState, useRef, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Sparkles, Star, CheckCircle, Mail, Sparkle } from 'lucide-react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { t } from '../../config/i18n'
import type { LangId, QuizQuestion } from '../../config/schema'

interface WarmupGamesProps {
  config: {
    enableWarmup: boolean
    scratchSecret?: string
    quizQuestions: QuizQuestion[]
    theme: string
    lang: LangId
  }
  onComplete: () => void
}

const FOIL_GRADIENTS: Record<string, string[]> = {
  'midnight-velvet': ['#2d1b3e', '#4a2c5a', '#2d1b3e', '#b8a47e'],
  'ivory-blush': ['#e8dcc4', '#f1e6d8', '#e8dcc4', '#c9a66b'],
  'sage-cream': ['#d9e2d5', '#e6ede2', '#d9e2d5', '#be954f'],
}

export const WarmupGames = ({ config, onComplete }: WarmupGamesProps): React.ReactElement | null => {
  const reducedMotion = useReducedMotion()
  const [stage, setStage] = useState<'scratch' | 'quiz' | 'done'>('scratch')
  const [quizIndex, setQuizIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [reactionShown, setReactionShown] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const foilRef = useRef<HTMLCanvasElement>(null)

  // Canvas effect must run unconditionally (Rules of Hooks); guard internally.
  useEffect(() => {
    if (!config.enableWarmup) return
    const canvas = foilRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = Math.ceil(rect.width * dpr)
      canvas.height = Math.ceil(rect.height * dpr)
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      drawFoil()
    }
    resize()
    window.addEventListener('resize', resize)

    // Realistic brushed metallic foil matching the active theme
    const drawFoil = () => {
      const grad = ctx.createLinearGradient(0, 0, width, 0)
      const colors = FOIL_GRADIENTS[config.theme] ?? FOIL_GRADIENTS['midnight-velvet']
      grad.addColorStop(0, colors[0])
      grad.addColorStop(0.45, colors[1])
      grad.addColorStop(0.5, colors[2])
      grad.addColorStop(1, colors[3])
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, width, height)

      // Brushed diagonal sheen lines
      ctx.strokeStyle = 'rgba(255,255,255,0.09)'
      ctx.lineWidth = 1.2
      for (let x = -width; x < width; x += 40) {
        ctx.beginPath()
        ctx.moveTo(x, 0)
        ctx.lineTo(x + 60, height)
        ctx.stroke()
      }
      // Specular noise speckles
      ctx.fillStyle = 'rgba(255,255,255,0.07)'
      for (let i = 0; i < 40; i++) {
        const sx = Math.random() * width
        const sy = Math.random() * height
        ctx.beginPath()
        ctx.arc(sx, sy, Math.random() * 1.6 + 0.8, 0, Math.PI * 2)
        ctx.fill()
      }
      // Inner foil border
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.lineWidth = 2
      ctx.strokeRect(1, 1, width - 2, height - 2)
    }

    let isDrawing = false
    let lastPos: { x: number; y: number } | null = null

    const getPos = (e: MouseEvent | TouchEvent): { x: number; y: number } => {
      const rect = canvas.getBoundingClientRect()
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
      return { x: clientX - rect.left, y: clientY - rect.top }
    }

    const recomputeScratched = () => {
      const id = ctx.getImageData(0, 0, width, height)
      let clear = 0
      for (let i = 3; i < id.data.length; i += 4) if (id.data[i] === 0) clear++
      const pct = clear / (width * height)
      if (pct >= 0.55) setRevealed(true)
    }

    const start = (e: MouseEvent | TouchEvent) => {
      isDrawing = true
      lastPos = getPos(e)
    }
    const move = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing || !lastPos) return
      const pos = getPos(e)
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineCap = 'round'
      ctx.lineJoin = 'round'
      ctx.lineWidth = 30
      ctx.strokeStyle = 'rgba(0,0,0,1)'
      ctx.beginPath()
      ctx.moveTo(lastPos.x, lastPos.y)
      ctx.lineTo(pos.x, pos.y)
      ctx.stroke()
      lastPos = pos
      recomputeScratched()
    }
    const end = () => { isDrawing = false; lastPos = null }

    canvas.addEventListener('mousedown', start as any)
    canvas.addEventListener('mousemove', move as any)
    window.addEventListener('mouseup', end)
    canvas.addEventListener('touchstart', (e) => { e.preventDefault(); start(e) }, { passive: false })
    canvas.addEventListener('touchmove', (e) => { e.preventDefault(); move(e) }, { passive: false })
    window.addEventListener('touchend', end)

    return () => {
      canvas.removeEventListener('mousedown', start as any)
      canvas.removeEventListener('mousemove', move as any)
      window.removeEventListener('mouseup', end)
      canvas.removeEventListener('touchstart', start as any)
      canvas.removeEventListener('touchmove', move as any)
      window.removeEventListener('touchend', end)
      window.removeEventListener('resize', resize)
    }
  }, [config.theme, config.lang, config.enableWarmup])

  if (!config.enableWarmup) {
    onComplete()
    return null
  }

  const question = config.quizQuestions[quizIndex]

  const handleAnswer = (index: number) => {
    setSelected(index)
    setReactionShown(true)
  }

  const nextQuestion = () => {
    setSelected(null)
    setReactionShown(false)
    if (quizIndex + 1 >= config.quizQuestions.length) {
      setStage('done')
    } else {
      setQuizIndex(quizIndex + 1)
    }
  }

  const goToQuiz = () => setStage('quiz')
  const finish = () => onComplete()
  const revealAll = () => setRevealed(true)

  // Warm, illustrated reaction callouts per question index
  const reactions: Record<number, { icon: string; color: string; title: string }> = {
    0: { icon: '✦', color: '#e7c384', title: 'A perfect memory.' },
    1: { icon: '🍋', color: '#d98ea0', title: 'Tart and sweet, just like us.' },
    2: { icon: '💫', color: '#be954f', title: 'We danced until sunrise.' },
  }

  const reaction = reactions[quizIndex] ?? reactions[0]

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={18} className="text-accent" />
            <h2 className="font-display font-bold text-[clamp(1.5rem,1.3rem+0.6vw,2rem)] text-text">
              {t(config.lang, 'warmup.title')}
            </h2>
          </div>
          <p className="font-body text-text-muted text-sm leading-relaxed">
            {t(config.lang, 'warmup.scratch')}
          </p>
        </div>

        {stage === 'scratch' && (
          <div className="flex flex-col items-center justify-center">
            <div className="font-body text-text-muted text-sm mb-2">
              {t(config.lang, 'warmup.scratch')}
            </div>
            <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden border-2 border-white/20 bg-white/5 shadow-xl">
              <canvas
                ref={foilRef}
                className="w-full h-full cursor-crosshair select-none"
                style={{ touchAction: 'none' as const }}
              />
              {revealed && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-text bg-white/80 backdrop-blur-md z-20">
                  <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={reducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 300, damping: 22 }}
                    className="flex flex-col items-center justify-center"
                  >
                    <Star size={40} className="text-accent mb-3 animate-bounce" />
                    <p className="font-display font-bold text-[clamp(1.2rem,1rem+0.5vw,1.5rem)] text-center">
                      {config.scratchSecret || 'A secret just for you.'}
                    </p>
                  </motion.div>
                </div>
              )}
            </div>
            <div className="mt-8 flex gap-3">
              <button
                onClick={revealAll}
                disabled={revealed}
                className={`px-6 py-3 rounded-xl text-sm font-medium transition border ${
                  revealed
                    ? 'bg-white/5 text-text-muted border-white/10 cursor-not-allowed'
                    : 'bg-white/10 text-text border-white/10 hover:bg-white/10'
                }`}
              >
                {t(config.lang, 'warmup.reveal')}
              </button>
              <button
                onClick={goToQuiz}
                disabled={!revealed}
                className={`px-6 py-3 rounded-xl text-sm font-medium transition ${
                  !revealed
                    ? 'bg-white/5 text-text border-white/10 cursor-not-allowed opacity-50'
                    : 'bg-accent text-[#0b0711] font-display font-medium hover:bg-accent-hover'
                }`}
              >
                {t(config.lang, 'continue')}
              </button>
            </div>
          </div>
        )}

        {stage === 'quiz' && question && (
          <div className="flex flex-col items-center justify-center">
            <div className="font-body text-text-muted text-sm mb-2">
              {t(config.lang, 'warmup.quiz')} — {quizIndex + 1}/{config.quizQuestions.length}
            </div>
            <div className="w-full max-w-md bg-white/5 rounded-2xl border border-white/10 p-6 shadow-xl">
              <p className="font-display font-bold text-[clamp(1.1rem,1rem+0.3vw,1.3rem)] text-text text-center mb-6">
                {question.question}
              </p>
              <div className="space-y-3">
                {question.options.map((opt, i) => (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(i)}
                    className={`w-full py-3.5 rounded-xl border text-start transition ${
                      selected === null
                        ? 'bg-white/3 border-white/10 text-text hover:bg-white/10'
                        : i === selected
                          ? 'bg-accent border-accent text-[#0b0711] font-medium shadow-lg'
                          : 'bg-white/3 border-white/10 text-text-muted'
                    }`}
                  >
                    {opt}
                    {selected === i && (
                      <span className="text-accent">
                        {i === question.correctIndex ? <CheckCircle size={17} strokeWidth={2.5} /> : <Mail size={17} strokeWidth={2.5} />}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {reactionShown && selected !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={reducedMotion ? { duration: 0.01 } : { type: 'spring', stiffness: 300, damping: 22 }}
                  className="mt-6 flex items-center gap-3 px-4 py-4 rounded-xl border border-white/10 bg-white/5"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center"
                    style={{
                      backgroundColor: `${reaction.color}20`,
                      color: reaction.color,
                    }}
                  >
                    <Sparkle size={18} strokeWidth={2} />
                  </div>
                  <div>
                    <p className="font-display font-bold text-[clamp(0.95rem,0.9rem+0.2vw,1.1rem)] text-text">
                      {reaction.title}
                    </p>
                    <p className="font-body text-text-muted text-[clamp(0.85rem,0.8rem+0.1vw,1rem)] leading-relaxed">
                      {question.reaction}
                    </p>
                  </div>
                </motion.div>
              )}
            </div>
            {reactionShown && (
              <button
                onClick={nextQuestion}
                className="mt-8 px-6 py-3 rounded-xl bg-accent text-[#0b0711] font-display font-medium hover:bg-accent-hover transition"
              >
                {t(config.lang, 'warmup.next')}
              </button>
            )}
          </div>
        )}

        {stage === 'done' && (
          <div className="flex flex-col items-center justify-center text-center py-12">
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4 text-accent">
              <CheckCircle size={32} strokeWidth={3} />
            </div>
            <h3 className="font-display font-bold text-[clamp(1.25rem,1.1rem+0.5vw,1.5rem)] text-text mb-2">
              All set!
            </h3>
            <p className="font-body text-text-muted text-[clamp(0.9rem,0.85rem+0.2vw,1.1rem)] max-w-sm">
              You're ready for the big question.
            </p>
            <button
              onClick={finish}
              className="mt-8 px-8 py-3.5 rounded-xl bg-accent text-[#0b0711] font-display font-medium hover:bg-accent-hover transition"
            >
              {t(config.lang, 'continue')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
