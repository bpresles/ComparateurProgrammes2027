import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { createFetchHttpClient } from '../src/adapters/secondary/http/fetchHttpClient'
import { FileNotFoundError, type FileSystemPort, type HttpClientPort, type HttpResponse } from '../src/application/ports/cli'
import type { ClockPort, CryptoHashPort } from '../src/application/ports/system'
import {
  DEFAULT_MONITORING_MAX_BYTES,
  RunProgramMonitoring,
} from '../src/application/use-cases/cli/publicationCli'
import {
  computeHtmlDiff,
  computeSitemapDiff,
  computeChangesFingerprint,
  computeSitemapFingerprint,
  compareWithSnapshot,
  decodeHtmlEntities,
  extractSitemapEntries,
  generateMarkdownReport,
  normalizeHtmlContent,
  parseWireSourcesManifest,
  SAME_HOST_DELAY_MS,
  fetchByHost,
  type WireMonitoringSourcesManifest,
  type MonitoringResult,
  type MonitoringSource,
} from './watch-programs'

describe('Veille automatique des programmes', () => {
  it('valide le manifeste veille/sources.json (7 candidats couverts, IDs uniques, URLs et regex valides)', () => {
    const raw = readFileSync(resolve(process.cwd(), 'veille/sources.json'), 'utf8')
    const manifest = parseWireSourcesManifest(JSON.parse(raw) as WireMonitoringSourcesManifest)

    expect(manifest.sources.length).toBeGreaterThanOrEqual(10)

    const ids = new Set<string>()
    const candidates = new Set<string>()
    for (const s of manifest.sources) {
      expect(ids.has(s.id)).toBe(false)
      ids.add(s.id)
      candidates.add(s.candidateId)
      expect(() => new URL(s.url)).not.toThrow()
      expect(['sitemap', 'html', 'pdf']).toContain(s.type)
      if (s.urlFilter) {
        expect(() => new RegExp(s.urlFilter!, 'i')).not.toThrow()
      }
    }

    expect(Array.from(candidates).sort()).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
    ])
  })

  it('extrait, filtre et compare proprement les entrées d’un sitemap XML', () => {
    const xml1 = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://exemple.fr/mentions-legales</loc><lastmod>2026-10-01T10:00:00Z</lastmod></url>
        <url><loc>https://exemple.fr/programme/economie</loc><lastmod>2026-10-15T12:30:00+00:00</lastmod></url>
        <url><loc>https://exemple.fr/programme/sante</loc><lastmod>2026-10-20T08:00:00Z</lastmod></url>
      </urlset>`

    const xml2 = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://exemple.fr/programme/economie</loc><lastmod>2026-11-28T09:00:00Z</lastmod></url>
        <url><loc>https://exemple.fr/programme/ecologie</loc><lastmod>2026-11-28T09:00:00Z</lastmod></url>
      </urlset>`

    const e1 = extractSitemapEntries(xml1, '/programme/')
    const e2 = extractSitemapEntries(xml2, '/programme/')

    expect(e1).toEqual([
      { loc: 'https://exemple.fr/programme/economie', lastmod: '2026-10-15' },
      { loc: 'https://exemple.fr/programme/sante', lastmod: '2026-10-20' },
    ])
    expect(computeSitemapFingerprint(e1)).not.toBe(computeSitemapFingerprint(e2))

    const diff = computeSitemapDiff(e1, e2)
    expect(diff.added).toEqual([
      { loc: 'https://exemple.fr/programme/ecologie', lastmod: '2026-11-28' },
    ])
    expect(diff.removed).toEqual([
      { loc: 'https://exemple.fr/programme/sante', lastmod: '2026-10-20' },
    ])
    expect(diff.modified).toEqual([
      {
        loc: 'https://exemple.fr/programme/economie',
        previousLastmod: '2026-10-15',
        newLastmod: '2026-11-28',
      },
    ])
  })

  it('normalise le HTML en ignorant le bruit dynamique (scripts, commentaires, header/footer) tout en captant les vrais changements et PDF', () => {
    const htmlBase = `<!doctype html>
      <html>
        <head>
          <title>Programme &eacute;conomique 2027</title>
          <script>window.__NONCE__ = "aaa-111";</script>
          <style>.hero { color: red; }</style>
        </head>
        <body>
          <header><nav>Compteur donateurs : 12 345</nav></header>
          <main>
            <!-- build 2026-11-27T10:00 -->
            <h1>Notre plan d&#8217;investissement</h1>
            <p>Objectif : 20 milliards d&rsquo;euros sur cinq ans pour la r&eacute;industrialisation, l&rsquo;innovation et la formation des jeunes en France.</p>
            <p>Ce plan d&eacute;taille les mesures budg&eacute;taires, fiscales et sociales applicables d&egrave;s le premier semestre du quinquennat.</p>
            <a href="/docs/plan-eco-2027.pdf">Télécharger le PDF</a>
          </main>
          <footer>Mis à jour il y a 3 minutes</footer>
        </body>
      </html>`

    const htmlNoiseOnly = htmlBase
      .replace('aaa-111', 'zzz-999')
      .replace('12 345', '99 888')
      .replace('2026-11-27T10:00', '2026-11-28T23:59')
      .replace('3 minutes', '42 minutes')

    const htmlRealChange = htmlBase.replace(
      'Télécharger le PDF</a>',
      'Télécharger le PDF</a><p>Nouvelle mesure : création d’un fonds souverain de 15 Md€.</p><a href="/docs/plan-sante-2027.pdf">Plan santé</a>',
    )

    const n1 = normalizeHtmlContent(htmlBase, 'https://exemple.fr/programme')
    const nNoise = normalizeHtmlContent(htmlNoiseOnly, 'https://exemple.fr/programme')
    const nChange = normalizeHtmlContent(htmlRealChange, 'https://exemple.fr/programme')

    expect(n1.title).toBe('Programme économique 2027')
    expect(n1.fingerprint).toBe(nNoise.fingerprint)
    expect(n1.fingerprint).not.toBe(nChange.fingerprint)
    expect(n1.programLinks).toEqual(['https://exemple.fr/docs/plan-eco-2027.pdf'])

    const diff = computeHtmlDiff(
      { lines: n1.lines, programLinks: n1.programLinks },
      { lines: nChange.lines, programLinks: nChange.programLinks },
    )
    expect(diff.newLinks).toEqual(['https://exemple.fr/docs/plan-sante-2027.pdf'])
    expect(diff.addedLines.some((l) => l.includes('fonds souverain de 15 Md€'))).toBe(true)
    expect(decodeHtmlEntities('L&rsquo;avenir &amp; l&#x27;emploi')).toBe("L’avenir & l'emploi")
  })

  it('génère un rapport Markdown lisible et une empreinte déterministe de lot', () => {
    const source: MonitoringSource = {
      id: 'test-pdf',
      candidateId: 'glucksmann',
      candidateName: 'Raphaël Glucksmann',
      label: 'PDF Programme',
      type: 'pdf',
      url: 'https://exemple.fr/programme.pdf',
    }

    const rMod = compareWithSnapshot(
      source,
      {
        id: 'test-pdf',
        url: source.url,
        type: 'pdf',
        fingerprint: 'aaaa111122223333',
        checkedAt: '2026-11-27T00:00:00Z',
        sizeBytes: 1000,
        lastModified: 'Wed, 25 Nov 2026 08:00:00 GMT',
      },
      {
        id: 'test-pdf',
        url: source.url,
        type: 'pdf',
        fingerprint: 'bbbb444455556666',
        checkedAt: '2026-12-01T00:00:00Z',
        sizeBytes: 1500,
        lastModified: 'Tue, 01 Dec 2026 09:00:00 GMT',
      },
    )

    expect(rMod.status).toBe('modified')
    const fingerprint = computeChangesFingerprint([rMod], [], [])
    const report = generateMarkdownReport({
      dateIso: '2026-12-01T07:00:00Z',
      results: [rMod],
      modifiedItems: [rMod],
      newItems: [],
      unexpectedUnreachables: [],
      expectedUnreachables: [],
      unchanged: [],
      changesDetected: true,
      changesFingerprint: fingerprint,
    } satisfies MonitoringResult)

    expect(report).toContain('Veille automatique des programmes 2027 — 2026-12-01')
    expect(report).toContain('Raphaël Glucksmann')
    expect(report).toContain('1000 → 1500 octets')
    expect(report).toContain(`<!-- veille-empreinte:${fingerprint} -->`)
  })

  const source = (id: string, url: string): MonitoringSource => ({
    id,
    candidateId: 'x',
    candidateName: 'X',
    label: id,
    type: 'html',
    url,
  })

  it('espace les requêtes d’un même hôte et garde les hôtes différents en parallèle', async () => {
    const log: string[] = []
    let inFlightA = 0
    const results = await fetchByHost(
      [
        source('a1', 'https://a.fr/1'),
        source('b1', 'https://b.fr/1'),
        source('a2', 'https://www.a.fr/2'),
      ],
      async (s) => {
        log.push(`debut:${s.id}`)
        if (s.id.startsWith('a')) expect(++inFlightA).toBe(1)
        await Promise.resolve()
        if (s.id.startsWith('a')) inFlightA--
        return { ok: false, reason: s.id }
      },
      async (ms) => {
        log.push(`pause:${ms}`)
      },
    )

    expect(log).toEqual(['debut:a1', 'debut:b1', `pause:${SAME_HOST_DELAY_MS}`, 'debut:a2'])
    expect(results.map((r) => (r.ok ? '' : r.reason))).toEqual(['a1', 'b1', 'a2'])
  })

  it('n’interroge plus un hôte après un 403 ou un 429', async () => {
    for (const httpStatus of [403, 429]) {
      const calls: string[] = []
      const results = await fetchByHost(
        [
          source('a1', 'https://a.fr/1'),
          source('a2', 'https://a.fr/2'),
          source('a3', 'https://a.fr/3'),
          source('b1', 'https://b.fr/1'),
        ],
        async (s) => {
          calls.push(s.id)
          return s.id === 'a1'
            ? { ok: false, httpStatus, reason: `HTTP ${httpStatus}` }
            : { ok: false, reason: 'autre' }
        },
        async () => {},
      )

      expect(calls).toEqual(['a1', 'b1'])
      expect(results[2]).toEqual({
        ok: false,
        reason: `Non interrogée : HTTP ${httpStatus} reçu sur a.fr`,
      })
    }
  })
})

