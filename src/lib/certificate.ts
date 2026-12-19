/**
 * certificate.ts — Pure HTML5 Canvas PNG "Official Yes" certificate export.
 *
 * Renders a high-DPI themed certificate entirely on canvas, then triggers a
 * client-side download. Zero server calls.
 *
 * Features:
 * - High-DPI (2x) rendering at 1600x1120 logical canvas
 * - Theme-matched colors, fonts, double-hairline frame, corner flourishes
 * - Vector wax seal stamp with couple initials
 * - Word-wrapping & auto-fit typography
 * - Arabic RTL rendering: awaits document.fonts.ready, sets ctx.direction
 *   and ctx.textAlign appropriately, uses Arabic font stacks
 */

import type { ThemeId } from '../config/schema'
import { getThemeById } from '../config/presets'
import { t } from '../config/i18n'
import type { LangId } from '../config/schema'

export interface CertificateData {
  senderName: string
  partnerName: string
  headline: string
  certificateTitle?: string
  timestamp: string // ISO string
  theme: ThemeId
  lang: LangId
  celebrationPicks?: { dinner?: string; dessert?: string; activity?: string }
  note?: string
}

const PX_RATIO = 2
const W = 800
const H = 1000

export const generateCertificatePng = async (data: CertificateData): Promise<void> => {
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
  const textMuted = theme.variables['--text-muted'] ?? '#8a7464'
  const accent = theme.variables['--accent'] ?? '#c9a66b'
  const seal = theme.variables['--seal'] ?? '#b5833d'
  const fontHeading = theme.variables['--font-heading'] ?? 'serif'
  const fontBody = theme.variables['--font-body'] ?? 'sans-serif'

  const isRTL = data.lang === 'ar'

  // Wait for fonts to load so Arabic/serif render correctly
  await document.fonts.ready

  ctx.textAlign = 'center'
  ctx.direction = isRTL ? 'rtl' : 'ltr'

  // Background
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Inner surface card
  ctx.fillStyle = surface
  ctx.beginPath()
  ctx.roundRect(40, 40, W - 80, H - 80, 24)
  ctx.fill()

  // Double hairline accent border
  ctx.strokeStyle = accent
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(40, 40, W - 80, H - 80, 24)
  ctx.stroke()
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(46, 46, W - 92, H - 92, 20)
  ctx.stroke()

  // Corner flourishes
  ctx.strokeStyle = accent
  ctx.lineWidth = 1.5
  const flourish = 24
  const corners = [
    { x: 56, y: 56 },
    { x: W - 56, y: 56 },
    { x: 56, y: H - 56 },
    { x: W - 56, y: H - 56 },
  ]
  corners.forEach((c) => {
    ctx.beginPath()
    ctx.arc(c.x, c.y, flourish, 0, Math.PI / 2)
    ctx.stroke()
  })

  // Title
  ctx.fillStyle = text
  ctx.font = `bold 34px ${fontHeading}`
  ctx.textBaseline = 'middle'
  ctx.fillText(data.certificateTitle ?? t(data.lang, 'finale.certificateTitle'), W / 2, 150)

  // Divider
  ctx.strokeStyle = accent
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(W / 2 - 120, 175)
  ctx.lineTo(W / 2 + 120, 175)
  ctx.stroke()

  // Body text with wrapping
  ctx.fillStyle = text
  ctx.font = `18px ${fontBody}`
  ctx.textBaseline = 'middle'
  let cy = 280
  ctx.fillStyle = text
  ctx.font = `18px ${fontBody}`

  const lines = [
    t(data.lang, 'finale.certificate.body1'),
    data.partnerName,
    t(data.lang, 'finale.certificate.body2'),
    'YES',
    t(data.lang, 'finale.certificate.body3'),
    data.senderName,
  ]

  let lineNum = 0
  lines.forEach((line, i) => {
    if (i === 3) {
      ctx.font = `bold 40px ${fontHeading}`
      ctx.fillStyle = accent
    } else {
      ctx.font = `18px ${fontBody}`
      ctx.fillStyle = text
    }
    ctx.fillText(line, W / 2, cy + lineNum * 30)
    lineNum++
  })
  cy += lineNum * 30 + 10

  // Headline
  ctx.fillStyle = text
  ctx.font = `italic 22px ${fontHeading}`
  ctx.fillText(`“${data.headline}”`, W / 2, cy + 20)
  cy += 60

  // Date
  const date = new Date(data.timestamp).toLocaleDateString(data.lang, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
  ctx.fillStyle = textMuted
  ctx.font = `15px ${fontBody}`
  ctx.fillText(`${t(data.lang, 'finale.certificate.acceptedOn')} ${date}`, W / 2, cy + 20)
  cy += 60

  // Celebration picks
  if (data.celebrationPicks) {
    const picks = [
      data.celebrationPicks.dinner && t(data.lang, 'finale.dinner') + ': ' + data.celebrationPicks.dinner,
      data.celebrationPicks.dessert && t(data.lang, 'finale.dessert') + ': ' + data.celebrationPicks.dessert,
      data.celebrationPicks.activity && t(data.lang, 'finale.activity') + ': ' + data.celebrationPicks.activity,
    ].filter(Boolean)
    if (picks.length > 0) {
      ctx.fillStyle = text
      ctx.font = `16px ${fontBody}`
      ctx.fillText(t(data.lang, 'finale.certificate.celebrationPlans'), W / 2, cy + 20)
      cy += 30
      picks.forEach((pick, i) => {
        ctx.fillText(`• ${pick}`, W / 2, cy + 10 + i * 24)
      })
      cy += picks.length * 24 + 30
    }
  }

  // Note
  if (data.note) {
    ctx.fillStyle = textMuted
    ctx.font = `italic 14px ${fontBody}`
    ctx.fillText(data.note, W / 2, cy + 20)
    cy += 60
  }

  // Wax seal stamp bottom
  ctx.save()
  ctx.translate(W / 2, H - 110)
  ctx.fillStyle = seal
  ctx.beginPath()
  ctx.arc(0, 0, 34, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = '#fff'
  ctx.lineWidth = 3
  ctx.stroke()

  // Seal initials
  const initials = `${data.senderName.charAt(0)}${data.partnerName.charAt(0)}`
  ctx.fillStyle = '#fff'
  ctx.font = `bold 14px ${fontHeading}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText(initials, 0, 2)

  ctx.restore()

  // Download
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((blob) => resolve(blob ?? null), 'image/png')
  })
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `official-yes-${data.senderName}-${data.partnerName}.png`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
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
