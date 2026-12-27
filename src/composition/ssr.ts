/** Racine de composition SSR complète (synchrone, pour `entry-server.tsx` et pré-rendu). */
import { createElement } from 'react'
import { MethodologyPage } from '../adapters/primary/web/components/methodology/MethodologyPage'
import { SourcesPage } from '../adapters/primary/web/components/methodology/SourcesPage'
import { MyCandidatePage } from '../adapters/primary/web/components/myCandidate/MyCandidatePage'
import {
  MethodologyContainerProvider,
  MyCandidateContainerProvider,
  type AppContainer,
  type MethodologyContainer,
  type MyCandidateContainer,
  type WebLazyViews,
} from '../adapters/primary/web/context/AppContainerContext'
import { createEnvSiteConfig } from '../adapters/secondary/config/envSiteConfig'
import { createNoopHistory } from '../adapters/secondary/browser/windowHistory'
import { createNoopDocumentMeta } from '../adapters/secondary/browser/domDocumentMeta'
import {
  createNoopFileExport,
  createNoopRegistry,
  createStaticLightTheme,
} from '../adapters/secondary/server/noopAdapters'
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
import { candidateEntries } from '../domain/registry/registry'
import { createMethodologyContainer } from './methodology'
import { createMyCandidateContainer } from './myCandidate'

function createSyncWebViews(containers: {
  readonly methodology: MethodologyContainer
  readonly myCandidate: MyCandidateContainer
}): WebLazyViews {
  return {
    MethodologyView: (props) =>
      createElement(MethodologyContainerProvider, {
        container: containers.methodology,
        children: createElement(MethodologyPage, props),
      }),
    SourcesView: (props) =>
      createElement(MethodologyContainerProvider, {
        container: containers.methodology,
        children: createElement(SourcesPage, props),
      }),
    MyCandidateView: (props) =>
      createElement(MyCandidateContainerProvider, {
        container: containers.myCandidate,
        children: createElement(MyCandidatePage, props),
      }),
  }
}

const SYNC_VIEWS_PLACEHOLDER: WebLazyViews = {
  MethodologyView: () => null,
  SourcesView: () => null,
  MyCandidateView: () => null,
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

  const registre = createNoopRegistry()
  const baseWithoutLazy = {
    repositories: { candidates: candidats, macro, programs: programmes, sources },
    simulateComparison: simulerComparaison,
    exportComparisonCsv: new ExportComparisonCsv({
      candidates: candidats,
      macro,
      fileExport: createNoopFileExport(),
    }),
    evaluateDomainPrograms: new EvaluateDomainPrograms({ candidates: candidats, programs: programmes }),
    getRanking: new GetRanking({ candidates: candidats, programs: programmes }),
    getCandidateReportCard: new GetCandidateReportCard({ candidates: candidats, programs: programmes }),
    queryAxisMeasures: new QueryAxisMeasures({
      registry: registre,
      axesByCategory: programmes.getCategoriesById(),
    }),
    countAxisMeasures: new CountAxisMeasures({ registry: registre }),
    measureCoverage: new MeasureCoverage({
      registry: registre,
      entries: (candidatId) =>
        candidateEntries(programmes.getThematicPrograms(), candidatId),
    }),
    resolveNavigation: resoudreNavigation,
    buildPageMetadata,
    manageTheme: new ManageTheme(createStaticLightTheme()),
    history: createNoopHistory(),
    metaDocument: createNoopDocumentMeta(),
    siteConfig: configSite,
  }

  const appBootstrap: AppContainer = {
    ...baseWithoutLazy,
    lazyViews: SYNC_VIEWS_PLACEHOLDER,
  }
  const conteneurMonCandidat = createMyCandidateContainer(
    appBootstrap,
    createStaticProposalRepository(),
  )
  const conteneurMethodologie = createMethodologyContainer(appBootstrap)
  const app: AppContainer = {
    ...baseWithoutLazy,
    lazyViews: createSyncWebViews({
      methodology: conteneurMethodologie,
      myCandidate: conteneurMonCandidat,
    }),
  }

  return {
    app,
    myCandidateContainer: conteneurMonCandidat,
    methodologyContainer: conteneurMethodologie,
    generateAiExports,
    siteConfig: configSite,
  }
}
