import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import * as disque from 'node:fs/promises'
import { exporter, fichiersDisque, type Fichiers } from './exporte-registre'

afterEach(() => mock.restore())

const mesure = { id: 'x-1', mesure: 'M', citation: 'C', source: 'https://exemple.fr' }

function fauxFichiers(affectation: Record<string, string>) {
  return {
    lister: mock(async () => ['lepen.json', 'notes.md']),
    lire: mock(async (chemin: string) =>
      JSON.stringify(chemin.endsWith('lepen.json') ? [mesure] : affectation),
    ),
    vider: mock(async () => {}),
    ecrire: mock<Fichiers['ecrire']>(async () => {}),
  }
}

describe('exporter', () => {
  it.each([undefined, ''])('exige un dossier de données (%p)', async (source) => {
    const fichiers = fauxFichiers({})
    await expect(exporter({ source, destination: 'out', fichiers })).rejects.toThrow('REGISTRE_DIR')
    expect(fichiers.lister).not.toHaveBeenCalled()
    expect(fichiers.vider).not.toHaveBeenCalled()
  })

  it('écrit l’index et un fichier par domaine, après avoir vidé la destination', async () => {
    const fichiers = fauxFichiers({ 'x-1': 'san-1' })
    expect(await exporter({ source: 'in', destination: 'out', fichiers })).toEqual({ publiees: 1, ecartees: 0 })
    expect(fichiers.lister).toHaveBeenCalledWith('in/registre')
    expect(fichiers.lire.mock.calls).toEqual([['in/registre/lepen.json'], ['in/axes/affectation-finale.json']])
    expect(fichiers.vider).toHaveBeenCalledTimes(1)
    expect(fichiers.vider).toHaveBeenCalledWith('out')
    expect(fichiers.ecrire).toHaveBeenCalledTimes(19)
    expect(fichiers.ecrire).toHaveBeenCalledWith('out/index.json', '{"lepen":{"san-1":1}}')
    expect(fichiers.ecrire).toHaveBeenCalledWith('out/lepen/culture.json', '{}')
  })

  it('ne touche pas à la destination si les données sont invalides', async () => {
    const fichiers = fauxFichiers({})
    await expect(exporter({ source: 'in', destination: 'out', fichiers })).rejects.toThrow('Mesure sans axe connu')
    expect(fichiers.vider).not.toHaveBeenCalled()
    expect(fichiers.ecrire).not.toHaveBeenCalled()
  })
})

describe('fichiersDisque', () => {
  it('délègue au système de fichiers en créant les dossiers', async () => {
    const lister = spyOn(disque, 'readdir').mockResolvedValue(['a'] as never)
    const lire = spyOn(disque, 'readFile').mockResolvedValue('contenu' as never)
    const vider = spyOn(disque, 'rm').mockResolvedValue(undefined)
    const creer = spyOn(disque, 'mkdir').mockResolvedValue(undefined)
    const ecrire = spyOn(disque, 'writeFile').mockResolvedValue(undefined)

    expect(await fichiersDisque.lister('d')).toEqual(['a'])
    expect(await fichiersDisque.lire('f')).toBe('contenu')
    await fichiersDisque.vider('d')
    await fichiersDisque.ecrire('d/s/f.json', '{}')

    expect(lister).toHaveBeenCalledTimes(1)
    expect(lister).toHaveBeenCalledWith('d')
    expect(lire).toHaveBeenCalledTimes(1)
    expect(lire).toHaveBeenCalledWith('f', 'utf8')
    expect(vider).toHaveBeenCalledTimes(1)
    expect(vider).toHaveBeenCalledWith('d', { recursive: true, force: true })
    expect(creer).toHaveBeenCalledTimes(1)
    expect(creer).toHaveBeenCalledWith('d/s', { recursive: true })
    expect(ecrire).toHaveBeenCalledTimes(1)
    expect(ecrire).toHaveBeenCalledWith('d/s/f.json', '{}')
  })
})
