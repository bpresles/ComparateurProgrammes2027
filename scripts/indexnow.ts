/**
 * Soumet les URLs canoniques du site à l'API IndexNow (Bing, DuckDuckGo, ChatGPT Search…).
 * Usage :
 *   bun run indexnow -- --dry-run
 *   bun run indexnow
 */
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { INDEXNOW_KEY, obtenirSiteUrl } from '../src/seo/config'
import { listerRoutesStatiques } from '../src/seo/routes'

export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

export interface PayloadIndexNow {
  host: string
  key: string
  keyLocation: string
  urlList: string[]
}

export function extraireUrlsSitemap(xml: string): string[] {
  const urls: string[] = []
  const regex = /<loc>([^<]+)<\/loc>/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(xml)) !== null) {
    const url = match[1].trim()
    if (url) urls.push(url)
  }
  return Array.from(new Set(urls))
}

export function construirePayloadIndexNow(params: {
  siteUrl: string
  key: string
  urls: readonly string[]
}): PayloadIndexNow {
  const base = params.siteUrl.trim().replace(/\/+$/, '')
  const host = new URL(base).host
  const key = params.key.trim()
  if (!/^[a-f0-9]{8,128}$/i.test(key)) {
    throw new Error('Clé IndexNow invalide (format hexadécimal attendu, 8 à 128 caractères).')
  }
  return {
    host,
    key,
    keyLocation: `${base}/${key}.txt`,
    urlList: [...params.urls],
  }
}

export interface ResultatIndexNow {
  dryRun: boolean
  status: number | null
  payload: PayloadIndexNow
}

export async function soumettreIndexNow(params: {
  siteUrl: string
  key: string
  urls: readonly string[]
  dryRun?: boolean
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
}): Promise<ResultatIndexNow> {
  const payload = construirePayloadIndexNow({
    siteUrl: params.siteUrl,
    key: params.key,
    urls: params.urls,
  })

  if (payload.urlList.length === 0) {
    throw new Error('Aucune URL à soumettre à IndexNow.')
  }

  if (params.dryRun) {
    return { dryRun: true, status: null, payload }
  }

  const fetchImpl = params.fetchImpl ?? fetch
  const res = await fetchImpl(INDEXNOW_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
    body: JSON.stringify(payload),
  })

  if (res.status !== 200 && res.status !== 202) {
    const details = await res.text().catch(() => '')
    throw new Error(
      `IndexNow a retourné HTTP ${res.status}${details ? ` : ${details.slice(0, 300)}` : ''}`,
    )
  }

  return { dryRun: false, status: res.status, payload }
}

async function chargerUrls(siteUrl: string): Promise<string[]> {
  const sitemapPath = path.join(process.cwd(), 'dist', 'sitemap.xml')
  try {
    const xml = await readFile(sitemapPath, 'utf8')
    const urls = extraireUrlsSitemap(xml)
    if (urls.length > 0) return urls
  } catch {
    /* fallback sur les routes canoniques */
  }
  const base = siteUrl.replace(/\/+$/, '')
  return listerRoutesStatiques().map((r) => (r.path === '/' ? `${base}/` : `${base}${r.path}`))
}

if (import.meta.main) {
  const dryRun = process.argv.includes('--dry-run')
  const siteUrl = obtenirSiteUrl()
  const key = process.env.INDEXNOW_KEY ?? INDEXNOW_KEY
  const urls = await chargerUrls(siteUrl)

  const resultat = await soumettreIndexNow({ siteUrl, key, urls, dryRun })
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
