import { useEffect, useSyncExternalStore } from 'react'
import { useAppContainer } from '../context/AppContainerContext'

export type { Theme } from '../../../../application/ports/browser'

/** Hook React mince déléguant le thème clair/sombre à l’adaptateur injecté `ThemePort`. */
export function useTheme() {
  const { theme: themePort } = useAppContainer()
  const theme = useSyncExternalStore(
    themePort.subscribe,
    themePort.readClientSnapshot,
    themePort.readServerSnapshot,
  )

  useEffect(() => {
    themePort.apply(theme)
  }, [themePort, theme])

  return { theme, toggle: themePort.toggle }
}
