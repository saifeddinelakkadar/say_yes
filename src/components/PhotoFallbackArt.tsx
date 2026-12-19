import type { LangId } from '../config/schema'

interface PhotoFallbackArtProps {
  kind: 'cafe' | 'cups' | 'paperplane' | 'constellation' | 'vinyl' | 'botanical'
  lang: LangId
  className?: string
}

const captions: Record<LangId, Record<string, string>> = {
  en: {
    cafe: 'Corner Café — where our first hello spilled into laughter',
    cups: 'Two warm cups, one quiet afternoon',
    paperplane: 'A folded note that traveled across town',
    constellation: 'Stargazing on our favorite blanket',
    vinyl: 'The song we danced to until sunrise',
    botanical: 'Wildflowers picked on a long walk',
  },
  fr: {
    cafe: 'Le Café du Coin — où notre premier bonjour a dégénéré en rires',
    cups: 'Deux tasses chaudes, un après-midi tranquille',
    paperplane: 'Un mot plié qui a traversé la ville',
    constellation: 'Observation des étoiles sur notre couverture préférée',
    vinyl: 'La chanson sur laquelle nous avons dansé jusqu\'à l\'aube',
    botanical: 'Des fleurs des champs cueillies lors d\'une longue promenade',
  },
  ar: {
    cafe: 'مقهى الزاوية — حيث تحولت تحيتنا الأولى إلى ضحك',
    cups: 'كوبان دافئان، بعد ظهر هادئ',
    paperplane: 'رسالة مطوية عبرت المدينة',
    constellation: 'مراقبة النجوم على بطانيتنا المفضلة',
    vinyl: 'الأغنية التي رقصنا عليها حتى الفجر',
    botanical: 'زهور برية قطفناها في نزهة طويلة',
  },
}

interface ArtPart {
  d: string
  fill?: string
  stroke?: string
  strokeWidth?: number | string
  opacity?: number
}

