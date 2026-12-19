import LZString from 'lz-string'

export const QR_SAFE_MAX_CHARS = 1200
export const QR_AMBER_MAX_CHARS = 900

export interface EncodeResult {
  payload: string // the compressed hash string (without #/p/)
  url: string // full shareable hash #/p/<payload>
  size: { compressedBytes: number; urlChars: number }
  budget: 'green' | 'amber' | 'red'
  tooLong: boolean
}

export interface DecodeResult {
  ok: boolean
  configJson?: string
  error?: string
}

/**
 * Compress a proposal config object into an lz-string payload safe for a URL hash.
 */
export const encodePayload = (config: unknown): EncodeResult => {
  const json = JSON.stringify(config)
  const compressed = LZString.compressToEncodedURIComponent(json)
  const compressedBytes = new TextEncoder().encode(compressed).length
  const urlChars = `#/p/${compressed}`.length

  let budget: 'green' | 'amber' | 'red' = 'green'
  if (urlChars > QR_SAFE_MAX_CHARS) budget = 'red'
  else if (urlChars > QR_AMBER_MAX_CHARS) budget = 'amber'

  return {
    payload: compressed,
    url: `#/p/${compressed}`,
    size: { compressedBytes, urlChars },
    budget,
    tooLong: budget === 'red',
  }
}

/**
 * Decode a URL hash payload back into a JSON string.
 * Never throws; returns { ok: false, error } on any failure.
 */
export const decodePayload = (hashPayload: string): DecodeResult => {
  try {
    const trimmed = hashPayload.startsWith('p/') ? hashPayload.slice(2) : hashPayload
    const decompressed = LZString.decompressFromEncodedURIComponent(trimmed)
    if (!decompressed) {
      return { ok: false, error: 'Unable to decompress payload.' }
    }
    // Validate it's parseable JSON.
    JSON.parse(decompressed)
    return { ok: true, configJson: decompressed }
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to decode payload.',
    }
  }
}

/**
 * Meter the encoded length of a config so the Creator Studio can show a live
 * link-length meter (green / amber / red).
 */
export const meterPayload = (config: unknown): EncodeResult['size'] & {
  budget: 'green' | 'amber' | 'red'
  tooLong: boolean
} => {
  const json = JSON.stringify(config)
  const compressed = LZString.compressToEncodedURIComponent(json)
  const urlChars = `#/p/${compressed}`.length
  const compressedBytes = new TextEncoder().encode(compressed).length

  let budget: 'green' | 'amber' | 'red' = 'green'
  if (urlChars > QR_SAFE_MAX_CHARS) budget = 'red'
  else if (urlChars > QR_AMBER_MAX_CHARS) budget = 'amber'

  return {
    compressedBytes,
    urlChars,
    budget,
    tooLong: budget === 'red',
  }
}
