/**
 * qrExport.ts — Pure HTML5 Canvas printable QR card PNG generator.
 *
 * Renders a themed card containing a QR code for the shareable link, plus an
 * optional teaser header, and triggers a client-side download. Zero server calls.
 *
 * Features:
 * - Theme-matched QR colors with guaranteed contrast (dark-on-light or light-on-dark)
 * - Quiet zone padding (≥ 4 modules) around the QR matrix
 * - Graceful handling of overly long URLs
 * - Print-quality output at 2x DPI
 */

import QRCode from 'qrcode'
import type { ThemeId } from '../config/schema'
import { getThemeById } from '../config/presets'

export interface QrCardData {
  url: string
  theme: ThemeId
  teaser?: string // e.g. "Scan for a surprise"
  fileName?: string
}

const PX_RATIO = 2
const W = 600
const H = 800
const QR_SIZE = 260
const QUIET_ZONE_MODULES = 4

/**
 * Determine whether a background color is light (for QR contrast decisions).
 * Computes relative luminance per WCAG and treats > 0.5 as light.
 */
export const isLightColor = (hex: string): boolean => {
  const hexClean = hex.replace('#', '')
  if (hexClean.length === 3) {
    // Expand shorthand (e.g. "fff" -> "ffffff")
    const expanded = hexClean
      .split('')
      .map((c) => c + c)
      .join('')
    return isLightColor(`#${expanded}`)
  }
  const r = parseInt(hexClean.slice(0, 2), 16)
  const g = parseInt(hexClean.slice(2, 4), 16)
  const b = parseInt(hexClean.slice(4, 6), 16)
  // Relative luminance per WCAG 2.1
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum > 0.5
}

/**
 * Choose QR module colors with guaranteed contrast against the card surface.
 * Returns [darkColor, lightColor] where dark is used for QR modules.
 */
export const qrColors = (theme: ThemeId): { dark: string; light: string } => {
  const themeObj = getThemeById(theme)
  const surface = themeObj.variables['--bg-surface'] ?? '#f1eadf'
  const isLight = isLightColor(surface)
  // On a light surface, use dark QR modules; on a dark surface, use light modules
  return isLight
    ? { dark: '#000000', light: surface }
    : { dark: '#ffffff', light: surface }
}

export const generateQrCardPng = async (data: QrCardData): Promise<void> => {
  const theme = getThemeById(data.theme)

  const bg = theme.variables['--bg'] ?? '#fbf7f4'
  const surface = theme.variables['--bg-surface'] ?? '#f1eadf'
  const text = theme.variables['--text'] ?? '#4a3728'
  const accent = theme.variables['--accent'] ?? '#c9a66b'
  const seal = theme.variables['--seal'] ?? '#b5833d'
  const fontHeading = theme.variables['--font-heading'] ?? 'serif'
  const fontBody = theme.variables['--font-body'] ?? 'sans-serif'

  const { dark, light } = qrColors(data.theme)

  // Generate QR code with themed colors and safe quiet zone
  const qrDataUrl = await QRCode.toDataURL(data.url, {
    width: QR_SIZE,
    margin: QUIET_ZONE_MODULES,
    color: { dark, light },
  })

  const canvas = document.createElement('canvas')
  canvas.width = W * PX_RATIO
  canvas.height = H * PX_RATIO
  canvas.style.width = `${W}px`
  canvas.style.height = `${H}px`
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  ctx.scale(PX_RATIO, PX_RATIO)

  // Background
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  // Card surface
  ctx.fillStyle = surface
  ctx.beginPath()
  ctx.roundRect(30, 30, W - 60, H - 60, 20)
  ctx.fill()
  ctx.strokeStyle = accent
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.roundRect(30, 30, W - 60, H - 60, 20)
  ctx.stroke()
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.roundRect(46, 46, W - 92, H - 92, 20)
  ctx.stroke()

  // Teaser header
  if (data.teaser) {
    ctx.fillStyle = text
    ctx.font = `bold 24px ${fontHeading}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(data.teaser, W / 2, 90)
    ctx.strokeStyle = accent
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(W / 2 - 100, 110)
    ctx.lineTo(W / 2 + 100, 110)
    ctx.stroke()
  }

  // QR code image
  const qrImg = await loadImage(qrDataUrl)
  const qrX = W / 2 - QR_SIZE / 2
  const qrY = data.teaser ? 160 : 120
  ctx.drawImage(qrImg, qrX, qrY, QR_SIZE, QR_SIZE)

  // Seal stamp above QR
  ctx.save()
  ctx.translate(W / 2, qrY - 50)
  ctx.fillStyle = seal
  ctx.beginPath()
  ctx.arc(0, 0, 26, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = '#fff'
  ctx.font = 'bold 11px serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.fillText('SAY', 0, -3)
  ctx.fillText('YES', 0, 9)
  ctx.restore()

  // URL at bottom (small, wrapped)
  ctx.fillStyle = theme.variables['--text-muted'] ?? '#8a7464'
  ctx.font = '12px ' + fontBody
  ctx.textAlign = 'center'
  const urlText = data.url
  ctx.fillText(urlText.length > 60 ? urlText.slice(0, 57) + '...' : urlText, W / 2, H - 55)

  // Footer
  ctx.fillStyle = theme.variables['--text-muted'] ?? '#8a7464'
  ctx.font = '11px ' + fontBody
  ctx.fillText('Made with Say Yes Studio · Scan for a surprise', W / 2, H - 30)

  // Download
  const blob = await new Promise<Blob | null>((resolve) => {
    canvas.toBlob((b) => resolve(b ?? null), 'image/png')
  })
  if (!blob) return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = (data.fileName ?? 'say-yes-qr-card') + '.png'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Estimate whether the URL fits safely within a QR code. Returns a budget
 * label and whether it exceeds safe density.
 */
export const qrBudgetForUrl = (url: string): { budget: 'green' | 'amber' | 'red'; tooLong: boolean } => {
  const len = url.length
  let budget: 'green' | 'amber' | 'red' = 'green'
  if (len > 1200) budget = 'red'
  else if (len > 900) budget = 'amber'
  return { budget, tooLong: budget === 'red' }
}

const loadImage = (src: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => resolve(img)
    img.onerror = reject
    img.src = src
  })
