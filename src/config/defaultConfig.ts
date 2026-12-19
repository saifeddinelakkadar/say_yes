import { ProposalConfigSchema, type ProposalConfig } from './schema'

// Start date ~2 years ago for the demo couple
const START_DATE = new Date(Date.now() - 2 * 365 * 24 * 60 * 60 * 1000).toISOString()

export const defaultConfig: ProposalConfig = ProposalConfigSchema.parse({
  schemaVersion: '1.0.0',
  landingMode: 'chooser',
  showCreatorBadge: true,

  theme: 'cinema-vermilion',
  lang: 'en',

  senderName: 'Alex',
  partnerName: 'Sam',
  relationshipPreset: 'marriage',
  customQuestion: 'Will you marry me?',
  customSubtitle: 'A lifetime of yeses starts with one word',

  relationshipStartDate: START_DATE,

  enableGate: true,
  enableTimeline: true,
  enableWarmup: true,
  enableHeartCaptcha: true,
  enableProposalArena: true,
  enableFinale: true,

  gatePasscode: '',
  gateHint: 'Think of the place where we first said "I like you."',
  audioUrl: '',
  contactPhone: '',

  timelineCards: [
    {
      id: 'tl-1',
      date: 'June 12',
      title: 'The First Hello',
      location: 'Corner Café',
      caption: 'You spilled your latte and I laughed. We have never looked back.',
      imageUrl: '',
    },
    {
      id: 'tl-2',
      date: 'September 3',
      title: 'Long Walks',
      location: 'Riverside Park',
      caption: 'We talked until the streetlights came on and kept talking anyway.',
      imageUrl: '',
    },
    {
      id: 'tl-3',
      date: 'November 20',
      title: 'The Quiet Moment',
      location: 'Home',
      caption: 'No big occasion — just you, me, and the certainty that this is right.',
      imageUrl: '',
    },
  ],

  reasonCards: [
    { id: 'r-1', text: 'You make ordinary days feel like adventures.' },
    { id: 'r-2', text: 'Your laugh is my favorite sound in the world.' },
    { id: 'r-3', text: 'You see the best in me, even when I forget it.' },
    { id: 'r-4', text: 'Silence with you is never awkward — it is home.' },
    { id: 'r-5', text: 'You choose kindness, every single time.' },
  ],

  scratchSecret: 'I love you more than words can hold.',

  quizQuestions: [
    {
      id: 'q-1',
      question: 'Where did we first meet?',
      options: ['Corner Café', 'Library', 'Grocery store'],
      correctIndex: 0,
      reaction: 'Exactly. You were wearing that red scarf.',
    },
    {
      id: 'q-2',
      question: 'What is my favorite dessert?',
      options: ['Chocolate tart', 'Lemon sorbet', 'Apple pie'],
      correctIndex: 1,
      reaction: 'Lemon sorbet — tart and sweet, just like us.',
    },
    {
      id: 'q-3',
      question: 'Which song is "our song"?',
      options: ['Summer Breeze', 'Midnight Waltz', 'Open Road'],
      correctIndex: 2,
      reaction: 'We danced to that until our feet could not keep up.',
    },
  ],

  intensity: 'balanced',
  mechanics: {
    magneticDodge: true,
    guiltTripCopy: true,
    inverseScale: true,
    baitAndSwitch: true,
    decoyClones: true,
    physicsWobble: true,
    sarcasticModal: true,
    flipToYes: true,
    heartCaptcha: true,
    holdToConfirm: true,
  },

  pleaPhrases: [
    'Please? Pretty please with cherry on top?',
    'I pinky-promise forever.',
    'One yes and I will never ask again.',
    'Say yes and I will bring you coffee every morning.',
    'Okay, fine, I will do all the dishes for a year.',
  ],

  loveLetter:
    'My love,\n\nFrom the moment we met, every ordinary day became brighter. You are my favorite thought, my safest place, and my greatest adventure. I do not want to spend another day without choosing you first.\n\nWill you say yes and spend your life with me?\n\nAlways yours,\nAlex',

  certificateTitle: 'Official Yes Certificate',
  certificateNote:
    'This certifies that a heartfelt "Yes" was given and joyfully accepted.',

  celebration: {
    dinnerVibes: [
      { id: 'dv-1', label: 'Candlelit rooftop dinner' },
      { id: 'dv-2', label: 'Cozy home-cooked meal' },
      { id: 'dv-3', label: 'Seaside picnic at sunset' },
    ],
    desserts: [
      { id: 'ds-1', label: 'Chocolate fondue' },
      { id: 'ds-2', label: 'Fresh berries & cream' },
      { id: 'ds-3', label: 'Tiramisu for two' },
    ],
    activities: [
      { id: 'ac-1', label: 'Stargazing on a blanket' },
      { id: 'ac-2', label: 'Midnight walk by the water' },
      { id: 'ac-3', label: 'Weekend getaway' },
    ],
  },
})

// Zod-inferred defaults so the loader never returns undefined for optional arrays.
export const getDefaultConfig = (): ProposalConfig => defaultConfig
