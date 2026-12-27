/**
 * Racine de composition principale navigateur (légère).
 * N’importe jamais `createStaticProposalRepository` ni `proposalDictionary.json`.
 */
import type { AppContainer, WebLazyViews } from '../adapters/primary/web/context/AppContainerContext'
import type { AppView } from '../domain/navigation/navigationState'
import { createHttpRegistry } from '../adapters/secondary/http/httpRegistry'
import { createEnvSiteConfig } from '../adapters/secondary/config/envSiteConfig'
import { createDomFileExport } from '../adapters/secondary/browser/domFileExport'
import { createWindowHistory } from '../adapters/secondary/browser/windowHistory'
import { createDomDocumentMeta } from '../adapters/secondary/browser/domDocumentMeta'
import { createLocalStorageDomTheme } from '../adapters/secondary/browser/localStorageDomTheme'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramRepository } from '../adapters/secondary/static/staticProgramRepository'
import { createStaticSourceRepository } from '../adapters/secondary/static/staticSourceRepository'
import {
  ExportComparisonCsv,
  SimulateComparison,
} from '../application/use-cases/macroeconomics/macroeconomics'
import {
  BuildPageMetadata,
  ManageTheme,
  ResolveNavigation,
} from '../application/use-cases/navigation/navigation'
import {
  GetCandidateReportCard,
  GetRanking,
  EvaluateDomainPrograms,
} from '../application/use-cases/programs/programs'
import {
  CountAxisMeasures,
  QueryAxisMeasures,
  MeasureCoverage,
} from '../application/use-cases/registry/queryRegistry'
import { candidateEntries } from '../domain/registry/registry'
import { createLazyWebViews } from './lazyViews'

function buildBrowserContainer(lazyViews: WebLazyViews): AppContainer {
  const candidats = createStaticCandidateRepository()
  const macro = createStaticMacroRepository()
  const programmes = createStaticProgramRepository()
  const sources = createStaticSourceRepository()
  const configSite = createEnvSiteConfig(sources)
  const registre = createHttpRegistry({ base: '/', requestFn: (url) => fetch(url) })

  const simulerComparaison = new SimulateComparison({ candidates: candidats, macro })
  const exporterComparaisonCsv = new ExportComparisonCsv({
    candidates: candidats,
    macro,
    fileExport: createDomFileExport(),
  })
  const evaluerProgrammesDomaine = new EvaluateDomainPrograms({ candidates: candidats, programs: programmes })
  const consulterClassement = new GetRanking({ candidates: candidats, programs: programmes })
  const consulterBulletinCandidat = new GetCandidateReportCard({ candidates: candidats, programs: programmes })
  const consulterMesuresAxe = new QueryAxisMeasures({
    registry: registre,
    axesByCategory: programmes.getCategoriesById(),
  })
  const compterMesuresAxe = new CountAxisMeasures({ registry: registre })
  const mesurerCouverture = new MeasureCoverage({
    registry: registre,
    entries: (candidatId) =>
      candidateEntries(programmes.getThematicPrograms(), candidatId),
  })
  const resoudreNavigation = new ResolveNavigation({ candidates: candidats, programs: programmes, macro })
  const buildPageMetadata = new BuildPageMetadata({
    macro,
    candidates: candidats,
    programs: programmes,
    sources,
    siteConfig: configSite,
  })
  const gererTheme = new ManageTheme(createLocalStorageDomTheme())

  return {
    repositories: { candidates: candidats, macro, programs: programmes, sources },
    simulateComparison: simulerComparaison,
    exportComparisonCsv: exporterComparaisonCsv,
    evaluateDomainPrograms: evaluerProgrammesDomaine,
    getRanking: consulterClassement,
    getCandidateReportCard: consulterBulletinCandidat,
    queryAxisMeasures: consulterMesuresAxe,
    countAxisMeasures: compterMesuresAxe,
    measureCoverage: mesurerCouverture,
    resolveNavigation: resoudreNavigation,
    buildPageMetadata,
    manageTheme: gererTheme,
    history: createWindowHistory(),
    metaDocument: createDomDocumentMeta(),
    siteConfig: configSite,
    lazyViews,
  }
}

export function createBrowserContainer(): AppContainer {
  const { lazyViews } = createLazyWebViews()
  return buildBrowserContainer(lazyViews)
}

export function createBrowserApp(): {
  container: AppContainer
  preloadView: (view: AppView) => Promise<void>
} {
  const { lazyViews, preloadView } = createLazyWebViews()
  const container = buildBrowserContainer(lazyViews)
  return {
    container,
    preloadView: (view) => preloadView(view, container),
  }
}
