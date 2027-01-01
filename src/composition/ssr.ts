/** Racine de composition SSR complète (synchrone, pour `entry-server.tsx` et pré-rendu). */
import { createElement } from 'react'
import { RankingPage } from '../adapters/primary/web/components/ranking/RankingPage'
import { ReportCardPage } from '../adapters/primary/web/components/reportCard/ReportCardPage'
import { ProgramComparisonPage } from '../adapters/primary/web/components/programs/ProgramComparisonPage'
import { MethodologyPage } from '../adapters/primary/web/components/methodology/MethodologyPage'
import { SourcesPage } from '../adapters/primary/web/components/methodology/SourcesPage'
import { MyCandidatePage } from '../adapters/primary/web/components/myCandidate/MyCandidatePage'
import {
  MethodologyContainerProvider,
  MyCandidateContainerProvider,
  type ContentContainer,
  type MethodologyContainer,
  type MyCandidateContainer,
  type WebLazyViews,
} from '../adapters/primary/web/context/AppContainerContext'
import { createEnvSiteConfig } from '../adapters/secondary/config/envSiteConfig'
import { createNoopHistory } from '../adapters/secondary/browser/windowHistory'
import { createNoopDocumentMeta } from '../adapters/secondary/browser/domDocumentMeta'
import {
  createNoopFileExport,
  createNoopPdfFontLoader,
  createNoopRegistry,
  createStaticLightTheme,
} from '../adapters/secondary/server/noopAdapters'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramRepository } from '../adapters/secondary/static/staticProgramRepository'
import { createStaticProposalRepository } from '../adapters/secondary/static/staticProposalRepository'
import { createStaticSectoralPrecedentsRepository } from '../adapters/secondary/static/staticSectoralPrecedentsRepository'
import { createStaticSourceRepository } from '../adapters/secondary/static/staticSourceRepository'
import { createStaticTaxRepository } from '../adapters/secondary/static/staticTaxRepository'
import { GenerateAiExports } from '../application/use-cases/publication/publication'
import { candidateEntries } from '../domain/registry/registry'
import {
  createContentContainer,
  createMethodologyContainer,
  createMyCandidateContainer,
} from './container'

function createSyncWebViews(containers: {
  readonly methodology: MethodologyContainer
  readonly myCandidate: MyCandidateContainer
}): WebLazyViews {
  return {
    RankingView: (props) => createElement(RankingPage, props),
    ReportCardView: (props) => createElement(ReportCardPage, props),
    ProgramComparisonView: (props) => createElement(ProgramComparisonPage, props),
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
  RankingView: () => null,
  ReportCardView: () => null,
  ProgramComparisonView: () => null,
  MethodologyView: () => null,
  SourcesView: () => null,
  MyCandidateView: () => null,
}

export function createSsrContainer() {
  const candidats = createStaticCandidateRepository()
  const macro = createStaticMacroRepository()
  const programmes = createStaticProgramRepository()
  const sources = createStaticSourceRepository()
  const fiscalite = createStaticTaxRepository()
  const configSite = createEnvSiteConfig(sources)

  const base = createContentContainer(
    {
      candidates: candidats,
      macro,
      catalog: programmes,
      fullPrograms: programmes,
      sources,
      taxation: fiscalite,
      siteConfig: configSite,
      registry: createNoopRegistry(),
      theme: createStaticLightTheme(),
      history: createNoopHistory(),
      metaDocument: createNoopDocumentMeta(),
      fileExport: createNoopFileExport(),
      pdfFontLoader: createNoopPdfFontLoader(),
      lazyViews: SYNC_VIEWS_PLACEHOLDER,
    },
    {
      coverageEntries: (candidatId) => candidateEntries(programmes.getThematicPrograms(), candidatId),
      heavy: { programs: programmes, sources },
    },
  )

  const generateAiExports = new GenerateAiExports({
    macro,
    candidates: candidats,
    programs: programmes,
    sources,
    simulate: base.simulateComparison,
    siteConfig: configSite,
  })

  const conteneurMonCandidat = createMyCandidateContainer(base, {
    proposals: createStaticProposalRepository(),
    entropy: { generateUint32Seed: () => 1 },
    fileExport: createNoopFileExport(),
    clipboard: {
      copyText: async () => false,
      copyImage: async () => false,
    },
    cardRenderer: { generatePng: async () => null },
    socialShare: {
      openExternalUrl: () => {},
      isMobile: () => false,
      shareNativeFile: async () => 'unsupported',
    },
    draftStorage: {
      readClientSnapshot: () => null,
      readServerSnapshot: () => null,
      load: () => null,
      save: () => {},
      clear: () => {},
      subscribe: () => () => {},
    },
  })

  const conteneurMethodologie = createMethodologyContainer(
    base,
    createStaticSectoralPrecedentsRepository(),
  )

  const app: ContentContainer = {
    ...base,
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
