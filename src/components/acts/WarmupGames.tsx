import { useState, useRef, useEffect } from 'react'
import { Sparkles, Star, CheckCircle, Mail } from 'lucide-react'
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

export const WarmupGames = ({ config, onComplete }: WarmupGamesProps) => {
  const [stage, setStage] = useState<'scratch' | 'quiz' | 'done'>('scratch')
  const [quizIndex, setQuizIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [reactionShown, setReactionShown] = useState(false)
  const [revealed, setRevealed] = useState(false)

  const foilRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = foilRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = window.devicePixelRatio || 1
      canvas.width = rect.width * dpr
      canvas.height = rect.height * dpr
      ctx.scale(dpr, dpr)
    }
    resize()
    window.addEventListener('resize', resize)

    // Metallic foil
    const gradient = ctx.createLinearGradient(0, 0, canvas.width, 0)
    gradient.addColorStop(0, '#b8b2c4')
    gradient.addColorStop(0.5, '#e8e8e8')
    gradient.addColorStop(1, '#b8b2c4')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, canvas.width, canvas.height)

    let isDrawing = false

    const getPos = (e: MouseEvent | TouchEvent): { x: number; y: number } => {
      const rect = canvas.getBoundingClientRect()
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY
      return { x: clientX - rect.left, y: clientY - rect.top }
    }

    const start = (e: MouseEvent | TouchEvent) => {
      isDrawing = true
      draw(getPos(e))
    }
    const move = (e: MouseEvent | TouchEvent) => {
      if (!isDrawing) return
      draw(getPos(e))
    }
    const end = () => { isDrawing = false }

    const draw = ({ x, y }: { x: number; y: number }) => {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.beginPath()
      ctx.arc(x, y, 18, 0, Math.PI * 2)
      ctx.fill()
    }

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
  }, [])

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

  return (
    <div className="flex flex-col h-full min-h-0">
      <div className="flex-1 overflow-y-auto p-6 sm:p-8">
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={18} className="text-accent" />
            <h2 className="text-2xl font-heading font-bold text-text">{t(config.lang, 'warmup.title')}</h2>
          </div>
        </div>

        {stage === 'scratch' && (
          <div className="flex flex-col items-center justify-center">
            <div className="text-text-muted text-sm mb-2">{t(config.lang, 'warmup.scratch')}</div>
            <div className="relative w-full max-w-md aspect-square rounded-2xl overflow-hidden border-2 border-white/20 bg-bg-surface shadow-xl">
              <canvas ref={foilRef} className="w-full h-full cursor-crosshair" />
              {revealed && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-text bg-bg-surface/90 backdrop-blur z-10">
                  <Star size={36} className="text-accent mb-3 animate-bounce" />
                  <p className="text-xl font-heading font-bold text-center">
                    {config.scratchSecret || 'A secret just for you.'}
                  </p>
                </div>
              )}
            </div>
            <div className="mt-6 flex gap-3">
              <button
                onClick={() => setRevealed(true)}
                disabled={revealed}
                className="px-5 py-2 rounded-lg bg-white/10 text-text border border-white/10 text-sm hover:bg-white/20 transition disabled:opacity-50"
              >
                {t(config.lang, 'warmup.reveal')}
              </button>
              <button
                onClick={goToQuiz}
                disabled={!revealed}
                className="px-5 py-2 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition disabled:opacity-50"
              >
                {t(config.lang, 'continue')}
              </button>
            </div>
          </div>
        )}

        {stage === 'quiz' && question && (
          <div className="flex flex-col items-center justify-center">
            <div className="text-text-muted text-sm mb-2">
              {t(config.lang, 'warmup.quiz')} — {quizIndex + 1}/{config.quizQuestions.length}
            </div>
            <div className="w-full max-w-md bg-bg-surface rounded-2xl border border-white/10 p-6 shadow-xl">
              <p className="text-lg font-heading font-bold text-text text-center mb-6">
                {question.question}
              </p>
              <div className="space-y-3">
                {question.options.map((opt, i) => (
                  <button
                    key={opt}
                    onClick={() => handleAnswer(i)}
                    className={`w-full py-3 rounded-xl border text-start flex items-center justify-between transition ${
                      selected === null
                        ? 'bg-white/5 border-white/10 text-text hover:bg-white/10'
                        : i === selected
                          ? 'bg-accent border-accent text-text shadow-lg'
                          : 'bg-white/5 border-white/10 text-text-muted'
                    }`}
                  >
                    {opt}
                    {selected === i && (
                      <span>
                        {i === question.correctIndex ? <CheckCircle size={16} /> : <Mail size={16} />}
                      </span>
                    )}
                  </button>
                ))}
              </div>
              {reactionShown && selected !== null && (
                <p className={`mt-4 text-center font-medium ${
                  selected === question.correctIndex ? 'text-accent' : 'text-rose'
                }`}>
                  {question.reaction}
                </p>
              )}
            </div>
            {reactionShown && (
              <button
                onClick={nextQuestion}
                className="mt-6 px-6 py-2 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition"
              >
                {t(config.lang, 'warmup.next')}
              </button>
            )}
          </div>
        )}

        {stage === 'done' && (
          <div className="flex flex-col items-center justify-center text-center py-12">
            <div className="w-16 h-16 rounded-full bg-accent/20 flex items-center justify-center mb-4 text-accent">
              <CheckCircle size={32} />
            </div>
            <h3 className="text-xl font-heading font-bold text-text mb-2">All set!</h3>
            <p className="text-text-muted max-w-sm">You're ready for the big question.</p>
            <button
              onClick={finish}
              className="mt-6 px-6 py-3 rounded-lg bg-accent text-text font-medium hover:bg-accent-hover transition"
            >
              {t(config.lang, 'continue')}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
