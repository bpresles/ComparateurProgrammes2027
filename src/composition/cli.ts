/** Racines de composition pour les adaptateurs CLI (`scripts/*.ts`). */
import { createFetchHttpClient } from '../adapters/secondary/http/fetchHttpClient'
import { createEnvSiteConfig } from '../adapters/secondary/browser/envSiteConfig'
import { createNodeCrypto } from '../adapters/secondary/server/nodeCrypto'
import { createNodeClock } from '../adapters/secondary/server/nodeClock'
import { createNodeFileSystem } from '../adapters/secondary/server/nodeFileSystem'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticLexiconRepository } from '../adapters/secondary/static/staticLexiconRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramRepository } from '../adapters/secondary/static/staticProgramRepository'
import { createStaticSourceRepository } from '../adapters/secondary/static/staticSourceRepository'
import { RunStaticPrerender } from '../application/use-cases/cli/prerenderCli'
import {
  RunProgramMonitoring,
  SubmitIndexNow,
} from '../application/use-cases/cli/publicationCli'
import {
  ExportMeasureRegistry,
  SyncProposalDictionary,
} from '../application/use-cases/cli/registryCli'
import { ResolveNavigation } from '../application/use-cases/navigation/navigation'

export function createRegistryExportContainer() {
  const fichiers = createNodeFileSystem()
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

export function createIndexNowContainer() {
  const fichiers = createNodeFileSystem()
  const http = createFetchHttpClient()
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
  return {
    runMonitoring: new RunProgramMonitoring({
      files: createNodeFileSystem(),
      http: createFetchHttpClient(),
      clock: createNodeClock(),
      crypto: createNodeCrypto(),
    }),
  }
}

export function createPrerenderContainer() {
  return {
    executerPrerender: new RunStaticPrerender(createNodeFileSystem()),
  }
}
