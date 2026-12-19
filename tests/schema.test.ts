import { describe, it, expect } from 'vitest'
import { ProposalConfigSchema, type ProposalConfig } from '../src/config/schema'
import { defaultConfig } from '../src/config/defaultConfig'

const base = (): Partial<ProposalConfig> => ({
  senderName: 'Alex',
  partnerName: 'Sam',
  loveLetter: 'My love, will you say yes?',
  certificateTitle: 'Official Yes Certificate',
  celebration: {
    dinnerVibes: [{ id: 'd1', label: 'Candlelit dinner' }],
    desserts: [{ id: 's1', label: 'Tiramisu' }],
    activities: [{ id: 'a1', label: 'Stargazing' }],
  },
})

describe('proposal config schema', () => {
  it('accepts the default config', () => {
    const result = ProposalConfigSchema.safeParse(defaultConfig)
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.senderName).toBe('Alex')
      expect(result.data.partnerName).toBe('Sam')
      expect(result.data.theme).toBe('cinema-vermilion')
      expect(result.data.lang).toBe('en')
      expect(result.data.landingMode).toBe('chooser')
      expect(result.data.showCreatorBadge).toBe(true)
    }
  })

  it('applies safe defaults for optional fields', () => {
    const result = ProposalConfigSchema.safeParse(base())
    expect(result.success).toBe(true)
    if (result.success) {
      expect(result.data.landingMode).toBe('chooser')
      expect(result.data.theme).toBe('cinema-vermilion')
      expect(result.data.lang).toBe('en')
      expect(result.data.enableGate).toBe(true)
      expect(result.data.timelineCards).toEqual([])
      expect(result.data.reasonCards).toEqual([])
      expect(result.data.pleaPhrases).toEqual([])
      expect(result.data.mechanics.magneticDodge).toBe(true)
    }
  })

  it('rejects empty sender name', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), senderName: '' })
    expect(result.success).toBe(false)
    if (!result.success) {
      expect(result.error.issues.some((i) => i.path.includes('senderName'))).toBe(true)
    }
  })

  it('rejects empty partner name', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), partnerName: '' })
    expect(result.success).toBe(false)
  })

  it('rejects invalid relationship preset', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), relationshipPreset: 'not-a-preset' as any })
    expect(result.success).toBe(false)
  })

  it('rejects invalid theme', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), theme: 'neon-punk' as any })
    expect(result.success).toBe(false)
  })

  it('rejects invalid lang', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), lang: 'xx' as any })
    expect(result.success).toBe(false)
  })

  it('rejects invalid intensity', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), intensity: 'wild' as any })
    expect(result.success).toBe(false)
  })

  it('rejects empty celebration arrays', () => {
    const result = ProposalConfigSchema.safeParse({
      ...base(),
      celebration: { dinnerVibes: [], desserts: [{ id: 's1', label: 'Tiramisu' }], activities: [{ id: 'a1', label: 'Walk' }] },
    })
    expect(result.success).toBe(false)
  })

  it('rejects quiz question with wrong number of options', () => {
    const result = ProposalConfigSchema.safeParse({
      ...base(),
      quizQuestions: [
        {
          id: 'q1',
          question: 'Q?',
          options: ['only two'],
          correctIndex: 0,
          reaction: 'ok',
        },
      ],
    })
    expect(result.success).toBe(false)
  })

  it('rejects out-of-range correctIndex', () => {
    const result = ProposalConfigSchema.safeParse({
      ...base(),
      quizQuestions: [
        {
          id: 'q1',
          question: 'Q?',
          options: ['a', 'b', 'c'],
          correctIndex: 5,
          reaction: 'ok',
        },
      ],
    })
    expect(result.success).toBe(false)
  })

  it('rejects invalid audio URL', () => {
    const result = ProposalConfigSchema.safeParse({ ...base(), audioUrl: 'not a url' })
    expect(result.success).toBe(false)
  })

  it('allows omitting optional fields entirely', () => {
    const result = ProposalConfigSchema.safeParse({
      senderName: 'Alex',
      partnerName: 'Sam',
      loveLetter: 'Will you?',
      certificateTitle: 'Yes Certificate',
      celebration: {
        dinnerVibes: [{ id: 'd1', label: 'Dinner' }],
        desserts: [{ id: 's1', label: 'Dessert' }],
        activities: [{ id: 'a1', label: 'Activity' }],
      },
    })
    expect(result.success).toBe(true)
  })
})
