/**
 * Fabrique commune de conteneur applicatif, indépendante du runtime.
 * Tous les adaptateurs variables (repositories, registre, thème, historique, méta DOM,
 * config site, vues paresseuses, export) sont injectés en paramètres : cette fabrique
 * n’importe aucun module navigateur ou Node et est partagée entre `browser.ts`,
 * `ssr.ts` et `testHelper.ts`.
 */
import type {
  AppContainer,
  ContentContainer,
  MethodologyContainer,
  MyCandidateContainer,
  ProgramsContainer,
  WebLazyViews,
  WebRepositories,
} from '../adapters/primary/web/context/AppContainerContext'
import type {
  BrowserHistoryPort,
  DocumentMetaPort,
  MyCandidateDraftStoragePort,
  ThemePort,
} from '../application/ports/browser'
import type { RegistrySourcePort } from '../application/ports/registry'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramCatalogRepositoryPort,
  ProgramRepositoryPort,
  ProposalRepositoryPort,
  SectoralPrecedentsRepositoryPort,
  SourceRepositoryPort,
  SourceSummaryRepositoryPort,
  TaxRepositoryPort,
} from '../application/ports/repositories'
import type {
  ClipboardPort,
  ClientCardImageRendererPort,
  FileExportPort,
  SocialSharePort,
} from '../application/ports/sharing'
import type { EntropyGeneratorPort, SiteConfigPort } from '../application/ports/system'
import {
  ExportComparisonCsv,
  SimulateComparison,
} from '../application/use-cases/macroeconomics/macroeconomics'
import {
  BuildPageMetadata,
  ResolveNavigation,
} from '../application/use-cases/navigation/navigation'
import {
  ComputeMyCandidateResult,
  DiagnoseHousehold,
  GenerateSocietyDraw,
  ShareAnonymousPodium,
} from '../application/use-cases/myCandidate/myCandidate'
import {
  EvaluateDomainPrograms,
  GetCandidateReportCard,
  GetMethodology,
  GetRanking,
  GetSourceRegistry,
} from '../application/use-cases/programs/programs'
import {
  CountAxisMeasures,
  MeasureCoverage,
  QueryAxisMeasures,
} from '../application/use-cases/registry/queryRegistry'
import { createDistributionModule } from '../domain/macroeconomics/distribution'
import { createMacroEngine } from '../domain/macroeconomics/engine'
import type { SeedsByDomain } from '../domain/myCandidate/societyChoices'
import type { ProgramCategoryId } from '../domain/programs/types'
import type { CandidateId } from '../domain/shared/types'

export interface CoverageEntry {
  readonly axisId: string
  readonly precisionLevel: 'mesure-concrete' | 'orientation' | 'chiffre-calendrier' | 'non-precise'
}

export interface ContainerAdapters {
  readonly candidates: CandidateRepositoryPort
  readonly macro: MacroRepositoryPort
  /** Catalogue des catégories/axes (disponible côté navigateur léger comme côté SSR). */
  readonly catalog: ProgramCatalogRepositoryPort
  /** Dépôt des sources (résumé léger côté navigateur, complet côté SSR). */
  readonly sources: SourceSummaryRepositoryPort
  readonly taxation: TaxRepositoryPort
  readonly siteConfig: SiteConfigPort
  readonly registry: RegistrySourcePort
  readonly theme: ThemePort
  readonly history: BrowserHistoryPort
  readonly metaDocument: DocumentMetaPort
  readonly fileExport: FileExportPort
  readonly lazyViews: WebLazyViews
}

export interface FullContainerAdapters extends ContainerAdapters {
  readonly sources: SourceRepositoryPort
  readonly fullPrograms: ProgramRepositoryPort
}

export interface ContainerOptions {
  /** Couverture des mesures par candidat injectée par le runtime. */
  readonly coverageEntries: (candidateId: CandidateId) => readonly CoverageEntry[]
  /** Branche le contexte complet dès la construction (SSR). */
  readonly heavy?: { readonly programs: ProgramRepositoryPort; readonly sources: SourceRepositoryPort }
}

