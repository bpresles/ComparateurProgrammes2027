import { resolve } from 'node:path'
import { createNodeCrypto } from '../src/adapters/secondary/server/nodeCrypto'
import { createMonitoringContainer } from '../src/composition/cli'
import { createMonitoringAnalyzer } from '../src/domain/monitoring/monitoringAnalyzer'
import { SAME_HOST_DELAY_MS, fetchByHost } from '../src/domain/monitoring/hostPolicy'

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
} from '../src/domain/monitoring/types'
export { parseWireSourcesManifest } from '../src/domain/monitoring/types'

const nodeCrypto = createNodeCrypto()

export function sha256(content: string | Uint8Array): string {
  return nodeCrypto.sha256(content)
}

const analyzer = createMonitoringAnalyzer(sha256)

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

export { SAME_HOST_DELAY_MS, fetchByHost }

interface CliOptions {
  updateSnapshots: boolean
  reportPath?: string
  jsonPath?: string
  candidateFilter?: string
  timeoutMs: number
}

function parseArgs(argv: readonly string[]): CliOptions {
  const opts: CliOptions = { updateSnapshots: false, timeoutMs: 15000 }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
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
