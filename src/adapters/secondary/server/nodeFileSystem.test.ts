import { afterEach, describe, expect, it } from 'bun:test'
import { mkdtemp, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { FileNotFoundError } from '../../../application/ports/cli'
import { createNodeFileSystem } from './nodeFileSystem'

const tempDirs: string[] = []

afterEach(async () => {
  await Promise.all(tempDirs.splice(0).map((dir) => rm(dir, { recursive: true, force: true })))
})

async function createTempDir(): Promise<string> {
  const dir = await mkdtemp(join(tmpdir(), 'veille-fs-'))
  tempDirs.push(dir)
  return dir
}

describe('createNodeFileSystem', () => {
  it('lit, écrit avec création de dossiers, liste et vide un dossier', async () => {
    const dir = await createTempDir()
    const files = createNodeFileSystem()
    const nested = join(dir, 'nested')

    await files.write(join(nested, 'file.txt'), 'contenu')
    expect(await files.read(join(nested, 'file.txt'))).toBe('contenu')
    expect(await files.list(nested)).toEqual(['file.txt'])

    await files.empty(nested)
    await expect(files.list(nested)).rejects.toThrow()
  })

  it('map un fichier absent sur FileNotFoundError', async () => {
    const dir = await createTempDir()
    const files = createNodeFileSystem()
    const missing = join(dir, 'absent.json')

    const caught = await files.read(missing).then(
      () => null,
      (err: unknown) => err,
    )
    expect(caught instanceof FileNotFoundError).toBe(true)
    if (!(caught instanceof FileNotFoundError)) throw new Error('FileNotFoundError attendu')
    expect(caught.path).toBe(missing)
  })
})
