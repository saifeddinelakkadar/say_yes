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
        question: 'Veux-tu m\'épouser ?',
        subtitle: 'Une vie entière de oui commence par un seul mot.',
        certificateHeadline: 'Veux-tu m\'épouser ?',
      },
      ar: {
        question: 'هل تتزوجينني؟',
        subtitle: "حياة كاملة من نعم تبدأ بكلمة واحدة.",
        certificateHeadline: 'هل تتزوجينني؟',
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
        question: 'Veux-tu être mienne ?',
        subtitle: 'Écrivons notre histoire ensemble.',
        certificateHeadline: 'Veux-tu être mienne ?',
      },
      ar: {
        question: 'هل تكوني لي؟',
        subtitle: 'لنكتب قصتنا معًا.',
        certificateHeadline: 'هل تكوني لي؟',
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
        question: 'Me choisirais-tu encore une fois ?',
        subtitle: 'Te choisir, encore et encore, pour toujours.',
        certificateHeadline: 'Me choisirais-tu encore une fois ?',
      },
      ar: {
        question: 'هل ست選يني مرة أخرى؟',
        subtitle: 'أختارك، مرارًا وتكرارًا، إلى الأبد.',
        certificateHeadline: 'هل ست選يني مرة أخرى؟',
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
        question: 'Diras-tu oui à nous ?',
        subtitle: 'Ton histoire, tes mots, ta façon.',
        certificateHeadline: 'Diras-tu oui à nous ?',
      },
      ar: {
        question: 'هل ستقول نعم لنا؟',
        subtitle: 'قصتك، كلماتك، طريقتك.',
        certificateHeadline: 'هل ستقول نعم لنا؟',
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
    id: 'midnight-velvet',
    name: {
      en: 'Midnight Velvet',
      fr: 'Velours de minuit',
      ar: 'مخمل الليالي',
    },
    variables: {
      '--bg': '#0b0a10',
      '--bg-surface': '#161422',
      '--bg-elevated': '#1e1b30',
      '--text': '#f3e9d2',
      '--text-muted': '#b8b2c4',
      '--accent': '#d4af37',
      '--accent-hover': '#e8c85c',
      '--rose': '#e8a0b8',
      '--rose-dark': '#c97a9a',
      '--ivory': '#faf6f0',
      '--seal': '#b5833d',
      '--font-heading': '"Amiri", "Playfair Display", serif',
      '--font-body': '"Cairo", ui-sans-serif, system-ui, sans-serif',
      '--ambient': 'champagne-gold stars',
    },
  },
  {
    id: 'ivory-blush',
    name: {
      en: 'Ivory Blush',
      fr: 'Ivoire et blush',
      ar: 'العاج والخجل',
    },
    variables: {
      '--bg': '#fbf7f4',
      '--bg-surface': '#f1eadf',
      '--bg-elevated': '#e8ddcc',
      '--text': '#4a3728',
      '--text-muted': '#8a7464',
      '--accent': '#c97a9a',
      '--accent-hover': '#d4a0b8',
      '--rose': '#e8a0b8',
      '--rose-dark': '#c97a9a',
      '--ivory': '#fffbf7',
      '--seal': '#b5833d',
      '--font-heading': '"Amiri", "Playfair Display", serif',
      '--font-body': '"Cairo", ui-sans-serif, system-ui, sans-serif',
      '--ambient': 'soft dusty-rose petals',
    },
  },
  {
    id: 'sage-cream',
    name: {
      en: 'Sage Cream',
      fr: 'Sauge et crème',
      ar: 'المريمية والكريم',
    },
    variables: {
      '--bg': '#f2f6f0',
      '--bg-surface': '#e7ece4',
      '--bg-elevated': '#dce3d9',
      '--text': '#3d4a3f',
      '--text-muted': '#7a8a7c',
      '--accent': '#b5833d',
      '--accent-hover': '#c99a5c',
      '--rose': '#a8b58f',
      '--rose-dark': '#8c9a73',
      '--ivory': '#f7faf4',
      '--seal': '#a07c3a',
      '--font-heading': '"Amiri", "Playfair Display", serif',
      '--font-body': '"Cairo", ui-sans-serif, system-ui, sans-serif',
      '--ambient': 'gentle light motes',
    },
  },
]

export const getThemeById = (id: ThemeId): ThemeTokens =>
  themes.find((t) => t.id === id) ?? themes[0]
