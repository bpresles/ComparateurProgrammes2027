/**
 * Racine de composition principale navigateur (légère).
 * N’importe jamais `createStaticProposalRepository`, `createStaticProgramRepository`
 * ni `proposalDictionary.json` : le dépôt complet des programmes et des sources est
 * chargé paresseusement par `lazyViews`.
 */
import type {
  AppContainer,
  WebLazyViews,
} from '../adapters/primary/web/context/AppContainerContext'
import type { AppView } from '../domain/navigation/navigationState'
import { createHttpRegistry } from '../adapters/secondary/http/httpRegistry'
import { createEnvSiteConfig } from '../adapters/secondary/config/envSiteConfig'
import { createDomFileExport } from '../adapters/secondary/browser/domFileExport'
import { createHttpPdfFontLoader } from '../adapters/secondary/browser/httpPdfFontLoader'
import { createWindowHistory } from '../adapters/secondary/browser/windowHistory'
import { createDomDocumentMeta } from '../adapters/secondary/browser/domDocumentMeta'
import { createLocalStorageDomTheme } from '../adapters/secondary/browser/localStorageDomTheme'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramCatalogRepository } from '../adapters/secondary/static/staticProgramCatalogRepository'
import { createStaticSourceSummaryRepository } from '../adapters/secondary/static/staticSourceSummaryRepository'
import { createStaticTaxRepository } from '../adapters/secondary/static/staticTaxRepository'
import { DOCUMENTED_AXIS_IDS_BY_CANDIDATE } from '../adapters/secondary/static/data/coverageEntries'
import { createAppContainer } from './appContainer'
import { createLazyWebViews } from './lazyViews'

function buildBrowserContainer(lazyViews: WebLazyViews): AppContainer {
  const candidats = createStaticCandidateRepository()
  const macro = createStaticMacroRepository()
  const programmes = createStaticProgramCatalogRepository()
  const sources = createStaticSourceSummaryRepository()
  const fiscalite = createStaticTaxRepository()

  return createAppContainer(
    {
      candidates: candidats,
      macro,
      catalog: programmes,
      sources,
      taxation: fiscalite,
      siteConfig: createEnvSiteConfig(sources),
      registry: createHttpRegistry({ base: '/', requestFn: (url) => fetch(url) }),
      theme: createLocalStorageDomTheme(),
      history: createWindowHistory(),
      metaDocument: createDomDocumentMeta(),
      fileExport: createDomFileExport(),
      pdfFontLoader: createHttpPdfFontLoader(),
      lazyViews,
    },
    {
      coverageEntries: (candidatId) =>
        (DOCUMENTED_AXIS_IDS_BY_CANDIDATE[candidatId] ?? []).map((axisId) => ({
          axisId,
          precisionLevel: 'mesure-concrete' as const,
        })),
    },
  )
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
