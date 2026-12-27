/**
 * Registre de chargement paresseux des vues lourdes ET de leurs sous-compositions.
 * Placé dans `src/composition/` afin que `src/adapters/primary/` n’importe jamais `composition/`.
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
import type { AppView } from '../domain/navigation/navigationState'
import type { ExecutionScenario } from '../domain/shared/types'

type CompMethode = ComponentType<{ onNavigate: (href: string) => void }>
type CompSources = ComponentType<{ onNavigate: (href: string) => void }>
type CompMonCandidat = ComponentType<{
  scenario: ExecutionScenario
  onNavigate: (href: string) => void
}>

interface LoadedState {
  MethodologyPage: CompMethode | null
  SourcesPage: CompSources | null
  MyCandidatePage: CompMonCandidat | null
  myCandidateContainer: MyCandidateContainer | null
  methodologyContainer: MethodologyContainer | null
}

const etat: LoadedState = {
  MethodologyPage: null,
  SourcesPage: null,
  MyCandidatePage: null,
  myCandidateContainer: null,
  methodologyContainer: null,
}

const chargementsEnCours: Partial<Record<'methode' | 'sources' | 'mon-candidat', Promise<void>>> = {}

/**
 * Enregistre de façon synchrone les vues lourdes et leurs sous-conteneurs côté SSR.
 */
export function registerSyncViews(vues: {
  MethodologyPage: CompMethode
  SourcesPage: CompSources
  MyCandidatePage: CompMonCandidat
  myCandidateContainer: MyCandidateContainer
  methodologyContainer: MethodologyContainer
}): void {
  etat.MethodologyPage = vues.MethodologyPage
  etat.SourcesPage = vues.SourcesPage
  etat.MyCandidatePage = vues.MyCandidatePage
  etat.myCandidateContainer = vues.myCandidateContainer
  etat.methodologyContainer = vues.methodologyContainer
}

/**
 * Charge à la demande le chunk d'une vue lourde et sa sous-composition associée.
 * Les autres routes n'importent jamais `dictionnairePropositions.json`, `PageMethode` ni `PageSources`.
 */
export async function loadViewIfNeeded(
  vue: AppView,
  base: AppContainer,
): Promise<void> {
  if (vue === 'mon-candidat') {
    if (etat.MyCandidatePage && etat.myCandidateContainer) return
    if (!chargementsEnCours['mon-candidat']) {
      chargementsEnCours['mon-candidat'] = Promise.all([
        import('../adapters/primary/web/components/myCandidate/MyCandidatePage'),
        import('./myCandidate'),
        import('../adapters/secondary/http/httpProposalDictionary').then((m) =>
          m.loadProposalDictionary(),
        ),
        import('../adapters/secondary/static/proposalRepositoryFactory'),
      ])
        .then(([modPage, modComp, dictionary, modFactory]) => {
          etat.MyCandidatePage = modPage.MyCandidatePage
          etat.myCandidateContainer = modComp.createMyCandidateContainer(
            base,
            modFactory.createProposalRepositoryFromDictionary(dictionary),
          )
        })
        .catch((error: unknown) => {
          delete chargementsEnCours['mon-candidat']
          throw error
        })
    }
    return chargementsEnCours['mon-candidat']
  }

  if (vue === 'methode') {
    if (etat.MethodologyPage && etat.methodologyContainer) return
    if (!chargementsEnCours.methode) {
      chargementsEnCours.methode = Promise.all([
        import('../adapters/primary/web/components/methodology/MethodologyPage'),
        etat.methodologyContainer
          ? Promise.resolve(null)
          : import('./methodology'),
      ]).then(([modPage, modComp]) => {
        etat.MethodologyPage = modPage.MethodologyPage
        if (modComp && !etat.methodologyContainer) {
          etat.methodologyContainer = modComp.createMethodologyContainer(base)
        }
      })
    }
    return chargementsEnCours.methode
  }

  if (vue === 'sources') {
    if (etat.SourcesPage && etat.methodologyContainer) return
    if (!chargementsEnCours.sources) {
      chargementsEnCours.sources = Promise.all([
        import('../adapters/primary/web/components/methodology/SourcesPage'),
        etat.methodologyContainer
          ? Promise.resolve(null)
          : import('./methodology'),
      ]).then(([modPage, modComp]) => {
        etat.SourcesPage = modPage.SourcesPage
        if (modComp && !etat.methodologyContainer) {
          etat.methodologyContainer = modComp.createMethodologyContainer(base)
        }
      })
    }
    return chargementsEnCours.sources
  }
}

