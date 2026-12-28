/** CLI use cases: IndexNow submission and automatic program monitoring. */
import {
  buildIndexNowPayload,
  extractSitemapUrls,
  INDEXNOW_ENDPOINT,
  type IndexNowPayload,
} from '../../../domain/ingestion/indexNow'
import { createMonitoringAnalyzer } from '../../../domain/monitoring/monitoringAnalyzer'
import { SAME_HOST_DELAY_MS, fetchByHost } from '../../../domain/monitoring/hostPolicy'
import {
  parseWireSnapshotsFile,
  parseWireSourcesManifest,
  serializeWireSnapshotsFile,
  type MonitoringSourceType,
  type SnapshotsFile,
  type FetchOutcome,
  type MonitoringSourceResult,
  type MonitoringResult,
  type SitemapEntry,
  type SourceSnapshot,
  type MonitoringSource,
  type WireMonitoringSourcesManifest,
  type WireSnapshotsFile,
  type WireSourceSnapshot,
} from '../../../domain/monitoring/types'
import {
  FileNotFoundError,
  HttpTimeoutError,
  ResponseTooLargeError,
  type HttpClientPort,
  type FileSystemPort,
  type HttpResponse,
} from '../../ports/cli'
import type { CryptoHashPort, ClockPort } from '../../ports/system'

/** Timeout HTTP par défaut pour IndexNow (aligné sur la veille des programmes : 15 s). */
export const INDEXNOW_TIMEOUT_MS = 15_000

/**
 * Plafonds de taille par type de source (octets).
 * Relevé sur veille/snapshots.json : max HTML ~139 Ko, max sitemap ~273 Ko,
 * PDF représenté par ses métadonnées (~400 octets). Les plafonds laissent une marge
 * confortable sans permettre d'allouer une réponse arbitrairement grande.
 */
export const DEFAULT_MONITORING_MAX_BYTES: Readonly<Record<MonitoringSourceType, number>> = {
  html: 5 * 1024 * 1024,
  sitemap: 5 * 1024 * 1024,
  pdf: 25 * 1024 * 1024,
}

export interface IndexNowResult {
  dryRun: boolean
  status: number | null
  payload: IndexNowPayload
}

export class SubmitIndexNow {
  private readonly http: HttpClientPort

  constructor(http: HttpClientPort) {
    this.http = http
  }

  private async postPayload(payload: IndexNowPayload, timeoutMs: number): Promise<HttpResponse> {
    try {
      return await this.http.execute(INDEXNOW_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify(payload),
        timeoutMs,
      })
    } catch (err) {
      if (
        err instanceof HttpTimeoutError ||
        (err instanceof Error &&
          (err.name === 'AbortError' || err.message.startsWith('Timeout (')))
      ) {
        throw new Error(`IndexNow : délai dépassé (${timeoutMs} ms)`, { cause: err })
      }
      throw err
    }
  }

  async execute(params: {
    siteUrl: string
    key: string
    urls: readonly string[]
    dryRun?: boolean
    timeoutMs?: number
  }): Promise<IndexNowResult> {
    const payload = buildIndexNowPayload({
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

    const timeoutMs = params.timeoutMs ?? INDEXNOW_TIMEOUT_MS
    const res = await this.postPayload(payload, timeoutMs)

    if (res.status !== 200 && res.status !== 202) {
      const details = await res.text().catch(() => '')
      throw new Error(
        `IndexNow a retourné HTTP ${res.status}${details ? ` : ${details.slice(0, 300)}` : ''}`,
      )
    }

    return { dryRun: false, status: res.status, payload }
  }

  async loadUrlsFromSitemapOrFallback(
    files: FileSystemPort,
    sitemapPath: string,
    fallbackUrls: readonly string[],
  ): Promise<string[]> {
    try {
      const xml = await files.read(sitemapPath)
      const urls = extractSitemapUrls(xml)
      if (urls.length > 0) return urls
    } catch {
      /* fallback to canonical routes */
    }
    return [...fallbackUrls]
  }
}

const USER_AGENT_MONITORING =
  'ComparateurProgrammes2027-Veille/1.0 (+https://github.com/bpresles/ComparateurProgrammes2027)'

function isPlainRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isMonitoringSourceType(value: unknown): value is MonitoringSourceType {
  return value === 'html' || value === 'sitemap' || value === 'pdf'
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === 'string')
}

