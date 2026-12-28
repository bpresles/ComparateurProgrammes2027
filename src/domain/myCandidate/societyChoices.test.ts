import { describe, expect, it } from 'bun:test'
import { DEFAULT_DRAW_SEED, PROPOSALS_PER_DOMAIN_COUNT } from '../../adapters/secondary/static/data/societyChoices'
import { PROPOSAL_DICTIONARY } from '../../adapters/secondary/static/data/proposalDictionary'
import { PROGRAM_CATEGORIES } from '../../adapters/secondary/static/data/thematicPrograms/categories'
import type { ProgramCategoryId } from '../programs/types'
import type { CandidateId } from '../shared/types'
import { createTestModules } from '../../composition/testHelper'

import { JACCARD_SIMILARITY_THRESHOLD, type SocietyChoiceProposal } from './societyChoices'

const _t = createTestModules()
const {
  createPrng,
  tokenizeForJaccard,
  computeJaccardSimilarity,
  isActiveResponse,
  isSituationExplored,
  generateSocietyDraw,
  orderDomainSteps,
  likertAgreementScore,
  computeSocietyChoiceScore,
} = _t.societyChoices
const { isLeakFreeExplanation, isLeakFreeText } = _t.reformulation
const CANDIDATE_IDS = _t.candidates.listCandidates().map((c) => c.id)

