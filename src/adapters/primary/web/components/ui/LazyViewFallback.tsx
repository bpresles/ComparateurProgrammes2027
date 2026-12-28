import { useCallback, useEffect, useState } from 'react'
import type { AppContainer } from '../../context/AppContainerContext'
import type { AppView } from '../../../../../domain/navigation/navigationState'

export type LazyViewName =
  | 'methode'
  | 'sources'
  | 'mon-candidat'
  | 'classement'
  | 'programmes'
  | 'appreciation'

export const LAZY_VIEW_ERROR_MESSAGES: Record<LazyViewName, string> = {
  methode: 'Impossible de charger la page Méthode. Vérifiez votre connexion puis réessayez.',
  sources: 'Impossible de charger la page Sources. Vérifiez votre connexion puis réessayez.',
  'mon-candidat':
    'Impossible de charger le simulateur. Vérifiez votre connexion puis réessayez.',
  classement: 'Impossible de charger le classement. Vérifiez votre connexion puis réessayez.',
  programmes: 'Impossible de charger la page Programmes. Vérifiez votre connexion puis réessayez.',
  appreciation: 'Impossible de charger le bulletin. Vérifiez votre connexion puis réessayez.',
}

export function LoadingFallback() {
  return (
    <p role="status" className="py-12 text-center text-sm text-ink-soft">
      Chargement…
    </p>
  )
}

export function ErrorFallback({
  message,
  onRetry,
}: {
  message: string
  onRetry: () => void
}) {
  return (
    <div role="alert" className="space-y-3 py-12 text-center text-sm text-ink-soft">
      <p>{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-alt"
      >
        Réessayer
      </button>
    </div>
  )
}

export function useLazyViewLoader(
  isReady: boolean,
  view: LazyViewName,
  base: AppContainer,
  preloadView: (view: AppView, base: AppContainer) => Promise<void>,
): { error: string | null; retry: () => void } {
  const [, setVersion] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    if (isReady) return
    let active = true
    void preloadView(view, base)
      .then(() => {
        if (active) {
          setError(null)
          setVersion((version) => version + 1)
        }
      })
      .catch(() => {
        if (active) {
          setError(LAZY_VIEW_ERROR_MESSAGES[view])
        }
      })
    return () => {
      active = false
    }
  }, [isReady, view, base, preloadView, attempt])

  const retry = useCallback(() => {
    setError(null)
    setAttempt((value) => value + 1)
  }, [])

  return { error, retry }
}
