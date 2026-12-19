import { ProposalConfigSchema, type ProposalConfig } from '../config/schema'
import { getDefaultConfig } from '../config/defaultConfig'

const JSON_URL = './proposal.config.json'

export interface LoadResult {
  config: ProposalConfig
  source: 'url' | 'json' | 'default'
  error?: string
}

export interface ValidationErrorCard {
  title: string
  message: string
  details?: string
}

const isValidHttpUrl = (url?: string): boolean => {
  if (!url) return true // optional
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

const validateConfig = (unknown: unknown): { config: ProposalConfig; error?: string } => {
  const result = ProposalConfigSchema.safeParse(unknown)
  if (!result.success) {
    const issues = result.error.issues.map((i) => i.message).join('; ')
    return { config: getDefaultConfig(), error: `Validation failed: ${issues}` }
  }
  // Extra runtime sanity checks not captured by Zod.
  if (!isValidHttpUrl(result.data.audioUrl)) {
    return {
      config: getDefaultConfig(),
      error: `Invalid audio URL: ${result.data.audioUrl ?? ''}`,
    }
  }
  return { config: result.data }
}

const fetchJson = async (): Promise<{ config: ProposalConfig; error?: string }> => {
  try {
    const res = await fetch(JSON_URL, { cache: 'no-store' })
    if (!res.ok) {
      return { config: getDefaultConfig(), error: `Config fetch failed (${res.status})` }
    }
    const data = await res.json()
    return validateConfig(data)
  } catch (err) {
    return {
      config: getDefaultConfig(),
      error: err instanceof Error ? err.message : 'Unknown fetch error',
    }
  }
}

/**
 * Priority waterfall:
 * 1. URL hash payload (#/p/<compressed>) — decoded with lz-string, validated with zod.
 * 2. ./proposal.config.json — fetched from public/ at runtime, validated with zod.
 * 3. Built-in default config — safe fallback.
 */
export const loadConfig = async (urlPayload?: string): Promise<LoadResult> => {
  // 1. URL hash payload — highest priority.
  if (urlPayload) {
    try {
      const decoded = decodeURIComponent(urlPayload)
      const parsed = JSON.parse(decoded)
      const { config, error } = validateConfig(parsed)
      if (error) {
        return { config, source: 'url', error }
      }
      return { config, source: 'url' }
    } catch (err) {
      return {
        config: getDefaultConfig(),
        source: 'url',
        error: err instanceof Error ? err.message : 'Failed to decode URL payload',
      }
    }
  }

  // 2. ./proposal.config.json
  const jsonResult = await fetchJson()
  if (jsonResult.config) {
    return { config: jsonResult.config, source: 'json', error: jsonResult.error }
  }

  // 3. Built-in default config.
  return { config: getDefaultConfig(), source: 'default' }
}

/**
 * Build a user-friendly error card from a load result that has an error.
 */
export const errorCardFromResult = (result: LoadResult): ValidationErrorCard | null => {
  if (!result.error) return null
  const sourceLabel =
    result.source === 'url'
      ? 'shared link'
      : result.source === 'json'
        ? 'proposal.config.json'
        : 'default config'
  return {
    title: 'Could not load proposal',
    message: `The ${sourceLabel} did not validate: ${result.error}`,
    details: result.error,
  }
}
