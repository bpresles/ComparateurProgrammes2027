/** Racine de composition SSR complète (synchrone, pour `entry-server.tsx` et pré-rendu). */
import { MethodologyPage } from '../adapters/primary/web/components/methodology/MethodologyPage'
import { SourcesPage } from '../adapters/primary/web/components/methodology/SourcesPage'
import { MyCandidatePage } from '../adapters/primary/web/components/myCandidate/MyCandidatePage'
import type { AppContainer } from '../adapters/primary/web/context/AppContainerContext'
import { createEnvSiteConfig } from '../adapters/secondary/browser/envSiteConfig'
import { createNoopHistory } from '../adapters/secondary/browser/windowHistory'
import { createNoopDocumentMeta } from '../adapters/secondary/browser/domDocumentMeta'
import { createLocalStorageDomTheme } from '../adapters/secondary/browser/localStorageDomTheme'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramRepository } from '../adapters/secondary/static/staticProgramRepository'
import { createStaticProposalRepository } from '../adapters/secondary/static/staticProposalRepository'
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
import { GenerateAiExports } from '../application/use-cases/publication/publication'
import {
  CountAxisMeasures,
  QueryAxisMeasures,
  MeasureCoverage,
} from '../application/use-cases/registry/queryRegistry'
import type { RegistrySourcePort } from '../application/ports/registry'
import { candidateEntries } from '../domain/registry/registry'
import { createMethodologyContainer } from './methodology'
import { createMyCandidateContainer } from './myCandidate'
import { registerSyncViews, WEB_LAZY_VIEWS } from './lazyViews'

const REGISTRE_NOOP: RegistrySourcePort = {
  readIndex: async () => ({}),
  readMeasures: async () => ({}),
}

const EXPORT_NOOP = {
  downloadText: () => {},
  downloadBlob: () => {},
}

export function createSsrContainer() {
  const candidats = createStaticCandidateRepository()
  const macro = createStaticMacroRepository()
  const programmes = createStaticProgramRepository()
  const sources = createStaticSourceRepository()
  const configSite = createEnvSiteConfig(sources)

  const simulerComparaison = new SimulateComparison({ candidates: candidats, macro })
  const resoudreNavigation = new ResolveNavigation({ candidates: candidats, programs: programmes, macro })
  const buildPageMetadata = new BuildPageMetadata({
    macro,
    candidates: candidats,
    programs: programmes,
    sources,
    siteConfig: configSite,
  })
  const generateAiExports = new GenerateAiExports({
    macro,
    candidates: candidats,
    programs: programmes,
    sources,
    simulate: simulerComparaison,
    siteConfig: configSite,
  })

  const app: AppContainer = {
    repositories: { candidates: candidats, macro, programs: programmes, sources },
    simulateComparison: simulerComparaison,
    exportComparisonCsv: new ExportComparisonCsv({
      candidates: candidats,
      macro,
      fileExport: EXPORT_NOOP,
    }),
    evaluateDomainPrograms: new EvaluateDomainPrograms({ candidates: candidats, programs: programmes }),
    getRanking: new GetRanking({ candidates: candidats, programs: programmes }),
    getCandidateReportCard: new GetCandidateReportCard({ candidates: candidats, programs: programmes }),
    queryAxisMeasures: new QueryAxisMeasures({
      registry: REGISTRE_NOOP,
      axesByCategory: programmes.getCategoriesById(),
    }),
    countAxisMeasures: new CountAxisMeasures({ registry: REGISTRE_NOOP }),
    measureCoverage: new MeasureCoverage({
      registry: REGISTRE_NOOP,
      entries: (candidatId) =>
        candidateEntries(programmes.getThematicPrograms(), candidatId),
    }),
    resolveNavigation: resoudreNavigation,
    buildPageMetadata,
    manageTheme: new ManageTheme(createLocalStorageDomTheme()),
    history: createNoopHistory(),
    metaDocument: createNoopDocumentMeta(),
    siteConfig: configSite,
    lazyViews: WEB_LAZY_VIEWS,
  }

  const conteneurMonCandidat = createMyCandidateContainer(app, createStaticProposalRepository())
  const conteneurMethodologie = createMethodologyContainer(app)
  registerSyncViews({
    MethodologyPage,
    SourcesPage,
    MyCandidatePage,
    myCandidateContainer: conteneurMonCandidat,
    methodologyContainer: conteneurMethodologie,
  })

  return {
    app,
    myCandidateContainer: conteneurMonCandidat,
    methodologyContainer: conteneurMethodologie,
    generateAiExports,
    siteConfig: configSite,
  }
}