const FallbackChargement = () =>
  createElement(
    'p',
    { role: 'status', className: 'py-12 text-center text-sm text-ink-soft' },
    'Chargement…',
  )

function LazyMethodologyView(props: { onNavigate: (href: string) => void }) {
  const base = useAppContainer()
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (etat.MethodologyPage && etat.methodologyContainer) return
    let actif = true
    void loadViewIfNeeded('methode', base).then(() => {
      if (actif) setVersion((v) => v + 1)
    })
    return () => {
      actif = false
    }
  }, [base])

  if (!etat.MethodologyPage || !etat.methodologyContainer) {
    return FallbackChargement()
  }
  return createElement(MethodologyContainerProvider, {
    container: etat.methodologyContainer,
    children: createElement(etat.MethodologyPage, props),
  })
}

function LazySourcesView(props: { onNavigate: (href: string) => void }) {
  const base = useAppContainer()
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (etat.SourcesPage && etat.methodologyContainer) return
    let actif = true
    void loadViewIfNeeded('sources', base).then(() => {
      if (actif) setVersion((v) => v + 1)
    })
    return () => {
      actif = false
    }
  }, [base])

  if (!etat.SourcesPage || !etat.methodologyContainer) {
    return FallbackChargement()
  }
  return createElement(MethodologyContainerProvider, {
    container: etat.methodologyContainer,
    children: createElement(etat.SourcesPage, props),
  })
}

function LazyMyCandidateView(props: {
  scenario: ExecutionScenario
  onNavigate: (href: string) => void
}) {
  const base = useAppContainer()
  const [, setVersion] = useState(0)
  const [erreur, setErreur] = useState<string | null>(null)
  const [tentative, setTentative] = useState(0)

  useEffect(() => {
    if (etat.MyCandidatePage && etat.myCandidateContainer) return
    let actif = true
    void loadViewIfNeeded('mon-candidat', base)
      .then(() => {
        if (actif) {
          setErreur(null)
          setVersion((v) => v + 1)
        }
      })
      .catch(() => {
        if (actif) {
          setErreur('Impossible de charger le simulateur. Vérifiez votre connexion puis réessayez.')
        }
      })
    return () => {
      actif = false
    }
  }, [base, tentative])

  if (erreur) {
    return createElement(
      'div',
      { role: 'alert', className: 'py-12 text-center text-sm text-ink-soft space-y-3' },
      createElement('p', null, erreur),
      createElement(
        'button',
        {
          type: 'button',
          onClick: () => {
            setErreur(null)
            setTentative((t) => t + 1)
          },
          className:
            'rounded-lg border border-line bg-surface px-4 py-2 text-xs font-semibold text-ink hover:bg-surface-alt',
        },
        'Réessayer',
      ),
    )
  }

  if (!etat.MyCandidatePage || !etat.myCandidateContainer) {
    return FallbackChargement()
  }
  return createElement(MyCandidateContainerProvider, {
    container: etat.myCandidateContainer,
    children: createElement(etat.MyCandidatePage, props),
  })
}

export const WEB_LAZY_VIEWS: WebLazyViews = {
  MethodologyView: LazyMethodologyView,
  SourcesView: LazySourcesView,
  MyCandidateView: LazyMyCandidateView,
}
