/**
 * Fabrique légère du conteneur principal applicatif (sans programmes ni sources complets).
 * Partagée entre `browser.ts` (bundle initial léger) et `container.ts` (conteneur complet SSR/lazy).
 */
import type {
  AppContainer,
  WebLazyViews,
  WebRepositories,
} from '../adapters/primary/web/context/AppContainerContext'
import type {
  BrowserHistoryPort,
  DocumentMetaPort,
  ThemePort,
} from '../application/ports/browser'
import type { RegistrySourcePort } from '../application/ports/registry'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramCatalogRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
  SourceSummaryRepositoryPort,
  TaxRepositoryPort,
} from '../application/ports/repositories'
import type { FileExportPort, PdfFontLoaderPort } from '../application/ports/sharing'
import type { SiteConfigPort } from '../application/ports/system'
import {
  ExportComparisonCsv,
  SimulateComparison,
} from '../application/use-cases/macroeconomics/macroeconomics'
import {
  BuildPageMetadata,
  ResolveNavigation,
} from '../application/use-cases/navigation/navigation'
import {
  CountAxisMeasures,
  MeasureCoverage,
  QueryAxisMeasures,
} from '../application/use-cases/registry/queryRegistry'
import { createDistributionModule } from '../domain/macroeconomics/distribution'
import { createMacroEngine } from '../domain/macroeconomics/engine'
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
  readonly pdfFontLoader: PdfFontLoaderPort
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

export interface CommonCore<TSources extends SourceSummaryRepositoryPort = SourceSummaryRepositoryPort> {
  readonly repositories: Omit<WebRepositories, 'sources'> & { readonly sources: TSources }
  readonly simulateComparison: SimulateComparison
  readonly exportComparisonCsv: ExportComparisonCsv
  readonly queryAxisMeasures: QueryAxisMeasures
  readonly countAxisMeasures: CountAxisMeasures
  readonly measureCoverage: MeasureCoverage
  readonly resolveNavigation: ResolveNavigation
  readonly buildPageMetadata: BuildPageMetadata
}

export function buildCommonCore<TSources extends SourceSummaryRepositoryPort>(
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

export function buildAppShell(
  adapters: ContainerAdapters,
  core: CommonCore,
): Omit<AppContainer, 'repositories' | 'lazyViews'> {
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
    fileExport: adapters.fileExport,
    pdfFontLoader: adapters.pdfFontLoader,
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
