import { useCallback } from 'react'
import { Plus, Trash2, Image, Play, Calendar, Type, Lock, Image as ImageIcon } from 'lucide-react'
import { t } from '../../config/i18n'
import type { LangId, QuizQuestion, TimelineCard, ProposalConfig } from '../../config/schema'

interface StepStoryProps {
  config: ProposalConfig
  update: (patch: Partial<ProposalConfig>) => void
  lang: LangId
}

const emptyTimelineCard: TimelineCard = {
  id: Date.now().toString(),
  date: '',
  title: '',
  location: '',
  caption: '',
  imageUrl: '',
}

export const StepStory = ({ config, update, lang }: StepStoryProps) => {
  const addTimelineCard = useCallback(() => {
    const card = { ...emptyTimelineCard, id: Date.now().toString() }
    update({ timelineCards: [...config.timelineCards, card] })
  }, [config.timelineCards, update])

  const updateTimelineCard = (index: number, patch: Partial<TimelineCard>) => {
    const cards = [...config.timelineCards]
    cards[index] = { ...cards[index], ...patch }
    update({ timelineCards: cards })
  }

  const removeTimelineCard = (index: number) => {
    const cards = config.timelineCards.filter((_, i) => i !== index)
    update({ timelineCards: cards })
  }

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <h2 className="text-xl font-heading font-bold text-text">{t(lang, 'creator.step2')}</h2>
        <p className="text-sm text-text-muted">
          Choose which acts to include and build your story.
        </p>
      </div>

      {/* Act toggles */}
      <div className="space-y-3">
        {[
          { id: 'gate', key: 'enableGate', label: 'Wax-seal gate', icon: <Lock size={16} /> },
          { id: 'timeline', key: 'enableTimeline', label: 'Memory timeline', icon: <Calendar size={16} /> },
          { id: 'warmup', key: 'enableWarmup', label: 'Warm-up games', icon: <Play size={16} /> },
          { id: 'heartCaptcha', key: 'enableHeartCaptcha', label: 'Heart CAPTCHA', icon: <ImageIcon size={16} /> },
          { id: 'proposalArena', key: 'enableProposalArena', label: 'Proposal arena', icon: <Type size={16} /> },
          { id: 'finale', key: 'enableFinale', label: 'Finale celebration', icon: <ImageIcon size={16} /> },
        ].map((act) => {
          const enabled = !!config[act.key as keyof typeof config]
          return (
            <div
              key={act.id}
              className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/10 hover:bg-white/10 transition"
            >
              <div className="flex items-center gap-3 cursor-pointer">
                {act.icon}
                <span className={`text-sm font-medium ${enabled ? 'text-text' : 'text-text-muted'}`}>
                  {act.label}
                </span>
              </div>
              <button
                onClick={() =>
                  update({
                    [act.key]: !enabled,
                  } as Partial<ProposalConfig>)
                }
                className="w-6 h-6 rounded-full flex items-center justify-center text-xs border"
                style={{
                  borderColor: enabled ? '#d4af37' : 'rgba(255,255,255,0.2)',
                  color: enabled ? '#d4af37' : 'rgba(255,255,255,0.5)',
                }}
              >
                {enabled ? '✓' : ''}
              </button>
            </div>
          )
        })}
      </div>

      {/* Passcode */}
      <div className="p-4 rounded-xl bg-white/5 border border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <Lock size={18} className="text-accent" />
          <h3 className="text-sm font-medium text-text">Wax-seal passcode</h3>
        </div>
        <input
          value={config.gatePasscode ?? ''}
          onChange={(e) => update({ gatePasscode: e.target.value })}
          placeholder="e.g. first café"
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
        />
        <p className="mt-2 text-xs text-text-muted">
          Playful gate only — not real encryption. Leave empty to skip.
        </p>
      </div>

      {/* Start date */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text">Relationship start date</label>
        <input
          type="datetime-local"
          value={config.relationshipStartDate ?? ''}
          onChange={(e) => update({ relationshipStartDate: e.target.value || undefined })}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text focus:outline-none focus:ring-2 focus:ring-accent transition"
        />
      </div>

      {/* Timeline cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image size={18} className="text-accent" />
            <h3 className="text-sm font-medium text-text">Memory timeline cards</h3>
          </div>
          <button
            onClick={addTimelineCard}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-white/20 bg-white/5 text-text hover:bg-white/10 transition"
          >
            <Plus size={14} /> Add
          </button>
        </div>
        <p className="text-xs text-text-muted">Dates, titles, locations, captions, optional photo.</p>
        {config.timelineCards.length === 0 && (
          <p className="text-xs text-text-muted italic">No cards yet. Add one above.</p>
        )}
        {config.timelineCards.map((card: TimelineCard, i: number) => (
          <div
            key={card.id}
            className="p-3 rounded-xl border border-white/10 bg-white/5 space-y-2"
          >
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">Card {i + 1}</span>
              <button
                onClick={() => removeTimelineCard(i)}
                className="p-1 rounded text-text-muted hover:text-rose"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <div className="grid gap-2 sm:grid-cols-4 items-end">
              <input
                value={card.date}
                onChange={(e) => updateTimelineCard(i, { date: e.target.value })}
                className="px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
                placeholder="June 12"
              />
              <input
                value={card.title}
                onChange={(e) => updateTimelineCard(i, { title: e.target.value })}
                className="px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
                placeholder="Title"
              />
              <input
                value={card.location}
                onChange={(e) => updateTimelineCard(i, { location: e.target.value })}
                className="px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
                placeholder="Location"
              />
              <input
                value={card.imageUrl}
                onChange={(e) => updateTimelineCard(i, { imageUrl: e.target.value })}
                className="px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
                placeholder="Image URL"
              />
            </div>
            <textarea
              value={card.caption}
              onChange={(e) => updateTimelineCard(i, { caption: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
              placeholder="Caption..."
            />
          </div>
        ))}
      </div>

      {/* Reason cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-text">Reasons I choose you</h3>
          <button
            onClick={() =>
              update({
                reasonCards: [
                  ...config.reasonCards,
                  { id: Date.now().toString(), text: '' },
                ],
              })
            }
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-white/20 bg-white/5 text-text hover:bg-white/10 transition"
          >
            <Plus size={14} /> Add
          </button>
        </div>
        {config.reasonCards.map((card: { id: string; text: string }, i: number) => (
          <div key={card.id} className="flex gap-2">
            <input
              value={card.text}
              onChange={(e) => {
                const cards = [...config.reasonCards]
                cards[i] = { ...cards[i], text: e.target.value }
                update({ reasonCards: cards })
              }}
              className="flex-1 px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
              placeholder="You make ordinary days magical…"
            />
            <button
              onClick={() => {
                const cards = config.reasonCards.filter((_: { id: string; text: string }, j: number) => j !== i)
                update({ reasonCards: cards })
              }}
              className="p-1.5 rounded text-text-muted hover:text-rose"
            >
              <Trash2 size={16} />
            </button>
          </div>
        ))}
      </div>

      {/* Scratch secret */}
      <div className="space-y-2">
        <label className="text-sm font-medium text-text">Scratch-off secret message</label>
        <input
          value={config.scratchSecret ?? ''}
          onChange={(e) => update({ scratchSecret: e.target.value })}
          className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-text placeholder-text-muted/60 focus:outline-none focus:ring-2 focus:ring-accent transition"
          placeholder="I love you more than words can hold."
        />
        <p className="text-xs text-text-muted">Revealed when the card is scratched.</p>
      </div>

      {/* Quiz */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-text">Couple quiz (3 questions)</h3>
        {config.quizQuestions.map((q: QuizQuestion, i: number) => (
          <div key={q.id} className="p-3 rounded-xl border border-white/10 bg-white/5 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs text-text-muted">Question {i + 1}</span>
              <button
                onClick={() => {
                  const qs = config.quizQuestions.filter((_: QuizQuestion, j: number) => j !== i)
                  update({ quizQuestions: qs })
                }}
                className="p-1 rounded text-text-muted hover:text-rose"
              >
                <Trash2 size={16} />
              </button>
            </div>
            <input
              value={q.question}
              onChange={(e) => {
                const qs = [...config.quizQuestions]
                qs[i] = { ...qs[i], question: e.target.value }
                update({ quizQuestions: qs })
              }}
              className="w-full px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
              placeholder="Where did we first meet?"
            />
            {q.options.map((opt: string, oi: number) => (
              <input
                key={oi}
                value={opt}
                onChange={(e) => {
                  const qs = [...config.quizQuestions]
                  qs[i] = { ...qs[i], options: qs[i].options.map((op, idx) => (idx === oi ? e.target.value : op)) }
                  update({ quizQuestions: qs })
                }}
                className="w-full px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent mb-1"
                placeholder={`Option ${oi + 1}`}
              />
            ))}
            <div className="flex items-center gap-2">
              <span className="text-xs text-text-muted">Correct answer</span>
              <select
                value={String(q.correctIndex)}
                onChange={(e) => {
                  const qs = [...config.quizQuestions]
                  qs[i] = { ...qs[i], correctIndex: Number(e.target.value) }
                  update({ quizQuestions: qs })
                }}
                className="px-2 py-1 rounded bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent"
              >
                <option value="0">Option 1</option>
                <option value="1">Option 2</option>
                <option value="2">Option 3</option>
              </select>
            </div>
            <input
              value={q.reaction}
              onChange={(e) => {
                const qs = [...config.quizQuestions]
                qs[i] = { ...qs[i], reaction: e.target.value }
                update({ quizQuestions: qs })
              }}
              className="w-full px-3 py-2 rounded-lg bg-white/3 border border-white/10 text-sm text-text focus:ring-2 focus:ring-accent mt-1"
              placeholder="Affectionate reaction…"
            />
          </div>
        ))}
        <button
          onClick={() => {
            const qs = [...config.quizQuestions]
            if (qs.length < 3) {
              qs.push({
                id: Date.now().toString(),
                question: '',
                options: ['', '', ''],
                correctIndex: 0,
                reaction: '',
              })
            }
            update({ quizQuestions: qs })
          }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs border border-white/20 bg-white/5 text-text hover:bg-white/10 transition"
        >
          <Plus size={14} /> Add question
        </button>
      </div>
    </div>
  )
}
