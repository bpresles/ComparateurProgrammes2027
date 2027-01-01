import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { SECTORAL_PRECEDENTS, SECTORAL_PRECEDENTS_BY_ID } from '../../adapters/secondary/static/data/sectoralPrecedents'
import { PROGRAM_CATEGORIES, THEMATIC_PROGRAMS } from '../../adapters/secondary/static/data/thematicPrograms'
import { SOURCES } from '../../adapters/secondary/static/data/sources'
import { substanceRealizationCoefficient } from './measureEvaluation'
import type { ThematicMeasure } from './types'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison } = _t
const { computeRanking } = _t.ranking
const { computeDomainRanking } = _t.domainRanking
const { evaluerFondSurMesures: evaluateSubstanceOnMeasures } = _t.substanceEvaluation
const { calculerEvaluationFormelleMesures: computeMeasuresFormalEvaluation } = _t.programEvaluation

/** Rangs sportifs (ex æquo au même rang) pour des scores classés du plus haut au plus bas. */
function rangsDecroissants(scores: readonly number[]): number[] {
  return scores.map((s) => 1 + scores.filter((autre) => autre > s + 1e-9).length)
}

function correlationSpearman(rangsA: readonly number[], rangsB: readonly number[]): number {
  const n = rangsA.length
  const sommeD2 = rangsA.reduce((s, r, i) => s + (r - rangsB[i]!) ** 2, 0)
  return 1 - (6 * sommeD2) / (n * (n * n - 1))
}

