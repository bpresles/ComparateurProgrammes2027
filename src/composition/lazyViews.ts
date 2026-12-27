/**
 * Fabrique de chargement paresseux des vues lourdes ET de leurs sous-compositions.
 * Placé dans `src/composition/` afin que `src/adapters/primary/` n’importe jamais `composition/`.
 * Chaque appel à `createLazyWebViews()` encapsule son propre état (aucun singleton global mutable).
 */
import { createElement, useEffect, useState, type ComponentType } from 'react'
import {
  MethodologyContainerProvider,
  MyCandidateContainerProvider,
  useAppContainer,
  type AppContainer,
  type MethodologyContainer,
  type MyCandidateContainer,
  type WebLazyViews,
} from '../adapters/primary/web/context/AppContainerContext'
import type { ProposalRepositoryPort } from '../application/ports/repositories'
import type { ProposalDictionary } from '../domain/myCandidate/contracts'
import type { AppView } from '../domain/navigation/navigationState'
import type { ExecutionScenario } from '../domain/shared/types'

export type MethodologyPageComponent = ComponentType<{ onNavigate: (href: string) => void }>
export type SourcesPageComponent = ComponentType<{ onNavigate: (href: string) => void }>
export type MyCandidatePageComponent = ComponentType<{
  scenario: ExecutionScenario
  onNavigate: (href: string) => void
}>

type LazyViewName = 'methode' | 'sources' | 'mon-candidat'

export interface LazyViewLoaders {
  loadMethodologyPage: () => Promise<{ MethodologyPage: MethodologyPageComponent }>
  loadSourcesPage: () => Promise<{ SourcesPage: SourcesPageComponent }>
  loadMethodologyContainer: () => Promise<{
    createMethodologyContainer: (base: AppContainer) => MethodologyContainer
  }>
  loadMyCandidatePage: () => Promise<{ MyCandidatePage: MyCandidatePageComponent }>
  loadMyCandidateContainer: () => Promise<{
    createMyCandidateContainer: (
      base: AppContainer,
      proposals: ProposalRepositoryPort,
    ) => MyCandidateContainer
  }>
  loadProposalDictionary: () => Promise<ProposalDictionary>
  loadProposalRepositoryFactory: () => Promise<{
    createProposalRepositoryFromDictionary: (
      dictionary: ProposalDictionary,
    ) => ProposalRepositoryPort
  }>
}

interface LoadedState {
  MethodologyPage: MethodologyPageComponent | null
  SourcesPage: SourcesPageComponent | null
  MyCandidatePage: MyCandidatePageComponent | null
  myCandidateContainer: MyCandidateContainer | null
  methodologyContainer: MethodologyContainer | null
}

const DEFAULT_LOADERS: LazyViewLoaders = {
  loadMethodologyPage: () =>
    import('../adapters/primary/web/components/methodology/MethodologyPage'),
  loadSourcesPage: () =>
    import('../adapters/primary/web/components/methodology/SourcesPage'),
  loadMethodologyContainer: () => import('./methodology'),
  loadMyCandidatePage: () =>
    import('../adapters/primary/web/components/myCandidate/MyCandidatePage'),
  loadMyCandidateContainer: () => import('./myCandidate'),
  loadProposalDictionary: () =>
    import('../adapters/secondary/http/httpProposalDictionary').then((m) =>
      m.loadProposalDictionary(),
    ),
  loadProposalRepositoryFactory: () =>
    import('../adapters/secondary/static/proposalRepositoryFactory'),
}

const ERROR_MESSAGES: Record<LazyViewName, string> = {
  methode: 'Impossible de charger la page Méthode. Vérifiez votre connexion puis réessayez.',
  sources: 'Impossible de charger la page Sources. Vérifiez votre connexion puis réessayez.',
  'mon-candidat':
    'Impossible de charger le simulateur. Vérifiez votre connexion puis réessayez.',
}

function LoadingFallback() {
  return createElement(
    'p',
    { role: 'status', className: 'py-12 text-center text-sm text-ink-soft' },
    'Chargement…',
  )
}

function ErrorFallback({ message, onRetry }: { message: string; onRetry: () => void }) {
  return createElement(
    'div',
    { role: 'alert', className: 'py-12 text-center text-sm text-ink-soft space-y-3' },
    createElement('p', null, message),
    createElement(
      'button',
      {
        type: 'button',
        onClick: onRetry,
        className:
          'rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-alt',
      },
      'Réessayer',
    ),
  )
}

function useLazyViewLoader(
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
          setVersion((v) => v + 1)
        }
      })
      .catch(() => {
        if (active) {
          setError(ERROR_MESSAGES[view])
        }
      })
    return () => {
      active = false
    }
  }, [isReady, view, base, preloadView, attempt])

  const retry = () => {
    setError(null)
    setAttempt((t) => t + 1)
  }

  return { error, retry }
}

/**
 * Crée une instance isolée du registre de chargement paresseux des vues lourdes
 * et de sa fonction `preloadView` associée.
 */