const draw = (parts: ArtPart[]): React.ReactElement => (
  <g>
    {parts.map((p, i) => (
      <path
        key={i}
        d={p.d}
        fill={p.fill}
        stroke={p.stroke}
        strokeWidth={p.strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ))}
  </g>
)

export const PhotoFallbackArt = ({
  kind,
  lang,
  className,
}: PhotoFallbackArtProps): React.ReactElement => {
  const caption = captions[lang][kind]

  const art = (() => {
    switch (kind) {
      case 'cafe': {
        // Two steaming coffee cups on a saucer with a tiny heart latte foam.
        return draw([
          { d: 'M60 70 Q50 60 50 75 Q50 90 65 90 Q80 90 80 75 Q80 60 70 70 Q65 70 60 70 Z', fill: '#f3e9d2', stroke: '#c9b8a8', strokeWidth: 1.5 },
          { d: 'M62 52 Q62 45 68 45 Q74 45 74 52 Q74 60 66 60 Q60 60 60 52 Z', fill: '#b5833d' },
          { d: 'M66 50 Q64 46 66 46 Q68 46 66 50 Z', fill: '#f3e9d2', opacity: 0.6 },
          { d: 'M88 70 Q78 60 78 75 Q78 90 93 90 Q108 90 108 75 Q108 60 98 70 Q93 70 88 70 Z', fill: '#efe5d9', stroke: '#c9b8a8', strokeWidth: 1.5 },
          { d: 'M90 52 Q90 45 96 45 Q102 45 102 52 Q102 60 94 60 Q88 60 88 52 Z', fill: '#d98ea0' },
          { d: 'M96 50 Q94 46 96 46 Q98 46 96 50 Z', fill: '#f3e9d2', opacity: 0.6 },
          // Saucer
          { d: 'M50 90 Q60 96 80 90 Q80 96 90 90 Q100 96 110 90 Q110 86 100 86 Q90 86 80 86 Q70 86 60 86 Q50 86 50 90 Z', fill: '#d8d0c6', opacity: 0.7 },
          // Steam
          { d: 'M64 48 Q60 38 62 30 Q64 26 66 28', fill: 'none', stroke: '#e7c384', strokeWidth: 2 },
          { d: 'M94 48 Q98 38 96 30 Q94 26 92 28', fill: 'none', stroke: '#e7c384', strokeWidth: 2 },
        ])
      }
      case 'cups': {
        // Tea cup and mug clinking.
        return draw([
          { d: 'M40 80 Q30 70 30 85 Q30 100 45 100 Q60 100 60 85 Q60 70 50 70 Q40 70 40 80 Z', fill: '#f3e9d2', stroke: '#c9b8a8', strokeWidth: 1.5 },
          { d: 'M42 72 Q42 68 46 68 Q50 68 50 72 Q50 80 44 80 Q40 80 40 72 Z', fill: '#c9a66b' },
          { d: 'M70 78 Q60 68 60 83 Q60 98 75 98 Q90 98 90 83 Q90 68 80 78 Q70 78 70 78 Z', fill: '#efe5d9', stroke: '#c9b8a8', strokeWidth: 1.5 },
          { d: 'M72 70 Q72 66 76 66 Q80 66 80 72 Q80 80 74 80 Q70 80 70 72 Z', fill: '#d98ea0' },
          { d: 'M44 64 Q44 60 48 60 Q52 60 Q52 64 Q48 64 Q44 64 Z', fill: '#f3e9d2', opacity: 0.6 },
          { d: 'M76 64 Q76 60 80 60 Q84 60 Q84 64 Q80 64 Q76 64 Z', fill: '#f3e9d2', opacity: 0.6 },
          // Steam
          { d: 'M48 60 Q44 50 46 42 Q48 38 Q50 40', fill: 'none', stroke: '#e7c384', strokeWidth: 2 },
          { d: 'M78 60 Q82 50 80 42 Q78 38 Q76 40', fill: 'none', stroke: '#e7c384', strokeWidth: 2 },
        ])
      }
      case 'paperplane': {
        return draw([
          { d: 'M30 60 Q50 30 90 50 Q110 70 90 90 Q70 110 50 90 Q30 70 30 60 Z', fill: '#f3e9d2', stroke: '#c9b8a8', strokeWidth: 1.6 },
          { d: 'M50 90 L90 90 M70 60 L90 90', fill: 'none', stroke: '#c9b8a8', strokeWidth: 1.2 },
          { d: 'M60 80 Q75 70 90 80', fill: 'none', stroke: '#e7c384', strokeWidth: 1.8 },
          // Stamp
          { d: 'M40 68 Q36 68 36 72 Q40 72 Z', fill: '#d98ea0', opacity: 0.8 },
        ])
      }
      case 'constellation': {
        return draw([
          // Stars
          { d: 'M30 50 L34 54 L28 52 L40 52 L34 50 Z', fill: '#e7c384' },
          { d: 'M70 30 L74 34 L68 32 L80 32 L74 30 Z', fill: '#f3e9d2' },
          { d: 'M110 60 L114 64 L108 62 L120 62 L114 60 Z', fill: '#e7c384' },
          { d: 'M50 90 L54 94 L48 92 L60 92 L54 90 Z', fill: '#d98ea0' },
          { d: 'M130 40 L134 44 L128 42 L140 42 L134 40 Z', fill: '#f3e9d2' },
          { d: 'M90 110 L94 114 L88 112 L100 112 L94 110 Z', fill: '#e7c384' },
          // Constellation lines
          { d: 'M34 54 Q50 40 74 34', fill: 'none', stroke: '#c9b8a8', strokeWidth: 1 },
          { d: 'M74 34 Q90 50 114 64', fill: 'none', stroke: '#c9b8a8', strokeWidth: 1 },
          { d: 'M114 64 Q100 80 94 114', fill: 'none', stroke: '#c9b8a8', strokeWidth: 1 },
          { d: 'M54 94 Q40 80 54 64', fill: 'none', stroke: '#c9b8a8', strokeWidth: 1 },
          // Glow dots
          { d: 'M60 50 L62 54 L58 52 L64 52 L62 50 Z', fill: '#ffffff', opacity: 0.8 },
          { d: 'M120 50 L122 54 L118 52 L124 52 L122 50 Z', fill: '#ffffff', opacity: 0.8 },
        ])
      }
      case 'vinyl': {
        return draw([
          // Vinyl record
          { d: 'M50 60 Q30 60 30 80 Q30 100 50 100 Q70 100 70 80 Q70 60 50 60 Z', fill: '#231815' },
          { d: 'M50 65 Q40 65 40 85 Q40 95 Q50 95 Q60 95 Q60 85 Q60 65 Q50 65 Z', fill: '#3a2f2a' },
          { d: 'M50 80 Q45 80 45 85 Q50 85 Q55 85 Q55 80 Q50 80 Z', fill: '#d98ea0' },
          // Tonearm
          { d: 'M70 80 L85 70 Q90 68 92 72 Q94 78 90 82 Z', fill: '#b5833d' },
          { d: 'M88 74 Q90 76 88 78 Q86 76 Z', fill: '#efe5d9' },
          // Music waves
          { d: 'M110 85 Q120 75 130 85', fill: 'none', stroke: '#e7c384', strokeWidth: 2 },
          { d: 'M115 80 Q125 70 135 80', fill: 'none', stroke: '#e7c384', strokeWidth: 2 },
          { d: 'M105 90 Q115 80 125 90', fill: 'none', stroke: '#d98ea0', strokeWidth: 2 },
        ])
      }
      case 'botanical': {
        return draw([
          // Stem + leaves
          { d: 'M90 100 Q85 80 85 60 Q80 40 70 50 Q60 70 60 90 Q60 100 Q70 100 Q80 100 Z', fill: '#5f8264' },
          { d: 'M80 50 Q60 40 55 55 Q60 70 Q70 60 Q80 70 Z', fill: '#4f6658' },
          { d: 'M100 90 Q120 80 115 65 Q110 50 100 60 Q90 80 Q100 90 Z', fill: '#5f8264' },
          // Bloom
          { d: 'M70 30 Q50 20 50 40 Q60 50 Q70 40 Q80 50 Q90 40 Q100 50 Q100 30 Q80 20 Q70 30 Z', fill: '#d98ea0' },
          { d: 'M70 40 Q65 35 70 35 Q75 35 Q70 40 Z', fill: '#f3e9d2' },
          { d: 'M100 30 Q120 20 120 40 Q130 50 Q140 40 Q140 20 Q120 30 Q100 30 Z', fill: '#b5833d' },
          { d: 'M120 40 Q115 35 120 35 Q125 35 Q120 40 Z', fill: '#f3e9d2' },
          // Leaves
          { d: 'M55 55 Q40 45 35 60 Q50 70 Q65 60 Z', fill: '#4f6658', opacity: 0.8 },
          { d: 'M115 55 Q130 45 135 60 Q120 70 Q105 60 Z', fill: '#4f6658', opacity: 0.8 },
        ])
      }
      default:
        return draw([
          { d: 'M50 60 Q30 60 30 80 Q30 100 50 100 Q70 100 70 80 Q70 60 50 60 Z', fill: '#efe5d9', stroke: '#c9b8a8', strokeWidth: 1.5 },
          { d: 'M50 80 Q40 80 40 90 Q50 90 Q60 90 Q60 80 Q50 80 Z', fill: '#d98ea0' },
        ])
    }
  })()

  return (
    <svg
      className={className}
      viewBox="0 0 140 110"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={caption}
    >
      {art}
    </svg>
  )
}
