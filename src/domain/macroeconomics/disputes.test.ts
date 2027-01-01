import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { DISPUTES } from '../../adapters/secondary/static/data/disputes'
import { LEGAL_TIER_RATES } from '../../adapters/secondary/static/data/modelParameters'
import { THEMATIC_PROGRAMS } from '../../adapters/secondary/static/data/thematicPrograms'
import { SOURCES } from '../../adapters/secondary/static/data/sources'
import type { ProgramMeasure } from '../shared/types'
import { createTestModules } from '../../composition/testHelper'

const { montantEffectifMesure: effectiveMeasureAmount, profilMesure: measureProfile } = createTestModules().engine

const MESURE: ProgramMeasure = {
  id: 'test',
  label: 'test',
  category: 'recettes_conso_ecolo_fraude',
  subType: 'fraude',
  fullYearAmount: 10,
  profile: [1, 1, 1, 1, 1, 1, 1, 1, 1],
  status: 'officiel-programme',
  refs: [],
  dispute: { ...DISPUTES['rn-fraude-tva'], credibleAmount: 4, credibleProfile: [0.5] },
}

describe('montants crédibles issus de l’audit', () => {
  it('sont ignorés en Programme à 100 %', () => {
    expect(effectiveMeasureAmount(MESURE, '100')).toBe(10)
    expect(measureProfile(MESURE, '100')).toBe(MESURE.profile)
  })

  it('remplacent le taux générique en Médian et Révision des traités, sans double décote', () => {
    for (const sc of ['median', 'rupture'] as const) {
      expect(effectiveMeasureAmount(MESURE, sc)).toBe(4)
      expect(measureProfile(MESURE, sc)).toEqual([0.5])
    }
  })

  it('restent soumis au palier juridique', () => {
    for (const palierJuridique of ['B', 'C', 'D'] as const) {
      for (const sc of ['median', 'rupture'] as const) {
        expect(effectiveMeasureAmount({ ...MESURE, legalTier: palierJuridique }, sc)).toBeCloseTo(
          4 * LEGAL_TIER_RATES[sc][palierJuridique],
          12,
        )
      }
    }
  })

  it('accompagnent chaque contestation d’une fourchette ordonnée, d’une source et d’une explication', () => {
    for (const [id, c] of Object.entries(DISPUTES)) {
      expect(c.low, id).toBeLessThanOrEqual(c.central)
      expect(c.central, id).toBeLessThanOrEqual(c.high)
      expect(c.explanation.trim().length, id).toBeGreaterThan(20)
      expect(c.refs.length, id).toBeGreaterThanOrEqual(1)
      for (const ref of c.refs) expect(SOURCES[ref], `${id} ${ref}`).toBeDefined()
    }
  })

  it('sont chacune rattachées à une mesure du modèle', () => {
    const rattachees = CANDIDATES.flatMap((c) => c.measures)
      .filter((m) => m.dispute)
      .map((m) => m.id)
    expect(rattachees.sort()).toEqual(Object.keys(DISPUTES).sort())
  })

  it('ne sont citées par les 15 axes qu’avec des mesures du même candidat', () => {
    for (const donnees of Object.values(THEMATIC_PROGRAMS)) {
      for (const candidat of CANDIDATES) {
        const connues = new Set(candidat.measures.map((m) => m.id))
        for (const axe of donnees.measuresByCandidate[candidat.id]) {
          for (const id of axe.modelMeasures ?? []) expect(connues.has(id), id).toBe(true)
        }
      }
    }
  })

  it('rattache toute contestation non confirmée à au moins un axe thématique du même candidat via modelMeasures', () => {
    for (const candidat of CANDIDATES) {
      const liees = new Set<string>()
      for (const donnees of Object.values(THEMATIC_PROGRAMS)) {
        for (const axe of donnees.measuresByCandidate[candidat.id]) {
          for (const id of axe.modelMeasures ?? []) liees.add(id)
        }
      }
      for (const m of candidat.measures) {
        if (!m.dispute || m.dispute.verdict === 'annonce-confirmee') continue
        expect(liees.has(m.id), `${candidat.id}:${m.id}`).toBe(true)
      }
    }
  })

  it('interdit costingLevel === "chiffre-finance" sur tout axe citant une mesure hors-fourchette', () => {
    const disputesMap = DISPUTES as Record<string, (typeof DISPUTES)[keyof typeof DISPUTES]>
    for (const [catId, donnees] of Object.entries(THEMATIC_PROGRAMS)) {
      for (const candidat of CANDIDATES) {
        for (const axe of donnees.measuresByCandidate[candidat.id]) {
          const aHorsFourchette = (axe.modelMeasures ?? []).some(
            (id) => disputesMap[id]?.verdict === 'hors-fourchette',
          )
          if (aHorsFourchette) {
            expect(axe.costingLevel, `${candidat.id}:${catId}/${axe.axisId}`).not.toBe(
              'chiffre-finance',
            )
          }
        }
      }
    }
  })
})
