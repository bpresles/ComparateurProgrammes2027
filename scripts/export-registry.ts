/**
 * Publie le recensement des mesures dans `public/registre/`.
 * Usage : bun run registre:export <dossier-données> (ou variable REGISTRE_DIR).
 * Le dossier contient `registre/<candidat>.json` et `axes/affectation-finale.json`.
 */
import { join } from 'node:path'
import { createNodeFileSystem } from '../src/adapters/secondary/server/nodeFileSystem'
import { createStaticProgramRepository } from '../src/adapters/secondary/static/staticProgramRepository'
import type { FileSystemPort } from '../src/application/ports/cli'
import { ExportMeasureRegistry } from '../src/application/use-cases/cli/registryCli'
import { syncProposalDictionary } from './sync-society-proposals'

export type FileSystem = FileSystemPort

export const diskFiles: FileSystem = createNodeFileSystem()

export async function exportRegistry({
  source,
  destination,
  files: fichiers,
}: {
  source: string | undefined
  destination: string
  files: FileSystem
}): Promise<{ published: number; excluded: number }> {
  const casUsage = new ExportMeasureRegistry({
    files: fichiers,
    programs: createStaticProgramRepository(),
  })
  return casUsage.execute({ source, destination })
}

if (import.meta.main) {
  const destination = join(import.meta.dirname, '..', 'public', 'registre')
  const bilan = await exportRegistry({
    source: process.argv[2] ?? process.env.REGISTRE_DIR,
    destination,
    files: diskFiles,
  })
  console.log(`${bilan.published} mesures publiées, ${bilan.excluded} écartées.`)
  const bilanSync = await syncProposalDictionary({ registryDir: destination })
  console.log(
    `Dictionnaire Pilier C synchronisé : ${bilanSync.eligibleTotal} / ${bilanSync.catalogTotal} propositions éligibles.`,
  )
}
