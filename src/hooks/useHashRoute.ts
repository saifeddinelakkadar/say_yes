import { useCallback, useEffect, useState } from 'react'

/** Parse the current hash into a route and payload. */
export const useHashRoute = () => {
  const [route, setRoute] = useState<{ path: string; payload: string | null }>(parseHash())

  const navigate = useCallback((path: string, payload?: string) => {
    const hash = payload ? `#${path}/${payload}` : `#${path}`
    window.location.hash = hash
    setRoute({ path, payload: payload ?? null })
  }, [])

  const goHome = useCallback(() => {
    window.location.hash = '#/'
    setRoute({ path: '/', payload: null })
  }, [])

  const goDemo = useCallback(() => {
    window.location.hash = '#/demo'
    setRoute({ path: '/demo', payload: null })
  }, [])

  const goCreate = useCallback(() => {
    window.location.hash = '#/create'
    setRoute({ path: '/create', payload: null })
  }, [])

  const goProposal = useCallback((payload: string) => {
    window.location.hash = `#/p/${payload}`
    setRoute({ path: '/p', payload })
  }, [])

  // Listen to hash changes (e.g. back/forward buttons)
  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseHash())
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  return { route, navigate, goHome, goDemo, goCreate, goProposal }
}

const parseHash = (): { path: string; payload: string | null } => {
  const hash = window.location.hash.slice(1) // remove #
  if (!hash || hash === '/') return { path: '/', payload: null }
  const parts = hash.split('/')
  const path = `/${parts[0]}` // /demo, /create, /p
  const payload = parts.slice(1).join('/') || null
  return { path, payload }
}
