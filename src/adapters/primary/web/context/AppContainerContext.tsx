/**
 * Contrats de conteneurs injectés dans l’interface React via Context.
 * Zéro import vers `src/composition/` ou `src/adapters/secondary/`.
 */
import { createContext, useContext, type ComponentType, type ReactNode } from 'react'
import type { BrowserHistoryPort, DocumentMetaPort } from '../../../../application/ports/browser'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
} from '../../../../application/ports/repositories'
import type { SiteConfigPort } from '../../../../application/ports/system'
import type {
  ExportComparisonCsv,
  SimulateComparison,
} from '../../../../application/use-cases/macroeconomics/macroeconomics'
import type {
  ComputeMyCandidateResult,
  DiagnoseHousehold,
  GenerateSocietyDraw,
  ManageMyCandidateDraft,
  ShareAnonymousPodium,
} from '../../../../application/use-cases/myCandidate/myCandidate'
import type {
  BuildPageMetadata,
  ManageTheme,
  ResolveNavigation,
} from '../../../../application/use-cases/navigation/navigation'
import type {
  GetCandidateReportCard,
  GetRanking,
  GetMethodology,
  GetSourceRegistry,
  EvaluateDomainPrograms,
} from '../../../../application/use-cases/programs/programs'
import type {
  CountAxisMeasures,
  QueryAxisMeasures,
  MeasureCoverage,
} from '../../../../application/use-cases/registry/queryRegistry'
import type { ExecutionScenario } from '../../../../domain/shared/types'

export interface MyCandidateContainer {
  readonly diagnoseHousehold: DiagnoseHousehold
  readonly generateSocietyDraw: GenerateSocietyDraw
  readonly computeMyCandidateResult: ComputeMyCandidateResult
  readonly manageDraft: ManageMyCandidateDraft
  readonly shareAnonymousPodium: ShareAnonymousPodium
}

export interface MethodologyContainer {
  readonly getMethodology: GetMethodology
  readonly getSourceRegistry: GetSourceRegistry
}

export interface WebLazyViews {
  readonly MethodologyView: ComponentType<{ onNavigate: (href: string) => void }>
  readonly SourcesView: ComponentType<{ onNavigate: (href: string) => void }>
  readonly MyCandidateView: ComponentType<{
    scenario: ExecutionScenario
    onNavigate: (href: string) => void
  }>
}

export interface AppContainer {
  readonly repositories: {
    readonly candidates: CandidateRepositoryPort
    readonly macro: MacroRepositoryPort
    readonly programs: ProgramRepositoryPort
    readonly sources: SourceRepositoryPort
  }
  readonly simulateComparison: SimulateComparison
  readonly exportComparisonCsv: ExportComparisonCsv
  readonly evaluateDomainPrograms: EvaluateDomainPrograms
  readonly getRanking: GetRanking
  readonly getCandidateReportCard: GetCandidateReportCard
  readonly queryAxisMeasures: QueryAxisMeasures
  readonly countAxisMeasures: CountAxisMeasures
  readonly measureCoverage: MeasureCoverage
  readonly resolveNavigation: ResolveNavigation
  readonly buildPageMetadata: BuildPageMetadata
  readonly manageTheme: ManageTheme
  readonly history: BrowserHistoryPort
  readonly metaDocument: DocumentMetaPort
  readonly siteConfig: SiteConfigPort
  readonly lazyViews: WebLazyViews
}

const AppContainerContext = createContext<AppContainer | null>(null)
const MyCandidateContainerContext = createContext<MyCandidateContainer | null>(null)
const MethodologyContainerContext = createContext<MethodologyContainer | null>(null)

export function AppContainerProvider({
  container,
  children,
}: {
  container: AppContainer
  children: ReactNode
}) {
  return (
    <AppContainerContext.Provider value={container}>{children}</AppContainerContext.Provider>
  )
}

export function MyCandidateContainerProvider({
  container,
  children,
}: {
  container: MyCandidateContainer
  children: ReactNode
}) {
  return (
    <MyCandidateContainerContext.Provider value={container}>
      {children}
    </MyCandidateContainerContext.Provider>
  )
}

export function MethodologyContainerProvider({
  container,
  children,
}: {
  container: MethodologyContainer
  children: ReactNode
}) {
  return (
    <MethodologyContainerContext.Provider value={container}>
      {children}
    </MethodologyContainerContext.Provider>
  )
}

export function useAppContainer(): AppContainer {
  const ctx = useContext(AppContainerContext)
  if (!ctx) {
    throw new Error('useAppContainer doit être utilisé à l’intérieur de <AppContainerProvider>.')
  }
  return ctx
}

export function useMyCandidateContainer(): MyCandidateContainer {
  const ctx = useContext(MyCandidateContainerContext)
  if (!ctx) {
    throw new Error(
      'useMyCandidateContainer doit être utilisé à l’intérieur de <MyCandidateContainerProvider>.',
    )
  }
  return ctx
}

export function useMethodologyContainer(): MethodologyContainer {
  const ctx = useContext(MethodologyContainerContext)
  if (!ctx) {
    throw new Error(
      'useMethodologyContainer doit être utilisé à l’intérieur de <MethodologyContainerProvider>.',
    )
  }
  return ctx
}
