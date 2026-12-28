/** Fonctions pures de construction du payload IndexNow et d’extraction d’URLs de sitemap. */
export const INDEXNOW_ENDPOINT = 'https://api.indexnow.org/indexnow'

export interface IndexNowPayload {
  host: string
  key: string
  keyLocation: string
  urlList: string[]
}

export function extractSitemapUrls(xml: string): string[] {
  const urls: string[] = []
  const regex = /<loc>([^<]+)<\/loc>/g
  let match: RegExpExecArray | null
  while ((match = regex.exec(xml)) !== null) {
    const url = match[1]!.trim()
    if (url) urls.push(url)
  }
  return Array.from(new Set(urls))
}

export function buildIndexNowPayload(params: {
  siteUrl: string
  key: string
  urls: readonly string[]
}): IndexNowPayload {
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
