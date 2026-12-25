import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'bun:test'
import {
  CANDIDATS_REGISTRE_IDS,
  construireDictionnairePropositions,
  type DonneesRegistreParCouple,
} from '../../scripts/sync-propositions-societe'
import { GRAINE_TIRAGE_DEFAUT, NB_PROPOSITIONS_PAR_DOMAINE } from '../data/choixSociete'
import { DICTIONNAIRE_PROPOSITIONS } from '../data/dictionnairePropositions'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques/categories'
import {
  calculerScoreChoixSociete,
  calculerSimilariteJaccard,
  creerPrng,
  estReponseActive,
  estSituationExploree,
  genererTirageChoixSociete,
  ordonnerEtapesDomaines,
  scoreAccordLikert,
  SEUIL_SIMILARITE_JACCARD,
  tokeniserPourJaccard,
  type PropositionChoixSociete,
} from './choixSociete'
import type { CategorieProgrammeId } from './programmesTypes'
import { estExplicationSansFuite, estTexteSansFuite } from './reformulationProposition'
import type { MesuresParAxe } from './registre'
import type { CandidatId } from './types'

const REGISTRE_DIR = join(import.meta.dirname, '..', '..', 'public', 'registre')

describe('choixSociete (Pilier C — 18 domaines × 7 propositions réelles stratifiées)', () => {
  it('maintient src/data/dictionnairePropositions.json strictement synchronisé avec public/registre/', () => {
    const domaines = CATEGORIES_PROGRAMMES.map((c) => c.id)
    const donnees: DonneesRegistreParCouple = {}
    for (const candidatId of CANDIDATS_REGISTRE_IDS) {
      const parDomaine: Partial<Record<CategorieProgrammeId, MesuresParAxe>> = {}
      for (const domaine of domaines) {
        const brut = readFileSync(join(REGISTRE_DIR, candidatId, `${domaine}.json`), 'utf8')
        parDomaine[domaine] = JSON.parse(brut) as MesuresParAxe
      }
      donnees[candidatId] = parDomaine
    }

    const affirmations = JSON.parse(
      readFileSync(
        join(import.meta.dirname, '..', 'data', 'affirmationsPropositions.json'),
        'utf8',
      ),
    ) as Record<string, string>

    const explications = JSON.parse(
      readFileSync(
        join(import.meta.dirname, '..', 'data', 'explicationsPropositions.json'),
        'utf8',
      ),
    ) as Record<string, string>

    const attendu = construireDictionnairePropositions({
      domaines,
      candidats: CANDIDATS_REGISTRE_IDS,
      donnees,
      affirmations,
      explications,
    })

    expect(DICTIONNAIRE_PROPOSITIONS).toEqual(attendu)
  })

  it('garantit zéro reformulation dynamique dans src/model/choixSociete.ts (aucun import de reformulationProposition ni lexiquesReformulation)', () => {
    const code = readFileSync(join(import.meta.dir, 'choixSociete.ts'), 'utf8')
    expect(code).not.toContain('reformulationProposition')
    expect(code).not.toContain('lexiquesReformulation')
  })

  it('vérifie les invariants sur 20 graines distinctes (126 uniques, 7 candidats/domaine, 18 par candidat, Jaccard < 0.45, déterminisme, diversité, zéro fuite)', () => {
    const idsParGraine = new Set<string>()

    for (const cat of CATEGORIES_PROGRAMMES) {
      for (const candidatId of CANDIDATS_REGISTRE_IDS) {
        expect(DICTIONNAIRE_PROPOSITIONS.parDomaine[cat.id][candidatId].length).toBeGreaterThanOrEqual(1)
      }
    }

    for (let i = 0; i < 20; i++) {
      const graine = GRAINE_TIRAGE_DEFAUT + i * 7919
      const tirage = genererTirageChoixSociete(graine)
      const tirageBis = genererTirageChoixSociete(graine)

      // Déterminisme strict à graine fixée
      expect(tirage).toEqual(tirageBis)

      // 126 propositions uniques
      expect(tirage.propositions.length).toBe(126)
      expect(new Set(tirage.propositions.map((p) => p.id)).size).toBe(126)
      idsParGraine.add(tirage.propositions.map((p) => p.id).join(','))

      const comptesCandidats: Record<CandidatId, number> = {
        glucksmann: 0,
        lepen: 0,
        lisnard: 0,
        melenchon: 0,
        philippe: 0,
        polony: 0,
        retailleau: 0,
      }

      for (const cat of CATEGORIES_PROGRAMMES) {
        const props = tirage.parDomaine[cat.id]
        expect(props.length).toBe(NB_PROPOSITIONS_PAR_DOMAINE)

        // 7 candidats distincts par domaine (exactement 1 par candidat)
        expect(new Set(props.map((p) => p.candidatId)).size).toBe(7)

        for (const p of props) {
          comptesCandidats[p.candidatId] += 1
          expect(estTexteSansFuite(p.affirmation, cat.id)).toBe(true)
          expect(estExplicationSansFuite(p.explication, cat.id)).toBe(true)
        }

        // Déduplication Jaccard < 0.45 intra-domaine (sauf si toutes les options d'un candidat dépassaient 0.45)
        for (let a = 0; a < props.length; a++) {
          for (let b = a + 1; b < props.length; b++) {
            const sim = calculerSimilariteJaccard(
              tokeniserPourJaccard(props[a].affirmation),
              tokeniserPourJaccard(props[b].affirmation),
            )
            if (sim >= SEUIL_SIMILARITE_JACCARD) {
              // Vérifier qu'il s'agissait bien d'un filet de sécurité palier 3
              const entreesCandA = DICTIONNAIRE_PROPOSITIONS.parDomaine[cat.id][props[a].candidatId]
              const entreesCandB = DICTIONNAIRE_PROPOSITIONS.parDomaine[cat.id][props[b].candidatId]
              const aucunePaireSousSeuil =
                entreesCandA.every(
                  (e) =>
                    calculerSimilariteJaccard(
                      tokeniserPourJaccard(e.affirmation),
                      tokeniserPourJaccard(props[b].affirmation),
                    ) >= SEUIL_SIMILARITE_JACCARD,
                ) ||
                entreesCandB.every(
                  (e) =>
                    calculerSimilariteJaccard(
                      tokeniserPourJaccard(e.affirmation),
                      tokeniserPourJaccard(props[a].affirmation),
                    ) >= SEUIL_SIMILARITE_JACCARD,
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
    const base = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
    const modifie = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT, { sante: 987654321 })

    for (const cat of CATEGORIES_PROGRAMMES) {
      if (cat.id === 'sante') {
        expect(modifie.parDomaine[cat.id].length).toBe(NB_PROPOSITIONS_PAR_DOMAINE)
        expect(new Set(modifie.parDomaine[cat.id].map((p) => p.candidatId)).size).toBe(7)
        for (const p of modifie.parDomaine[cat.id]) {
          expect(estTexteSansFuite(p.affirmation, cat.id)).toBe(true)
          expect(estExplicationSansFuite(p.explication, cat.id)).toBe(true)
        }
        expect(modifie.parDomaine[cat.id].map((p) => p.id)).not.toEqual(
          base.parDomaine[cat.id].map((p) => p.id),
        )
      } else {
        expect(modifie.parDomaine[cat.id]).toEqual(base.parDomaine[cat.id])
      }
    }
  })

  it('ordonne les 18 étapes selon les priorités utilisateur sans altérer les propositions tirées', () => {
    const tirage = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
    const priorites: CategorieProgrammeId[] = [
      'education',
      'sante',
      'retraite',
      'economie',
      'securite',
    ]
    const etapes = ordonnerEtapesDomaines(tirage, priorites)
    expect(etapes.length).toBe(18)
    expect(etapes.slice(0, 5).map((e) => e.domaine)).toEqual(priorites)
    expect(new Set(etapes.map((e) => e.domaine)).size).toBe(18)

    for (const etape of etapes) {
      expect(etape.propositions).toEqual(tirage.parDomaine[etape.domaine])
    }
  })

  it('calcule correctement le PRNG Mulberry32 déterministe', () => {
    const r1 = creerPrng(123456)
    const r2 = creerPrng(123456)
    for (let i = 0; i < 10; i++) {
      const v1 = r1()
      const v2 = r2()
      expect(v1).toBe(v2)
      expect(v1).toBeGreaterThanOrEqual(0)
      expect(v1).toBeLessThan(1)
    }
  })

  it('calcule correctement le score Likert (100/75/25/0), la symétrie et la stabilisation à 3 avis', () => {
    expect(estSituationExploree(undefined)).toBe(false)
    expect(estSituationExploree('pas_d_avis')).toBe(true)
    expect(estReponseActive('pas_d_avis')).toBe(false)
    expect(estReponseActive('plutot_d_accord')).toBe(true)

    expect(scoreAccordLikert('totalement_d_accord')).toBe(100)
    expect(scoreAccordLikert('plutot_d_accord')).toBe(75)
    expect(scoreAccordLikert('plutot_pas_d_accord')).toBe(25)
    expect(scoreAccordLikert('pas_du_tout_d_accord')).toBe(0)
    expect(scoreAccordLikert('pas_d_avis')).toBeNull()

    const tirage = genererTirageChoixSociete(GRAINE_TIRAGE_DEFAUT)
    expect(calculerScoreChoixSociete({}, tirage.propositions)).toBeNull()
    expect(
      calculerScoreChoixSociete({ [tirage.propositions[0].id]: 'pas_d_avis' }, tirage.propositions),
    ).toBeNull()

    // Tests unitaires synthétiques de stabilisation à 3 avis
    const propsSynthetiques: PropositionChoixSociete[] = [
      {
        id: 'p1',
        domaine: 'sante',
        candidatId: 'glucksmann',
        axeId: 'san-1',
        affirmation: 'Je souhaite 1.',
        explication: 'Cette mesure synthétique de test précise la portée de la première proposition.',
        mesureOriginale: 'M1',
      },
      {
        id: 'p2',
        domaine: 'ecologie',
        candidatId: 'glucksmann',
        axeId: 'ecol-1',
        affirmation: 'Je souhaite 2.',
        explication: 'Cette mesure synthétique de test précise la portée de la deuxième proposition.',
        mesureOriginale: 'M2',
      },
      {
        id: 'p3',
        domaine: 'education',
        candidatId: 'glucksmann',
        axeId: 'edu-1',
        affirmation: 'Je souhaite 3.',
        explication: 'Cette mesure synthétique de test précise la portée de la troisième proposition.',
        mesureOriginale: 'M3',
      },
      {
        id: 'p4',
        domaine: 'sante',
        candidatId: 'lepen',
        axeId: 'san-1',
        affirmation: 'Je souhaite 4.',
        explication: 'Cette mesure synthétique de test précise la portée de la quatrième proposition.',
        mesureOriginale: 'M4',
      },
    ]

    // n_c = 1 totalement_d_accord -> (100 + 2*50)/3 = 200/3 ; n_c = 0 -> 50
    const res1 = calculerScoreChoixSociete({ p1: 'totalement_d_accord' }, propsSynthetiques)!
    expect(res1.nbReponses).toBe(1)
    expect(res1.nbReponsesParCandidat.glucksmann).toBe(1)
    expect(res1.nbReponsesParCandidat.lepen).toBe(0)
    expect(res1.scores.glucksmann).toBeCloseTo(200 / 3, 8)
    expect(res1.scores.lepen).toBeCloseTo(50, 8)

    // Symétrie : pas_du_tout_d_accord (0) -> (0 + 2*50)/3 = 100/3 (distance à 50 égale à 200/3 - 50)
    const resOpp = calculerScoreChoixSociete({ p1: 'pas_du_tout_d_accord' }, propsSynthetiques)!
    expect(resOpp.scores.glucksmann).toBeCloseTo(100 / 3, 8)
    expect(res1.scores.glucksmann - 50).toBeCloseTo(50 - resOpp.scores.glucksmann, 8)

    // n_c >= 3 -> moyenne exacte sans lissage vers 50
    const res3 = calculerScoreChoixSociete(
      {
        p1: 'totalement_d_accord', // 100
        p2: 'plutot_d_accord', // 75
        p3: 'plutot_pas_d_accord', // 25
        p4: 'pas_d_avis', // exclu
      },
      propsSynthetiques,
    )!
    expect(res3.nbReponses).toBe(3)
    expect(res3.nbReponsesParCandidat.glucksmann).toBe(3)
    expect(res3.scores.glucksmann).toBeCloseTo((100 + 75 + 25) / 3, 8)
    expect(res3.scores.lepen).toBeCloseTo(50, 8)
  })
})
