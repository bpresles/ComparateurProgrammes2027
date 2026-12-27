/** Racines de composition pour les adaptateurs CLI (`scripts/*.ts`). */
import { createFetchHttpClient } from '../adapters/secondary/http/fetchHttpClient'
import { createEnvSiteConfig } from '../adapters/secondary/config/envSiteConfig'
import { createNodeCrypto } from '../adapters/secondary/server/nodeCrypto'
import { createNodeClock } from '../adapters/secondary/server/nodeClock'
import { createNodeFileSystem } from '../adapters/secondary/server/nodeFileSystem'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticLexiconRepository } from '../adapters/secondary/static/staticLexiconRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramRepository } from '../adapters/secondary/static/staticProgramRepository'
import { createStaticSourceRepository } from '../adapters/secondary/static/staticSourceRepository'
import type { FileSystemPort } from '../application/ports/cli'
import { RunStaticPrerender } from '../application/use-cases/cli/prerenderCli'
import {
  RunProgramMonitoring,
  SubmitIndexNow,
  type IndexNowResult,
} from '../application/use-cases/cli/publicationCli'
import {
  ExportMeasureRegistry,
  SyncProposalDictionary,
} from '../application/use-cases/cli/registryCli'
import { ResolveNavigation } from '../application/use-cases/navigation/navigation'
import {
  buildIndexNowPayload,
  extractSitemapUrls,
  INDEXNOW_ENDPOINT,
  type IndexNowPayload,
} from '../domain/ingestion/indexNow'
import {
  buildProposalDictionary as buildProposalDictionaryPure,
  type DictionarySyncSummary,
  type RegistryDataByPair,
} from '../domain/ingestion/proposalDictionary'
import { createReformulationModule } from '../domain/ingestion/proposalReformulation'
import { SAME_HOST_DELAY_MS, fetchByHost } from '../domain/monitoring/hostPolicy'
import { createMonitoringAnalyzer } from '../domain/monitoring/monitoringAnalyzer'
import {
  parseWireSourcesManifest,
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
} from '../domain/monitoring/types'
import type {
  ProposalDictionary,
  ProposalDictionaryEntry,
} from '../domain/myCandidate/contracts'
import type { ProgramCategoryId } from '../domain/programs/types'
import type { CandidateId } from '../domain/shared/types'

export type {
  CheckStatus,
  DictionarySyncSummary,
  FetchOutcome,
  FileSystemPort,
  HtmlDiff,
  IndexNowPayload,
  IndexNowResult,
  MonitoringResult,
  MonitoringSource,
  MonitoringSourceResult,
  MonitoringSourcesManifest,
  MonitoringSourceType,
  PdfDiff,
  ProposalDictionary,
  ProposalDictionaryEntry,
  RegistryDataByPair,
  SitemapDiff,
  SitemapEntry,
  SnapshotsFile,
  SourceSnapshot,
  WireMonitoringSource,
  WireMonitoringSourcesManifest,
  WireSnapshotsFile,
  WireSourceSnapshot,
}

export {
  buildIndexNowPayload,
  extractSitemapUrls,
  fetchByHost,
  INDEXNOW_ENDPOINT,
  parseWireSourcesManifest,
  SAME_HOST_DELAY_MS,
}

export interface BuildDictionaryParams {
  readonly domains: readonly ProgramCategoryId[]
  readonly candidates: readonly CandidateId[]
  readonly data: RegistryDataByPair
  readonly statements?: Readonly<Record<string, string>>
  readonly explanations?: Readonly<Record<string, string>>
}

export function buildProposalDictionary(
  params: BuildDictionaryParams,
): ProposalDictionary {
  const reformulation = createReformulationModule(
    createStaticLexiconRepository().getReformulationLexicons(),
  )
  return buildProposalDictionaryPure({ ...params, reformulation })
}

export function createRegistryExportContainer(deps?: { files?: FileSystemPort }) {
  const fichiers = deps?.files ?? createNodeFileSystem()
  const programmes = createStaticProgramRepository()
  const candidats = createStaticCandidateRepository()
  const lexiques = createStaticLexiconRepository()
  return {
    files: fichiers,
    candidateIds: candidats.listCandidates().map((c) => c.id),
    exporterRegistre: new ExportMeasureRegistry({ files: fichiers, programs: programmes }),
    synchroniserDictionnaire: new SyncProposalDictionary({
      files: fichiers,
      programs: programmes,
      lexicons: lexiques,
    }),
  }
}

export function createIndexNowContainer(deps?: {
  fetchImpl?: (input: string | URL | Request, init?: RequestInit) => Promise<Response>
}) {
  const fichiers = createNodeFileSystem()
  const http = createFetchHttpClient(deps?.fetchImpl)
  const sources = createStaticSourceRepository()
  const configSite = createEnvSiteConfig(sources)
  const resoudreNavigation = new ResolveNavigation({
    candidates: createStaticCandidateRepository(),
    programs: createStaticProgramRepository(),
    macro: createStaticMacroRepository(),
  })
  return {
    files: fichiers,
    siteConfig: configSite,
    resolveNavigation: resoudreNavigation,
    soumettreIndexNow: new SubmitIndexNow(http),
  }
}

export function createMonitoringContainer() {
  const crypto = createNodeCrypto()
  const sha256 = (content: string | Uint8Array): string => crypto.sha256(content)
  return {
    runMonitoring: new RunProgramMonitoring({
      files: createNodeFileSystem(),
      http: createFetchHttpClient(),
      clock: createNodeClock(),
      crypto,
    }),
    sha256,
    analyzer: createMonitoringAnalyzer(sha256),
  }
}

export function createPrerenderContainer() {
  return {
    executerPrerender: new RunStaticPrerender(createNodeFileSystem()),
  }
}
