import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../hooks/useReducedMotion'

type AmbientKind = 'midnight-velvet' | 'ivory-blush' | 'sage-cream'

interface Mote {
  x: number
  y: number
  vx: number
  vy: number
  size: number
  opacity: number
  angle: number
  spin: number
  type: 'star' | 'petal' | 'pollen' | 'leaf'
  layer: number // parallax depth 1..3
  hueShift: number
}

const TO_RAD = Math.PI / 180

function rand(min: number, max: number): number {
  return Math.random() * (max - min) + min
}

function clamp(v: number, min: number, max: number): number {
  return Math.min(Math.max(v, min), max)
}

/** Counts & behavior per theme / depth layer. */
const themeConfig = (kind: AmbientKind) => {
  if (kind === 'midnight-velvet') {
    return {
      count: 46,
      baseColor: '231, 195, 132', // champagne gold
      accentColor: '217, 142, 160', // antique blush
      types: ['star', 'star', 'star', 'pollen'] as const,
    }
  }
  if (kind === 'ivory-blush') {
    return {
      count: 34,
      baseColor: '181, 93, 105', // dusty antique rose
      accentColor: '201, 166, 107', // soft gold hairline
      types: ['petal', 'petal', 'petal', 'pollen'] as const,
    }
  }
  return {
    count: 38,
    baseColor: '95, 130, 100', // soft sage
    accentColor: '190, 149, 79', // brushed champagne seal
    types: ['pollen', 'pollen', 'leaf', 'pollen'] as const,
  }
}

export const AmbientCanvas = ({ theme }: { theme: string }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reducedMotion = useReducedMotion()
  const kind = (theme as AmbientKind) ?? 'midnight-velvet'

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const dpr = window.devicePixelRatio || 1
    let width = 0
    let height = 0

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      canvas.width = Math.ceil(rect.width * dpr)
      canvas.height = Math.ceil(rect.height * dpr)
      canvas.style.width = `${rect.width}px`
      canvas.style.height = `${rect.height}px`
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const cfg = themeConfig(kind)
    const motes: Mote[] = []
    for (let i = 0; i < cfg.count; i++) {
      motes.push({
        x: rand(0, width),
        y: rand(0, height),
        vx: rand(-0.12, 0.12),
        vy: rand(-0.18, 0.06),
        size: rand(1, 3),
        opacity: rand(0.12, 0.5),
        angle: rand(0, 360),
        spin: rand(-0.6, 0.6),
        type: cfg.types[Math.floor(Math.random() * cfg.types.length)],
        layer: rand(1, 4),
        hueShift: rand(-15, 15),
      })
    }

    let lastTime = performance.now()
    let rafId: number
    let paused = false

    const draw = (now: number) => {
      if (paused) return
      const dt = Math.min(now - lastTime, 40) // clamp delta-time
      lastTime = now

      // Faint clear so motes leave a soft trail (printed feel).
      ctx.clearRect(0, 0, width, height)

      motes.forEach((m) => {
        if (!reducedMotion) {
          m.x += m.vx * dt * 0.05
          m.y += m.vy * dt * 0.05
          m.angle += m.spin * dt * 0.04
        }
        // Wrap around edges gently.
        if (m.x < 0) m.x = width
        if (m.x > width) m.x = 0
        if (m.y < 0) m.y = height
        if (m.y > height) m.y = 0

        const r = cfg.baseColor.split(', ').map(Number)
        const g = cfg.accentColor.split(', ').map(Number)
        // Blend base toward accent based on hueShift.
        const rr = clamp(Math.round(r[0] + (g[0] - r[0]) * (m.hueShift / 100)), 0, 255)
        const gg = clamp(Math.round(r[1] + (g[1] - r[1]) * (m.hueShift / 100)), 0, 255)
        const bb = clamp(Math.round(r[2] + (g[2] - r[2]) * (m.hueShift / 100)), 0, 255)

        ctx.save()
        ctx.globalAlpha = m.opacity
        ctx.translate(m.x, m.y)
        ctx.rotate((m.angle * TO_RAD) / 2)

        if (m.type === 'star') {
          // 4-point champagne star.
          const s = m.size
          ctx.fillStyle = `rgba(${rr},${gg},${bb},${m.opacity})`
          ctx.beginPath()
          for (let k = 0; k < 4; k++) {
            const ang = (k * 90 - 45) * TO_RAD
            const px = Math.cos(ang) * s
            const py = Math.sin(ang) * s
            if (k === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          }
          ctx.closePath()
          ctx.fill()
        } else if (m.type === 'petal') {
          // Curved translucent rose petal via Bezier.
          const s = m.size * 2.2
          ctx.fillStyle = `rgba(${rr},${gg},${bb},${m.opacity * 0.85})`
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.bezierCurveTo(-s * 0.6, -s, s * 0.6, -s, 0, s * 1.4)
          ctx.bezierCurveTo(-s * 0.6, s, s * 0.6, s, 0, 0)
          ctx.fill()
          ctx.beginPath()
          ctx.moveTo(0, 0)
          ctx.bezierCurveTo(s * 0.6, -s, -s * 0.6, -s, 0, s * 1.4)
          ctx.bezierCurveTo(s * 0.6, s, -s * 0.6, s, 0, 0)
          ctx.fill()
        } else if (m.type === 'leaf') {
          // Soft botanical leaf silhouette.
          const s = m.size * 2.6
          ctx.fillStyle = `rgba(${rr},${gg},${bb},${m.opacity * 0.6})`
          ctx.beginPath()
          ctx.ellipse(0, 0, s * 0.5, s, m.angle * TO_RAD, 0, Math.PI * 2)
          ctx.fill()
        } else {
          // Pollen mote — soft round glow.
          const s = m.size
          const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, s * 2.5)
          grad.addColorStop(0, `rgba(${rr},${gg},${bb},${m.opacity})`)
          grad.addColorStop(1, `rgba(${rr},${gg},${bb},0)`)
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.arc(0, 0, s * 2.5, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.restore()
      })

      rafId = requestAnimationFrame(draw)
    }

    const onVisibilityChange = () => {
      paused = document.hidden
      if (!paused) {
        lastTime = performance.now()
        rafId = requestAnimationFrame(draw)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    rafId = requestAnimationFrame(draw)

    return () => {
      cancelAnimationFrame(rafId)
      window.removeEventListener('resize', resize)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [kind, reducedMotion])

  return <canvas ref={canvasRef} className="fixed inset-0 -z-10 pointer-events-none" />
}