function isSitemapEntry(value: unknown): value is SitemapEntry {
  return (
    isPlainRecord(value) &&
    typeof value.loc === 'string' &&
    (value.lastmod === undefined || typeof value.lastmod === 'string')
  )
}

function assertOptionalString(value: unknown, key: string, field: string): void {
  if (value !== undefined && typeof value !== 'string') {
    throw new Error(`snapshot "${key}" invalide : champ "${field}" invalide`)
  }
}

function assertOptionalStringArray(value: unknown, key: string, field: string): void {
  if (value !== undefined && !isStringArray(value)) {
    throw new Error(`snapshot "${key}" invalide : champ "${field}" invalide`)
  }
}

function validateWireSourceSnapshot(raw: unknown, key: string): WireSourceSnapshot {
  if (!isPlainRecord(raw)) {
    throw new Error(`snapshot "${key}" invalide : objet attendu`)
  }
  for (const field of ['id', 'url', 'empreinte', 'verifieLe'] as const) {
    if (typeof raw[field] !== 'string') {
      throw new Error(`snapshot "${key}" invalide : champ "${field}" manquant ou invalide`)
    }
  }
  if (!isMonitoringSourceType(raw.type)) {
    throw new Error(`snapshot "${key}" invalide : champ "type" inconnu`)
  }
  assertOptionalString(raw.titre, key, 'titre')
  assertOptionalString(raw.lastModified, key, 'lastModified')
  assertOptionalString(raw.etag, key, 'etag')
  assertOptionalStringArray(raw.lignesHtml, key, 'lignesHtml')
  assertOptionalStringArray(raw.liensProgrammes, key, 'liensProgrammes')
  if (
    raw.tailleOctets !== undefined &&
    (typeof raw.tailleOctets !== 'number' ||
      !Number.isFinite(raw.tailleOctets) ||
      raw.tailleOctets < 0)
  ) {
    throw new Error(`snapshot "${key}" invalide : champ "tailleOctets" invalide`)
  }
  if (
    raw.entreesSitemap !== undefined &&
    (!Array.isArray(raw.entreesSitemap) || !raw.entreesSitemap.every(isSitemapEntry))
  ) {
    throw new Error(`snapshot "${key}" invalide : champ "entreesSitemap" invalide`)
  }
  return raw as unknown as WireSourceSnapshot
}

function assertWireSnapshotsFile(raw: unknown): WireSnapshotsFile {
  if (!isPlainRecord(raw)) {
    throw new Error('objet JSON attendu')
  }
  if (raw.version !== 1) {
    throw new Error('champ "version" doit valoir 1')
  }
  if (typeof raw.misAJourLe !== 'string') {
    throw new Error('champ "misAJourLe" manquant ou invalide')
  }
  if (!isPlainRecord(raw.snapshots)) {
    throw new Error('champ "snapshots" manquant ou invalide')
  }
  const snapshots: Record<string, WireSourceSnapshot> = {}
  for (const [key, entry] of Object.entries(raw.snapshots)) {
    snapshots[key] = validateWireSourceSnapshot(entry, key)
  }
  return { version: 1, misAJourLe: raw.misAJourLe, snapshots }
}

function errorMessage(err: unknown): string {
  return err instanceof Error ? err.message : String(err)
}

async function loadSnapshotsFile(files: FileSystemPort, path: string): Promise<SnapshotsFile> {
  let text: string
  try {
    text = await files.read(path)
  } catch (err) {
    if (err instanceof FileNotFoundError) {
      return { version: 1, updatedAt: '', snapshots: {} }
    }
    throw new Error(`Impossible de lire les snapshots "${path}" : ${errorMessage(err)}`, {
      cause: err,
    })
  }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (err) {
    throw new Error(
      `Snapshots corrompus dans "${path}" : JSON invalide (${errorMessage(err)})`,
      { cause: err },
    )
  }

  try {
    return parseWireSnapshotsFile(assertWireSnapshotsFile(parsed))
  } catch (err) {
    throw new Error(`Snapshots invalides dans "${path}" : ${errorMessage(err)}`, { cause: err })
  }
}

