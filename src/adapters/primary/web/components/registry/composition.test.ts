import { afterEach, describe, expect, it, spyOn } from 'bun:test'
import { createBrowserContainer } from '../../../../../composition/browser'

afterEach(() => {
  spyOn(globalThis, 'fetch').mockRestore()
})

describe('composition du registre', () => {
  it('relie les cas d’usage aux fichiers publiés et aux fiches réelles', async () => {
    const fetcher = spyOn(globalThis, 'fetch').mockImplementation((async (url: string) =>
      Response.json(url.endsWith('index.json') ? { lepen: { 'san-1': 2 } } : {})) as never)

    const { countAxisMeasures: compterMesuresAxe, measureCoverage: mesurerCouverture, queryAxisMeasures: consulterMesuresAxe } =
      createBrowserContainer()

    expect(await compterMesuresAxe.execute({ candidateId: 'lepen', axisId: 'san-1' })).toBe(2)
    expect((await mesurerCouverture.execute('lepen')).documentedEntries).toBeGreaterThan(0)
    expect(
      await consulterMesuresAxe.execute({ candidateId: 'lepen', categoryId: 'sante', axisId: 'san-1' }),
    ).toEqual([])
    expect(fetcher.mock.calls.map((c) => c[0])).toEqual([
      '/registre/index.json',
      '/registre/lepen/sante.json',
    ])
  })
})
