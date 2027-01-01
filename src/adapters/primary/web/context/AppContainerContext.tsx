/**
 * Contrats de conteneurs injectés dans l’interface React via Context.
 * Zéro import vers `src/composition/` ou `src/adapters/secondary/`.
 */
import { createContext, useContext, type ComponentType, type ReactNode } from 'react'
import type {
  BrowserHistoryPort,
  DocumentMetaPort,
  MyCandidateDraftStoragePort,
  ThemePort,
} from '../../../../application/ports/browser'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramCatalogRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
  SourceSummaryRepositoryPort,
  TaxRepositoryPort,
} from '../../../../application/ports/repositories'
import type { SiteConfigPort } from '../../../../application/ports/system'
import type { FileExportPort, PdfFontLoaderPort } from '../../../../application/ports/sharing'
import type {
  ExportComparisonCsv,
  SimulateComparison,
} from '../../../../application/use-cases/macroeconomics/macroeconomics'
import type {
  ComputeMyCandidateResult,
  DiagnoseHousehold,
  GenerateSocietyDraw,
  ShareAnonymousPodium,
} from '../../../../application/use-cases/myCandidate/myCandidate'
import type {
  BuildPageMetadata,
  ResolveNavigation,
} from '../../../../application/use-cases/navigation/navigation'
import type {
  GetCandidateReportCard,
  ExportReportCardPdf,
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
import type { RankingPageProps } from '../components/ranking/RankingPage'
import type { ReportCardPageProps } from '../components/reportCard/ReportCardPage'
import type { ProgramComparisonPageProps } from '../components/programs/ProgramComparisonPage'

export interface MyCandidateContainer {
  readonly diagnoseHousehold: DiagnoseHousehold
  readonly generateSocietyDraw: GenerateSocietyDraw
  readonly computeMyCandidateResult: ComputeMyCandidateResult
  readonly draftStorage: MyCandidateDraftStoragePort
  readonly shareAnonymousPodium: ShareAnonymousPodium
}

export interface MethodologyContainer {
  readonly getMethodology: GetMethodology
  readonly getSourceRegistry: GetSourceRegistry
}

export interface WebLazyViews {
  readonly RankingView: ComponentType<RankingPageProps>
  readonly ReportCardView: ComponentType<ReportCardPageProps>
  readonly ProgramComparisonView: ComponentType<ProgramComparisonPageProps>
  readonly MethodologyView: ComponentType<{ onNavigate: (href: string) => void }>
  readonly SourcesView: ComponentType<{ onNavigate: (href: string) => void }>
  readonly MyCandidateView: ComponentType<{
    scenario: ExecutionScenario
    onNavigate: (href: string) => void
  }>
}

export interface WebRepositories {
  readonly candidates: CandidateRepositoryPort
  readonly macro: MacroRepositoryPort
  readonly programs: ProgramCatalogRepositoryPort
  readonly sources: SourceSummaryRepositoryPort
  readonly taxation: TaxRepositoryPort
}

export interface FullProgramsRepositories extends WebRepositories {
  readonly programs: ProgramRepositoryPort
}

export interface ContentRepositories extends FullProgramsRepositories {
  readonly sources: SourceRepositoryPort
}

export interface AppContainer {
  readonly repositories: WebRepositories
  readonly simulateComparison: SimulateComparison
  readonly exportComparisonCsv: ExportComparisonCsv
  readonly queryAxisMeasures: QueryAxisMeasures
  readonly countAxisMeasures: CountAxisMeasures
  readonly measureCoverage: MeasureCoverage
  readonly resolveNavigation: ResolveNavigation
  readonly buildPageMetadata: BuildPageMetadata
  readonly theme: ThemePort
  readonly history: BrowserHistoryPort
  readonly metaDocument: DocumentMetaPort
  readonly siteConfig: SiteConfigPort
  readonly fileExport: FileExportPort
  readonly pdfFontLoader: PdfFontLoaderPort
  readonly lazyViews: WebLazyViews
}

/** Conteneur complet pour les routes qui manipulent les programmes thématiques. */
export interface ProgramsContainer extends Omit<AppContainer, 'repositories'> {
  readonly repositories: FullProgramsRepositories
}

/** Conteneur complet pour les routes classement/programmes/bulletins (+ sources complètes). */
export interface ContentContainer extends Omit<ProgramsContainer, 'repositories'> {
  readonly repositories: ContentRepositories
  readonly evaluateDomainPrograms: EvaluateDomainPrograms
  readonly getRanking: GetRanking
  readonly getCandidateReportCard: GetCandidateReportCard
  readonly exportReportCardPdf: ExportReportCardPdf
}

const AppContainerContext = createContext<AppContainer | null>(null)
const ContentContainerContext = createContext<ContentContainer | null>(null)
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

export function ContentContainerProvider({
  container,
  children,
}: {
  container: ContentContainer
  children: ReactNode
}) {
  return (
    <AppContainerContext.Provider value={container}>
      <ContentContainerContext.Provider value={container}>
        {children}
      </ContentContainerContext.Provider>
    </AppContainerContext.Provider>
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

export function useContentContainer(): ContentContainer {
  const ctx = useContext(ContentContainerContext)
  if (!ctx) {
    throw new Error('useContentContainer doit être utilisé à l’intérieur de <ContentContainerProvider>.')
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
