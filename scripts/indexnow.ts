/**
 * Soumet les URLs canoniques du site à l'API IndexNow (Bing, DuckDuckGo, ChatGPT Search…).
 * Usage :
 *   bun run indexnow -- --dry-run
 *   bun run indexnow
 */
import path from 'node:path'
import {
  buildIndexNowPayload,
  createIndexNowContainer,
  extractSitemapUrls,
  INDEXNOW_ENDPOINT,
  type IndexNowPayload,
  type IndexNowResult,
} from '../src/composition/cli'

export { buildIndexNowPayload, extractSitemapUrls, INDEXNOW_ENDPOINT }
export type { IndexNowPayload, IndexNowResult }

export async function submitIndexNow(params: {
  siteUrl: string
  key: string
  urls: readonly string[]
  dryRun?: boolean
  timeoutMs?: number
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
}): Promise<IndexNowResult> {
  const { soumettreIndexNow } = createIndexNowContainer({ fetchImpl: params.fetchImpl })
  return soumettreIndexNow.execute({
    siteUrl: params.siteUrl,
    key: params.key,
    urls: params.urls,
    dryRun: params.dryRun,
    timeoutMs: params.timeoutMs,
  })
}

if (import.meta.main) {
  const dryRun = process.argv.includes('--dry-run')
  const { files, siteConfig, resolveNavigation, soumettreIndexNow: casUsage } =
    createIndexNowContainer()
  const siteUrl = siteConfig.getSiteUrl()
  const key = siteConfig.getIndexNowKey()
  const base = siteUrl.replace(/\/+$/, '')
  const fallbackUrls = resolveNavigation
    .listStaticRoutes()
    .map((r) => (r.path === '/' ? `${base}/` : `${base}${r.path}`))
  const urls = await casUsage.loadUrlsFromSitemapOrFallback(
    files,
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
