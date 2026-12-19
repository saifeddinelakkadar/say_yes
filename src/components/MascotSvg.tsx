import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { useReducedMotion } from '../hooks/useReducedMotion'

type MascotMood = 'hopeful' | 'curious' | 'shocked' | 'pleading' | 'dramatic' | 'ecstatic'

interface MascotSvgProps {
  mood: MascotMood
  className?: string
}

/**
 * Adorable storybook companion: a chubby warm-cream bunny cub clutching a
 * sealed heart-letter, rendered entirely in SVG with soft gradients and
 * layered parts. Expressive animated states for all six mascot moods,
 * plus gentle idle breathing and blinking.
 */
export const MascotSvg = ({ mood, className }: MascotSvgProps) => {
  const reducedMotion = useReducedMotion()
  const [blink, setBlink] = useState(false)

  // Gentle idle blinking loop (paused under reduced motion).
  useEffect(() => {
    if (reducedMotion) return
    const t = setInterval(() => {
      setBlink(true)
      setTimeout(() => setBlink(false), 120)
    }, 4200)
    return () => clearInterval(t)
  }, [reducedMotion])

  const blinkClosed = blink && !reducedMotion

  // Shared gradient defs drawn once, referenced across all moods.
  const defs = (
    <defs>
      <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fbf7f4" />
        <stop offset="100%" stopColor="#efe5d9" />
      </linearGradient>
      <linearGradient id="muzzleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#fff" />
        <stop offset="100%" stopColor="#f3ead4" />
      </linearGradient>
      <linearGradient id="accentGrad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="var(--accent)" />
        <stop offset="100%" stopColor="var(--accent-hover)" />
      </linearGradient>
      <radialGradient id="blushGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="var(--rose)" stopOpacity="0.55" />
        <stop offset="100%" stopColor="var(--rose)" stopOpacity="0" />
      </radialGradient>
      <filter id="dropShadow" x="-20%" y="-20%" width="140%" height="140%">
        <feGaussianBlur in="SourceAlpha" stdDeviation={3} />
        <feOffset dx={0} dy={2} result="offsetblur" />
        <feComponentTransfer>
          <feFuncA type="linear" slope={0.35} />
        </feComponentTransfer>
        <feMerge>
          <feMergeNode />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  )

  const bodyColor = 'url(#bodyGrad)'
  const accentColor = 'url(#accentGrad)'
  const blushColor = 'url(#blushGrad)'

  // Ear positions tilt per mood.
  const earRotation = {
    hopeful: [8, -6],
    curious: [-12, 10],
    shocked: [-6, -6],
    pleading: [-10, -12],
    dramatic: [-20, 10],
    ecstatic: [14, -12],
  }[mood]

  // Mood-specific facial features & accents.
  const eyes = (
    <g filter="url(#dropShadow)">
      {/* Left eye */}
      <ellipse cx={80} cy={112} rx={11} ry={blinkClosed ? 2 : 11} fill="#231815" />
      <circle cx={83} cy={108} r={3} fill="#ffffff" opacity={0.85} />
      {/* Right eye */}
      <ellipse cx={120} cy={112} rx={11} ry={blinkClosed ? 2 : 11} fill="#231815" />
      <circle cx={123} cy={108} r={3} fill="#ffffff" opacity={0.85} />
      {mood === 'shocked' && (
        <>
          <circle cx={80} cy={112} r={7} fill="none" stroke="#231815" strokeWidth={1.4} />
          <circle cx={120} cy={112} r={7} fill="none" stroke="#231815" strokeWidth={1.4} />
        </>
      )}
      {mood === 'pleading' && (
        <g opacity={0.9}>
          <ellipse cx={78} cy={108} rx={3} ry={1.6} fill="#ffffff" />
          <ellipse cx={122} cy={108} rx={3} ry={1.6} fill="#ffffff" />
        </g>
      )}
      {mood === 'dramatic' && (
        <>
          <path
            d="M75 116 Q80 110 85 116"
            stroke="#231815"
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M115 116 Q120 110 125 116"
            stroke="#231815"
            strokeWidth={2}
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {mood === 'ecstatic' && (
        <>
          <path d="M72 118 Q80 110 88 118" stroke="#ffffff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
          <path d="M112 118 Q120 110 128 118" stroke="#ffffff" strokeWidth={2.5} fill="none" strokeLinecap="round" />
        </>
      )}
    </g>
  )

  const mouth = (
    <g filter="url(#dropShadow)">
      {mood === 'hopeful' && (
        <path
          d="M96 126 Q100 134 104 126"
          stroke="#b5833d"
          strokeWidth={2.2}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === 'curious' && (
        <path
          d="M94 128 Q100 136 106 128"
          stroke="#b5833d"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === 'shocked' && (
        <circle cx={100} cy={130} r={5} fill="#ffffff" opacity={0.9} stroke="#b5833d" strokeWidth={1.2} />
      )}
      {mood === 'pleading' && (
        <path
          d="M95 130 Q100 138 105 130"
          stroke="#b5833d"
          strokeWidth={2}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === 'dramatic' && (
        <path
          d="M92 126 Q100 140 108 126"
          stroke="#b5833d"
          strokeWidth={2.6}
          fill="none"
          strokeLinecap="round"
        />
      )}
      {mood === 'ecstatic' && (
        <path
          d="M88 124 Q100 136 112 124"
          stroke="#b5833d"
          strokeWidth={3}
          fill="none"
          strokeLinecap="round"
        />
      )}
    </g>
  )

  const blush = mood !== 'dramatic' ? (
    <g filter="url(#dropShadow)">
      <circle cx={70} cy={126} r={7} fill={blushColor} />
      <circle cx={130} cy={126} r={7} fill={blushColor} />
    </g>
  ) : null

  const sweatDrop =
    mood === 'pleading' ? (
      <motion.circle
        cx={70}
        cy={80}
        r={2.4}
        fill="#dfe9f5"
        opacity={0.9}
        animate={{ y: [76, 82, 76], opacity: [0.7, 0.95, 0.7] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
    ) : null

  const sparkles =
    mood === 'curious' ? (
      <motion.g
        animate={{
          opacity: [0.4, 1, 0.4],
          y: [-6, 2, -6],
        }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <text x={150} y={78} fontSize={12} fill={accentColor} textAnchor="middle">
          ?
        </text>
        <circle cx={144} y={72} r={1.8} fill={accentColor} opacity={0.8} />
        <circle cx={156} y={84} r={1.8} fill={accentColor} opacity={0.8} />
      </motion.g>
    ) : null

  const blushHearts =
    mood === 'ecstatic' ? (
      <motion.g
        animate={{
          y: [0, -12, 0],
          opacity: [0.6, 1, 0.6],
        }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
      >
        <text x={64} y={134} fontSize={11} fill="#e7c384" textAnchor="middle">
          💖
        </text>
        <text x={136} y={134} fontSize={11} fill="#e7c384" textAnchor="middle">
          ✦
        </text>
      </motion.g>
    ) : null

  const dustPuff =
    mood === 'dramatic' ? (
      <motion.g
        animate={{ scale: [0, 1], opacity: [0.5, 0] }}
        transition={{ duration: 1, repeat: Infinity, delay: 0.6 }}
      >
        <circle cx={40} cy={150} r={16} fill="#d8d0c6" opacity={0.5} />
        <circle cx={48} cy={144} r={12} fill="#d8d0c6" opacity={0.35} />
      </motion.g>
    ) : null

  return (
    <motion.svg
      className={className}
      viewBox="0 0 200 200"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Mascot"
      role="img"
    >
      {defs}

      {/* Shadow beneath */}
      <ellipse cx={100} cy={162} rx={44} ry={10} fill="#000" opacity={0.14} />

      {/* Body */}
      <ellipse cx={100} cy={128} rx={46} ry={30} fill={bodyColor} filter="url(#dropShadow)" />

      {/* Left ear */}
      <motion.path
        d="M70 102 Q60 80 66 104 Q72 106 78 100"
        fill="#efe5d9"
        stroke="#c9b8a8"
        strokeWidth="1.5"
        animate={{ rotate: earRotation[0] }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      />
      {/* Right ear */}
      <motion.path
        d="M130 102 Q140 80 134 104 Q128 106 122 100"
        fill="#efe5d9"
        stroke="#c9b8a8"
        strokeWidth="1.5"
        animate={{ rotate: earRotation[1] }}
        transition={{ type: 'spring', stiffness: 200, damping: 18 }}
      />

      {/* Inner ears */}
      <path d="M70 102 Q64 90 68 102 Q72 104 76 100" fill="#e2d3c1" />
      <path d="M130 102 Q136 90 132 102 Q128 104 124 100" fill="#e2d3c1" />

      {/* Tail */}
      <path d="M142 126 Q152 122 150 134 Q144 140 136 130" fill="#efe5d9" stroke="#c9b8a8" strokeWidth="1.5" />

      {/* Paws holding the heart */}
      <ellipse cx={80} cy={144} rx={10} ry={6} fill="#efe5d9" stroke="#c9b8a8" strokeWidth="1" />
      <ellipse cx={120} cy={144} rx={10} ry={6} fill="#efe5d9" stroke="#c9b8a8" strokeWidth="1" />

      {/* Heart-letter held in paws */}
      <motion.g
        transform="translate(94, 124)"
        animate={{ scale: [0.95, 1.05, 0.95] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
      >
        <path
          d="M12 6 C8 2 4 2 0 6 C-4 10 -4 16 0 20 C4 24 8 24 12 20 C16 24 20 24 24 20 C28 16 28 10 24 6 C20 2 16 2 12 6 Z"
          fill="#f3e9d2"
          stroke="#b5833d"
          strokeWidth="1.6"
        />
        <path d="M6 10 Q12 16 18 10" fill="none" stroke="#c9a66b" strokeWidth="1" strokeLinecap="round" />
        <path d="M6 14 Q12 18 18 14" fill="none" stroke="#c9a66b" strokeWidth="1" strokeLinecap="round" />
      </motion.g>

      {/* Head */}
      <ellipse cx={100} cy={106} rx={30} ry={28} fill={bodyColor} filter="url(#dropShadow)" />

      {eyes}
      {mouth}
      {blush}
      {sweatDrop}
      {sparkles}
      {blushHearts}
      {dustPuff}

      {/* Cheek shine */}
      {mood === 'ecstatic' && (
        <g opacity={0.6}>
          <circle cx={68} cy={124} r={2.2} fill="#ffffff" />
          <circle cx={132} cy={124} r={2.2} fill="#ffffff" />
        </g>
      )}
    </motion.svg>
  )
}
