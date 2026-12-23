import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { compterMesuresAxe, consulterMesuresAxe, mesurerCouverture } from './composition'

afterEach(() => mock.restore())

describe('composition du registre', () => {
  it('relie les cas d’usage aux fichiers publiés et aux fiches réelles', async () => {
    const fetcher = spyOn(globalThis, 'fetch').mockImplementation((async (url: string) =>
      Response.json(url.endsWith('index.json') ? { lepen: { 'san-1': 2 } } : {})) as never)

    expect(await compterMesuresAxe.execute({ candidatId: 'lepen', axeId: 'san-1' })).toBe(2)
    expect((await mesurerCouverture.execute('lepen')).fichesDocumentees).toBeGreaterThan(0)
    expect(await consulterMesuresAxe.execute({ candidatId: 'lepen', categorieId: 'sante', axeId: 'san-1' })).toEqual([])
    expect(fetcher.mock.calls.map((c) => c[0])).toEqual(['/registre/index.json', '/registre/lepen/sante.json'])
  })
})
