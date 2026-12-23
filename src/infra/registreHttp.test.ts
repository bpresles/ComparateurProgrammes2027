import { describe, expect, it, mock } from 'bun:test'
import { creerRegistreHttp } from './registreHttp'

const reponse = (ok: boolean, status: number, corps: unknown) => ({ ok, status, json: async () => corps })

describe('creerRegistreHttp', () => {
  it('lit l’index une seule fois', async () => {
    const requete = mock(async () => reponse(true, 200, { lepen: {} }))
    const registre = creerRegistreHttp({ base: '/', requete })
    expect(await registre.lireIndex()).toEqual({ lepen: {} })
    expect(await registre.lireIndex()).toEqual({ lepen: {} })
    expect(requete).toHaveBeenCalledTimes(1)
    expect(requete).toHaveBeenCalledWith('/registre/index.json')
  })

  it('lit les mesures du candidat et du domaine demandés', async () => {
    const requete = mock(async () => reponse(true, 200, { 'san-1': [] }))
    const registre = creerRegistreHttp({ base: '/b/', requete })
    expect(await registre.lireMesures('lepen', 'sante')).toEqual({ 'san-1': [] })
    expect(requete).toHaveBeenCalledTimes(1)
    expect(requete).toHaveBeenCalledWith('/b/registre/lepen/sante.json')
  })

  it('propage un refus du serveur puis réessaie à la lecture suivante', async () => {
    const requete = mock(async () => reponse(true, 200, {}))
    requete.mockImplementationOnce(async () => reponse(false, 404, null))
    const registre = creerRegistreHttp({ base: '/', requete })
    await expect(registre.lireIndex()).rejects.toThrow('Registre indisponible (404) : /registre/index.json')
    expect(await registre.lireIndex()).toEqual({})
    expect(requete).toHaveBeenCalledTimes(2)
  })

  it('propage une panne réseau', async () => {
    const requete = mock(async () => {
      throw new Error('réseau')
    })
    await expect(creerRegistreHttp({ base: '/', requete }).lireIndex()).rejects.toThrow('réseau')
  })
})
