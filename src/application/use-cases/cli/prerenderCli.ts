/** Cas d’usage CLI de pré-rendu statique SEO et exports IA. */
import type { StaticRoute } from '../../../domain/navigation/routes'
import {
  relativeOutputPathForRoute,
  buildRobotsTxt,
  buildSitemapXml,
  injectHtml,
  HEAD_MARKER_REGEX,
  ROOT_MARKER,
  validatePrerenderedPage,
} from '../../../domain/publication/prerender'
import type { FileSystemPort } from '../../ports/cli'

export interface SsrRendererModulePort {
  getSeoConfig(): { siteUrl: string; lastmod: string }
  listPrerenderRoutes(): readonly StaticRoute[]
  renderStaticPage(pathname: string, siteUrl?: string): { headHtml: string; html: string }
  generateAiExports(siteUrl?: string): {
    llmsTxt: string
    llmsFullTxt: string
    markdownPages: Record<string, string>
    jsonData: unknown
  }
}

export interface PrerenderSummary {
  readonly routesCount: number
  readonly markdownMirrorsCount: number
  readonly siteUrl: string
}

function joinPath(...segments: string[]): string {
  return segments
    .map((s, idx) => (idx === 0 ? s.replace(/\/+$/, '') : s.replace(/^\/+|\/+$/g, '')))
    .filter((s) => s.length > 0)
    .join('/')
}

export class RunStaticPrerender {
  private readonly files: FileSystemPort

  constructor(fichiers: FileSystemPort) {
    this.files = fichiers
  }

  async execute(params: { distDir: string; ssr: SsrRendererModulePort }): Promise<PrerenderSummary> {
    const { distDir, ssr } = params
    const template = await this.files.read(joinPath(distDir, 'index.html'))

    if (!HEAD_MARKER_REGEX.test(template)) {
      throw new Error(
        'Marqueurs <!--seo-head-start-->...<!--seo-head-end--> introuvables dans dist/index.html',
      )
    }
    if (!template.includes(ROOT_MARKER)) {
      throw new Error(`Marqueur ${ROOT_MARKER} introuvable dans dist/index.html`)
    }

    const { siteUrl, lastmod } = ssr.getSeoConfig()
    const routes = ssr.listPrerenderRoutes()

    for (const route of routes) {
      const { headHtml, html } = ssr.renderStaticPage(route.path, siteUrl)
      if (html.length <= 500 || !html.includes('<h1')) {
        throw new Error(`Pré-rendu invalide ou incomplet pour la route ${route.path}`)
      }
      const documentComplet = injectHtml(template, headHtml, html, route.path)
      validatePrerenderedPage(route.path, documentComplet)
      const rel = relativeOutputPathForRoute(route.path)
      await this.files.write(joinPath(distDir, rel), documentComplet)
    }

    const { headHtml: head404, html: html404 } = ssr.renderStaticPage('/404', siteUrl)
    if (!html404.includes('<h1')) {
      throw new Error('Pré-rendu invalide pour /404')
    }
    await this.files.write(
      joinPath(distDir, '404.html'),
      injectHtml(template, head404, html404, '/404'),
    )

    await this.files.write(
      joinPath(distDir, 'sitemap.xml'),
      buildSitemapXml(routes, siteUrl, lastmod),
    )
    await this.files.write(joinPath(distDir, 'robots.txt'), buildRobotsTxt(siteUrl))

    const { llmsTxt, llmsFullTxt, markdownPages: pagesMarkdown, jsonData: donneesJson } = ssr.generateAiExports(siteUrl)
    await this.files.write(joinPath(distDir, 'llms.txt'), llmsTxt)
    await this.files.write(joinPath(distDir, '.well-known', 'llms.txt'), llmsTxt)
    await this.files.write(joinPath(distDir, 'llms-full.txt'), llmsFullTxt)

    for (const [relPath, contenu] of Object.entries(pagesMarkdown)) {
      await this.files.write(joinPath(distDir, 'llms', relPath), contenu)
    }

    await this.files.write(
      joinPath(distDir, 'data', 'comparateur-2027.json'),
      JSON.stringify(donneesJson, null, 2),
    )

    return {
      routesCount: routes.length,
      markdownMirrorsCount: Object.keys(pagesMarkdown).length,
      siteUrl,
    }
  }
}
