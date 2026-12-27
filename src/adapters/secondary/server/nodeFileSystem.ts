/** Adaptateur secondaire Node/Bun pour le système de fichiers (CLI uniquement). */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import type { FileSystemPort } from '../../../application/ports/cli'

export function createNodeFileSystem(): FileSystemPort {
  return {
    list: (dossier) => readdir(dossier),
    read: (chemin) => readFile(chemin, 'utf8'),
    empty: (dossier) => rm(dossier, { recursive: true, force: true }),
    write: async (chemin, contenu) => {
      await mkdir(dirname(chemin), { recursive: true })
      await writeFile(chemin, contenu, 'utf8')
    },
  }
}
