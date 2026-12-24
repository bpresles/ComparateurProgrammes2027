import { describe, expect, it } from 'bun:test'
import { SITUATIONS_CHOIX_SOCIETE } from '../data/choixSociete'
import { ORDRE_PRIORITES_DEFAUT } from '../model/monCandidat'
import {
  chargerEtatMonCandidat,
  CLE_STOCKAGE_MON_CANDIDAT,
  effacerEtatMonCandidat,
  lireSnapshotMonCandidatServeur,
  sauvegarderEtatMonCandidat,
  type EtatMonCandidatPersiste,
} from './stockageMonCandidat'

function creerMemoireStorage(): Storage {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (idx: number) => [...map.keys()][idx] ?? null,
    removeItem: (k: string) => {
      map.delete(k)
    },
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
  }
}

describe('stockageMonCandidat', () => {
  const etatValide: EtatMonCandidatPersiste = {
    version: 1,
    etape: 4,
    profilActifId: 'famille-classe-moyenne',
    saisieFoyer: {
      revenuNetImposable: 56_000,
      situationFamiliale: 'couple',
      nbEnfants: 2,
      age: 40,
      statutPro: 'salarie_prive',
      logement: 'proprietaire',
      forteDepenseEnergie: true,
    },
    priorites: [...ORDRE_PRIORITES_DEFAUT],
    etape2Confirmee: true,
    reponsesSociete: {
      [SITUATIONS_CHOIX_SOCIETE[0].id]: 'totalement_d_accord',
    },
    horizon: 2032,
    masquerPerimetrePartiel: false,
    snapshotAvantRetraite: null,
  }

  it('sauvegarde, recharge et efface proprement un état valide', () => {
    const storage = creerMemoireStorage()
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    sauvegarderEtatMonCandidat(etatValide, storage)
    const charge = chargerEtatMonCandidat(storage)
    expect(charge).toEqual(etatValide)

    effacerEtatMonCandidat(storage)
    expect(chargerEtatMonCandidat(storage)).toBeNull()
  })

  it('rejette les données corrompues, incompatibles ou hors bornes', () => {
    const storage = creerMemoireStorage()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, '{json-invalide')
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, version: 2 }))
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(
      CLE_STOCKAGE_MON_CANDIDAT,
      JSON.stringify({ ...etatValide, priorites: ORDRE_PRIORITES_DEFAUT.slice(0, 5) }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(
      CLE_STOCKAGE_MON_CANDIDAT,
      JSON.stringify({ ...etatValide, horizon: 2040 }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(
      CLE_STOCKAGE_MON_CANDIDAT,
      JSON.stringify({
        ...etatValide,
        saisieFoyer: { ...etatValide.saisieFoyer, age: 12 },
      }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(
      CLE_STOCKAGE_MON_CANDIDAT,
      JSON.stringify({
        ...etatValide,
        reponsesSociete: { 'aff-inconnue': 'totalement_d_accord' },
      }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()
  })

  it('reste SSR-safe sans window/localStorage', () => {
    expect(lireSnapshotMonCandidatServeur()).toBeNull()
    expect(chargerEtatMonCandidat()).toBeNull()
    expect(() => sauvegarderEtatMonCandidat(etatValide)).not.toThrow()
    expect(() => effacerEtatMonCandidat()).not.toThrow()
  })
})