interface CommonCore<TSources extends SourceSummaryRepositoryPort = SourceSummaryRepositoryPort> {
  readonly repositories: Omit<WebRepositories, 'sources'> & { readonly sources: TSources }
  readonly simulateComparison: SimulateComparison
  readonly exportComparisonCsv: ExportComparisonCsv
  readonly queryAxisMeasures: QueryAxisMeasures
  readonly countAxisMeasures: CountAxisMeasures
  readonly measureCoverage: MeasureCoverage
  readonly resolveNavigation: ResolveNavigation
  readonly buildPageMetadata: BuildPageMetadata
}

function buildCommonCore<TSources extends SourceSummaryRepositoryPort>(
  adapters: ContainerAdapters & { readonly sources: TSources },
  options: ContainerOptions,
): CommonCore<TSources> {
  const macroContext = adapters.macro.getMacroContext()
  const distribution = createDistributionModule(macroContext.distributionCalibration)
  const engine = createMacroEngine(macroContext, distribution)
  const programSource = adapters.catalog

  return {
    repositories: {
      candidates: adapters.candidates,
      macro: adapters.macro,
      programs: programSource,
      sources: adapters.sources,
      taxation: adapters.taxation,
    },
    simulateComparison: new SimulateComparison({
      candidates: adapters.candidates,
      macro: adapters.macro,
      distribution,
      engine,
    }),
    exportComparisonCsv: new ExportComparisonCsv({
      candidates: adapters.candidates,
      macro: adapters.macro,
      fileExport: adapters.fileExport,
    }),
    queryAxisMeasures: new QueryAxisMeasures({
      registry: adapters.registry,
      axesByCategory: adapters.catalog.getCategoriesById(),
    }),
    countAxisMeasures: new CountAxisMeasures({ registry: adapters.registry }),
    measureCoverage: new MeasureCoverage({
      registry: adapters.registry,
      entries: options.coverageEntries,
    }),
    resolveNavigation: new ResolveNavigation({
      candidates: adapters.candidates,
      programs: adapters.catalog,
      macro: adapters.macro,
    }),
    buildPageMetadata: new BuildPageMetadata({
      macro: adapters.macro,
      candidates: adapters.candidates,
      programs: adapters.catalog,
      sources: adapters.sources,
      siteConfig: adapters.siteConfig,
      ...(options.heavy ? { heavy: options.heavy } : {}),
    }),
  }
}

function buildAppShell(adapters: ContainerAdapters, core: CommonCore): Omit<AppContainer, 'repositories' | 'lazyViews'> {
  return {
    simulateComparison: core.simulateComparison,
    exportComparisonCsv: core.exportComparisonCsv,
    queryAxisMeasures: core.queryAxisMeasures,
    countAxisMeasures: core.countAxisMeasures,
    measureCoverage: core.measureCoverage,
    resolveNavigation: core.resolveNavigation,
    buildPageMetadata: core.buildPageMetadata,
    theme: adapters.theme,
    history: adapters.history,
    metaDocument: adapters.metaDocument,
    siteConfig: adapters.siteConfig,
  }
}

/** Conteneur principal (navigation, comparateur, métadonnées), sans programmes complets. */
export function createAppContainer(
  adapters: ContainerAdapters,
  options: ContainerOptions,
): AppContainer {
  const core = buildCommonCore(adapters, options)
  return {
    ...buildAppShell(adapters, core),
    repositories: core.repositories,
    lazyViews: adapters.lazyViews,
  }
}

/** Conteneur complet synchrone : programmes et sources complets + cas d’usage associés. */
export function createContentContainer(
  adapters: FullContainerAdapters,
  options: ContainerOptions,
): ContentContainer {
  const core = buildCommonCore(adapters, options)
  const fullRepositories: ContentContainer['repositories'] = {
    ...core.repositories,
    programs: adapters.fullPrograms,
    sources: adapters.sources,
  }
  const programsContainer: ProgramsContainer = {
    ...buildAppShell(adapters, core),
    repositories: fullRepositories,
    lazyViews: adapters.lazyViews,
  }
  return {
    ...programsContainer,
    repositories: fullRepositories,
    evaluateDomainPrograms: new EvaluateDomainPrograms({
      candidates: adapters.candidates,
      programs: adapters.fullPrograms,
    }),
    getRanking: new GetRanking({
      candidates: adapters.candidates,
      programs: adapters.fullPrograms,
    }),
    getCandidateReportCard: new GetCandidateReportCard({
      candidates: adapters.candidates,
      programs: adapters.fullPrograms,
    }),
  }
}

