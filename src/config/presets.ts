import type { LangId, PresetId, ThemeId } from './schema'

// ---------- Relationship presets ----------
// Each preset auto-fills question, subtitle, and certificate wording per language.
export interface PresetWording {
  question: string
  subtitle: string
  certificateHeadline: string
}

export interface PresetDefinition {
  id: PresetId
  label: Record<LangId, string>
  wording: Record<LangId, PresetWording>
}

export const presets: PresetDefinition[] = [
  {
    id: 'marriage',
    label: {
      en: 'Marriage Proposal',
      fr: 'Demande en mariage',
      ar: 'طلب الزواج',
    },
    wording: {
      en: {
        question: 'Will you marry me?',
        subtitle: 'A lifetime of yeses starts with one word.',
        certificateHeadline: 'Will you marry me?',
      },
      fr: {
        question: "Veux-tu m'épouser ?",
        subtitle: "Une vie entière de oui commence par un seul mot.",
        certificateHeadline: "Veux-tu m'épouser ?",
      },
      ar: {
        question: 'هل تتزوجينني؟',
        subtitle: 'حياة كاملة من نعم تبدأ بكلمة واحدة.',
        certificateHeadline: 'هل تتزوجينني？',
      },
    },
  },
  {
    id: 'ask-out',
    label: {
      en: 'Ask Out / Relationship',
      fr: 'Demande en relation',
      ar: 'طلب علاقة',
    },
    wording: {
      en: {
        question: 'Will you be mine?',
        subtitle: 'Let us write our story together.',
        certificateHeadline: 'Will you be mine?',
      },
      fr: {
        question: "Veux-tu être mienne ?",
        subtitle: 'Écrivons notre histoire ensemble.',
        certificateHeadline: "Veux-tu être mienne ?",
      },
      ar: {
        question: 'هل تكوني لي؟',
        subtitle: 'لنكتب قصتنا معًا。',
        certificateHeadline: 'هل تكوني لي？',
      },
    },
  },
  {
    id: 'vow-renewal',
    label: {
      en: 'Vow Renewal',
      fr: 'Renouvellement de vœux',
      ar: 'تجديد النذور',
    },
    wording: {
      en: {
        question: 'Would you still choose me all over again?',
        subtitle: 'Choosing you, again and again, forever.',
        certificateHeadline: 'Would you still choose me all over again?',
      },
      fr: {
        question: "Me choisirais-tu encore une fois ?",
        subtitle: 'Te choisir, encore et encore، pour toujours.',
        certificateHeadline: "Me choisirais-tu encore une fois ?",
      },
      ar: {
        question: 'هل ست選يني مرة أخرى؟',
        subtitle: 'أختارك، مرارًا وتكرارًا، إلى الأبد。',
        certificateHeadline: 'هل ست選يني مرة أخرى？',
      },
    },
  },
  {
    id: 'custom',
    label: {
      en: 'Custom / Any Occasion',
      fr: 'Personnalisé / Toute occasion',
      ar: 'مخصص / أي مناسبة',
    },
    wording: {
      en: {
        question: 'Will you say yes to us?',
        subtitle: 'Your story, your words, your way.',
        certificateHeadline: 'Will you say yes to us?',
      },
      fr: {
        question: "Diras-tu oui à nous ?",
        subtitle: 'Ton histoire، ت tes mots، ta façon。',
        certificateHeadline: "Diras-tu oui à nous？",
      },
      ar: {
        question: 'هل ستقول نعم لنا？',
        subtitle: 'قصتك، كلماتك، طريقتك。',
        certificateHeadline: 'هل ستقول نعم لنا？',
      },
    },
  },
]

export const getPresetById = (id: PresetId): PresetDefinition =>
  presets.find((p) => p.id === id) ?? presets[0]

export const getPresetLabel = (id: PresetId, lang: LangId): string =>
  getPresetById(id).label[lang]

export const getPresetWording = (id: PresetId, lang: LangId): PresetWording =>
  getPresetById(id).wording[lang]

// ---------- Theme token sets (CSS custom properties) ----------
export interface ThemeTokens {
  id: ThemeId
  name: Record<LangId, string>
  variables: Record<string, string>
}

export const themes: ThemeTokens[] = [
  {
    id: 'cinema-vermilion',
    name: {
      en: 'Cinema Vermilion',
      fr: 'Cinéma Vermillon',
      ar: 'السينما الفيرميلية',
    },
    variables: {
      '--bg': '#0A0A0B',
      '--bg-surface': '#121215',
      '--bg-elevated': '#1A1A1E',
      '--text': '#F3EFE6',
      '--text-muted': '#9A9690',
      '--accent': '#E13C24',
      '--accent-hover': '#F44D1A',
      '--rose': '#D98EA0',
      '--rose-dark': '#B96E80',
      '--ivory': '#F8F2E8',
      '--seal': '#C96F4A',
      '--font-heading': '"Syne", "Bricolage Grotesque", "Fraunces", serif',
      '--font-body': '"Bricolage Grotesque", "DM Sans", "IBM Plex Sans Arabic", ui-sans-serif, system-ui, sans-serif',
      '--font-display': 'Syne',
      '--ambient': 'signal-red cinema spotlight',
    },
  },
  {
    id: 'mineral-slate',
    name: {
      en: 'Mineral Slate',
      fr: 'Ardoise Minérale',
      ar: 'الردهة المعدنية',
    },
    variables: {
      '--bg': '#0D1B1E',
      '--bg-surface': '#13262A',
      '--bg-elevated': '#1A2F33',
      '--text': '#EFEAE0',
      '--text-muted': '#93A8AC',
      '--accent': '#C96F4A',
      '--accent-hover': '#D9A06A',
      '--rose': '#B55D69',
      '--rose-dark': '#9A4A55',
      '--ivory': '#FAF4EC',
      '--seal': '#B5833D',
      '--font-heading': '"Newsreader", "Amiri", "Playfair Display", serif',
      '--font-body': '"DM Sans", "Tajawal", ui-sans-serif, system-ui, sans-serif',
      '--font-display': 'Newsreader',
      '--ambient': 'mineral luster & copper dust',
    },
  },
  {
    id: 'botanical-print',
    name: {
      en: 'Botanical Print',
      fr: 'Impression Botanique',
      ar: 'الطباعة النباتية',
    },
    variables: {
      '--bg': '#F2EFE8',
      '--bg-surface': '#EAE5DB',
      '--bg-elevated': '#DEDBD5',
      '--text': '#13241B',
      '--text-muted': '#355C45',
      '--accent': '#D9512C',
      '--accent-hover': '#C8441A',
      '--rose': '#5F8264',
      '--rose-dark': '#4C6A50',
      '--ivory': '#F2EFE8',
      '--seal': '#A07C3A',
      '--font-heading': '"Fraunces", "Newsreader", "Amiri", serif',
      '--font-body': '"Plus Jakarta Sans", "Tajawal", ui-sans-serif, system-ui, sans-serif',
      '--font-display': 'Fraunces',
      '--ambient': 'botanical cyanotype & pressed flora',
    },
  },
]

export const getThemeById = (id: ThemeId): ThemeTokens =>
  themes.find((t) => t.id === id) ?? themes[0]
