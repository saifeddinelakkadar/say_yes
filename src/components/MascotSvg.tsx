import { motion } from 'framer-motion'

type MascotMood = 'hopeful' | 'curious' | 'shocked' | 'pleading' | 'dramatic' | 'ecstatic'

interface MascotSvgProps {
  mood: MascotMood
  className?: string
}

const HEART_PATH = 'M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41 0.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z'

const moodScale: Record<MascotMood, number> = {
  hopeful: 1,
  curious: 1,
  shocked: 1.12,
  pleading: 0.95,
  dramatic: 1.08,
  ecstatic: 1.15,
}

export const MascotSvg = ({ mood, className }: MascotSvgProps)=> {
  // Bounce scale based on mood
  const scale = moodScale[mood]

  return (
    <motion.svg
      animate={{ scale }}
      transition={{ type: 'spring', stiffness: 300, damping: 25 }}
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mascot"
      role="img"
    >
      <path
        d="M12 2C7.58 2 4 5.58 4 10c0 2.36 1.14 4.43 2.78 5.77L4 17.5l2 2 4-4 4 4 2-2-1.78-3.73C16.86 14.43 18 12.36 18 10c0-4.42-3.58-8-8-8z"
        fill={mood === 'ecstatic' ? '#d4af37' : mood === 'dramatic' ? '#c97a9a' : '#e8a0b8'}
      />
      <path d={HEART_PATH} fill="#fff" opacity={0.9} />
      {/* Cheeks / expression accents */}
      {mood === 'pleading' && (
        <>
          <circle cx="8" cy="13" r="0.8" fill="#fff" opacity="0.6" />
          <circle cx="16" cy="13" r="0.8" fill="#fff" opacity="0.6" />
        </>
      )}
      {mood === 'shocked' && (
        <circle cx="12" cy="12" r="1.2" fill="#fff" opacity="0.8" />
      )}
      {mood === 'ecstatic' && (
        <>
          <circle cx="9" cy="10" r="0.6" fill="#fff" />
          <circle cx="15" cy="10" r="0.6" fill="#fff" />
          <circle cx="12" cy="14" r="0.6" fill="#fff" />
        </>
      )}
    </motion.svg>
  )
}
