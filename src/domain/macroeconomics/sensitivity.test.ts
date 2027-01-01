import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { createTestModules } from '../../composition/testHelper'
import type { CandidateId } from '../shared/types'
import { computeComparison as computeMacroComparison } from './comparator'
import {
  BASELINE_VARIANTS,
  computeMacroSensitivity,
  PARAMETRIC_VARIANTS,
} from './sensitivity'

const _t = createTestModules()
const { macroContext, candidates: candidateRepo, ranking, computeComparison } = _t
const baselineSeries = candidateRepo.listAllSeries().find((s) => s.id === 'baseline')!

const runSensitivity = (
  scenario: 'rupture' | 'median' | '100',
  weightProfile: 'equilibre-3-piliers' | 'parts-egales' | 'finances-publiques' | 'emploi-niveau-vie' = 'equilibre-3-piliers',
  horizon: '2027-2035' | 2030 | 2032 | 2035 = '2027-2035',
) =>
  computeMacroSensitivity({
    scenario,
    horizon,
    weightProfile,
    baselineSeries,
    candidates: CANDIDATES,
    macroContext,
    centralComparison: computeComparison(scenario),
    rankComparison: (comp, h, wp) =>
      ranking
        .computeRanking(comp, 'global', h, wp)
        .rows.filter((r) => !r.isBaseline)
        .map((r) => ({
          id: r.id as CandidateId,
          name: r.name,
          shortName: r.shortName,
          party: r.party,
          rank: r.rank!,
          score: r.primaryValue,
        })),
  })

