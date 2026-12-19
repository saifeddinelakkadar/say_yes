import { z } from 'zod'

export const ThemeId = z.enum(['cinema-vermilion', 'mineral-slate', 'botanical-print'])
export type ThemeId = z.infer<typeof ThemeId>

export const LangId = z.enum(['en', 'fr', 'ar'])
export type LangId = z.infer<typeof LangId>

export const PresetId = z.enum(['marriage', 'ask-out', 'vow-renewal', 'custom'])
export type PresetId = z.infer<typeof PresetId>

export const Intensity = z.enum(['gentle', 'balanced', 'chaos'])
export type Intensity = z.infer<typeof Intensity>

export const ActKey = z.enum([
  'gate',
  'timeline',
  'warmup',
  'heartCaptcha',
  'proposalArena',
  'finale',
])
export type ActKey = z.infer<typeof ActKey>

export const MechanicsFlagsSchema = z.object({
  magneticDodge: z.boolean().default(true),
  guiltTripCopy: z.boolean().default(true),
  inverseScale: z.boolean().default(true),
  baitAndSwitch: z.boolean().default(true),
  decoyClones: z.boolean().default(true),
  physicsWobble: z.boolean().default(true),
  sarcasticModal: z.boolean().default(true),
  flipToYes: z.boolean().default(true),
  heartCaptcha: z.boolean().default(true),
  holdToConfirm: z.boolean().default(true),
})
export type MechanicsFlags = z.infer<typeof MechanicsFlagsSchema>

// ---------- Leaf config nodes ----------

export const TimelineCardSchema = z.object({
  id: z.string().min(1),
  date: z.string().min(1),
  title: z.string().min(1),
  location: z.string().min(1),
  caption: z.string().min(1),
  imageUrl: z.string().optional(),
})
export type TimelineCard = z.infer<typeof TimelineCardSchema>

export const ReasonCardSchema = z.object({
  id: z.string().min(1),
  text: z.string().min(1),
})
export type ReasonCard = z.infer<typeof ReasonCardSchema>

export const QuizQuestionSchema = z.object({
  id: z.string().min(1),
  question: z.string().min(1),
  options: z.array(z.string().min(1)).length(3),
  correctIndex: z.number().int().min(0).max(2),
  reaction: z.string().min(1),
})
export type QuizQuestion = z.infer<typeof QuizQuestionSchema>

export const CelebrationChoiceSchema = z.object({
  id: z.string().min(1),
  label: z.string().min(1),
})
export type CelebrationChoice = z.infer<typeof CelebrationChoiceSchema>

export const CelebrationConfigSchema = z.object({
  dinnerVibes: z.array(CelebrationChoiceSchema).min(1),
  desserts: z.array(CelebrationChoiceSchema).min(1),
  activities: z.array(CelebrationChoiceSchema).min(1),
})
export type CelebrationConfig = z.infer<typeof CelebrationConfigSchema>

// ---------- Top-level proposal config ----------

export const ProposalConfigSchema = z.object({
  schemaVersion: z.string().default('1.0.0'),
  landingMode: z.enum(['chooser', 'proposal']).default('chooser'),
  showCreatorBadge: z.boolean().default(true),

  theme: ThemeId.default('cinema-vermilion'),
  lang: LangId.default('en'),

  senderName: z.string().min(1, 'Sender name is required'),
  partnerName: z.string().min(1, 'Partner name is required'),
  relationshipPreset: PresetId.default('marriage'),
  customQuestion: z.string().optional(),
  customSubtitle: z.string().optional(),

  relationshipStartDate: z
    .string()
    .datetime({ offset: true })
    .optional(),

  enableGate: z.boolean().default(true),
  enableTimeline: z.boolean().default(true),
  enableWarmup: z.boolean().default(true),
  enableHeartCaptcha: z.boolean().default(true),
  enableProposalArena: z.boolean().default(true),
  enableFinale: z.boolean().default(true),

  gatePasscode: z.string().optional(),
  gateHint: z.string().optional(),
  audioUrl: z.string().url().or(z.literal('')).optional(),
  contactPhone: z.string().optional(),

  timelineCards: z.array(TimelineCardSchema).default([]),
  reasonCards: z.array(ReasonCardSchema).default([]),
  scratchSecret: z.string().optional(),
  quizQuestions: z.array(QuizQuestionSchema).default([]),

  intensity: Intensity.default('balanced'),
  mechanics: MechanicsFlagsSchema.default({}),

  pleaPhrases: z.array(z.string().min(1)).default([]),

  loveLetter: z.string().min(1),
  certificateTitle: z.string().min(1),
  certificateNote: z.string().optional(),
  celebration: CelebrationConfigSchema,
})
export type ProposalConfig = z.infer<typeof ProposalConfigSchema>

export type { z }
