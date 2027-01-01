/**
 * Fabrique de chargement paresseux des vues lourdes ET de leurs sous-compositions.
 * Placé dans `src/composition/` afin que `src/adapters/primary/` n’importe jamais `composition/`.
 * Chaque appel à `createLazyWebViews()` encapsule son propre état (aucun singleton global mutable).
 */
import { createElement, type ComponentType } from 'react'
import {
  ContentContainerProvider,
  MethodologyContainerProvider,
  MyCandidateContainerProvider,
  useAppContainer,
  type AppContainer,
  type ContentContainer,
  type MethodologyContainer,
  type MyCandidateContainer,
  type ProgramsContainer,
  type WebLazyViews,
} from '../adapters/primary/web/context/AppContainerContext'
import {
  ErrorFallback,
  LoadingFallback,
  useLazyViewLoader,
  type LazyViewName,
} from '../adapters/primary/web/components/ui/LazyViewFallback'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  ProposalRepositoryPort,
  SourceRepositoryPort,
} from '../application/ports/repositories'
import type { FileExportPort, PdfFontLoaderPort } from '../application/ports/sharing'
import type {
  EvaluateDomainPrograms,
  ExportReportCardPdf,
  GetCandidateReportCard,
  GetRanking,
  ReportCardPdfBuilder,
} from '../application/use-cases/programs/programs'

import type { AppView } from '../domain/navigation/navigationState'
import type { ExecutionScenario } from '../domain/shared/types'
import type { RankingPageProps } from '../adapters/primary/web/components/ranking/RankingPage'
import type { ReportCardPageProps } from '../adapters/primary/web/components/reportCard/ReportCardPage'
import type { ProgramComparisonPageProps } from '../adapters/primary/web/components/programs/ProgramComparisonPage'

export type RankingPageComponent = ComponentType<RankingPageProps>
export type ReportCardPageComponent = ComponentType<ReportCardPageProps>
export type ProgramComparisonPageComponent = ComponentType<ProgramComparisonPageProps>
export type MethodologyPageComponent = ComponentType<{ onNavigate: (href: string) => void }>
export type SourcesPageComponent = ComponentType<{ onNavigate: (href: string) => void }>
export type MyCandidatePageComponent = ComponentType<{
  scenario: ExecutionScenario
  onNavigate: (href: string) => void
}>

export interface ProgramUseCasesModule {
  readonly EvaluateDomainPrograms: new (deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
  }) => EvaluateDomainPrograms
  readonly GetRanking: new (deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
    macro: MacroRepositoryPort
  }) => GetRanking
  readonly GetCandidateReportCard: new (deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
  }) => GetCandidateReportCard
  readonly ExportReportCardPdf: new (deps: {
    fileExport: FileExportPort
    loadBuildPdf: () => Promise<ReportCardPdfBuilder>
    pdfFontLoader: PdfFontLoaderPort
  }) => ExportReportCardPdf
}

export interface LazyViewLoaders {
  loadRankingPage: () => Promise<{ RankingPage: RankingPageComponent }>
  loadReportCardPage: () => Promise<{ ReportCardPage: ReportCardPageComponent }>
  loadReportCardPdf: () => Promise<{ buildReportCardPdf: ReportCardPdfBuilder }>
  loadProgramComparisonPage: () => Promise<{
    ProgramComparisonPage: ProgramComparisonPageComponent
  }>
  loadProgramRepository: () => Promise<{
    createStaticProgramRepository: () => ProgramRepositoryPort
  }>
  loadSourceRepository: () => Promise<{
    createStaticSourceRepository: () => SourceRepositoryPort
  }>
  loadProgramUseCases: () => Promise<ProgramUseCasesModule>
  loadMethodologyPage: () => Promise<{ MethodologyPage: MethodologyPageComponent }>
  loadSourcesPage: () => Promise<{ SourcesPage: SourcesPageComponent }>
  loadMethodologyContainer: () => Promise<{
    createMethodologyContainer: (base: AppContainer) => MethodologyContainer
  }>
  loadMyCandidatePage: () => Promise<{ MyCandidatePage: MyCandidatePageComponent }>
  loadMyCandidateContainer: () => Promise<{
    createMyCandidateContainer: (
      base: ProgramsContainer,
      proposals: ProposalRepositoryPort,
    ) => MyCandidateContainer
  }>
  loadProposalRepository: () => Promise<ProposalRepositoryPort>
}

interface LoadedState {
  RankingPage: RankingPageComponent | null
  ReportCardPage: ReportCardPageComponent | null
  ProgramComparisonPage: ProgramComparisonPageComponent | null
  MethodologyPage: MethodologyPageComponent | null
  SourcesPage: SourcesPageComponent | null
  MyCandidatePage: MyCandidatePageComponent | null
  myCandidateContainer: MyCandidateContainer | null
  methodologyContainer: MethodologyContainer | null
  programsContainer: ProgramsContainer | null
  contentContainer: ContentContainer | null
}

