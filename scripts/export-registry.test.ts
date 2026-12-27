import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import * as disk from 'node:fs/promises'
import { exportRegistry, diskFiles, type FileSystem } from './export-registry'

afterEach(() => mock.restore())

const rawMeasure = { id: 'x-1', mesure: 'M', citation: 'C', source: 'https://exemple.fr' }

function fakeFiles(assignment: Record<string, string>) {
  return {
    list: mock(async () => ['lepen.json', 'notes.md']),
    read: mock(async (path: string) =>
      JSON.stringify(path.endsWith('lepen.json') ? [rawMeasure] : assignment),
    ),
    empty: mock(async () => {}),
    write: mock<FileSystem['write']>(async () => {}),
  }
}

describe('exportRegistry', () => {
  it.each([undefined, ''])('exige un dossier de données (%p)', async (source) => {
    const files = fakeFiles({})
    await expect(exportRegistry({ source, destination: 'out', files })).rejects.toThrow('REGISTRE_DIR')
    expect(files.list).not.toHaveBeenCalled()
    expect(files.empty).not.toHaveBeenCalled()
  })

  it('écrit l’index et un fichier par domaine, après avoir vidé la destination', async () => {
    const files = fakeFiles({ 'x-1': 'san-1' })
    expect(await exportRegistry({ source: 'in', destination: 'out', files })).toEqual({ published: 1, excluded: 0 })
    expect(files.list).toHaveBeenCalledWith('in/registre')
    expect(files.read.mock.calls).toEqual([['in/registre/lepen.json'], ['in/axes/affectation-finale.json']])
    expect(files.empty).toHaveBeenCalledTimes(1)
    expect(files.empty).toHaveBeenCalledWith('out')
    expect(files.write).toHaveBeenCalledTimes(19)
    expect(files.write).toHaveBeenCalledWith('out/index.json', '{"lepen":{"san-1":1}}')
    expect(files.write).toHaveBeenCalledWith('out/lepen/culture.json', '{}')
  })

  it('ne touche pas à la destination si les données sont invalides', async () => {
    const files = fakeFiles({})
    await expect(exportRegistry({ source: 'in', destination: 'out', files })).rejects.toThrow('Mesure sans axe connu')
    expect(files.empty).not.toHaveBeenCalled()
    expect(files.write).not.toHaveBeenCalled()
  })
})

describe('diskFiles', () => {
  it('délègue au système de fichiers en créant les dossiers', async () => {
    const list = spyOn(disk, 'readdir').mockResolvedValue(['a'] as never)
    const read = spyOn(disk, 'readFile').mockResolvedValue('contenu' as never)
    const empty = spyOn(disk, 'rm').mockResolvedValue(undefined)
    const mkdir = spyOn(disk, 'mkdir').mockResolvedValue(undefined)
    const write = spyOn(disk, 'writeFile').mockResolvedValue(undefined)

    expect(await diskFiles.list('d')).toEqual(['a'])
    expect(await diskFiles.read('f')).toBe('contenu')
    await diskFiles.empty('d')
    await diskFiles.write('d/s/f.json', '{}')

    expect(list).toHaveBeenCalledTimes(1)
    expect(list).toHaveBeenCalledWith('d')
    expect(read).toHaveBeenCalledTimes(1)
    expect(read).toHaveBeenCalledWith('f', 'utf8')
    expect(empty).toHaveBeenCalledTimes(1)
    expect(empty).toHaveBeenCalledWith('d', { recursive: true, force: true })
    expect(mkdir).toHaveBeenCalledTimes(1)
    expect(mkdir).toHaveBeenCalledWith('d/s', { recursive: true })
    expect(write).toHaveBeenCalledTimes(1)
    expect(write).toHaveBeenCalledWith('d/s/f.json', '{}', 'utf8')
  })
})