describe('Analyse pure de sensibilité macroéconomique', () => {
  it('couvre les 3 trajectoires de référence et les 7 variantes paramétriques avec bornes cohérentes', () => {
    expect(BASELINE_VARIANTS.map((v) => v.id)).toEqual(['optimiste', 'centrale', 'degradee'])
    expect(PARAMETRIC_VARIANTS).toHaveLength(7)

    const res = runSensitivity('rupture')
    expect(res.scenario).toBe('rupture')
    expect(res.horizon).toBe('2027-2035')
    expect(res.weightProfile).toBe('equilibre-3-piliers')
    expect(res.variantCount).toBe(7)
    expect(res.variants).toHaveLength(7)
    expect(res.rows).toHaveLength(7)

    for (let i = 0; i < res.rows.length; i++) {
      const row = res.rows[i]!
      expect(Number.isFinite(row.centralScore)).toBe(true)
      expect(row.parametricMin).toBeLessThanOrEqual(row.centralScore + 1e-12)
      expect(row.parametricMax).toBeGreaterThanOrEqual(row.centralScore - 1e-12)
      expect(row.baselineScores.centrale).toBeCloseTo(row.centralScore, 10)
      expect(row.baselineRanks.centrale).toBe(row.centralRank)
      expect(row.minRank).toBeLessThanOrEqual(row.centralRank)
      expect(row.maxRank).toBeGreaterThanOrEqual(row.centralRank)
      expect(row.minRank).toBeLessThanOrEqual(row.baselineRanks.optimiste)
      expect(row.maxRank).toBeGreaterThanOrEqual(row.baselineRanks.optimiste)
      expect(row.minRank).toBeLessThanOrEqual(row.baselineRanks.degradee)
      expect(row.maxRank).toBeGreaterThanOrEqual(row.baselineRanks.degradee)
      expect(row.stableRankAcrossBaselines).toBe(
        row.baselineRanks.optimiste === row.baselineRanks.centrale &&
          row.baselineRanks.centrale === row.baselineRanks.degradee,
      )
      if (i === 0) {
        expect(row.closeToPrevious).toBe(false)
        expect(row.uncertaintyGroup).toBe(1)
      } else {
        const prev = res.rows[i - 1]!
        expect(prev.centralScore).toBeGreaterThanOrEqual(row.centralScore - 1e-6)
        expect(row.uncertaintyGroup).toBe(
          row.closeToPrevious ? prev.uncertaintyGroup : prev.uncertaintyGroup + 1,
        )
      }
    }

    expect(res.baselineRanksIdentical).toBe(
      res.rows.every((r) => r.stableRankAcrossBaselines),
    )
  })

  it('est strictement déterministe et réagit aux profils de pondération', () => {
    const a = runSensitivity('median', 'equilibre-3-piliers')
    const b = runSensitivity('median', 'equilibre-3-piliers')
    expect(a).toEqual(b)

    const fin = runSensitivity('median', 'finances-publiques')
    expect(fin.weightProfile).toBe('finances-publiques')
    expect(fin.rows.map((r) => r.centralScore)).not.toEqual(a.rows.map((r) => r.centralScore))
  })

  it('couvre les horizons ponctuels (2035), le scénario 100 et ne mute pas macroContext', () => {
    const irfBefore = structuredClone(macroContext.modelParameters.irfTable)
    const horizon2035 = runSensitivity('rupture', 'equilibre-3-piliers', 2035)
    expect(horizon2035.horizon).toBe(2035)
    expect(horizon2035.rows).toHaveLength(7)
    for (const row of horizon2035.rows) {
      expect(row.parametricMin).toBeLessThanOrEqual(row.centralScore + 1e-12)
      expect(row.parametricMax).toBeGreaterThanOrEqual(row.centralScore - 1e-12)
    }

    const s100 = runSensitivity('100', 'equilibre-3-piliers', '2027-2035')
    expect(s100.scenario).toBe('100')
    expect(s100.rows).toHaveLength(7)
    expect(macroContext.modelParameters.irfTable).toEqual(irfBefore)
  })

  it('applique effectivement les variantes distribution-alpha-bas et taxes-conso-baisse-faible', () => {
    const central = computeComparison('rupture')
    const centralScores = new Map(
      ranking
        .computeRanking(central, 'global', '2027-2035', 'equilibre-3-piliers')
        .rows.filter((r) => !r.isBaseline)
        .map((r) => [r.id, r.primaryValue]),
    )
    const res = runSensitivity('rupture')
    // Pour au moins un candidat ayant une baisse de TVA / variation de PIB potentiel, la fourchette s'écarte du score central
    const hasSpread = res.rows.some(
      (r) =>
        Math.abs(r.parametricMax - r.parametricMin) > 0.01 &&
        centralScores.get(r.id) !== undefined,
    )
    expect(hasSpread).toBe(true)

    // Vérification directe sur une perturbation isolée de potentialPassThrough et taxCutPassthrough
    const alphaBasCtx = {
      ...macroContext,
      distributionCalibration: {
        ...macroContext.distributionCalibration,
        centralDistributionParams: {
          ...macroContext.distributionCalibration.centralDistributionParams,
          potentialPassThrough: 0.5,
        },
      },
    }
    const taxCutFaibleCtx = {
      ...macroContext,
      distributionCalibration: {
        ...macroContext.distributionCalibration,
        taxCutPassthrough: 0.15,
      },
    }
    const compAlpha = computeMacroComparison('rupture', {
      baselineSeries,
      candidates: CANDIDATES,
      macroContext: alphaBasCtx,
    })
    const compTax = computeMacroComparison('rupture', {
      baselineSeries,
      candidates: CANDIDATES,
      macroContext: taxCutFaibleCtx,
    })
    const scoresAlpha = ranking
      .computeRanking(compAlpha, 'global', '2027-2035', 'equilibre-3-piliers')
      .rows.filter((r) => !r.isBaseline)
      .map((r) => r.primaryValue)
    const scoresTax = ranking
      .computeRanking(compTax, 'global', '2027-2035', 'equilibre-3-piliers')
      .rows.filter((r) => !r.isBaseline)
      .map((r) => r.primaryValue)
    const baseScores = res.rows.map((r) => r.centralScore)
    expect(scoresAlpha).not.toEqual(baseScores)
    expect(scoresTax).not.toEqual(baseScores)
  })
})
