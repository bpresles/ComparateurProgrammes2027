/** Adaptateur secondaire navigateur pour le thème clair/sombre (SSR-safe). */
import type { Theme, ThemePort } from '../../../application/ports/browser'

const CLE = 'theme'
const COULEURS: Record<Theme, string> = { light: '#1e3a5f', dark: '#101a29' }

export function createLocalStorageDomTheme(): ThemePort {
  const ecouteurs = new Set<() => void>()

  const lireSnapshotClient = (): Theme =>
    typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'
      ? 'dark'
      : 'light'

  const appliquer = (t: Theme): void => {
    if (typeof document === 'undefined') return
    document.documentElement.setAttribute('data-theme', t)
    document
      .querySelectorAll('meta[name="theme-color"]')
      .forEach((m) => m.setAttribute('content', COULEURS[t]))
  }

  return {
    readServerSnapshot: () => 'light',
    readClientSnapshot: lireSnapshotClient,
    apply: appliquer,
    toggle: () => {
      const suivant: Theme = lireSnapshotClient() === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(CLE, suivant)
      } catch {
        /* stockage indisponible */
      }
      appliquer(suivant)
      for (const cb of ecouteurs) cb()
    },
    subscribe: (cb) => {
      ecouteurs.add(cb)
      return () => {
        ecouteurs.delete(cb)
      }
    },
  }
}