interface TestSourceSpec {
  id: string
  type: 'html' | 'sitemap' | 'pdf'
  url: string
}

function manifestFor(sources: readonly TestSourceSpec[]): string {
  return JSON.stringify({
    description: 'test',
    sources: sources.map((s) => ({
      id: s.id,
      candidatId: 'x',
      candidatNom: 'X',
      libelle: s.id,
      type: s.type,
      url: s.url,
    })),
  })
}

function memoryFiles(entries: Record<string, string | undefined>) {
  const store = new Map<string, string>()
  for (const [key, value] of Object.entries(entries)) {
    if (value !== undefined) store.set(key, value)
  }
  const writes: Array<{ path: string; content: string }> = []
  const files: FileSystemPort = {
    list: async () => [...store.keys()],
    read: async (path) => {
      const content = store.get(path)
      if (content === undefined) throw new FileNotFoundError(path)
      return content
    },
    write: async (path, content) => {
      store.set(path, content)
      writes.push({ path, content })
    },
    empty: async () => {
      store.clear()
    },
  }
  return { files, store, writes }
}

function textResponse(text: string, url: string): HttpResponse {
  return {
    ok: true,
    status: 200,
    statusText: 'OK',
    url,
    headers: new Headers(),
    text: async () => text,
    arrayBuffer: async () => new TextEncoder().encode(text).buffer,
  }
}

