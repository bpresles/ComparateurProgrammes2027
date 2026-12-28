import { resolve } from 'node:path'
import {
  createMonitoringContainer,
  fetchByHost,
  parseWireSourcesManifest,
  SAME_HOST_DELAY_MS,
  type CheckStatus,
  type FetchOutcome,
  type HtmlDiff,
  type MonitoringResult,
  type MonitoringSource,
  type MonitoringSourceResult,
  type MonitoringSourcesManifest,
  type MonitoringSourceType,
  type PdfDiff,
  type SitemapDiff,
  type SitemapEntry,
  type SnapshotsFile,
  type SourceSnapshot,
  type WireMonitoringSource,
  type WireMonitoringSourcesManifest,
  type WireSnapshotsFile,
  type WireSourceSnapshot,
} from '../src/composition/cli'

export type {
  HtmlDiff,
  PdfDiff,
  SitemapDiff,
  SitemapEntry,
  SnapshotsFile,
  MonitoringSourcesManifest,
  WireMonitoringSourcesManifest,
  WireMonitoringSource,
  WireSnapshotsFile,
  WireSourceSnapshot,
  FetchOutcome,
  MonitoringSourceResult,
  MonitoringResult,
  SourceSnapshot,
  MonitoringSource,
  CheckStatus,
  MonitoringSourceType,
}
export { parseWireSourcesManifest, SAME_HOST_DELAY_MS, fetchByHost }

const { sha256: computeSha256, analyzer } = createMonitoringContainer()

export function sha256(content: string | Uint8Array): string {
  return computeSha256(content)
}

export const {
  decodeHtmlEntities,
  normalizeLastmodDate,
  extractSitemapEntries,
  computeSitemapFingerprint,
  computeSitemapDiff,
  normalizeHtmlContent,
  computeHtmlDiff,
  computeChangesFingerprint,
  generateMarkdownReport,
  compareWithSnapshot,
} = analyzer

interface CliOptions {
  updateSnapshots: boolean
  reportPath?: string
  jsonPath?: string
  candidateFilter?: string
  timeoutMs: number
  maxBytesByType: Partial<Record<MonitoringSourceType, number>>
}

const MAX_BYTES_FLAGS: Readonly<Record<string, MonitoringSourceType>> = {
  '--max-html-bytes': 'html',
  '--max-sitemap-bytes': 'sitemap',
  '--max-pdf-bytes': 'pdf',
}

function parseArgs(argv: readonly string[]): CliOptions {
  const opts: CliOptions = { updateSnapshots: false, timeoutMs: 15000, maxBytesByType: {} }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === undefined) continue
    if (arg === '--update-snapshots' || arg === '--init') {
      opts.updateSnapshots = true
    } else if (arg === '--rapport' && argv[i + 1]) {
      opts.reportPath = argv[++i]
    } else if (arg === '--json' && argv[i + 1]) {
      opts.jsonPath = argv[++i]
    } else if (arg === '--candidat' && argv[i + 1]) {
      opts.candidateFilter = argv[++i]
    } else if (arg === '--timeout' && argv[i + 1]) {
      const n = Number(argv[++i])
      if (Number.isFinite(n) && n >= 1000) opts.timeoutMs = n
    } else {
      const type = MAX_BYTES_FLAGS[arg]
      if (type !== undefined && argv[i + 1] !== undefined) {
        const n = Number(argv[++i])
        if (Number.isInteger(n) && n > 0) opts.maxBytesByType[type] = n
      }
    }
  }
  return opts
}

async function runMonitoring(): Promise<void> {
  const opts = parseArgs(process.argv.slice(2))
  const root = process.cwd()
  const { runMonitoring: useCase } = createMonitoringContainer()

  const { overallResult, report, savedSnapshotsCount } = await useCase.execute({
    sourcesPath: resolve(root, 'veille/sources.json'),
    snapshotsPath: resolve(root, 'veille/snapshots.json'),
    updateSnapshots: opts.updateSnapshots,
    reportPath: opts.reportPath ? resolve(root, opts.reportPath) : undefined,
    jsonPath: opts.jsonPath ? resolve(root, opts.jsonPath) : undefined,
    candidateFilter: opts.candidateFilter,
    timeoutMs: opts.timeoutMs,
    maxBytesByType: opts.maxBytesByType,
  })

  if (opts.updateSnapshots && savedSnapshotsCount !== undefined) {
    console.log(
      `Snapshots mis à jour dans veille/snapshots.json (${savedSnapshotsCount} sources enregistrées, ${overallResult.expectedUnreachables.length} protégées, ${overallResult.unexpectedUnreachables.length} en erreur).`,
    )
  }

  console.log(report)
}

if (import.meta.main) {
  runMonitoring().catch((err) => {
    console.error('Erreur lors de la veille des programmes :', err)
    process.exit(1)
  })
}
