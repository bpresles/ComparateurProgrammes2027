import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './adapters/primary/web/App.tsx'
import { ContentContainerProvider } from './adapters/primary/web/context/AppContainerContext'
import { createSsrContainer } from './composition/ssr'
import type { StaticRoute } from './domain/navigation/routes'
import type { AiExportJsonData } from './domain/publication/aiExports'

const ssr = createSsrContainer()

export function getSeoConfig(): { siteUrl: string; lastmod: string } {
  return {
    siteUrl: ssr.siteConfig.getSiteUrl(),
    lastmod: ssr.siteConfig.getModificationDateIso(),
  }
}

export function listPrerenderRoutes(): readonly StaticRoute[] {
  return ssr.app.resolveNavigation.listStaticRoutes()
}

export function renderStaticPage(
  pathname: string,
  siteUrl = ssr.siteConfig.getSiteUrl(),
): { headHtml: string; html: string } {
  const etat = ssr.app.resolveNavigation.readRoute(pathname, '')
  const comparaison = ssr.app.simulateComparison.execute('median')
  const meta = ssr.app.buildPageMetadata.execute(etat, comparaison, siteUrl)
  const headHtml = ssr.app.buildPageMetadata.serializeHead(meta)
  const html = renderToString(
    <StrictMode>
      <ContentContainerProvider container={ssr.app}>
        <App initialUrl={{ pathname, search: '' }} />
      </ContentContainerProvider>
    </StrictMode>,
  )
  return { headHtml, html }
}

export function generateLlmsTxt(siteUrl = ssr.siteConfig.getSiteUrl()): string {
  return ssr.generateAiExports.generateLlmsTxt(siteUrl)
}

export function generateAiExports(siteUrl = ssr.siteConfig.getSiteUrl()): {
  llmsTxt: string
  llmsFullTxt: string
  markdownPages: Record<string, string>
  jsonData: AiExportJsonData
} {
  return ssr.generateAiExports.execute(siteUrl)
}
