import { describe, expect, it } from 'bun:test'
import { GRAINE_TIRAGE_DEFAUT } from '../data/choixSociete'
import { genererTirageChoixSociete } from '../model/choixSociete'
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
  const tirageDefaut = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
  const etatValide: EtatMonCandidatPersiste = {
    version: 4,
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
    graineTirage: GRAINE_TIRAGE_DEFAUT,
    reponsesSociete: {
      [tirageDefaut.propositions[0].id]: 'totalement_d_accord',
    },
    horizon: 2032,
    masquerPerimetrePartiel: false,
    snapshotAvantRetraite: null,
  }

  it('sauvegarde, recharge et efface proprement un état valide (avec ou sans grainesParDomaine)', () => {
    const storage = creerMemoireStorage()
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    sauvegarderEtatMonCandidat(etatValide, storage)
    expect(chargerEtatMonCandidat(storage)).toEqual(etatValide)

    const graineSante = 987654321
    const tirageSurcharge = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT, { sante: graineSante })
    const etatSurcharge: EtatMonCandidatPersiste = {
      ...etatValide,
      grainesParDomaine: { sante: graineSante },
      reponsesSociete: {
        [tirageSurcharge.parDomaine.sante[0].id]: 'plutot_d_accord',
      },
    }
    sauvegarderEtatMonCandidat(etatSurcharge, storage)
    expect(chargerEtatMonCandidat(storage)).toEqual(etatSurcharge)

    effacerEtatMonCandidat(storage)
    expect(chargerEtatMonCandidat(storage)).toBeNull()
  })

  it('rejette les données corrompues, incompatibles ou hors bornes', () => {
    const storage = creerMemoireStorage()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, '{json-invalide')
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, version: 1 }))
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, version: 2 }))
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, version: 3 }))
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, version: 5 }))
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(
      CLE_STOCKAGE_MON_CANDIDAT,
      JSON.stringify({ ...etatValide, grainesParDomaine: { inexistant: 42 } }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(
      CLE_STOCKAGE_MON_CANDIDAT,
      JSON.stringify({ ...etatValide, grainesParDomaine: { sante: 0 } }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, graineTirage: 0 }))
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    storage.setItem(CLE_STOCKAGE_MON_CANDIDAT, JSON.stringify({ ...etatValide, graineTirage: 1.5 }))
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
        reponsesSociete: { 'prop-inconnue': 'totalement_d_accord' },
      }),
    )
    expect(chargerEtatMonCandidat(storage)).toBeNull()

    // Un ID issu d'une autre graine (absent du tirage courant) doit être rejeté
    const autreTirage = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT + 1)
    const idsCourants = new Set(tirageDefaut.propositions.map((p) => p.id))
    const propAutreGraine = autreTirage.propositions.find((p) => !idsCourants.has(p.id))
    if (propAutreGraine) {
      storage.setItem(
        CLE_STOCKAGE_MON_CANDIDAT,
        JSON.stringify({
          ...etatValide,
          reponsesSociete: { [propAutreGraine.id]: 'totalement_d_accord' },
        }),
      )
      expect(chargerEtatMonCandidat(storage)).toBeNull()
    }
  })

  it('reste SSR-safe sans window/localStorage', () => {
    expect(lireSnapshotMonCandidatServeur()).toBeNull()
    expect(chargerEtatMonCandidat()).toBeNull()
    expect(() => sauvegarderEtatMonCandidat(etatValide)).not.toThrow()
    expect(() => effacerEtatMonCandidat()).not.toThrow()
  })
})