describe('societyChoices (Pilier C — 18 domaines × 7 propositions réelles stratifiées)', () => {
  it('vérifie les invariants sur 20 graines distinctes (126 uniques, 7 candidats/domaine, 18 par candidat, Jaccard < 0.45, déterminisme, diversité, zéro fuite)', () => {
    const idsParGraine = new Set<string>()

    for (const cat of PROGRAM_CATEGORIES) {
      for (const candidatId of CANDIDATE_IDS) {
        expect(PROPOSAL_DICTIONARY.byDomain[cat.id][candidatId].length).toBeGreaterThanOrEqual(1)
      }
    }

    for (let i = 0; i < 20; i++) {
      const graine = DEFAULT_DRAW_SEED + i * 7919
      const tirage = generateSocietyDraw(graine)
      const tirageBis = generateSocietyDraw(graine)

      // Déterminisme strict à graine fixée
      expect(tirage).toEqual(tirageBis)

      // 126 propositions uniques
      expect(tirage.proposals.length).toBe(126)
      expect(new Set(tirage.proposals.map((p) => p.id)).size).toBe(126)
      idsParGraine.add(tirage.proposals.map((p) => p.id).join(','))

      const comptesCandidats: Record<CandidateId, number> = {
        glucksmann: 0,
        lepen: 0,
        lisnard: 0,
        melenchon: 0,
        philippe: 0,
        polony: 0,
        retailleau: 0,
      }

      for (const cat of PROGRAM_CATEGORIES) {
        const props = tirage.byDomain[cat.id]
        expect(props.length).toBe(PROPOSALS_PER_DOMAIN_COUNT)

        // 7 candidats distincts par domaine (exactement 1 par candidat)
        expect(new Set(props.map((p) => p.candidateId)).size).toBe(7)

        for (const p of props) {
          comptesCandidats[p.candidateId] += 1
          expect(isLeakFreeText(p.statement, cat.id)).toBe(true)
          expect(isLeakFreeExplanation(p.explanation, cat.id)).toBe(true)
        }

        // Déduplication Jaccard < 0.45 intra-domaine (sauf si toutes les options d'un candidat dépassaient 0.45)
        for (let a = 0; a < props.length; a++) {
          for (let b = a + 1; b < props.length; b++) {
            const sim = computeJaccardSimilarity(
              tokenizeForJaccard(props[a]!.statement),
              tokenizeForJaccard(props[b]!.statement),
            )
            if (sim >= JACCARD_SIMILARITY_THRESHOLD) {
              // Vérifier qu'il s'agissait bien d'un filet de sécurité palier 3
              const entreesCandA = PROPOSAL_DICTIONARY.byDomain[cat.id][props[a]!.candidateId]
              const entreesCandB = PROPOSAL_DICTIONARY.byDomain[cat.id][props[b]!.candidateId]
              const aucunePaireSousSeuil =
                entreesCandA.every(
                  (e) =>
                    computeJaccardSimilarity(
                      tokenizeForJaccard(e.statement),
                      tokenizeForJaccard(props[b]!.statement),
                    ) >= JACCARD_SIMILARITY_THRESHOLD,
                ) ||
                entreesCandB.every(
                  (e) =>
                    computeJaccardSimilarity(
                      tokenizeForJaccard(e.statement),
                      tokenizeForJaccard(props[a]!.statement),
                    ) >= JACCARD_SIMILARITY_THRESHOLD,
                )
              expect(aucunePaireSousSeuil).toBe(true)
            }
          }
        }
      }

      // Quotas exacts : 18 propositions par candidat
      const valeurs = Object.values(comptesCandidats).sort((a, b) => a - b)
      expect(valeurs).toEqual([18, 18, 18, 18, 18, 18, 18])
    }

    // Diversité inter-graines
    expect(idsParGraine.size).toBe(20)
  })

  it('permet de retirer au sort un seul domaine sans modifier les 17 autres', () => {
    const base = generateSocietyDraw(DEFAULT_DRAW_SEED)
    const modifie = generateSocietyDraw(DEFAULT_DRAW_SEED, { sante: 987654321 })

    for (const cat of PROGRAM_CATEGORIES) {
      if (cat.id === 'sante') {
        expect(modifie.byDomain[cat.id].length).toBe(PROPOSALS_PER_DOMAIN_COUNT)
        expect(new Set(modifie.byDomain[cat.id].map((p) => p.candidateId)).size).toBe(7)
        for (const p of modifie.byDomain[cat.id]) {
          expect(isLeakFreeText(p.statement, cat.id)).toBe(true)
          expect(isLeakFreeExplanation(p.explanation, cat.id)).toBe(true)
        }
        expect(modifie.byDomain[cat.id].map((p) => p.id)).not.toEqual(
          base.byDomain[cat.id].map((p) => p.id),
        )
      } else {
        expect(modifie.byDomain[cat.id]).toEqual(base.byDomain[cat.id])
      }
    }
  })

  it('ordonne les 18 étapes selon les priorités utilisateur sans altérer les propositions tirées', () => {
    const tirage = generateSocietyDraw(DEFAULT_DRAW_SEED)
    const priorites: ProgramCategoryId[] = [
      'education',
      'sante',
      'retraite',
      'economie',
      'securite',
    ]
    const etapes = orderDomainSteps(tirage, priorites)
    expect(etapes.length).toBe(18)
    expect(etapes.slice(0, 5).map((e) => e.domain)).toEqual(priorites)
    expect(new Set(etapes.map((e) => e.domain)).size).toBe(18)

    for (const etape of etapes) {
      expect(etape.proposals).toEqual(tirage.byDomain[etape.domain])
    }
  })

  it('calcule correctement le PRNG Mulberry32 déterministe', () => {
    const r1 = createPrng(123456)
    const r2 = createPrng(123456)
    for (let i = 0; i < 10; i++) {
      const v1 = r1()
      const v2 = r2()
      expect(v1).toBe(v2)
      expect(v1).toBeGreaterThanOrEqual(0)
      expect(v1).toBeLessThan(1)
    }
  })

  it('calcule correctement le score Likert (100/75/25/0), la symétrie et la stabilisation à 3 avis', () => {
    expect(isSituationExplored(undefined)).toBe(false)
    expect(isSituationExplored('pas_d_avis')).toBe(true)
    expect(isActiveResponse('pas_d_avis')).toBe(false)
    expect(isActiveResponse('plutot_d_accord')).toBe(true)

    expect(likertAgreementScore('totalement_d_accord')).toBe(100)
    expect(likertAgreementScore('plutot_d_accord')).toBe(75)
    expect(likertAgreementScore('plutot_pas_d_accord')).toBe(25)
    expect(likertAgreementScore('pas_du_tout_d_accord')).toBe(0)
    expect(likertAgreementScore('pas_d_avis')).toBeNull()

    const tirage = generateSocietyDraw(DEFAULT_DRAW_SEED)
    expect(computeSocietyChoiceScore({}, tirage.proposals)).toBeNull()
    expect(
      computeSocietyChoiceScore({ [tirage.proposals[0]!.id]: 'pas_d_avis' }, tirage.proposals),
    ).toBeNull()

    // Tests unitaires synthétiques de stabilisation à 3 avis
    const propsSynthetiques: SocietyChoiceProposal[] = [
      {
        id: 'p1',
        domain: 'sante',
        candidateId: 'glucksmann',
        axisId: 'san-1',
        statement: 'Je souhaite 1.',
        explanation: 'Cette mesure synthétique de test précise la portée de la première proposition.',
        originalMeasure: 'M1',
      },
      {
        id: 'p2',
        domain: 'ecologie',
        candidateId: 'glucksmann',
        axisId: 'ecol-1',
        statement: 'Je souhaite 2.',
        explanation: 'Cette mesure synthétique de test précise la portée de la deuxième proposition.',
        originalMeasure: 'M2',
      },
      {
        id: 'p3',
        domain: 'education',
        candidateId: 'glucksmann',
        axisId: 'edu-1',
        statement: 'Je souhaite 3.',
        explanation: 'Cette mesure synthétique de test précise la portée de la troisième proposition.',
        originalMeasure: 'M3',
      },
      {
        id: 'p4',
        domain: 'sante',
        candidateId: 'lepen',
        axisId: 'san-1',
        statement: 'Je souhaite 4.',
        explanation: 'Cette mesure synthétique de test précise la portée de la quatrième proposition.',
        originalMeasure: 'M4',
      },
    ]

    // n_c = 1 totalement_d_accord -> (100 + 2*50)/3 = 200/3 ; n_c = 0 -> 50
    const res1 = computeSocietyChoiceScore({ p1: 'totalement_d_accord' }, propsSynthetiques)!
    expect(res1.responseCount).toBe(1)
    expect(res1.responseCountByCandidate.glucksmann).toBe(1)
    expect(res1.responseCountByCandidate.lepen).toBe(0)
    expect(res1.scores.glucksmann).toBeCloseTo(200 / 3, 8)
    expect(res1.scores.lepen).toBeCloseTo(50, 8)

    // Symétrie : pas_du_tout_d_accord (0) -> (0 + 2*50)/3 = 100/3 (distance à 50 égale à 200/3 - 50)
    const resOpp = computeSocietyChoiceScore({ p1: 'pas_du_tout_d_accord' }, propsSynthetiques)!
    expect(resOpp.scores.glucksmann).toBeCloseTo(100 / 3, 8)
    expect(res1.scores.glucksmann - 50).toBeCloseTo(50 - resOpp.scores.glucksmann, 8)

    // n_c >= 3 -> moyenne exacte sans lissage vers 50
    const res3 = computeSocietyChoiceScore(
      {
        p1: 'totalement_d_accord', // 100
        p2: 'plutot_d_accord', // 75
        p3: 'plutot_pas_d_accord', // 25
        p4: 'pas_d_avis', // exclu
      },
      propsSynthetiques,
    )!
    expect(res3.responseCount).toBe(3)
    expect(res3.responseCountByCandidate.glucksmann).toBe(3)
    expect(res3.scores.glucksmann).toBeCloseTo((100 + 75 + 25) / 3, 8)
    expect(res3.scores.lepen).toBeCloseTo(50, 8)
  })

  it('caractérise les tirages historiques (parité stricte avant/après fragmentation)', () => {
    const fnv1a = (value: string): string => {
      let hash = 2166136261
      for (let i = 0; i < value.length; i++) {
        hash ^= value.charCodeAt(i)
        hash = Math.imul(hash, 16777619)
      }
      return (hash >>> 0).toString(16)
    }
    const attendus: readonly [number, string][] = [
      [202705, 'a42f887e'],
      [210624, '1128b8c1'],
      [1, 'f07f4d00'],
      [42, '3e5f3c7a'],
      [4294967295, 'ece0debc'],
    ]

    for (const [seed, hashAttendu] of attendus) {
      const tirage = generateSocietyDraw(seed)
      expect(fnv1a(tirage.proposals.map((p) => p.id).join('|'))).toBe(hashAttendu)
    }

    const tirageDefaut = generateSocietyDraw(DEFAULT_DRAW_SEED)
    expect(tirageDefaut.byDomain.economie.map((p) => p.id)).toEqual([
      'prop-economie-lepen-eco-2-4',
      'prop-economie-lisnard-eco-12-8',
      'prop-economie-philippe-eco-9-2',
      'prop-economie-retailleau-eco-16-0',
      'prop-economie-glucksmann-eco-13-2',
      'prop-economie-polony-eco-4-3',
      'prop-economie-melenchon-eco-11-5',
    ])
  })
})
