/** Adaptateur secondaire Node/Bun pour le système de fichiers (CLI uniquement). */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { FileNotFoundError, type FileSystemPort } from '../../../application/ports/cli'

function isEnoent(err: unknown): boolean {
  return typeof err === 'object' && err !== null && 'code' in err && err.code === 'ENOENT'
}

export function createNodeFileSystem(): FileSystemPort {
  return {
    list: (dossier) => readdir(dossier),
    read: async (chemin) => {
      try {
        return await readFile(chemin, 'utf8')
      } catch (err) {
        if (isEnoent(err)) throw new FileNotFoundError(chemin)
        throw err
      }
    },
    empty: (dossier) => rm(dossier, { recursive: true, force: true }),
    write: async (chemin, contenu) => {
      await mkdir(dirname(chemin), { recursive: true })
      await writeFile(chemin, contenu, 'utf8')
    },
  }
}