export interface MethodologyContainerBase {
  readonly repositories: {
    readonly candidates: CandidateRepositoryPort
    readonly macro: MacroRepositoryPort
    readonly programs: ProgramCatalogRepositoryPort & SectoralPrecedentsRepositoryPort
    readonly sources: SourceRepositoryPort
  }
  readonly simulateComparison: SimulateComparison
}

/** Sous-composition Méthode/Sources réutilisant le dépôt de sources du conteneur de base. */
export function createMethodologyContainer(
  base: MethodologyContainerBase,
  sectoralPrecedents: SectoralPrecedentsRepositoryPort,
): MethodologyContainer {
  const getSourceRegistry = new GetSourceRegistry({
    sources: base.repositories.sources,
    candidates: base.repositories.candidates,
  })
  return {
    getMethodology: new GetMethodology({
      macro: base.repositories.macro,
      programs: {
        ...base.repositories.programs,
        ...sectoralPrecedents,
      },
      candidates: base.repositories.candidates,
      sourceRegistry: getSourceRegistry,
      distribution: base.simulateComparison.distribution,
      engine: base.simulateComparison.engine,
    }),
    getSourceRegistry,
  }
}

export interface MyCandidateAdapters {
  readonly proposals: ProposalRepositoryPort
  readonly entropy: EntropyGeneratorPort
  readonly fileExport: FileExportPort
  readonly clipboard: ClipboardPort
  readonly cardRenderer: ClientCardImageRendererPort
  readonly socialShare: SocialSharePort
  /** Persistance du brouillon, fournie directement ou construite à partir des cas d’usage. */
  readonly draftStorage:
    | MyCandidateDraftStoragePort
    | ((useCases: {
        readonly arePrioritiesComplete: (priorities: readonly ProgramCategoryId[]) => boolean
        readonly proposalIdsForDraw: (
          seed: number,
          seedsByDomain: SeedsByDomain,
        ) => ReadonlySet<string>
      }) => MyCandidateDraftStoragePort)
}

/** Sous-composition « Mon candidat » partagée, tous adaptateurs injectés. */
export function createMyCandidateContainer(
  base: ProgramsContainer & { readonly siteConfig: SiteConfigPort },
  adapters: MyCandidateAdapters,
): MyCandidateContainer {
  const diagnostiquerFoyer = new DiagnoseHousehold({
    taxation: base.repositories.taxation,
    candidates: base.repositories.candidates,
    macro: base.repositories.macro,
  })
  const genererTirageSociete = new GenerateSocietyDraw({
    proposals: adapters.proposals,
    programs: base.repositories.programs,
    entropy: adapters.entropy,
  })
  const calculerResultatMonCandidat = new ComputeMyCandidateResult({
    macro: base.repositories.macro,
    candidates: base.repositories.candidates,
    programs: base.repositories.programs,
    taxation: base.repositories.taxation,
    proposals: adapters.proposals,
    simulate: base.simulateComparison,
    societyDraw: genererTirageSociete,
  })
  const partagerPodiumAnonyme = new ShareAnonymousPodium({
    clipboard: adapters.clipboard,
    cardRenderer: adapters.cardRenderer,
    fileExport: adapters.fileExport,
    socialShare: adapters.socialShare,
    siteConfig: base.siteConfig,
    programs: base.repositories.programs,
  })
  const draftStorage =
    typeof adapters.draftStorage === 'function'
      ? adapters.draftStorage({
          arePrioritiesComplete: (priorities) =>
            calculerResultatMonCandidat.arePrioritiesComplete(priorities),
          proposalIdsForDraw: (seed, seedsByDomain) =>
            genererTirageSociete.proposalIdsForDraw(seed, seedsByDomain),
        })
      : adapters.draftStorage
  return {
    diagnoseHousehold: diagnostiquerFoyer,
    generateSocietyDraw: genererTirageSociete,
    computeMyCandidateResult: calculerResultatMonCandidat,
    draftStorage,
    shareAnonymousPodium: partagerPodiumAnonyme,
  }
}