function resolveMaxBytes(
  type: MonitoringSourceType,
  overrides?: Partial<Record<MonitoringSourceType, number>>,
): number {
  const override = overrides?.[type]
  return override !== undefined && Number.isFinite(override) && override > 0
    ? Math.floor(override)
    : DEFAULT_MONITORING_MAX_BYTES[type]
}

function formatFetchError(source: MonitoringSource, err: unknown, timeoutMs: number): string {
  if (err instanceof ResponseTooLargeError) {
    return `Source ${source.id} (${source.type}) : ${err.message}`
  }
  if (
    err instanceof HttpTimeoutError ||
    (err instanceof Error && (err.name === 'AbortError' || err.message.startsWith('Timeout (')))
  ) {
    return `Timeout (${timeoutMs} ms)`
  }
  return errorMessage(err)
}

export class RunProgramMonitoring {
  private readonly files: FileSystemPort
  private readonly http: HttpClientPort
  private readonly clock: ClockPort
  private readonly crypto: CryptoHashPort
  private readonly analyzer: ReturnType<typeof createMonitoringAnalyzer>

  constructor(deps: {
    files: FileSystemPort
    http: HttpClientPort
    clock: ClockPort
    crypto: CryptoHashPort
  }) {
    this.files = deps.files
    this.http = deps.http
    this.clock = deps.clock
    this.crypto = deps.crypto
    this.analyzer = createMonitoringAnalyzer((c) => deps.crypto.sha256(c))
  }

  private async fetchSource(
    source: MonitoringSource,
    dateIso: string,
    timeoutMs: number,
    maxBytes: number,
  ): Promise<FetchOutcome> {
    try {
      const response = await this.http.execute(source.url, {
        timeoutMs,
        maxBytes,
        redirect: 'follow',
        headers: {
          'User-Agent': USER_AGENT_MONITORING,
          Accept:
            source.type === 'sitemap'
              ? 'application/xml,text/xml;q=0.9,*/*;q=0.5'
              : source.type === 'pdf'
                ? 'application/pdf,*/*;q=0.5'
                : 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
        },
      })

      if (!response.ok) {
        const detail =
          response.status === 307 || response.status === 403 || response.status === 429
            ? `HTTP ${response.status} (protection anti-bot ou redirection)`
            : `HTTP ${response.status}`
        return { ok: false, httpStatus: response.status, reason: detail }
      }

      if (source.type === 'pdf') {
        const bytes = new Uint8Array(await response.arrayBuffer())
        if (bytes.byteLength === 0) {
          return { ok: false, httpStatus: response.status, reason: 'PDF vide' }
        }
        return {
          ok: true,
          snapshot: {
            id: source.id,
            url: source.url,
            type: 'pdf',
            fingerprint: this.crypto.sha256(bytes),
            checkedAt: dateIso,
            sizeBytes: bytes.byteLength,
            lastModified: response.headers.get('last-modified') ?? undefined,
            etag: response.headers.get('etag') ?? undefined,
          },
        }
      }

      const text = await response.text()

      if (source.type === 'sitemap') {
        const entries = this.analyzer.extractSitemapEntries(
          text,
          source.urlFilter,
          source.ignoreLastmod,
        )
        if (entries.length === 0 && !/<(urlset|sitemapindex)\b/i.test(text)) {
          return { ok: false, httpStatus: response.status, reason: 'Réponse non XML (sitemap invalide)' }
        }
        return {
          ok: true,
          snapshot: {
            id: source.id,
            url: source.url,
            type: 'sitemap',
            fingerprint: this.analyzer.computeSitemapFingerprint(entries),
            checkedAt: dateIso,
            sitemapEntries: entries,
          },
        }
      }

      const normalized = this.analyzer.normalizeHtmlContent(text, response.url || source.url)
      return {
        ok: true,
        snapshot: {
          id: source.id,
          url: source.url,
          type: 'html',
          fingerprint: normalized.fingerprint,
          checkedAt: dateIso,
          title: normalized.title,
          htmlLines: normalized.lines,
          programLinks: normalized.programLinks,
        },
      }
    } catch (err) {
      return { ok: false, reason: formatFetchError(source, err, timeoutMs) }
    }
  }

