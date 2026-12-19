/**
 * certificate.ts — Pure HTML5 Canvas PNG "Official Yes" certificate export.
 *
 * Renders a high-DPI themed certificate entirely on canvas, then triggers a
 * client-side download. Zero server calls.
 */

import type { ThemeId } from '../config/schema'
import { getThemeById } from '../config/presets'

export interface CertificateData {
  senderName: string
  partnerName: string
  headline: string
  certificateTitle?: string
  timestamp: string // ISO string
  theme: ThemeId
  celebrationPicks?: { dinner?: string; dessert?: string; activity?: string }
  note?: string
}

const PX_RATIO = 2 // high-DPI
const W = 800
const H = 1000

export const generateCertificatePng = (data: CertificateData): void => {
  const theme = getThemeById(data.theme)

  const canvas = document.createElement('canvas')
  canvas.width = W * PX_RATIO
  canvas.height = H * PX_RATIO
  canvas.style.width = `${W}px`
  canvas.style.height = `${H}px`
  const ctx = canvas.getContext('2d')
  if (!ctx) return

  ctx.scale(PX_RATIO, PX_RATIO)

  const bg = theme.variables['--bg'] ?? '#fbf7f4'
  const surface = theme.variables['--bg-surface'] ?? '#f1eadf'
  const text = theme.variables['--text'] ?? '#4a3728'
  const accent = theme.variables['--accent'] ?? '#c97a9a'
  const seal = theme.variables['--seal'] ?? '#b5833d'
  const fontHeading = theme.variables['--font-heading'] ?? 'serif'

  // Background frame
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Inner surface card
  ctx.fillStyle = surface
  ctx.beginPath()
  ctx.roundRect(40, 40, W - 80, H - 80, 24)
  ctx.fill()

  // Accent border
  ctx.strokeStyle = accent
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(40, 40, W - 80, H - 80, 24)
  ctx.stroke()

  // Embossed seal (top right)
  ctx.save()
  ctx.translate(W - 110, 110)
  ctx.rotate(-0.15)
  ctx.fillStyle = seal
  ctx.beginPath()
  ctx.arc(0, 0, 44, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 3
  ctx.stroke()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 12px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('OFFICIAL', 0, -8)
  ctx.fillText('YES', 0, 8)
  ctx.restore()

  // Title
  ctx.fillStyle = text
  ctx.font = `bold 34px ${fontHeading}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(data.certificateTitle ?? 'Official Yes Certificate', W / 2, 150)

  // Divider
  ctx.strokeStyle = accent
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(W / 2 - 120, 175)
  ctx.lineTo(W / 2 + 120, 175)
  ctx.stroke()

  // Body text
  ctx.fillStyle = text
  ctx.font = '18px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const lines = [
    `This certifies that`,
    data.partnerName,
    `has joyfully and officially said`,
    'YES',
    `to`,
    data.senderName,
  ]
  let cy = 280
  lines.forEach((line, i) => {
    ctx.font = i === 3 ? `bold 40px ${fontHeading}` : '18px serif'
    ctx.fillStyle = i === 3 ? accent : text
    ctx.fillText(line, W / 2, cy)
    cy += i === 3 ? 52 : 30
  })

  // Headline
  ctx.fillStyle = text
  ctx.font = `italic 22px ${fontHeading}`
  ctx.fillText(`“${data.headline}”`, W / 2, cy + 20)

  // Date
  const date = new Date(data.timestamp).toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  ctx.fillStyle = theme.variables['--text-muted'] ?? '#8a7464'
  ctx.font = '15px serif'
  ctx.fillText(`Accepted on ${date}`, W / 2, cy + 70)

  // Celebration picks
  if (data.celebrationPicks) {
    const picks = [
      data.celebrationPicks.dinner && `Dinner: ${data.celebrationPicks.dinner}`,
      data.celebrationPicks.dessert && `Dessert: ${data.celebrationPicks.dessert}`,
      data.celebrationPicks.activity && `Activity: ${data.celebrationPicks.activity}`,
    ].filter(Boolean)
    if (picks.length > 0) {
      ctx.fillStyle = text
      ctx.font = '16px serif'
      ctx.fillText('Celebration plans:', W / 2, cy + 110)
      picks.forEach((pick, i) => {
        ctx.fillText(`• ${pick}`, W / 2, cy + 135 + i * 24)
      })
    }
  }

  // Note
  if (data.note) {
    ctx.fillStyle = theme.variables['--text-muted'] ?? '#8a7464'
    ctx.font = 'italic 14px serif'
    ctx.textAlign = 'center'
    ctx.fillText(data.note, W / 2, H - 70)
  }

  // Seal stamp bottom
  ctx.save()
  ctx.translate(W / 2, H - 140)
  ctx.fillStyle = seal
  ctx.beginPath()
  ctx.arc(0, 0, 30, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 10px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('SEAL', 0, -2)
  ctx.fillText('OF YES', 0, 10)
  ctx.restore()

  // Download
  const blobPromise = new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob ?? null), 'image/png')
  })
  blobPromise.then((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `official-yes-${data.senderName}-${data.partnerName}.png`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  })
}

export const certificateTitleFor = (preset: string, lang: string): string => {
  const titles: Record<string, Record<string, string>> = {
    marriage: { en: 'Official Yes Certificate', fr: 'Certificat Officiel Oui', ar: 'شهادة نعم الرسمية' },
    'ask-out': { en: 'Official Yes Certificate', fr: 'Certificat Officiel Oui', ar: 'شهادة نعم الرسمية' },
    'vow-renewal': { en: 'Vow Renewal Certificate', fr: 'Certificat de Renouvellement de Vœux', ar: 'شهادة تجديد النذور' },
    custom: { en: 'Official Yes Certificate', fr: 'Certificat Officiel Oui', ar: 'شهادة نعم الرسمية' },
  }
  return titles[preset]?.[lang] ?? titles.marriage.en
}
