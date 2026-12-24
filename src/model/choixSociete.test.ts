import { describe, expect, it } from 'bun:test'
import { SITUATIONS_CHOIX_SOCIETE } from '../data/choixSociete'
import { CATEGORIES_PROGRAMMES, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import {
  calculerNoteFondAffirmation,
  calculerScoreChoixSociete,
  estReponseActive,
  estSituationExploree,
  ordonnerSituationsEntrelacees,
} from './choixSociete'
import { calculerComparaison } from './comparateur'
import type { CategorieProgrammeId } from './programmesTypes'
import type { CandidatId } from './types'

const CANDIDATS_IDS: readonly CandidatId[] = [
  'glucksmann',
  'lepen',
  'lisnard',
  'melenchon',
  'philippe',
  'polony',
  'retailleau',
]

describe('choixSociete (Pilier C — 54 affirmations Likert)', () => {
  const comparaison = calculerComparaison('median')

  it('contient exactement 54 affirmations (3 par domaine × 18, 41 fond + 13 orientation) sans chevauchement de dimensionIds', () => {
    expect(SITUATIONS_CHOIX_SOCIETE.length).toBe(54)
    expect(new Set(SITUATIONS_CHOIX_SOCIETE.map((s) => s.id)).size).toBe(54)

    const fonds = SITUATIONS_CHOIX_SOCIETE.filter((s) => s.source === 'fond')
    const orientations = SITUATIONS_CHOIX_SOCIETE.filter((s) => s.source === 'orientation')
    expect(fonds.length).toBe(41)
    expect(orientations.length).toBe(13)

    for (const cat of CATEGORIES_PROGRAMMES) {
      const duDomaine = SITUATIONS_CHOIX_SOCIETE.filter((s) => s.domaine === cat.id)
      expect(duDomaine.length).toBe(3)

      const dimsVues = new Set<string>()
      for (const s of duDomaine) {
        if (s.source !== 'fond') continue
        for (const dId of s.dimensionIds) {
          expect(dimsVues.has(dId)).toBe(false)
          dimsVues.add(dId)
        }
      }
    }
  })

  it('vérifie que chaque dimensionId fond existe et est non plate en median', () => {
    for (const s of SITUATIONS_CHOIX_SOCIETE) {
      if (s.source !== 'fond') continue
      const notes = CANDIDATS_IDS.map((id) =>
        calculerNoteFondAffirmation(s.domaine, s.dimensionIds, id, comparaison),
      )
      for (const n of notes) {
        expect(Number.isFinite(n)).toBe(true)
      }
      const min = Math.min(...notes)
      const max = Math.max(...notes)
      expect(max - min).toBeGreaterThan(0.01)
    }
  })

  it('vérifie la couverture 7/7 sans non-precise pour les 13 orientations', () => {
    for (const s of SITUATIONS_CHOIX_SOCIETE) {
      if (s.source !== 'orientation') continue
      const prog = PROGRAMMES_THEMATIQUES[s.domaine]
      expect(prog).toBeDefined()
      for (const id of CANDIDATS_IDS) {
        expect(s.positions[id]).toBeGreaterThanOrEqual(-1)
        expect(s.positions[id]).toBeLessThanOrEqual(1)
        const ms = prog.mesuresParCandidat[id]
        const doc = s.axeIds.some((axeId) => {
          const m = ms.find((x) => x.axeId === axeId)
          return m !== undefined && m.niveauPrecision !== 'non-precise'
        })
        expect(doc).toBe(true)
      }
    }
  })

  it('ne contient aucun nom de candidat 2027, personnalité politique, parti, sigle partisan ni ID brut', () => {
    const interdits =
      /\b(glucksmann|le\s*pen|lisnard|m[eé]lenchon|philippe|polony|retailleau|macron|lfi|france insoumise|place publique|rassemblement national|\brn\b|horizons|nouvelle [eé]nergie|les\s+r[eé]publicains|\blr\b|bardella|nfp|nouveau front populaire|parcoursup|zfe|sru|rsa|otan|ric|vie r[eé]publique)\b|\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san|imm|log|fam|jus|sec|ter|soc|aff)-\d{1,2}\b/i
    const fautifs: string[] = []
    for (const s of SITUATIONS_CHOIX_SOCIETE) {
      for (const t of [s.titre, s.affirmation]) {
        if (interdits.test(t)) fautifs.push(`${s.id}: ${t}`)
      }
    }
    expect(fautifs).toEqual([])
  })

  it('ne contient aucun âge chiffré dans aff-retraite-depart', () => {
    const s = SITUATIONS_CHOIX_SOCIETE.find((x) => x.id === 'aff-retraite-depart')!
    expect(/\b6\d\s*ans\b/i.test(s.titre)).toBe(false)
    expect(/\b6\d\s*ans\b/i.test(s.affirmation)).toBe(false)
  })

  it('calcule correctement Likert fond (poids 1 / 0,5 et inversion) et orientation (Manhattan)', () => {
    expect(estSituationExploree(undefined)).toBe(false)
    expect(estSituationExploree('pas_d_avis')).toBe(true)
    expect(estReponseActive('pas_d_avis')).toBe(false)
    expect(estReponseActive('plutot_d_accord')).toBe(true)

    expect(calculerScoreChoixSociete({}, comparaison)).toBeNull()
    expect(calculerScoreChoixSociete({ 'aff-sante-delais': 'pas_d_avis' }, comparaison)).toBeNull()

    const tot = calculerScoreChoixSociete(
      { 'aff-sante-delais': 'totalement_d_accord' },
      comparaison,
    )!
    const plu = calculerScoreChoixSociete(
      { 'aff-sante-delais': 'plutot_d_accord' },
      comparaison,
    )!
    const opp = calculerScoreChoixSociete(
      { 'aff-sante-delais': 'pas_d_accord_du_tout' },
      comparaison,
    )!
    for (const id of CANDIDATS_IDS) {
      const f = calculerNoteFondAffirmation('sante', ['san-d1'], id, comparaison)
      expect(tot.scores[id]).toBeCloseTo(f, 8)
      expect(plu.scores[id]).toBeCloseTo(f, 8)
      expect(opp.scores[id]).toBeCloseTo(100 - f, 8)
    }

    const ori = calculerScoreChoixSociete(
      { 'aff-retraite-depart': 'totalement_d_accord' },
      comparaison,
    )!
    expect(ori.scores.melenchon).toBeCloseTo(100, 8)
    expect(ori.scores.philippe).toBeCloseTo(0, 8)
    expect(ori.scores.polony).toBeCloseTo(50, 8)
  })

  it('entrelace les 54 affirmations sans doublon de domaine consécutif', () => {
    const priorites: CategorieProgrammeId[] = [
      'education',
      'economie',
      'famille',
      'sante',
      'securite',
    ]
    const ordonnees = ordonnerSituationsEntrelacees(SITUATIONS_CHOIX_SOCIETE, priorites)
    expect(ordonnees.length).toBe(54)
    expect(new Set(ordonnees.map((s) => s.id)).size).toBe(54)

    const setPrio = new Set(priorites)
    expect(setPrio.has(ordonnees[0].domaine)).toBe(true)
    expect(setPrio.has(ordonnees[1].domaine)).toBe(false)
    expect(setPrio.has(ordonnees[2].domaine)).toBe(true)
    expect(setPrio.has(ordonnees[3].domaine)).toBe(false)

    for (let i = 1; i < ordonnees.length; i++) {
      if (ordonnees[i].domaine === ordonnees[i - 1].domaine) {
        const restantsAutres = ordonnees
          .slice(i + 1)
          .some((s) => s.domaine !== ordonnees[i - 1].domaine)
        expect(restantsAutres).toBe(false)
      }
    }
  })
})