export function createLazyWebViews(customLoaders?: Partial<LazyViewLoaders>): {
  lazyViews: WebLazyViews
  preloadView: (view: AppView, base: AppContainer) => Promise<void>
} {
  const loaders: LazyViewLoaders = { ...DEFAULT_LOADERS, ...customLoaders }

  const state: LoadedState = {
    MethodologyPage: null,
    SourcesPage: null,
    MyCandidatePage: null,
    myCandidateContainer: null,
    methodologyContainer: null,
  }

  const inFlight: Partial<Record<LazyViewName, Promise<void>>> = {}
  let methodologyContainerModulePromise:
    | Promise<{ createMethodologyContainer: (base: AppContainer) => MethodologyContainer }>
    | null = null

  function loadMethodologyContainerModule(): Promise<{
    createMethodologyContainer: (base: AppContainer) => MethodologyContainer
  } | null> {
    if (state.methodologyContainer) {
      return Promise.resolve(null)
    }
    if (!methodologyContainerModulePromise) {
      methodologyContainerModulePromise = loaders.loadMethodologyContainer().finally(() => {
        methodologyContainerModulePromise = null
      })
    }
    return methodologyContainerModulePromise
  }

  async function preloadView(view: AppView, base: AppContainer): Promise<void> {
    if (view === 'mon-candidat') {
      if (state.MyCandidatePage && state.myCandidateContainer) return
      if (!inFlight['mon-candidat']) {
        inFlight['mon-candidat'] = Promise.all([
          loaders.loadMyCandidatePage(),
          loaders.loadMyCandidateContainer(),
          loaders.loadProposalDictionary(),
          loaders.loadProposalRepositoryFactory(),
        ])
          .then(([modPage, modComp, dictionary, modFactory]) => {
            state.MyCandidatePage = modPage.MyCandidatePage
            state.myCandidateContainer = modComp.createMyCandidateContainer(
              base,
              modFactory.createProposalRepositoryFromDictionary(dictionary),
            )
          })
          .finally(() => {
            delete inFlight['mon-candidat']
          })
      }
      return inFlight['mon-candidat']
    }

    if (view === 'methode') {
      if (state.MethodologyPage && state.methodologyContainer) return
      if (!inFlight.methode) {
        inFlight.methode = Promise.all([
          loaders.loadMethodologyPage(),
          loadMethodologyContainerModule(),
        ])
          .then(([modPage, modComp]) => {
            state.MethodologyPage = modPage.MethodologyPage
            if (modComp && !state.methodologyContainer) {
              state.methodologyContainer = modComp.createMethodologyContainer(base)
            }
          })
          .finally(() => {
            delete inFlight.methode
          })
      }
      return inFlight.methode
    }

    if (view === 'sources') {
      if (state.SourcesPage && state.methodologyContainer) return
      if (!inFlight.sources) {
        inFlight.sources = Promise.all([
          loaders.loadSourcesPage(),
          loadMethodologyContainerModule(),
        ])
          .then(([modPage, modComp]) => {
            state.SourcesPage = modPage.SourcesPage
            if (modComp && !state.methodologyContainer) {
              state.methodologyContainer = modComp.createMethodologyContainer(base)
            }
          })
          .finally(() => {
            delete inFlight.sources
          })
      }
      return inFlight.sources
    }
  }

  function LazyMethodologyView(props: { onNavigate: (href: string) => void }) {
    const base = useAppContainer()
    const ready = Boolean(state.MethodologyPage && state.methodologyContainer)
    const { error, retry } = useLazyViewLoader(ready, 'methode', base, preloadView)

    if (error) return createElement(ErrorFallback, { message: error, onRetry: retry })
    if (!state.MethodologyPage || !state.methodologyContainer) return LoadingFallback()

    return createElement(MethodologyContainerProvider, {
      container: state.methodologyContainer,
      children: createElement(state.MethodologyPage, props),
    })
  }

  function LazySourcesView(props: { onNavigate: (href: string) => void }) {
    const base = useAppContainer()
    const ready = Boolean(state.SourcesPage && state.methodologyContainer)
    const { error, retry } = useLazyViewLoader(ready, 'sources', base, preloadView)

    if (error) return createElement(ErrorFallback, { message: error, onRetry: retry })
    if (!state.SourcesPage || !state.methodologyContainer) return LoadingFallback()

    return createElement(MethodologyContainerProvider, {
      container: state.methodologyContainer,
      children: createElement(state.SourcesPage, props),
    })
  }

  function LazyMyCandidateView(props: {
    scenario: ExecutionScenario
    onNavigate: (href: string) => void
  }) {
    const base = useAppContainer()
    const ready = Boolean(state.MyCandidatePage && state.myCandidateContainer)
    const { error, retry } = useLazyViewLoader(ready, 'mon-candidat', base, preloadView)

    if (error) return createElement(ErrorFallback, { message: error, onRetry: retry })
    if (!state.MyCandidatePage || !state.myCandidateContainer) return LoadingFallback()

    return createElement(MyCandidateContainerProvider, {
      container: state.myCandidateContainer,
      children: createElement(state.MyCandidatePage, props),
    })
  }

  return {
    lazyViews: {
      MethodologyView: LazyMethodologyView,
      SourcesView: LazySourcesView,
      MyCandidateView: LazyMyCandidateView,
    },
    preloadView,
  }
}
