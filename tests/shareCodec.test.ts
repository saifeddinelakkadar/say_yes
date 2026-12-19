import { describe, it, expect } from 'vitest'
import {
  encodePayload,
  decodePayload,
  meterPayload,
  QR_SAFE_MAX_CHARS,
  QR_AMBER_MAX_CHARS,
} from '../src/lib/shareCodec'

describe('shareCodec', () => {
  const config = {
    senderName: 'Alex',
    partnerName: 'Sam',
    question: 'Will you marry me?',
    theme: 'midnight-velvet',
  }

  it('round-trips a simple config', () => {
    const encoded = encodePayload(config)
    expect(encoded.payload.length).toBeGreaterThan(0)
    expect(encoded.url.startsWith('#/p/')).toBe(true)

    const decoded = decodePayload(encoded.payload)
    expect(decoded.ok).toBe(true)
    expect(decoded.configJson).toBeDefined()
    const parsed = JSON.parse(decoded.configJson!)
    expect(parsed.senderName).toBe('Alex')
    expect(parsed.partnerName).toBe('Sam')
  })

  it('round-trips Unicode and Arabic text', () => {
    const arabic = {
      senderName: 'أليكس',
      partnerName: 'سام',
      question: 'هل تتزوجينني؟',
      theme: 'midnight-velvet',
    }
    const encoded = encodePayload(arabic)
    const decoded = decodePayload(encoded.payload)
    expect(decoded.ok).toBe(true)
    const parsed = JSON.parse(decoded.configJson!)
    expect(parsed.senderName).toBe('أليكس')
    expect(parsed.partnerName).toBe('سام')
    expect(parsed.question).toBe('هل تتزوجينني؟')
  })

  it('round-trips emoji and accents', () => {
    const unicode = {
      senderName: 'José',
      partnerName: 'Marie 💍',
      question: 'Oui? 💖',
      theme: 'ivory-blush',
    }
    const encoded = encodePayload(unicode)
    const decoded = decodePayload(encoded.payload)
    expect(decoded.ok).toBe(true)
    const parsed = JSON.parse(decoded.configJson!)
    expect(parsed.senderName).toBe('José')
    expect(parsed.partnerName).toBe('Marie 💍')
  })

  it('returns error safely for empty / invalid payload', () => {
    const empty = decodePayload('')
    expect(empty.ok).toBe(false)
    expect(empty.error).toBeDefined()

    const garbage = decodePayload('!!!not-valid-lz-string!!!')
    expect(garbage.ok).toBe(false)
    expect(garbage.error).toBeDefined()

    const notJson = encodePayload({ raw: 'not json' })
    // encodePayload always produces valid lz-string, but decoding non-JSON should fail
    const badJson = decodePayload('eyJub3QiOiAnanNvbicifQ==') // random base64-ish
    expect(badJson.ok).toBe(false)
  })

  it('size meter tracks compressed bytes and url chars', () => {
    const m = meterPayload(config)
    expect(m.compressedBytes).toBeGreaterThan(0)
    expect(m.urlChars).toBe(`#/p/${encodePayload(config).payload}`.length)
    expect(m.budget).toBe('green')
    expect(m.tooLong).toBe(false)
  })

  it('budget thresholds: green -> amber -> red', () => {
    const small = meterPayload({ a: 1 })
    expect(small.budget).toBe('green')

    // Incompressible (high-entropy) data so lz-string doesn't shrink it.
    const entropy = Array.from({ length: 4000 }, (_, i) =>
      String.fromCharCode(33 + (i * 37) % 94)
    ).join('')
    const red = meterPayload({ message: entropy })
    expect(red.urlChars).toBeGreaterThan(QR_SAFE_MAX_CHARS)
    expect(red.budget).toBe('red')
    expect(red.tooLong).toBe(true)
  })

  it('constants are sane', () => {
    expect(QR_SAFE_MAX_CHARS).toBe(1200)
    expect(QR_AMBER_MAX_CHARS).toBe(900)
    expect(QR_AMBER_MAX_CHARS).toBeLessThan(QR_SAFE_MAX_CHARS)
  })
})
