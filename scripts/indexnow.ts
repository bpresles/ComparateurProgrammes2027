/**
 * Soumet les URLs canoniques du site à l'API IndexNow (Bing, DuckDuckGo, ChatGPT Search…).
 * Usage :
 *   bun run indexnow -- --dry-run
 *   bun run indexnow
 */
import path from 'node:path'
import { createFetchHttpClient } from '../src/adapters/secondary/http/fetchHttpClient'
import type { HttpClientPort } from '../src/application/ports/cli'
import {
  SubmitIndexNow,
  type IndexNowResult,
} from '../src/application/use-cases/cli/publicationCli'
import { createIndexNowContainer } from '../src/composition/cli'
import {
  buildIndexNowPayload,
  extractSitemapUrls,
  INDEXNOW_ENDPOINT,
  type IndexNowPayload,
} from '../src/domain/ingestion/indexNow'

export { buildIndexNowPayload, extractSitemapUrls, INDEXNOW_ENDPOINT }
export type { IndexNowPayload, IndexNowResult }

export async function submitIndexNow(params: {
  siteUrl: string
  key: string
  urls: readonly string[]
  dryRun?: boolean
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
}): Promise<IndexNowResult> {
  const http: HttpClientPort = params.fetchImpl
    ? { execute: (url, init) => params.fetchImpl!(url, init) }
    : createFetchHttpClient()
  const casUsage = new SubmitIndexNow(http)
  return casUsage.execute({
    siteUrl: params.siteUrl,
    key: params.key,
    urls: params.urls,
    dryRun: params.dryRun,
  })
}

if (import.meta.main) {
  const dryRun = process.argv.includes('--dry-run')
  const { files: fichiers, siteConfig: configSite, resolveNavigation: resoudreNavigation, soumettreIndexNow: casUsage } =
    createIndexNowContainer()
  const siteUrl = configSite.getSiteUrl()
  const key = configSite.getIndexNowKey()
  const base = siteUrl.replace(/\/+$/, '')
  const fallbackUrls = resoudreNavigation
    .listStaticRoutes()
    .map((r) => (r.path === '/' ? `${base}/` : `${base}${r.path}`))
  const urls = await casUsage.loadUrlsFromSitemapOrFallback(
    fichiers,
    path.join(process.cwd(), 'dist', 'sitemap.xml'),
    fallbackUrls,
  )

  const resultat = await casUsage.execute({ siteUrl, key, urls, dryRun })
  if (resultat.dryRun) {
    console.log(
      `IndexNow (dry-run) : ${resultat.payload.urlList.length} URLs prêtes pour ${resultat.payload.host} (keyLocation: ${resultat.payload.keyLocation})`,
    )
  } else {
    console.log(
      `IndexNow : ${resultat.payload.urlList.length} URLs soumises à ${resultat.payload.host} (HTTP ${resultat.status}).`,
    )
  }
}
