import { useCallback, useEffect, useState } from 'react'

export type Theme = 'light' | 'dark'
const CLE = 'theme'
const COULEURS: Record<Theme, string> = { light: '#1e3a5f', dark: '#101a29' }

const lireTheme = (): Theme =>
  document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'

function appliquer(t: Theme) {
  document.documentElement.setAttribute('data-theme', t)
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute('content', COULEURS[t]))
}

/** Thème clair par défaut, avec bascule mémorisée en localStorage. */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(lireTheme)

  useEffect(() => {
    appliquer(theme)
  }, [theme])

  const basculer = useCallback(() => {
    setTheme((precedent) => {
      const suivant: Theme = precedent === 'dark' ? 'light' : 'dark'
      try {
        localStorage.setItem(CLE, suivant)
      } catch {
        /* stockage indisponible */
      }
      return suivant
    })
  }, [])

  return { theme, basculer }
}
