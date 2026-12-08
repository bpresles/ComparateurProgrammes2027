import { useCallback, useEffect, useSyncExternalStore } from 'react'

export type Theme = 'light' | 'dark'
const CLE = 'theme'
const COULEURS: Record<Theme, string> = { light: '#1e3a5f', dark: '#101a29' }

const ecouteurs = new Set<() => void>()

const lireSnapshotServeur = (): Theme => 'light'

const lireSnapshotClient = (): Theme =>
  typeof document !== 'undefined' && document.documentElement.getAttribute('data-theme') === 'dark'
    ? 'dark'
    : 'light'

function sabonner(cb: () => void): () => void {
  ecouteurs.add(cb)
  return () => {
    ecouteurs.delete(cb)
  }
}

function appliquer(t: Theme) {
  if (typeof document === 'undefined') return
  document.documentElement.setAttribute('data-theme', t)
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute('content', COULEURS[t]))
}

/** Thème clair par défaut, compatible SSR/hydratation, avec bascule mémorisée en localStorage. */
export function useTheme() {
  const theme = useSyncExternalStore(sabonner, lireSnapshotClient, lireSnapshotServeur)

  useEffect(() => {
    appliquer(theme)
  }, [theme])

  const basculer = useCallback(() => {
    const suivant: Theme = lireSnapshotClient() === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem(CLE, suivant)
    } catch {
      /* stockage indisponible */
    }
    appliquer(suivant)
    for (const cb of ecouteurs) cb()
  }, [])

  return { theme, basculer }
}
