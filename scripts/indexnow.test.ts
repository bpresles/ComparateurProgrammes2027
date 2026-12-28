import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'bun:test'
import { DEFAULT_SITE_URL, INDEXNOW_KEY } from '../src/domain/publication/siteConstants'
import {
  buildIndexNowPayload,
  extractSitemapUrls,
  INDEXNOW_ENDPOINT,
  submitIndexNow,
} from './indexnow'

describe('IndexNow — clé statique et soumission des URLs', () => {
  it('utilise une clé hexadécimale de 32 caractères alignée avec public/<clé>.txt', () => {
    expect(INDEXNOW_KEY).toMatch(/^[a-f0-9]{32}$/)
    const keyFilePath = path.join(process.cwd(), 'public', `${INDEXNOW_KEY}.txt`)
    const contenu = readFileSync(keyFilePath, 'utf8')
    expect(contenu).toBe(INDEXNOW_KEY)
  })

  it('extrait et déduplique les URLs d’un sitemap XML', () => {
    const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url><loc>https://exemple.fr/</loc></url>
  <url><loc>https://exemple.fr/sources</loc></url>
  <url><loc>https://exemple.fr/sources</loc></url>
</urlset>`
    expect(extractSitemapUrls(xml)).toEqual([
      'https://exemple.fr/',
      'https://exemple.fr/sources',
    ])
  })

  it('construit le payload JSON conforme à IndexNow', () => {
    const payload = buildIndexNowPayload({
      siteUrl: `${DEFAULT_SITE_URL}/`,
      key: INDEXNOW_KEY,
      urls: [`${DEFAULT_SITE_URL}/`, `${DEFAULT_SITE_URL}/sources`],
    })
    expect(payload).toEqual({
      host: 'comparateur-programmes-2027.balivernologie.info',
      key: INDEXNOW_KEY,
      keyLocation: `${DEFAULT_SITE_URL}/${INDEXNOW_KEY}.txt`,
      urlList: [`${DEFAULT_SITE_URL}/`, `${DEFAULT_SITE_URL}/sources`],
    })
  })

  it('respecte --dry-run sans appel réseau et gère les réponses 200, 202 et erreurs HTTP', async () => {
    let appels = 0
    const mockFetch = (async () => {
      appels += 1
      return new Response('', { status: 202 })
    }) as unknown as typeof fetch

    const dry = await submitIndexNow({
      siteUrl: DEFAULT_SITE_URL,
      key: INDEXNOW_KEY,
      urls: [`${DEFAULT_SITE_URL}/`],
      dryRun: true,
      fetchImpl: mockFetch,
    })
    expect(dry.dryRun).toBe(true)
    expect(dry.status).toBeNull()
    expect(appels).toBe(0)

    const ok202 = await submitIndexNow({
      siteUrl: DEFAULT_SITE_URL,
      key: INDEXNOW_KEY,
      urls: [`${DEFAULT_SITE_URL}/`],
      fetchImpl: async (url, init) => {
        expect(url).toBe(INDEXNOW_ENDPOINT)
        expect(init?.method).toBe('POST')
        return new Response('', { status: 202 })
      },
    })
    expect(ok202.status).toBe(202)

    const ok200 = await submitIndexNow({
      siteUrl: DEFAULT_SITE_URL,
      key: INDEXNOW_KEY,
      urls: [`${DEFAULT_SITE_URL}/`],
      fetchImpl: async () => new Response('', { status: 200 }),
    })
    expect(ok200.status).toBe(200)

    await expect(
      submitIndexNow({
        siteUrl: DEFAULT_SITE_URL,
        key: INDEXNOW_KEY,
        urls: [`${DEFAULT_SITE_URL}/`],
        fetchImpl: async () => new Response('Forbidden', { status: 422 }),
      }),
    ).rejects.toThrow('HTTP 422')
  })

  it('échoue avec une erreur claire quand IndexNow dépasse le timeout', async () => {
    const hangingFetch = (async (_input: string | URL | Request, init?: RequestInit) => {
      return new Promise<Response>((_resolve, reject) => {
        init?.signal?.addEventListener('abort', () => {
          reject(new DOMException('The operation was aborted.', 'AbortError'))
        })
      })
    }) as unknown as typeof fetch

    await expect(
      submitIndexNow({
        siteUrl: DEFAULT_SITE_URL,
        key: INDEXNOW_KEY,
        urls: [`${DEFAULT_SITE_URL}/`],
        timeoutMs: 15,
        fetchImpl: hangingFetch,
      }),
    ).rejects.toThrow('IndexNow : délai dépassé (15 ms)')
  })
})
