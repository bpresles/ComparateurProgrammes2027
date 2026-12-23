import { describe, expect, it } from 'bun:test'
import { CANDIDATS } from '../data/candidats'
import { PRECEDENTS_SECTORIELS, PRECEDENTS_SECTORIELS_PAR_ID } from '../data/precedentsSectoriels'
import { CATEGORIES_PROGRAMMES, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { SOURCES } from '../data/sources'
import { calculerClassement } from './classement'
import { calculerClassementDomaine } from './classementDomaines'
import { calculerComparaison } from './comparateur'
import { evaluerFondSurMesures } from './evaluationFond'
import { coefficientRealisationFond } from './evaluationMesures'
import { calculerEvaluationFormelleMesures } from './evaluationProgrammes'
import type { MesureThematique } from './programmesTypes'

/** Rangs sportifs (ex æquo au même rang) pour des scores classés du plus haut au plus bas. */
function rangsDecroissants(scores: readonly number[]): number[] {
  return scores.map((s) => 1 + scores.filter((autre) => autre > s + 1e-9).length)
}

function correlationSpearman(rangsA: readonly number[], rangsB: readonly number[]): number {
  const n = rangsA.length
  const sommeD2 = rangsA.reduce((s, r, i) => s + (r - rangsB[i]) ** 2, 0)
  return 1 - (6 * sommeD2) / (n * (n * n - 1))
}

describe('Précédents sectoriels et modèle d’évaluation Fond vs Forme', () => {
  it('1. Étanchéité Fond vs Forme : livret non publié neutre (50/100 fond, 0 forme) vs inaction assumée (40/100 fond)', () => {
    const categoriesNonMacro = CATEGORIES_PROGRAMMES.filter((c) => !c.estMacro)
    expect(categoriesNonMacro).toHaveLength(14)

    for (const cat of categoriesNonMacro) {
      const mesuresNonPubliees: MesureThematique[] = cat.axes.map((axe) => ({
        axeId: axe.id,
        titre: 'Non précisé à ce stade',
        resume: 'Livret thématique non encore publié.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      }))
      const mesuresInactionAssumee: MesureThematique[] = mesuresNonPubliees.map((m) => ({
        ...m,
        resume: 'Statu quo assumé face à un problème structurel documenté.',
        natureAbsence: 'inaction-assumee',
      }))

      for (const sc of ['median', 'rupture', '100'] as const) {
        const fondNonPublie = evaluerFondSurMesures(cat.id, mesuresNonPubliees, sc)
        const { evaluationFormelle: formeNonPublie } = calculerEvaluationFormelleMesures(
          mesuresNonPubliees,
          sc,
        )
        // Livret non publié : 0 en Qualité formelle (F1/F2), mais strictement neutre à 50/100 sur le fond
        expect(formeNonPublie.sommeExacte).toBe(0)
        expect(formeNonPublie.noteFinale).toBe(0)
        expect(fondNonPublie.sommeExacte).toBeCloseTo(50, 8)
        expect(fondNonPublie.noteFinale).toBe(50)
        for (const dim of fondNonPublie.dimensions) {
          expect(dim.penaliteInactionAppliquee).toBe(false)
          expect(dim.statutCouverture).toBe('non-publie')
          expect(dim.score).toBeCloseTo(dim.max * 0.5, 8)
        }

        // Inaction / statu quo assumé : pénalité de −10 % -> 40/100 sur le fond
        const fondInaction = evaluerFondSurMesures(cat.id, mesuresInactionAssumee, sc)
        expect(fondInaction.sommeExacte).toBeCloseTo(40, 8)
        expect(fondInaction.noteFinale).toBe(40)
        for (const dim of fondInaction.dimensions) {
          expect(dim.penaliteInactionAppliquee).toBe(true)
          expect(dim.statutCouverture).toBe('inaction-assumee')
          expect(dim.score).toBeCloseTo(dim.max * 0.4, 8)
        }
      }

      // L'ajout d'une mesure neutre (amplitude 0) sur D1 lève la pénalité d'inaction assumée sur D1 -> 50 %
      const dim1 = cat.dimensionsFond[0]
      const mesuresAvecD1: MesureThematique[] = mesuresInactionAssumee.map((m) =>
        m.axeId === dim1.axeIds[0]
          ? {
              ...m,
              titre: 'Orientation neutre documentée',
              niveauPrecision: 'orientation',
              natureAbsence: undefined,
              vecteurJuridique: 'loi-ordinaire-decret',
              capaciteExecution: 'directe',
              impactsFond: [
                {
                  dimensionId: dim1.id,
                  amplitude: 0,
                  horizon: 'moyen-terme',
                  niveauPreuve: 'evaluation-institutionnelle',
                  justification: 'Mesure sans effet net avéré sur la dimension.',
                  refs: ['COUR_COMPTES'],
                },
              ],
            }
          : m,
      )
      const fondD1 = evaluerFondSurMesures(cat.id, mesuresAvecD1, 'median')
      expect(fondD1.dimensions[0].penaliteInactionAppliquee).toBe(false)
      expect(fondD1.dimensions[0].score).toBeCloseTo(dim1.poids * 0.5, 8)
      expect(fondD1.sommeExacte).toBeCloseTo(40 + dim1.poids * 0.1, 8)

      // Programme synthétique entièrement négatif (< 35) vs entièrement positif (> 55)
      const mesuresNegatives: MesureThematique[] = cat.axes.map((axe) => {
        // Les axes sans note de fond (choix de société) n’ont pas de dimension : aucun impact.
        const dim = cat.dimensionsFond.find((d) => d.axeIds.includes(axe.id))
        return {
          axeId: axe.id,
          titre: 'Mesure synthétique documentée négative',
          resume: 'Mesure précise et chiffrée mais à effets pervers documentés.',
          niveauPrecision: 'chiffre-calendrier',
          niveauChiffrage: 'chiffre-finance',
          vecteurJuridique: 'loi-ordinaire-decret',
          capaciteExecution: 'directe',
          refs: ['COUR_COMPTES'],
          impactsFond: !dim ? [] : [
            {
              dimensionId: dim.id,
              amplitude: -1,
              horizon: 'moyen-terme',
              niveauPreuve: 'consensus-empirique',
              justification: 'Effet négatif documenté sur la dimension sectorielle.',
              refs: ['COUR_COMPTES'],
            },
          ],
        }
      })
      const mesuresPositives: MesureThematique[] = mesuresNegatives.map((m) => ({
        ...m,
        titre: 'Mesure synthétique documentée positive',
        impactsFond: m.impactsFond!.map((imp) => ({ ...imp, amplitude: 1 as const })),
      }))

      const fondNeg = evaluerFondSurMesures(cat.id, mesuresNegatives, 'median')
      const fondPos = evaluerFondSurMesures(cat.id, mesuresPositives, 'median')
      expect(fondNeg.noteFinale).toBeLessThan(35)
      expect(fondPos.noteFinale).toBeGreaterThan(55)
      expect(fondNeg.noteFinale).toBeLessThan(40)
      expect(fondPos.noteFinale).toBeGreaterThan(40)
    }
  })

  it('2. Dissociation effective entre Qualité formelle (> 80 possible) et Impact sur le fond (< 35 si contre-productif)', () => {
    const cat = CATEGORIES_PROGRAMMES.find((c) => !c.estMacro)!
    const mesuresFormeParfaiteFondNegatif: MesureThematique[] = cat.axes.map((axe) => {
      const dim = cat.dimensionsFond.find((d) => d.axeIds.includes(axe.id))!
      return {
        axeId: axe.id,
        titre: 'Mesure très chiffrée mais empiriquement contre-productive',
        resume: 'Calendrier exact, financement identifié et vecteur ordinaire mais effet net négatif.',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['COUR_COMPTES'],
        impactsFond: [
          {
            dimensionId: dim.id,
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            justification: 'Effet empirique négatif documenté malgré la précision formelle.',
            refs: ['COUR_COMPTES'],
          },
        ],
      }
    })
    const fond = evaluerFondSurMesures(cat.id, mesuresFormeParfaiteFondNegatif, 'median')
    const { evaluationFormelle: forme } = calculerEvaluationFormelleMesures(
      mesuresFormeParfaiteFondNegatif,
      'median',
    )
    expect(forme.noteFinale).toBeGreaterThan(80)
    expect(fond.noteFinale).toBeLessThan(35)

    // Et sur les 7 candidats réels, aucun secteur ne confond Fond et Forme
    const cmp = calculerComparaison('median')
    for (const c of CATEGORIES_PROGRAMMES) {
      const classeFond = calculerClassementDomaine(cmp, c.id, 'fond')
      const classeForme = calculerClassementDomaine(cmp, c.id, 'forme')
      let ecartMax = 0
      for (const lFond of classeFond.lignes) {
        const lForme = classeForme.lignes.find((x) => x.id === lFond.id)!
        ecartMax = Math.max(ecartMax, Math.abs(lFond.noteFond - lForme.noteForme))
      }
      expect(ecartMax).toBeGreaterThanOrEqual(4)
    }
  })

  it('3. Monotonie de faisabilité médian vs 100 % sur le fond et la forme', () => {
    const cat = CATEGORIES_PROGRAMMES.find((c) => !c.estMacro)!
    const dim1 = cat.dimensionsFond[0]
    const mesuresContraintes: MesureThematique[] = cat.axes.map((axe, i) => ({
      axeId: axe.id,
      titre: i === 0 ? 'Mesure positive à contrainte UE et capacitaire' : 'Non précisé à ce stade',
      resume: i === 0 ? 'Nécessite un accord européen et des capacités industrielles.' : 'Non précisé.',
      niveauPrecision: i === 0 ? 'mesure-concrete' : 'non-precise',
      niveauChiffrage: i === 0 ? 'chiffre-partiel' : 'non-chiffre',
      vecteurJuridique: i === 0 ? 'accord-ue-ou-traite' : 'non-applicable',
      capaciteExecution: i === 0 ? 'contrainte-majeure' : 'non-applicable',
      refs: ['COUR_COMPTES'],
      impactsFond:
        i === 0
          ? [
              {
                dimensionId: dim1.id,
                amplitude: 2,
                horizon: 'moyen-terme',
                niveauPreuve: 'evaluation-institutionnelle',
                justification: 'Réforme structurelle positive conditionnée à un accord UE.',
                refs: ['COUR_COMPTES'],
              },
            ]
          : undefined,
    }))

    const fMedSynth = evaluerFondSurMesures(cat.id, mesuresContraintes, 'median')
    const fRupSynth = evaluerFondSurMesures(cat.id, mesuresContraintes, 'rupture')
    const f100Synth = evaluerFondSurMesures(cat.id, mesuresContraintes, '100')
    expect(fRupSynth.dimensions[0].score).toBeGreaterThan(fMedSynth.dimensions[0].score)
    expect(f100Synth.dimensions[0].score).toBeGreaterThan(fRupSynth.dimensions[0].score)

    for (const c of CATEGORIES_PROGRAMMES) {
      if (c.estMacro) continue
      for (const cand of CANDIDATS) {
        const mesures = PROGRAMMES_THEMATIQUES[c.id].mesuresParCandidat[cand.id]
        const fondMed = evaluerFondSurMesures(c.id, mesures, 'median')
        const fond100 = evaluerFondSurMesures(c.id, mesures, '100')
        const formMed = calculerEvaluationFormelleMesures(mesures, 'median').evaluationFormelle
        const form100 = calculerEvaluationFormelleMesures(mesures, '100').evaluationFormelle

        expect(form100.piliers[2].score).toBeGreaterThanOrEqual(formMed.piliers[2].score - 1e-9)

        for (let i = 0; i < fondMed.dimensions.length; i++) {
          const dMed = fondMed.dimensions[i]
          const d100 = fond100.dimensions[i]
          expect(d100.impactsAppliques).toHaveLength(dMed.impactsAppliques.length)
          for (let j = 0; j < dMed.impactsAppliques.length; j++) {
            const impMed = dMed.impactsAppliques[j]
            const imp100 = d100.impactsAppliques[j]
            if (impMed.amplitude > 0) {
              expect(imp100.coeffRealisation).toBeGreaterThanOrEqual(impMed.coeffRealisation - 1e-9)
            } else if (impMed.amplitude < 0 && impMed.risqueJuridiqueUe) {
              expect(imp100.coeffRealisation).toBeCloseTo(0.45, 10)
              expect(impMed.coeffRealisation).toBe(1)
            } else {
              expect(imp100.coeffRealisation).toBe(1)
              expect(impMed.coeffRealisation).toBe(1)
            }
          }
        }
      }
    }
  })

  it('3 bis. Conflit avec le droit de l’Union : tort réduit seulement si les verrous européens sont levés', () => {
    const mesure: MesureThematique = {
      axeId: 'eco-7',
      titre: 'Mesure synthétique',
      resume: 'Mesure exposée à un contentieux européen.',
      niveauPrecision: 'mesure-concrete',
      niveauChiffrage: 'non-chiffre',
      vecteurJuridique: 'accord-ue-ou-traite',
      capaciteExecution: 'directe',
      refs: ['COUR_COMPTES'],
    }
    const coeff = (scenario: 'median' | 'rupture' | '100', marque?: true) =>
      coefficientRealisationFond(mesure, -1, scenario, marque)

    expect(coeff('median', true)).toBe(1)
    expect(coeff('rupture', true)).toBeCloseTo(0.15, 10)
    expect(coeff('100', true)).toBeCloseTo(0.45, 10)
    for (const scenario of ['median', 'rupture', '100'] as const) {
      expect(coeff(scenario)).toBe(1)
    }
  })

  it('4. Intégrité complète des sources, précédents sectoriels, partition d’axes et débats académiques', () => {
    const categoriesIds = new Set(CATEGORIES_PROGRAMMES.map((c) => c.id))
    expect(PRECEDENTS_SECTORIELS.length).toBeGreaterThanOrEqual(35)

    for (const p of PRECEDENTS_SECTORIELS) {
      expect(categoriesIds.has(p.categorieId)).toBe(true)
      expect(p.refs.length).toBeGreaterThanOrEqual(1)
      for (const r of p.refs) {
        expect(SOURCES[r]).toBeDefined()
      }
    }

    for (const cat of CATEGORIES_PROGRAMMES) {
      expect(cat.dimensionsFond.length).toBeGreaterThanOrEqual(2)
      expect(cat.dimensionsFond.length).toBeLessThanOrEqual(4)
      const sommePoids = cat.dimensionsFond.reduce((s, d) => s + d.poids, 0)
      expect(sommePoids).toBe(100)

      const axesCouverts = [
        ...cat.dimensionsFond.flatMap((d) => d.axeIds),
        ...(cat.axesChoixDeSociete ?? []),
      ]
      expect(axesCouverts).toHaveLength(cat.axes.length)
      expect(new Set(axesCouverts)).toEqual(new Set(cat.axes.map((a) => a.id)))

      const dimsValides = new Set(cat.dimensionsFond.map((d) => d.id))
      const donnees = PROGRAMMES_THEMATIQUES[cat.id]

      for (const cand of CANDIDATS) {
        for (const m of donnees.mesuresParCandidat[cand.id]) {
          for (const imp of m.impactsFond ?? []) {
            expect(dimsValides.has(imp.dimensionId)).toBe(true)
            expect([-2, -1, -0.5, 0, 0.5, 1, 2]).toContain(imp.amplitude)
            expect(imp.justification.trim().length).toBeGreaterThan(15)
            expect(imp.refs.length).toBeGreaterThanOrEqual(1)
            for (const r of imp.refs) {
              expect(SOURCES[r]).toBeDefined()
            }
            for (const pId of imp.precedentIds ?? []) {
              expect(PRECEDENTS_SECTORIELS_PAR_ID[pId]).toBeDefined()
            }
            if (imp.niveauPreuve === 'debat-academique') {
              expect(Math.abs(imp.amplitude)).toBeLessThanOrEqual(0.5)
              expect(imp.theses).toBeDefined()
              expect(imp.theses!.theseFavorable.trim().length).toBeGreaterThan(10)
              expect(imp.theses!.risqueOuCritique.trim().length).toBeGreaterThan(10)
            }
          }
        }
      }
    }
  })

  it('5. Cohérence forte entre classement macroéconomique 2027-2035 et Impact sur le fond des 4 secteurs macro', () => {
    const cmp = calculerComparaison('median')
    const macroGlobal = calculerClassement(cmp, 'global', '2027-2035')

    const rangMacroParId = new Map<string, number>()
    for (const l of macroGlobal.lignes) {
      if (!l.estReference && l.rang !== null) rangMacroParId.set(l.id, l.rang)
    }
    const ordreIds = CANDIDATS.map((c) => c.id)
    const rangsMacro = ordreIds.map((id) => rangMacroParId.get(id)!)
    // Finances publiques : comparées aux seuls critères macro de déficit et de dette, et non au rang global,
    // que les effets sur la pauvreté et le pouvoir d’achat peuvent orienter en sens inverse (accord du 23/12/2026).
    const rangsDeficitDette = rangsDecroissants(
      ordreIds.map((id) => {
        const { deficit, dette } = macroGlobal.lignes.find((l) => l.id === id)!.sousScores
        return deficit + dette
      }),
    )

    // Corrélations recalculées à n=7, dans l’ordre alphabétique des candidats.
    const rhoAttendus = {
      economie: 0.8928571428571429,
      emploi: 0.5357142857142857,
      retraite: 0.6428571428571428,
      finances_publiques: 1,
    } as const
    for (const catId of ['economie', 'emploi', 'retraite', 'finances_publiques'] as const) {
      const domFond = calculerClassementDomaine(cmp, catId, 'fond')
      // Économie : seule la dimension simulée D1 est comparable au classement macro ; la note entière
      // évalue aussi la compétitivité, le logement et le capital, que ce classement ne mesure pas.
      // Finances publiques : de même, seules les dimensions simulées (déficit D1 et dette D2) sont comparées.
      const rangDomParId = new Map(domFond.lignes.map((l) => [l.id, l.rang]))
      const dimsSimulees: readonly string[] | undefined =
        catId === 'economie' ? ['eco-d1'] : catId === 'finances_publiques' ? ['fin-d1', 'fin-d2'] : undefined
      const rangsDom = dimsSimulees
        ? rangsDecroissants(
            ordreIds.map((id) => {
              const ligne = domFond.lignes.find((l) => l.id === id)!
              return ligne.evaluation.evaluationFond.dimensions
                .filter((d) => dimsSimulees.includes(d.dimensionId))
                .reduce((somme, d) => somme + d.score, 0)
            }),
          )
        : ordreIds.map((id) => rangDomParId.get(id)!)
      const rho = correlationSpearman(catId === 'finances_publiques' ? rangsDeficitDette : rangsMacro, rangsDom)
      expect(rho).toBeCloseTo(rhoAttendus[catId], 12)
      expect(rho).toBeGreaterThan(0.4)
    }

    // Bas du classement macro. Les rangs en fond Économie (note entière) ne sont plus figés ici.
    expect(rangMacroParId.get('lisnard')).toBe(7)
    expect(rangMacroParId.get('lepen')).toBe(6)
  })
})
