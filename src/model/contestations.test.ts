import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { CONTESTATIONS } from '../data/contestations'
import { TAUX_PALIER_JURIDIQUE } from '../data/parametresModele'
import { PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { SOURCES } from '../data/sources'
import { montantEffectifMesure, profilMesure } from './moteur'
import type { MesureProgramme } from './types'

const MESURE: MesureProgramme = {
  id: 'test',
  libelle: 'test',
  categorie: 'recettes_conso_ecolo_fraude',
  sousType: 'fraude',
  montantAnneePleine: 10,
  profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  statut: 'officiel-programme',
  refs: [],
  contestation: { ...CONTESTATIONS['rn-fraude-tva'], montantCredible: 4, profilCredible: [0.5] },
}

describe('montants crédibles issus de l’audit', () => {
  it('sont ignorés en Programme à 100 %', () => {
    expect(montantEffectifMesure(MESURE, '100')).toBe(10)
    expect(profilMesure(MESURE, '100')).toBe(MESURE.profil)
  })

  it('remplacent le taux générique en Médian et Révision des traités, sans double décote', () => {
    for (const sc of ['median', 'rupture'] as const) {
      expect(montantEffectifMesure(MESURE, sc)).toBe(4)
      expect(profilMesure(MESURE, sc)).toEqual([0.5])
    }
  })

  it('restent soumis au palier juridique', () => {
    for (const palierJuridique of ['B', 'C', 'D'] as const) {
      for (const sc of ['median', 'rupture'] as const) {
        expect(montantEffectifMesure({ ...MESURE, palierJuridique }, sc)).toBeCloseTo(
          4 * TAUX_PALIER_JURIDIQUE[sc][palierJuridique],
          12,
        )
      }
    }
  })

  it('accompagnent chaque contestation d’une fourchette ordonnée, d’une source et d’une explication', () => {
    for (const [id, c] of Object.entries(CONTESTATIONS)) {
      expect(c.bas, id).toBeLessThanOrEqual(c.central)
      expect(c.central, id).toBeLessThanOrEqual(c.haut)
      expect(c.explication.trim().length, id).toBeGreaterThan(20)
      expect(c.refs.length, id).toBeGreaterThanOrEqual(1)
      for (const ref of c.refs) expect(SOURCES[ref], `${id} ${ref}`).toBeDefined()
    }
  })

  it('sont chacune rattachées à une mesure du modèle', () => {
    const rattachees = CANDIDATS.flatMap((c) => c.mesures)
      .filter((m) => m.contestation)
      .map((m) => m.id)
    expect(rattachees.sort()).toEqual(Object.keys(CONTESTATIONS).sort())
  })

  it('ne sont citées par les 15 axes qu’avec des mesures du même candidat', () => {
    for (const donnees of Object.values(PROGRAMMES_THEMATIQUES)) {
      for (const candidat of CANDIDATS) {
        const connues = new Set(candidat.mesures.map((m) => m.id))
        for (const axe of donnees.mesuresParCandidat[candidat.id]) {
          for (const id of axe.mesuresModele ?? []) expect(connues.has(id), id).toBe(true)
        }
      }
    }
  })
})
