import { describe, expect, it, mock } from 'bun:test'
import { createHttpRegistry } from './httpRegistry'

const response = (ok: boolean, status: number, body: unknown) => ({
  ok,
  status,
  json: async () => body,
})

describe('createHttpRegistry', () => {
  it('lit l’index une seule fois', async () => {
    const requestFn = mock(async () => response(true, 200, { lepen: {} }))
    const registry = createHttpRegistry({ base: '/', requestFn })
    expect(await registry.readIndex()).toEqual({ lepen: {} })
    expect(await registry.readIndex()).toEqual({ lepen: {} })
    expect(requestFn).toHaveBeenCalledTimes(1)
    expect(requestFn).toHaveBeenCalledWith('/registre/index.json')
  })

  it('lit les mesures du candidat et du domaine demandés et traduit le format JSON', async () => {
    const requestFn = mock(async () =>
      response(true, 200, {
        'san-1': [
          {
            mesure: 'M',
            citation: 'C',
            source: 'https://exemple.fr',
            date: '01/12/2026',
            emplacement: 'p.1',
            autresSources: [],
          },
        ],
      }),
    )
    const registry = createHttpRegistry({ base: '/b/', requestFn })
    expect(await registry.readMeasures('lepen', 'sante')).toEqual({
      'san-1': [
        {
          measure: 'M',
          quote: 'C',
          source: 'https://exemple.fr',
          date: '01/12/2026',
          location: 'p.1',
          otherSources: [],
        },
      ],
    })
    expect(requestFn).toHaveBeenCalledTimes(1)
    expect(requestFn).toHaveBeenCalledWith('/b/registre/lepen/sante.json')
  })

  it('propage un refus du serveur puis réessaie à la lecture suivante', async () => {
    const requestFn = mock(async () => response(true, 200, {}))
    requestFn.mockImplementationOnce(async () => response(false, 404, null))
    const registry = createHttpRegistry({ base: '/', requestFn })
    await expect(registry.readIndex()).rejects.toThrow('Registre indisponible (404) : /registre/index.json')
    expect(await registry.readIndex()).toEqual({})
    expect(requestFn).toHaveBeenCalledTimes(2)
  })

  it('propage une panne réseau', async () => {
    const requestFn = mock(async () => {
      throw new Error('réseau')
    })
    await expect(createHttpRegistry({ base: '/', requestFn }).readIndex()).rejects.toThrow('réseau')
  })
})
