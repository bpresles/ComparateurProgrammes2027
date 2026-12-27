import { useEffect, useSyncExternalStore } from 'react'
import { useAppContainer } from '../context/AppContainerContext'

export type { Theme } from '../../../../application/ports/browser'

/** Hook React mince déléguant la persistance et l’application du thème au cas d’usage `GererTheme`. */
export function useTheme() {
  const { manageTheme: gererTheme } = useAppContainer()
  const theme = useSyncExternalStore(
    gererTheme.subscribe,
    gererTheme.readClientSnapshot,
    gererTheme.readServerSnapshot,
  )

  useEffect(() => {
    gererTheme.apply(theme)
  }, [gererTheme, theme])

  return { theme, toggle: gererTheme.toggle }
}