const DEFAULT_LOADERS: LazyViewLoaders = {
  loadRankingPage: () =>
    import('../adapters/primary/web/components/ranking/RankingPage'),
  loadReportCardPage: () =>
    import('../adapters/primary/web/components/reportCard/ReportCardPage'),
  loadReportCardPdf: () => import('../domain/programs/reportCardPdf'),
  loadProgramComparisonPage: () =>
    import('../adapters/primary/web/components/programs/ProgramComparisonPage'),
  loadProgramRepository: () =>
    import('../adapters/secondary/static/staticProgramRepository'),
  loadSourceRepository: () =>
    import('../adapters/secondary/static/staticSourceRepository'),
  loadProgramUseCases: () =>
    import('../application/use-cases/programs/programs'),
  loadMethodologyPage: () =>
    import('../adapters/primary/web/components/methodology/MethodologyPage'),
  loadSourcesPage: () =>
    import('../adapters/primary/web/components/methodology/SourcesPage'),
  loadMethodologyContainer: () => import('./methodology'),
  loadMyCandidatePage: () =>
    import('../adapters/primary/web/components/myCandidate/MyCandidatePage'),
  loadMyCandidateContainer: () => import('./myCandidate'),
  loadProposalRepository: async () => {
    const [http, factory] = await Promise.all([
      import('../adapters/secondary/http/httpProposalDictionary'),
      import('../adapters/secondary/static/proposalRepositoryFactory'),
    ])
    const index = await http.proposalDictionarySource.loadIndex()
    return factory.createProposalRepositoryFromIndex(index, (groupId) =>
      http.proposalDictionarySource.loadGroup(groupId),
    )
  },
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
    RankingPage: null,
    ReportCardPage: null,
    ProgramComparisonPage: null,
    MethodologyPage: null,
    SourcesPage: null,
    MyCandidatePage: null,
    myCandidateContainer: null,
    methodologyContainer: null,
    programsContainer: null,
    contentContainer: null,
  }

  const inFlight: Partial<Record<LazyViewName, Promise<void>>> = {}
  let methodologyContainerModulePromise:
    | Promise<{ createMethodologyContainer: (base: AppContainer) => MethodologyContainer }>
    | null = null
  let programsContainerPromise: Promise<ProgramsContainer> | null = null
  let contentContainerPromise: Promise<ContentContainer> | null = null
  let methodologyBasePromise: Promise<AppContainer> | null = null

  /** Base munie du dépôt de sources complet, réutilisée par la sous-composition Méthode/Sources. */
  function loadMethodologyBase(base: AppContainer): Promise<AppContainer> {
    if (!methodologyBasePromise) {
      methodologyBasePromise = loaders
        .loadSourceRepository()
        .then((mod) => ({
          ...base,
          repositories: { ...base.repositories, sources: mod.createStaticSourceRepository() },
        }))
        .finally(() => {
          methodologyBasePromise = null
        })
    }
    return methodologyBasePromise
  }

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

  function loadProgramsContainer(base: AppContainer): Promise<ProgramsContainer> {
    if (state.programsContainer) return Promise.resolve(state.programsContainer)
    if (!programsContainerPromise) {
      programsContainerPromise = loaders
        .loadProgramRepository()
        .then((mod) => {
          const container: ProgramsContainer = {
            ...base,
            repositories: {
              ...base.repositories,
              programs: mod.createStaticProgramRepository(),
            },
          }
          state.programsContainer = container
          return container
        })
        .finally(() => {
          programsContainerPromise = null
        })
    }
    return programsContainerPromise
  }

  function loadContentContainer(base: AppContainer): Promise<ContentContainer> {
    if (state.contentContainer) return Promise.resolve(state.contentContainer)
    if (!contentContainerPromise) {
      contentContainerPromise = Promise.all([
        loadProgramsContainer(base),
        loaders.loadSourceRepository(),
        loaders.loadProgramUseCases(),
      ])
        .then(([programsContainer, modSources, modUseCases]) => {
          const sources = modSources.createStaticSourceRepository()
          const programs = programsContainer.repositories.programs
          const candidates = base.repositories.candidates
          const macro = base.repositories.macro
          const container: ContentContainer = {
            ...programsContainer,
            repositories: { ...programsContainer.repositories, sources },
            evaluateDomainPrograms: new modUseCases.EvaluateDomainPrograms({
              candidates,
              programs,
            }),
            getRanking: new modUseCases.GetRanking({ candidates, programs, macro }),
            getCandidateReportCard: new modUseCases.GetCandidateReportCard({
              candidates,
              programs,
            }),
            exportReportCardPdf: new modUseCases.ExportReportCardPdf({
              fileExport: base.fileExport,
              loadBuildPdf: () =>
                loaders.loadReportCardPdf().then((m) => m.buildReportCardPdf),
              pdfFontLoader: base.pdfFontLoader,
            }),
          }
          base.buildPageMetadata.attachHeavy({ programs, sources })
          state.contentContainer = container
          return container
        })
        .finally(() => {
          contentContainerPromise = null
        })
    }
    return contentContainerPromise
  }

  async function preloadView(view: AppView, base: AppContainer): Promise<void> {
    if (view === 'mon-candidat') {
      if (state.MyCandidatePage && state.myCandidateContainer) return
      if (!inFlight['mon-candidat']) {
        inFlight['mon-candidat'] = Promise.all([
          loaders.loadMyCandidatePage(),
          loaders.loadMyCandidateContainer(),
          loaders.loadProposalRepository(),
          loadProgramsContainer(base),
        ])
          .then(([modPage, modComp, proposals, programsContainer]) => {
            state.MyCandidatePage = modPage.MyCandidatePage
            state.myCandidateContainer = modComp.createMyCandidateContainer(
              programsContainer,
              proposals,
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
          loadMethodologyBase(base),
        ])
          .then(([modPage, modComp, methodologyBase]) => {
            state.MethodologyPage = modPage.MethodologyPage
            if (modComp && !state.methodologyContainer) {
              state.methodologyContainer = modComp.createMethodologyContainer(methodologyBase)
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
          loadMethodologyBase(base),
        ])
          .then(([modPage, modComp, methodologyBase]) => {
            state.SourcesPage = modPage.SourcesPage
            if (modComp && !state.methodologyContainer) {
              state.methodologyContainer = modComp.createMethodologyContainer(methodologyBase)
            }
          })
          .finally(() => {
            delete inFlight.sources
          })
      }
      return inFlight.sources
    }

    if (view === 'classement') {
      if (state.RankingPage && state.contentContainer) return
      if (!inFlight.classement) {
        inFlight.classement = Promise.all([
          loaders.loadRankingPage(),
          loadContentContainer(base),
        ])
          .then(([modPage]) => {
            state.RankingPage = modPage.RankingPage
          })
          .finally(() => {
            delete inFlight.classement
          })
      }
      return inFlight.classement
    }

    if (view === 'programmes') {
      if (state.ProgramComparisonPage && state.contentContainer) return
      if (!inFlight.programmes) {
        inFlight.programmes = Promise.all([
          loaders.loadProgramComparisonPage(),
          loadContentContainer(base),
        ])
          .then(([modPage]) => {
            state.ProgramComparisonPage = modPage.ProgramComparisonPage
          })
          .finally(() => {
            delete inFlight.programmes
          })
      }
      return inFlight.programmes
    }

    if (view === 'appreciation') {
      if (state.ReportCardPage && state.contentContainer) return
      if (!inFlight.appreciation) {
        inFlight.appreciation = Promise.all([
          loaders.loadReportCardPage(),
          loadContentContainer(base),
        ])
          .then(([modPage]) => {
            state.ReportCardPage = modPage.ReportCardPage
          })
          .finally(() => {
            delete inFlight.appreciation
          })
      }
      return inFlight.appreciation
    }
  }

  function LazyRankingView(props: RankingPageProps) {
    const base = useAppContainer()
    const ready = Boolean(state.RankingPage && state.contentContainer)
    const { error, retry } = useLazyViewLoader(ready, 'classement', base, preloadView)

    if (error) return createElement(ErrorFallback, { message: error, onRetry: retry })
    if (!state.RankingPage || !state.contentContainer) return LoadingFallback()

    return createElement(ContentContainerProvider, {
      container: state.contentContainer,
      children: createElement(state.RankingPage, props),
    })
  }

  function LazyReportCardView(props: ReportCardPageProps) {
    const base = useAppContainer()
    const ready = Boolean(state.ReportCardPage && state.contentContainer)
    const { error, retry } = useLazyViewLoader(ready, 'appreciation', base, preloadView)

    if (error) return createElement(ErrorFallback, { message: error, onRetry: retry })
    if (!state.ReportCardPage || !state.contentContainer) return LoadingFallback()

    return createElement(ContentContainerProvider, {
      container: state.contentContainer,
      children: createElement(state.ReportCardPage, props),
    })
  }

  function LazyProgramComparisonView(props: ProgramComparisonPageProps) {
    const base = useAppContainer()
    const ready = Boolean(state.ProgramComparisonPage && state.contentContainer)
    const { error, retry } = useLazyViewLoader(ready, 'programmes', base, preloadView)

    if (error) return createElement(ErrorFallback, { message: error, onRetry: retry })
    if (!state.ProgramComparisonPage || !state.contentContainer) return LoadingFallback()

    return createElement(ContentContainerProvider, {
      container: state.contentContainer,
      children: createElement(state.ProgramComparisonPage, props),
    })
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
      RankingView: LazyRankingView,
      ReportCardView: LazyReportCardView,
      ProgramComparisonView: LazyProgramComparisonView,
      MethodologyView: LazyMethodologyView,
      SourcesView: LazySourcesView,
      MyCandidateView: LazyMyCandidateView,
    },
    preloadView,
  }
}
