import { useCallback, useEffect, useState } from 'react'

const STORAGE_PREFIX = 'say-yes-'

/**
 * Deterministic proposal ID hash from config content, so multiple proposals
 * tested in the same browser don't collide in localStorage.
 */
export const proposalIdFromConfig = (config: {
  senderName: string
  partnerName: string
  customQuestion?: string
}): string => {
  const raw = `${config.senderName}|${config.partnerName}|${config.customQuestion ?? ''}`
  let hash = 0
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i)
    hash = (hash << 5) - hash + char
    hash |= 0
  }
  return Math.abs(hash).toString(36)
}

interface UseProposalStateProps {
  proposalId: string
}

export const useProposalState = ({ proposalId }: UseProposalStateProps) => {
  const [accepted, setAccepted] = useState(false)
  const [celebrationPicks, setCelebrationPicks] = useState<{
    dinner?: string
    dessert?: string
    activity?: string
  }>({})
  const [acceptedAt, setAcceptedAt] = useState<string | null>(null)

  const storageKey = `${STORAGE_PREFIX}${proposalId}`
  const picksKey = `${STORAGE_PREFIX}${proposalId}-picks`
  const atKey = `${STORAGE_PREFIX}${proposalId}-at`

  useEffect(() => {
    try {
      setAccepted(localStorage.getItem(storageKey) === 'true')
      setCelebrationPicks(JSON.parse(localStorage.getItem(picksKey) || '{}'))
      setAcceptedAt(localStorage.getItem(atKey) || null)
    } catch { /* silent */ }
  }, [storageKey, picksKey, atKey])

  const saveAcceptance = useCallback(
    (picks: { dinner?: string; dessert?: string; activity?: string }) => {
      try {
        localStorage.setItem(storageKey, 'true')
        localStorage.setItem(picksKey, JSON.stringify(picks))
        localStorage.setItem(atKey, new Date().toISOString())
        setAccepted(true)
        setCelebrationPicks(picks)
        setAcceptedAt(new Date().toISOString())
      } catch { /* silent */ }
    },
    [storageKey, picksKey, atKey]
  )

  const clearAcceptance = useCallback(() => {
    try {
      localStorage.removeItem(storageKey)
      localStorage.removeItem(picksKey)
      localStorage.removeItem(atKey)
      setAccepted(false)
      setCelebrationPicks({})
      setAcceptedAt(null)
    } catch { /* silent */ }
  }, [storageKey, picksKey, atKey])

  return {
    accepted,
    celebrationPicks,
    acceptedAt,
    saveAcceptance,
    clearAcceptance,
  }
}