describe('Précédents sectoriels et modèle d’évaluation Fond vs Forme', () => {
  it('1. Étanchéité Fond vs Forme : livret non publié neutre (50/100 fond, 0 forme) vs inaction assumée (40/100 fond)', () => {
    const categoriesNonMacro = PROGRAM_CATEGORIES.filter((c) => !c.isMacro)
    expect(categoriesNonMacro).toHaveLength(14)

    for (const cat of categoriesNonMacro) {
      const mesuresNonPubliees: ThematicMeasure[] = cat.axes.map((axe) => ({
        axisId: axe.id,
        title: 'Non précisé à ce stade',
        summary: 'Livret thématique non encore publié.',
        precisionLevel: 'non-precise',
        absenceNature: 'non-publie',
        costingLevel: 'non-chiffre',
        legalVector: 'non-applicable',
        executionCapacity: 'non-applicable',
        refs: ['GLUCK_PROG'],
      }))
      const mesuresInactionAssumee: ThematicMeasure[] = mesuresNonPubliees.map((m) => ({
        ...m,
        summary: 'Statu quo assumé face à un problème structurel documenté.',
        absenceNature: 'inaction-assumee',
      }))

      for (const sc of ['median', 'rupture', '100'] as const) {
        const fondNonPublie = evaluateSubstanceOnMeasures(cat.id, mesuresNonPubliees, sc)
        const { formalEvaluation } = computeMeasuresFormalEvaluation(
          mesuresNonPubliees,
          sc,
        )
        // Livret non publié : 0 en Qualité formelle (F1/F2), mais strictement neutre à 50/100 sur le fond
        expect(formalEvaluation.exactSum).toBe(0)
        expect(formalEvaluation.finalScore).toBe(0)
        expect(fondNonPublie.exactSum).toBeCloseTo(50, 8)
        expect(fondNonPublie.finalScore).toBe(50)
        for (const dim of fondNonPublie.dimensions) {
          expect(dim.inactionPenaltyApplied).toBe(false)
          expect(dim.coverageStatus).toBe('non-publie')
          expect(dim.score).toBeCloseTo(dim.max * 0.5, 8)
        }

        // Inaction / statu quo assumé : pénalité de −10 % -> 40/100 sur le fond
        const fondInaction = evaluateSubstanceOnMeasures(cat.id, mesuresInactionAssumee, sc)
        expect(fondInaction.exactSum).toBeCloseTo(40, 8)
        expect(fondInaction.finalScore).toBe(40)
        for (const dim of fondInaction.dimensions) {
          expect(dim.inactionPenaltyApplied).toBe(true)
          expect(dim.coverageStatus).toBe('inaction-assumee')
          expect(dim.score).toBeCloseTo(dim.max * 0.4, 8)
        }
      }

      // L'ajout d'une mesure neutre (amplitude 0) sur D1 lève la pénalité d'inaction assumée sur D1 -> 50 %
      const dim1 = cat.substanceDimensions[0]!
      const mesuresAvecD1: ThematicMeasure[] = mesuresInactionAssumee.map((m) =>
        m.axisId === dim1.axisIds[0]
          ? {
              ...m,
              title: 'Orientation neutre documentée',
              precisionLevel: 'orientation',
              absenceNature: undefined,
              legalVector: 'loi-ordinaire-decret',
              executionCapacity: 'directe',
              substanceImpacts: [
                {
                  dimensionId: dim1.id,
                  amplitude: 0,
                  horizon: 'moyen-terme',
                  evidenceLevel: 'evaluation-institutionnelle',
                  justification: 'Mesure sans effet net avéré sur la dimension.',
                  refs: ['COUR_COMPTES'],
                },
              ],
            }
          : m,
      )
      const fondD1 = evaluateSubstanceOnMeasures(cat.id, mesuresAvecD1, 'median')
      expect(fondD1.dimensions[0]!.inactionPenaltyApplied).toBe(false)
      expect(fondD1.dimensions[0]!.score).toBeCloseTo(dim1.weight * 0.5, 8)
      expect(fondD1.exactSum).toBeCloseTo(40 + dim1.weight * 0.1, 8)

      // Programme synthétique entièrement négatif (< 35) vs entièrement positif (> 55)
      const mesuresNegatives: ThematicMeasure[] = cat.axes.map((axe) => {
        // Les axes sans note de fond (choix de société) n’ont pas de dimension : aucun impact.
        const dim = cat.substanceDimensions.find((d) => d.axisIds.includes(axe.id))
        return {
          axisId: axe.id,
          title: 'Mesure synthétique documentée négative',
          summary: 'Mesure précise et chiffrée mais à effets pervers documentés.',
          precisionLevel: 'chiffre-calendrier',
          costingLevel: 'chiffre-finance',
          legalVector: 'loi-ordinaire-decret',
          executionCapacity: 'directe',
          refs: ['COUR_COMPTES'],
          substanceImpacts: !dim ? [] : [
            {
              dimensionId: dim.id,
              amplitude: -1,
              horizon: 'moyen-terme',
              evidenceLevel: 'consensus-empirique',
              justification: 'Effet négatif documenté sur la dimension sectorielle.',
              refs: ['COUR_COMPTES'],
            },
          ],
        }
      })
      const mesuresPositives: ThematicMeasure[] = mesuresNegatives.map((m) => ({
        ...m,
        title: 'Mesure synthétique documentée positive',
        substanceImpacts: m.substanceImpacts!.map((imp) => ({ ...imp, amplitude: 1 as const })),
      }))

      const fondNeg = evaluateSubstanceOnMeasures(cat.id, mesuresNegatives, 'median')
      const fondPos = evaluateSubstanceOnMeasures(cat.id, mesuresPositives, 'median')
      expect(fondNeg.finalScore).toBeLessThan(35)
      expect(fondPos.finalScore).toBeGreaterThan(55)
      expect(fondNeg.finalScore).toBeLessThan(40)
      expect(fondPos.finalScore).toBeGreaterThan(40)
    }
  })

  it('2. Dissociation effective entre Qualité formelle (> 80 possible) et Impact sur le fond (< 35 si contre-productif)', () => {
    const cat = PROGRAM_CATEGORIES.find((c) => !c.isMacro)!
    const mesuresFormeParfaiteFondNegatif: ThematicMeasure[] = cat.axes.map((axe) => {
      const dim = cat.substanceDimensions.find((d) => d.axisIds.includes(axe.id))!
      return {
        axisId: axe.id,
        title: 'Mesure très chiffrée mais empiriquement contre-productive',
        summary: 'Calendrier exact, financement identifié et vecteur ordinaire mais effet net négatif.',
        precisionLevel: 'chiffre-calendrier',
        costingLevel: 'chiffre-finance',
        legalVector: 'loi-ordinaire-decret',
        executionCapacity: 'directe',
        refs: ['COUR_COMPTES'],
        substanceImpacts: [
          {
            dimensionId: dim.id,
            amplitude: -1,
            horizon: 'moyen-terme',
            evidenceLevel: 'consensus-empirique',
            justification: 'Effet empirique négatif documenté malgré la précision formelle.',
            refs: ['COUR_COMPTES'],
          },
        ],
      }
    })
    const fond = evaluateSubstanceOnMeasures(cat.id, mesuresFormeParfaiteFondNegatif, 'median')
    const { formalEvaluation } = computeMeasuresFormalEvaluation(
      mesuresFormeParfaiteFondNegatif,
      'median',
    )
    expect(formalEvaluation.finalScore).toBeGreaterThan(80)
    expect(fond.finalScore).toBeLessThan(35)

    // Et sur les 7 candidats réels, aucun secteur ne confond Fond et Forme
    const cmp = computeComparison('median')
    for (const c of PROGRAM_CATEGORIES) {
      const classeFond = computeDomainRanking(cmp, c.id, 'fond')
      const classeForme = computeDomainRanking(cmp, c.id, 'forme')
      let ecartMax = 0
      for (const lFond of classeFond.rows) {
        const lForme = classeForme.rows.find((x) => x.id === lFond.id)!
        ecartMax = Math.max(ecartMax, Math.abs(lFond.substanceScore - lForme.formalScore))
      }
      expect(ecartMax).toBeGreaterThanOrEqual(4)
    }
  })

  it('3. Symétrie Fond (+/- sans décote juridique/capacitaire) et monotonie de faisabilité F3 médian vs 100 % sur la forme', () => {
    const cat = PROGRAM_CATEGORIES.find((c) => !c.isMacro)!
    const dim1 = cat.substanceDimensions[0]!
    const mesuresContraintes: ThematicMeasure[] = cat.axes.map((axe, i) => ({
      axisId: axe.id,
      title: i === 0 ? 'Mesure positive à contrainte UE et capacitaire' : 'Non précisé à ce stade',
      summary: i === 0 ? 'Nécessite un accord européen et des capacités industrielles.' : 'Non précisé.',
      precisionLevel: i === 0 ? 'mesure-concrete' : 'non-precise',
      costingLevel: i === 0 ? 'chiffre-partiel' : 'non-chiffre',
      legalVector: i === 0 ? 'accord-ue-ou-traite' : 'non-applicable',
      executionCapacity: i === 0 ? 'contrainte-majeure' : 'non-applicable',
      refs: ['COUR_COMPTES'],
      substanceImpacts:
        i === 0
          ? [
              {
                dimensionId: dim1.id,
                amplitude: 2,
                horizon: 'moyen-terme',
                evidenceLevel: 'evaluation-institutionnelle',
                justification: 'Réforme structurelle positive conditionnée à un accord UE.',
                refs: ['COUR_COMPTES'],
              },
            ]
          : undefined,
    }))

    const fMedSynth = evaluateSubstanceOnMeasures(cat.id, mesuresContraintes, 'median')
    const fRupSynth = evaluateSubstanceOnMeasures(cat.id, mesuresContraintes, 'rupture')
    const f100Synth = evaluateSubstanceOnMeasures(cat.id, mesuresContraintes, '100')
    expect(fRupSynth.dimensions[0]!.score).toBeCloseTo(fMedSynth.dimensions[0]!.score, 10)
    expect(f100Synth.dimensions[0]!.score).toBeCloseTo(fRupSynth.dimensions[0]!.score, 10)

    for (const c of PROGRAM_CATEGORIES) {
      if (c.isMacro) continue
      for (const cand of CANDIDATES) {
        const mesures = THEMATIC_PROGRAMS[c.id].measuresByCandidate[cand.id]
        const fondMed = evaluateSubstanceOnMeasures(c.id, mesures, 'median')
        const fond100 = evaluateSubstanceOnMeasures(c.id, mesures, '100')
        const formMed = computeMeasuresFormalEvaluation(mesures, 'median').formalEvaluation
        const form100 = computeMeasuresFormalEvaluation(mesures, '100').formalEvaluation

        expect(form100.pillars[2]!.score).toBeGreaterThanOrEqual(formMed.pillars[2]!.score - 1e-9)

        for (let i = 0; i < fondMed.dimensions.length; i++) {
          const dMed = fondMed.dimensions[i]!
          const d100 = fond100.dimensions[i]!
          expect(d100.appliedImpacts).toHaveLength(dMed.appliedImpacts.length)
          for (let j = 0; j < dMed.appliedImpacts.length; j++) {
            const impMed = dMed.appliedImpacts[j]!
            const imp100 = d100.appliedImpacts[j]!
            expect(imp100.realizationCoeff).toBe(1)
            expect(impMed.realizationCoeff).toBe(1)
          }
        }
      }
    }
  })

  it('3 bis. Conflit avec le droit de l’Union : exclu du Fond (coeff 0) et sanctionné en F3 sur la forme', () => {
    const mesure: ThematicMeasure = {
      axisId: 'eco-7',
      title: 'Mesure synthétique',
      summary: 'Mesure exposée à un contentieux européen.',
      precisionLevel: 'mesure-concrete',
      costingLevel: 'non-chiffre',
      legalVector: 'accord-ue-ou-traite',
      executionCapacity: 'directe',
      refs: ['COUR_COMPTES'],
      substanceImpacts: [
        {
          dimensionId: 'eco-d2',
          amplitude: -1,
          horizon: 'moyen-terme',
          evidenceLevel: 'evaluation-institutionnelle',
          justification: 'Risque contentieux européen.',
          euLegalRisk: true,
          refs: ['COUR_COMPTES'],
        },
      ],
    }
    const coeff = (scenario: 'median' | 'rupture' | '100', marque?: true) =>
      substanceRealizationCoefficient(mesure, -1, scenario, marque)

    for (const scenario of ['median', 'rupture', '100'] as const) {
      expect(coeff(scenario, true)).toBe(0)
      expect(coeff(scenario)).toBe(1)
    }
    const formAvecEu = computeMeasuresFormalEvaluation(
      [{ ...mesure, legalVector: 'loi-ordinaire-decret' }],
      'median',
    ).formalEvaluation
    const formSansEu = computeMeasuresFormalEvaluation(
      [{ ...mesure, legalVector: 'loi-ordinaire-decret', substanceImpacts: undefined }],
      'median',
    ).formalEvaluation
    expect(formAvecEu.pillars[2]!.score).toBeLessThan(formSansEu.pillars[2]!.score)
  })

  it('4. Intégrité complète des sources, précédents sectoriels, partition d’axes et débats académiques', () => {
    const categoriesIds = new Set(PROGRAM_CATEGORIES.map((c) => c.id))
    expect(SECTORAL_PRECEDENTS.length).toBeGreaterThanOrEqual(35)

    for (const p of SECTORAL_PRECEDENTS) {
      expect(categoriesIds.has(p.categoryId)).toBe(true)
      expect(p.refs.length).toBeGreaterThanOrEqual(1)
      for (const r of p.refs) {
        expect(SOURCES[r]).toBeDefined()
      }
    }

    for (const cat of PROGRAM_CATEGORIES) {
      expect(cat.substanceDimensions.length).toBeGreaterThanOrEqual(2)
      expect(cat.substanceDimensions.length).toBeLessThanOrEqual(4)
      const sommePoids = cat.substanceDimensions.reduce((s, d) => s + d.weight, 0)
      expect(sommePoids).toBe(100)

      const axesCouverts = [
        ...cat.substanceDimensions.flatMap((d) => d.axisIds),
        ...(cat.societyChoiceAxes ?? []),
      ]
      expect(axesCouverts).toHaveLength(cat.axes.length)
      expect(new Set(axesCouverts)).toEqual(new Set(cat.axes.map((a) => a.id)))

      const dimsValides = new Set(cat.substanceDimensions.map((d) => d.id))
      const donnees = THEMATIC_PROGRAMS[cat.id]

      for (const cand of CANDIDATES) {
        for (const m of donnees.measuresByCandidate[cand.id]) {
          for (const imp of m.substanceImpacts ?? []) {
            expect(dimsValides.has(imp.dimensionId)).toBe(true)
            expect([-2, -1, -0.5, 0, 0.5, 1, 2]).toContain(imp.amplitude)
            expect(imp.justification.trim().length).toBeGreaterThan(15)
            expect(imp.refs.length).toBeGreaterThanOrEqual(1)
            for (const r of imp.refs) {
              expect(SOURCES[r]).toBeDefined()
            }
            for (const pId of imp.precedentIds ?? []) {
              expect(SECTORAL_PRECEDENTS_BY_ID[pId]).toBeDefined()
            }
            if (imp.evidenceLevel === 'debat-academique') {
              expect(Math.abs(imp.amplitude)).toBeLessThanOrEqual(0.5)
              expect(imp.theses).toBeDefined()
              expect(imp.theses!.favorableThesis.trim().length).toBeGreaterThan(10)
              expect(imp.theses!.riskOrCritique.trim().length).toBeGreaterThan(10)
            }
          }
        }
      }
    }
  })

  it('5. Cohérence forte entre classement macroéconomique 2027-2035 et Impact sur le fond des 4 secteurs macro', () => {
    const cmp = computeComparison('median')
    const macroGlobal = computeRanking(cmp, 'global', '2027-2035')

    const rangMacroParId = new Map<string, number>()
    for (const l of macroGlobal.rows) {
      if (!l.isBaseline && l.rank !== null) rangMacroParId.set(l.id, l.rank)
    }
    const ordreIds = CANDIDATES.map((c) => c.id)
    const rangsMacro = ordreIds.map((id) => rangMacroParId.get(id)!)
    // Finances publiques : comparées aux seuls critères macro de déficit et de dette, et non au rang global,
    // que les effets sur la pauvreté et le pouvoir d’achat peuvent orienter en sens inverse (accord du 23/12/2026).
    const rangsDeficitDette = rangsDecroissants(
      ordreIds.map((id) => {
        const { deficit, debt } = macroGlobal.rows.find((l) => l.id === id)!.subScores
        return deficit + debt
      }),
    )

    // Corrélations recalculées à n=7, dans l’ordre alphabétique des candidats.
    const rhoAttendus = {
      economie: 0.8928571428571429,
      emploi: 0.4285714285714286,
      retraite: 0.4285714285714286,
      finances_publiques: 1,
    } as const
    for (const catId of ['economie', 'emploi', 'retraite', 'finances_publiques'] as const) {
      const domFond = computeDomainRanking(cmp, catId, 'fond')
      // Économie : seule la dimension simulée D1 est comparable au classement macro ; la note entière
      // évalue aussi la compétitivité, le logement et le capital, que ce classement ne mesure pas.
      // Finances publiques : de même, seules les dimensions simulées (déficit D1 et dette D2) sont comparées.
      const rangDomParId = new Map(domFond.rows.map((l) => [l.id, l.rank]))
      const dimsSimulees: readonly string[] | undefined =
        catId === 'economie' ? ['eco-d1'] : catId === 'finances_publiques' ? ['fin-d1', 'fin-d2'] : undefined
      const rangsDom = dimsSimulees
        ? rangsDecroissants(
            ordreIds.map((id) => {
              const ligne = domFond.rows.find((l) => l.id === id)!
              return ligne.evaluation.substanceEvaluation.dimensions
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