  async execute(opts: {
    sourcesPath: string
    snapshotsPath: string
    updateSnapshots: boolean
    reportPath?: string
    jsonPath?: string
    candidateFilter?: string
    timeoutMs: number
    pauseMs?: number
    maxBytesByType?: Partial<Record<MonitoringSourceType, number>>
  }): Promise<{ overallResult: MonitoringResult; report: string; savedSnapshotsCount?: number }> {
    const rawManifest = JSON.parse(
      await this.files.read(opts.sourcesPath),
    ) as WireMonitoringSourcesManifest
    const manifest = parseWireSourcesManifest(rawManifest)
    const snapshotsFile = await loadSnapshotsFile(this.files, opts.snapshotsPath)

    const dateIso = this.clock.nowIso()
    const targetSources = opts.candidateFilter
      ? manifest.sources.filter((s) => s.candidateId === opts.candidateFilter)
      : manifest.sources

    const outcomes = await fetchByHost(
      targetSources,
      (source) =>
        this.fetchSource(
          source,
          dateIso,
          opts.timeoutMs,
          resolveMaxBytes(source.type, opts.maxBytesByType),
        ),
      (ms) => this.clock.wait(ms),
      opts.pauseMs ?? SAME_HOST_DELAY_MS,
    )

    const results: MonitoringSourceResult[] = targetSources.map((source, index) => {
      const res = outcomes[index]!
      if (!res.ok) {
        return {
          source,
          status: 'unreachable' as const,
          httpStatus: res.httpStatus,
          unreachableReason: res.reason,
        }
      }
      return this.analyzer.compareWithSnapshot(
        source,
        snapshotsFile.snapshots[source.id],
        res.snapshot,
      )
    })

    const modifiedItems = results.filter((r) => r.status === 'modified')
    const newItems = results.filter((r) => r.status === 'new')
    const unchanged = results.filter((r) => r.status === 'unchanged')
    const expectedUnreachables = results.filter(
      (r) => r.status === 'unreachable' && r.source.expectedUnreachable,
    )
    const unexpectedUnreachables = results.filter(
      (r) => r.status === 'unreachable' && !r.source.expectedUnreachable,
    )
    const changesFingerprint = this.analyzer.computeChangesFingerprint(
      modifiedItems,
      newItems,
      unexpectedUnreachables,
    )

    const overallResult: MonitoringResult = {
      dateIso,
      results,
      modifiedItems,
      newItems,
      unexpectedUnreachables,
      expectedUnreachables,
      unchanged,
      changesDetected:
        modifiedItems.length > 0 || newItems.length > 0 || unexpectedUnreachables.length > 0,
      changesFingerprint,
    }

    let savedSnapshotsCount: number | undefined
    if (opts.updateSnapshots) {
      const updated: Record<string, SourceSnapshot> = { ...snapshotsFile.snapshots }
      for (const r of results) {
        if (r.currentSnapshot) updated[r.source.id] = r.currentSnapshot
      }
      const output: SnapshotsFile = {
        version: 1,
        updatedAt: dateIso,
        snapshots: Object.fromEntries(
          Object.entries(updated).sort(([a], [b]) => a.localeCompare(b)),
        ),
      }
      await this.files.write(
        opts.snapshotsPath,
        `${JSON.stringify(serializeWireSnapshotsFile(output), null, 2)}\n`,
      )
      savedSnapshotsCount = Object.keys(output.snapshots).length
    }

    const report = this.analyzer.generateMarkdownReport(overallResult)
    if (opts.reportPath) {
      await this.files.write(opts.reportPath, `${report}\n`)
    }
    if (opts.jsonPath) {
      // Preserve wire summary JSON keys consumed by `.github/workflows/watch-programs.yml`.
      await this.files.write(
        opts.jsonPath,
        `${JSON.stringify(
          {
            dateIso: overallResult.dateIso,
            changementsDetectes: overallResult.changesDetected,
            empreinteChangements: overallResult.changesFingerprint,
            nbModifies: modifiedItems.length,
            nbNouveaux: newItems.length,
            nbInchanges: unchanged.length,
            nbInaccessiblesInattendus: unexpectedUnreachables.length,
            nbInaccessiblesAttendus: expectedUnreachables.length,
            candidatsTouches: Array.from(
              new Set(
                [...modifiedItems, ...newItems, ...unexpectedUnreachables].map(
                  (r) => r.source.candidateName,
                ),
              ),
            ),
          },
          null,
          2,
        )}\n`,
      )
    }

    return { overallResult, report, savedSnapshotsCount }
  }
}
