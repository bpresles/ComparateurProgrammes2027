/** Adaptateur secondaire navigateur pour l’historique HTML5 et le défilement. */
import type { BrowserHistoryPort } from '../../../application/ports/browser'

export function createWindowHistory(): BrowserHistoryPort {
  return {
    readLocation: () =>
      typeof window === 'undefined'
        ? null
        : { pathname: window.location.pathname, search: window.location.search },
    push: (url) => {
      if (typeof window === 'undefined') return
      try {
        window.history.pushState(null, '', url)
      } catch {
        /* environnement restreint */
      }
    },
    replace: (url) => {
      if (typeof window === 'undefined') return
      try {
        window.history.replaceState(null, '', url)
      } catch {
        /* environnement restreint */
      }
    },
    scrollToTop: () => {
      if (typeof window === 'undefined') return
      window.scrollTo({ top: 0, behavior: 'smooth' })
    },
    subscribePopstate: (cb) => {
      if (typeof window === 'undefined') return () => {}
      window.addEventListener('popstate', cb)
      return () => window.removeEventListener('popstate', cb)
    },
  }
}

export function createNoopHistory(): BrowserHistoryPort {
  return {
    readLocation: () => null,
    push: () => {},
    replace: () => {},
    scrollToTop: () => {},
    subscribePopstate: () => () => {},
  }
}