function createMonitoring(options: { files: FileSystemPort; http?: HttpClientPort }) {
  const http: HttpClientPort = options.http ?? {
    execute: async (url) =>
      textResponse(
        '<html><title>Programme</title><body><main><p>Mesure stable pour les tests</p></main></body></html>',
        String(url),
      ),
  }
  const clock: ClockPort = {
    nowIso: () => '2026-12-28T07:00:00.000Z',
    wait: async () => {},
  }
  const crypto: CryptoHashPort = {
    sha256: (content) => {
      const text = typeof content === 'string' ? content : new TextDecoder().decode(content)
      return `hash:${text}`
    },
  }
  return new RunProgramMonitoring({ files: options.files, http, clock, crypto })
}

const htmlSource: TestSourceSpec = {
  id: 'source-html',
  type: 'html',
  url: 'https://exemple.fr/programme',
}

describe('RunProgramMonitoring — snapshots et plafonds', () => {
  it('initialise des snapshots vides quand le fichier est absent (ENOENT)', async () => {
    const { files, writes } = memoryFiles({ '/sources.json': manifestFor([htmlSource]) })
    const useCase = createMonitoring({ files })

    const result = await useCase.execute({
      sourcesPath: '/sources.json',
      snapshotsPath: '/snapshots.json',
      updateSnapshots: false,
      timeoutMs: 1000,
    })

    expect(result.overallResult.newItems.map((r) => r.source.id)).toEqual(['source-html'])
    expect(result.overallResult.changesDetected).toBe(true)
    expect(writes).toEqual([])
  })

  it('n’écrit les snapshots qu’après réussite et conserve le flux nominal', async () => {
    const { files, writes } = memoryFiles({ '/sources.json': manifestFor([htmlSource]) })
    const useCase = createMonitoring({ files })

    const first = await useCase.execute({
      sourcesPath: '/sources.json',
      snapshotsPath: '/snapshots.json',
      updateSnapshots: true,
      timeoutMs: 1000,
    })
    expect(first.savedSnapshotsCount).toBe(1)
    expect(writes.map((w) => w.path)).toEqual(['/snapshots.json'])
    const saved = JSON.parse(writes[0]!.content) as { version: number }
    expect(saved.version).toBe(1)

    const second = await useCase.execute({
      sourcesPath: '/sources.json',
      snapshotsPath: '/snapshots.json',
      updateSnapshots: false,
      timeoutMs: 1000,
    })
    expect(second.overallResult.unchanged.map((r) => r.source.id)).toEqual(['source-html'])
    expect(second.overallResult.changesDetected).toBe(false)
  })

  it('échoue sans réécrire les snapshots quand le JSON est corrompu', async () => {
    const { files, writes } = memoryFiles({
      '/sources.json': manifestFor([htmlSource]),
      '/snapshots.json': '{"version":1,"misAJourLe":"x","snapshots":{',
    })
    let httpCalls = 0
    const http: HttpClientPort = {
      execute: async () => {
        httpCalls += 1
        throw new Error('appel inattendu')
      },
    }
    const useCase = createMonitoring({ files, http })

    await expect(
      useCase.execute({
        sourcesPath: '/sources.json',
        snapshotsPath: '/snapshots.json',
        updateSnapshots: true,
        timeoutMs: 1000,
      }),
    ).rejects.toThrow(/Snapshots corrompus/)
    expect(httpCalls).toBe(0)
    expect(writes).toEqual([])
  })

  it('échoue quand le schéma des snapshots est invalide', async () => {
    const invalid = JSON.stringify({
      version: 1,
      misAJourLe: '2026-12-01T00:00:00Z',
      snapshots: {
        'source-html': {
          id: 'source-html',
          url: htmlSource.url,
          type: 'html',
          verifieLe: '2026-12-01T00:00:00Z',
        },
      },
    })
    const { files, writes } = memoryFiles({
      '/sources.json': manifestFor([htmlSource]),
      '/snapshots.json': invalid,
    })
    const useCase = createMonitoring({ files })

    await expect(
      useCase.execute({
        sourcesPath: '/sources.json',
        snapshotsPath: '/snapshots.json',
        updateSnapshots: true,
        timeoutMs: 1000,
      }),
    ).rejects.toThrow(/Snapshots invalides.*empreinte/)
    expect(writes).toEqual([])
  })

  it('échoue quand un fichier snapshots existant est illisible', async () => {
    const { files, writes } = memoryFiles({ '/sources.json': manifestFor([htmlSource]) })
    const originalRead = files.read
    const unreadable: FileSystemPort = {
      list: files.list,
      read: async (path) => {
        if (path === '/snapshots.json') throw new Error('EACCES')
        return originalRead(path)
      },
      write: files.write,
      empty: files.empty,
    }
    const useCase = createMonitoring({ files: unreadable })

    await expect(
      useCase.execute({
        sourcesPath: '/sources.json',
        snapshotsPath: '/snapshots.json',
        updateSnapshots: true,
        timeoutMs: 1000,
      }),
    ).rejects.toThrow(/Impossible de lire les snapshots.*EACCES/)
    expect(writes).toEqual([])
  })

  it('applique les plafonds maxBytes par défaut selon le type de source', async () => {
    const sources: TestSourceSpec[] = [
      { id: 'html-src', type: 'html', url: 'https://html.exemple.fr/page' },
      { id: 'sitemap-src', type: 'sitemap', url: 'https://sitemap.exemple.fr/sitemap.xml' },
      { id: 'pdf-src', type: 'pdf', url: 'https://pdf.exemple.fr/programme.pdf' },
    ]
    const { files } = memoryFiles({ '/sources.json': manifestFor(sources) })
    const seen = new Map<string, number | undefined>()
    const http: HttpClientPort = {
      execute: async (url, options) => {
        const href = String(url)
        seen.set(href, options?.maxBytes)
        if (href.endsWith('.xml')) {
          return textResponse(
            '<urlset><url><loc>https://sitemap.exemple.fr/a</loc></url></urlset>',
            href,
          )
        }
        if (href.endsWith('.pdf')) {
          return {
            ok: true,
            status: 200,
            statusText: 'OK',
            url: href,
            headers: new Headers(),
            text: async () => '',
            arrayBuffer: async () => new Uint8Array([1, 2, 3]).buffer,
          }
        }
        return textResponse(
          '<html><title>T</title><body><main><p>Programme</p></main></body></html>',
          href,
        )
      },
    }
    const useCase = createMonitoring({ files, http })

    await useCase.execute({
      sourcesPath: '/sources.json',
      snapshotsPath: '/snapshots.json',
      updateSnapshots: false,
      timeoutMs: 1000,
      pauseMs: 0,
    })

    expect(seen.get('https://html.exemple.fr/page')).toBe(DEFAULT_MONITORING_MAX_BYTES.html)
    expect(seen.get('https://sitemap.exemple.fr/sitemap.xml')).toBe(
      DEFAULT_MONITORING_MAX_BYTES.sitemap,
    )
    expect(seen.get('https://pdf.exemple.fr/programme.pdf')).toBe(
      DEFAULT_MONITORING_MAX_BYTES.pdf,
    )
  })

  it('rejette une réponse au-delà du plafond avec source, type et limite', async () => {
    const { files, writes } = memoryFiles({ '/sources.json': manifestFor([htmlSource]) })
    const http = createFetchHttpClient(
      async () => new Response('x'.repeat(64), { status: 200, headers: { 'content-length': '64' } }),
    )
    const useCase = createMonitoring({ files, http })

    const result = await useCase.execute({
      sourcesPath: '/sources.json',
      snapshotsPath: '/snapshots.json',
      updateSnapshots: false,
      timeoutMs: 1000,
      maxBytesByType: { html: 16 },
    })

    expect(result.overallResult.unexpectedUnreachables).toHaveLength(1)
    const reason = result.overallResult.unexpectedUnreachables[0]!.unreachableReason ?? ''
    expect(reason).toContain('source-html')
    expect(reason).toContain('html')
    expect(reason).toContain('16 octets')
    expect(writes).toEqual([])
  })
})
