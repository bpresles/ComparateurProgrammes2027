/** Évaluation pure de l’impact sur le fond (/100) sur les dimensions empiriques. */
import type { FullComparison } from '../macroeconomics/comparator'
import type { ProgramsContext } from '../shared/dataContracts'
import { formatNumber, formatPct, formatPts } from '../shared/formatting'
import type { CandidateId, ExecutionScenario } from '../shared/types'
import {
  createRankingModule,
  OBJECTIVE_RANKING_SCALES,
  type RankingRow,
} from './ranking'
import { UNEMPLOYMENT_CHANGE_SCALE, POTENTIAL_GDP_SCALE, scoreOnScale } from './scoringScale'
import { substanceRealizationCoefficient } from './measureEvaluation'
import type {
  ProgramCategoryId,
  SubstanceDimension,
  SubstanceEvaluation,
  AppliedSubstanceImpact,
  ThematicMeasure,
  CriterionSubScore,
  SubstanceDimensionSubScore,
} from './types'


export function createSubstanceEvaluationModule(
  ctx: Pick<ProgramsContext, 'categoriesById' | 'thematicPrograms' | 'allSeries'>,
) {
  const {
    categoriesById: PROGRAM_CATEGORIES_BY_ID,
    thematicPrograms: THEMATIC_PROGRAMS,
    allSeries,
  } = ctx
  const { computeRanking } = createRankingModule(allSeries)

  const SOCLE_TENDANCIEL = 0.5
  const PENALITE_INACTION = 0.1
  const PLANCHER_DIMENSION = 0.05
  const PLAFOND_DIMENSION = 0.95
  const CONSTANTE_SATURATION = 3.0

  interface OptionsEvaluationFond {
    comparison?: FullComparison
    candidateId?: CandidateId
  }

  interface ContexteDimensionMacro {
    dim: SubstanceDimension
    candidateId: CandidateId
    comparison: FullComparison
    row: RankingRow
  }

  interface ScoreDimensionMacro {
    score: number
    macroDetail: readonly CriterionSubScore[]
  }

  function scoreEconomy({ dim, candidateId, comparison, row }: ContexteDimensionMacro): ScoreDimensionMacro {
    const ptsCand = comparison.byId[candidateId].points
    const ptsBase = comparison.baseline.points
    const p2035 = ptsCand[ptsCand.length - 1]!
    const base2035 = ptsBase[ptsBase.length - 1]!
    const gainPibPotentielPct = (p2035.potentialGdp / base2035.potentialGdp - 1) * 100
    const scoreCroiss = row.subScores.growth
    const scorePotentiel = scoreOnScale(gainPibPotentielPct, POTENTIAL_GDP_SCALE)
    // La structure historique est conservée : 45 % croissance + 30 % potentiel + 25 % autres critères.
    // Ces 25 % se répartissent à parts égales entre 6 des 7 critères du score global : le pouvoir
    // d’achat médian n’y figure pas, il est noté dans la dimension qui porte son intitulé (eco-d3).
    const poidsGlobal = 0.25
    const poidsCritereGlobal = poidsGlobal / 6
    const poidsCroissance = 0.45 + poidsCritereGlobal
    const poidsPotentiel = 0.3
    const pct =
      poidsCroissance * scoreCroiss +
      poidsPotentiel * scorePotentiel +
      poidsCritereGlobal *
        (row.subScores.unemployment +
          row.subScores.deficit +
          row.subScores.debt +
          row.subScores.gini +
          row.subScores.poverty)
    const score = (pct / 100) * dim.weight
    const detail = (
      id: string,
      libelle: string,
      scoreSur100: number,
      poids: number,
      precision: string,
    ): CriterionSubScore => ({
      id,
      label: libelle,
      score: (scoreSur100 / 100) * dim.weight * poids,
      max: dim.weight * poids,
      detail: precision,
    })

    return {
      score,
      macroDetail: [
        detail(
          'eco-f-m1',
          `Croissance réelle moy. 2027–2035 (${formatNumber(row.metrics.growth, 2, true)}\u00A0%/an)`,
          scoreCroiss,
          poidsCroissance,
          `Repère absolu ${OBJECTIVE_RANKING_SCALES.growth.baselineLabel} ; poids direct 45 % + part des autres critères.`,
        ),
        detail(
          'eco-f-m2',
          `Capacité de production (PIB potentiel) en 2035 : ${formatPct(gainPibPotentielPct, 2, true)} vs tendance sans réforme`,
          scorePotentiel,
          poidsPotentiel,
          `Repère absolu ${POTENTIAL_GDP_SCALE.baselineLabel}.`,
        ),
        detail(
          'eco-f-m3',
          `Chômage BIT moy. 2027–2035 (${formatPct(row.metrics.unemployment, 1)})`,
          row.subScores.unemployment,
          poidsCritereGlobal,
          `Repère absolu ${OBJECTIVE_RANKING_SCALES.unemployment.baselineLabel}.`,
        ),
        detail(
          'eco-f-m4',
          `Déficit public moy. 2027–2035 (${formatPct(row.metrics.deficit, 1)})`,
          row.subScores.deficit,
          poidsCritereGlobal,
          `Repère absolu ${OBJECTIVE_RANKING_SCALES.deficit.baselineLabel}.`,
        ),
        detail(
          'eco-f-m5',
          `Dette publique en 2035 (${formatPct(row.metrics.debt, 1)})`,
          row.subScores.debt,
          poidsCritereGlobal,
          `Repère absolu ${OBJECTIVE_RANKING_SCALES.debt.baselineLabel}.`,
        ),
        detail(
          'eco-f-m6',
          `Gini du niveau de vie (${formatNumber(row.metrics.gini, 3)})`,
          row.subScores.gini,
          poidsCritereGlobal,
          `Repère de notation ${OBJECTIVE_RANKING_SCALES.gini.baselineLabel} ; plus bas est meilleur.`,
        ),
        detail(
          'eco-f-m7',
          `Pauvreté relative sous 60 % du médian (${formatPct(row.metrics.poverty, 1)})`,
          row.subScores.poverty,
          poidsCritereGlobal,
          `Repère de notation ${OBJECTIVE_RANKING_SCALES.poverty.baselineLabel} ; seuil mobile, plus bas est meilleur.`,
        ),
      ],
    }
  }

  /** Finances publiques : une dimension entière par sous-note (déficit, puis dette). */
  function scoreSingleSubScore(
    id: string,
    libelle: string,
    critere: 'deficit' | 'debt',
    { dim, row }: ContexteDimensionMacro,
  ): ScoreDimensionMacro {
    const score = (row.subScores[critere] / 100) * dim.weight
    return {
      score,
      macroDetail: [
        {
          id,
          label: libelle,
          score,
          max: dim.weight,
          detail: `Repère absolu ${OBJECTIVE_RANKING_SCALES[critere].baselineLabel}.`,
        },
      ],
    }
  }

  function scoreDeficit(contexte: ContexteDimensionMacro): ScoreDimensionMacro {
    const libelle = `Déficit public moy. 2027–2035 (${formatPct(contexte.row.metrics.deficit, 1)})`
    return scoreSingleSubScore('fin-f-m1', libelle, 'deficit', contexte)
  }

  function scoreDebt(contexte: ContexteDimensionMacro): ScoreDimensionMacro {
    const libelle = `Dette publique en 2035 (${formatPct(contexte.row.metrics.debt, 1)})`
    return scoreSingleSubScore('fin-f-m2', libelle, 'debt', contexte)
  }

  function scoreEmployment({ candidateId, comparison, row }: ContexteDimensionMacro): ScoreDimensionMacro {
    const ptsCand = comparison.byId[candidateId].points
    const p2026 = ptsCand[0]!
    const p2035 = ptsCand[ptsCand.length - 1]!
    const scoreChom = row.subScores.unemployment * 0.2
    const deltaChomage = p2035.iloUnemployment - p2026.iloUnemployment
    const scoreBaisse = (scoreOnScale(deltaChomage, UNEMPLOYMENT_CHANGE_SCALE) / 100) * 15
    const score = scoreChom + scoreBaisse
    return {
      score,
      macroDetail: [
        {
          id: 'emp-f-m1',
          label: `Chômage BIT moy. 2027–2035 (${formatPct(row.metrics.unemployment, 1)})`,
          score: scoreChom,
          max: 20,
          detail: `Repère absolu ${OBJECTIVE_RANKING_SCALES.unemployment.baselineLabel}.`,
        },
        {
          id: 'emp-f-m2',
          label: `Évolution du chômage en 2035 vs 2026 (${formatPts(deltaChomage, 1, true)})`,
          score: scoreBaisse,
          max: 15,
          detail: 'Repère absolu de +1,5 pt (0) à −2,5 pts (15) par rapport au socle 2026 (8,2 %).',
        },
      ],
    }
  }

  /** Retraite ret-d1 (30 pts : 15 pts macro + 15 pts couverture COR ret-c1). */
  function scorePensions({ candidateId, row }: ContexteDimensionMacro): ScoreDimensionMacro {
    const scoreSout = ((row.subScores.deficit + row.subScores.debt) / 2) * 0.15
    const evalRef = THEMATIC_PROGRAMS.retraite.frameworkByCandidate?.[candidateId]
    const corC1 = evalRef?.criteria.find((c) => c.criterionId === 'ret-c1')
    const scoreCor1 = (corC1?.score ?? 0) * 15
    return {
      score: scoreSout + scoreCor1,
      macroDetail: [
        {
          id: 'ret-f-m1',
          label: `Soutenabilité macro-budgétaire (déficit moy. ${formatPct(row.metrics.deficit, 1)}, dette 2035 ${formatPct(row.metrics.debt, 1)})`,
          score: scoreSout,
          max: 15,
          detail: 'Moyenne des scores objectifs déficit et dette du simulateur.',
        },
        {
          id: 'ret-f-m2',
          label: 'Équilibre financier des régimes à horizon 2030–2040 (COR)',
          score: scoreCor1,
          max: 15,
          detail: corC1?.justification ?? 'Critère COR non renseigné.',
          refs: corC1?.refs,
        },
      ],
    }
  }

  const NOTATIONS_MACRO: Partial<
    Record<string, (contexte: ContexteDimensionMacro) => ScoreDimensionMacro>
  > = {
    'eco-d1': scoreEconomy,
    'fin-d1': scoreDeficit,
    'fin-d2': scoreDebt,
    'emp-d1': scoreEmployment,
  }

  function computeMacroDimensionScore(
    dim: SubstanceDimension,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): ScoreDimensionMacro {
    const classement = computeRanking(comparaison, 'global', '2027-2035')
    const ligne = classement.rows.find((l) => l.id === candidatId)!
    const noter = NOTATIONS_MACRO[dim.id] ?? scorePensions
    return noter({ dim, candidateId: candidatId, comparison: comparaison, row: ligne })
  }

  /**
   * Dimension mixte : une part fixe des points vient du pouvoir d’achat médian simulé (même sous-score
   * et même échelle que le classement), le reste des mesures, évaluées comme une dimension non simulée.
   */
  function evaluateMixedDimension(
    dim: SubstanceDimension,
    pointsSimules: number,
    mesures: readonly ThematicMeasure[],
    scenario: ExecutionScenario,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): SubstanceDimensionSubScore {
    const ligne = computeRanking(comparaison, 'global', '2027-2035').rows.find(
      (l) => l.id === candidatId,
    )!
    const scoreSimule = (ligne.subScores.purchasingPower / 100) * pointsSimules
    const partMesures = evaluateNonMacroDimension(
      { ...dim, weight: dim.weight - pointsSimules },
      mesures,
      scenario,
    )

    return {
      ...partMesures,
      score: scoreSimule + partMesures.score,
      max: dim.weight,
      macroDetail: [
        {
          id: 'eco-f-pa',
          label: `Pouvoir d’achat médian simulé en 2035 (${formatNumber(ligne.metrics.purchasingPower, 1)} base 100 en 2026)`,
          score: scoreSimule,
          max: pointsSimules,
          detail: `Repère de notation ${OBJECTIVE_RANKING_SCALES.purchasingPower.baselineLabel} ; plus haut est meilleur. Les ${formatNumber(partMesures.max, 0)} autres points évaluent les mesures : ${formatNumber(partMesures.score, 1)}/${formatNumber(partMesures.max, 0)}.`,
        },
      ],
    }
  }

  function evaluateNonMacroDimension(
    dim: SubstanceDimension,
    mesures: readonly ThematicMeasure[],
    scenario: ExecutionScenario,
  ): SubstanceDimensionSubScore {
    const mesuresDimension = mesures.filter((m) => dim.axisIds.includes(m.axisId))
    const aUneMesureActive = mesures.some(
      (m) =>
        m.precisionLevel !== 'non-precise' &&
        m.absenceNature !== 'inaction-assumee' &&
        (dim.axisIds.includes(m.axisId) ||
          (m.substanceImpacts?.some((imp) => imp.dimensionId === dim.id) ?? false)),
    )

    // Étanchéité Fond vs Forme :
    // - Inaction / statu quo assumé (natureAbsence === 'inaction-assumee') -> pénalité −10 % (socle 40 %) ;
    //   requiert la preuve d'une solution documentée au bénéfice net établi (0 occurrence actuelle) ;
    // - Livret thématique ou chiffrage non encore publié (natureAbsence === 'non-publie' / par défaut) ->
    //   neutre sur le fond (socle conservé à 50 %), sanctionné uniquement dans la Qualité formelle (F1 / F2).
    const inactionAssumee =
      !aUneMesureActive && mesuresDimension.some((m) => m.absenceNature === 'inaction-assumee')
    const penaliteInactionAppliquee = dim.criticalIfInaction && inactionAssumee
    const statutCouverture: SubstanceDimensionSubScore['coverageStatus'] = aUneMesureActive
      ? 'documente'
      : penaliteInactionAppliquee
        ? 'inaction-assumee'
        : 'non-publie'
    const socle = penaliteInactionAppliquee
      ? SOCLE_TENDANCIEL - PENALITE_INACTION
      : SOCLE_TENDANCIEL

    const impactsAppliques: AppliedSubstanceImpact[] = []
    const precedentsSet = new Set<string>()
    let deltaBrut = 0

    for (const m of mesures) {
      if (!m.substanceImpacts || m.precisionLevel === 'non-precise') continue
      for (const imp of m.substanceImpacts) {
        if (imp.dimensionId !== dim.id) continue
        const coeffRealisation = substanceRealizationCoefficient(m, imp.amplitude, scenario, imp.euLegalRisk)
        if (coeffRealisation === 0) continue
        const contributionPonderee = imp.amplitude * coeffRealisation
        deltaBrut += contributionPonderee
        impactsAppliques.push({
          ...imp,
          axisId: m.axisId,
          measureTitle: m.title,
          realizationCoeff: coeffRealisation,
          weightedContribution: contributionPonderee,
        })
        if (imp.precedentIds) {
          for (const pId of imp.precedentIds) precedentsSet.add(pId)
        }
      }
    }

    let ratio: number
    if (deltaBrut > 0) {
      ratio = socle + (PLAFOND_DIMENSION - socle) * Math.tanh(deltaBrut / CONSTANTE_SATURATION)
    } else if (deltaBrut < 0) {
      ratio = socle - (socle - PLANCHER_DIMENSION) * Math.tanh(-deltaBrut / CONSTANTE_SATURATION)
    } else {
      ratio = socle
    }

    return {
      dimensionId: dim.id,
      code: dim.code,
      label: dim.label,
      description: dim.description,
      score: ratio * dim.weight,
      max: dim.weight,
      isMacro: false,
      inactionPenaltyApplied: penaliteInactionAppliquee,
      coverageStatus: statutCouverture,
      appliedImpacts: impactsAppliques,
      precedentIds: Array.from(precedentsSet),
      empiricalAnchor: dim.empiricalAnchor,
    }
  }

  /**
   * Évalue l'impact sur le fond d'un ensemble arbitraire de mesures pour une catégorie et un scénario.
   * Utile pour les programmes réels comme pour les tests synthétiques d'invariants (neutre, adverse, scénario).
   */
  function evaluateSubstanceOnMeasures(
    categorieId: ProgramCategoryId,
    mesures: readonly ThematicMeasure[],
    scenario: ExecutionScenario,
    options?: OptionsEvaluationFond,
  ): SubstanceEvaluation {
    const rubrique = PROGRAM_CATEGORIES_BY_ID[categorieId]
    const precedentsMobilisesSet = new Set<string>()

    const dimensions: SubstanceDimensionSubScore[] = rubrique.substanceDimensions.map((dim) => {
      if (dim.isMacroDimension && options?.comparison && options?.candidateId) {
        const macro = computeMacroDimensionScore(
          dim,
          options.candidateId,
          options.comparison,
        )
        const impactsAppliques: AppliedSubstanceImpact[] = []
        const precedentsDim = new Set<string>()
        for (const m of mesures) {
          if (!m.substanceImpacts || m.precisionLevel === 'non-precise') continue
          for (const imp of m.substanceImpacts) {
            if (imp.dimensionId !== dim.id) continue
            const coeffRealisation = substanceRealizationCoefficient(m, imp.amplitude, scenario, imp.euLegalRisk)
            if (coeffRealisation === 0) continue
            impactsAppliques.push({
              ...imp,
              axisId: m.axisId,
              measureTitle: m.title,
              realizationCoeff: coeffRealisation,
              weightedContribution: imp.amplitude * coeffRealisation,
            })
            imp.precedentIds?.forEach((pId) => {
              precedentsDim.add(pId)
              precedentsMobilisesSet.add(pId)
            })
          }
        }
        return {
          dimensionId: dim.id,
          code: dim.code,
          label: dim.label,
          description: dim.description,
          score: macro.score,
          max: dim.weight,
          isMacro: true,
          inactionPenaltyApplied: false,
          coverageStatus: 'documente',
          macroDetail: macro.macroDetail,
          appliedImpacts: impactsAppliques,
          precedentIds: Array.from(precedentsDim),
          empiricalAnchor: dim.empiricalAnchor,
        }
      }

      const resDim =
        dim.simulatedPoints && options?.comparison && options?.candidateId
          ? evaluateMixedDimension(
              dim,
              dim.simulatedPoints,
              mesures,
              scenario,
              options.candidateId,
              options.comparison,
            )
          : evaluateNonMacroDimension(dim, mesures, scenario)
      for (const pId of resDim.precedentIds) precedentsMobilisesSet.add(pId)
      return resDim
    })

    const sommeExacte = dimensions.reduce((acc, d) => acc + d.score, 0)
    return {
      exactSum: sommeExacte,
      finalScore: Math.round(sommeExacte),
      dimensions,
      usedPrecedents: Array.from(precedentsMobilisesSet),
    }
  }

  /**
   * Calcule l'évaluation pure sur le fond (/100) d'un candidat dans une catégorie et un scénario donnés.
   */
  function computeSubstanceEvaluation(
    categorieId: ProgramCategoryId,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): SubstanceEvaluation {
    const mesures = THEMATIC_PROGRAMS[categorieId].measuresByCandidate[candidatId]
    return evaluateSubstanceOnMeasures(categorieId, mesures, comparaison.scenario, {
      comparison: comparaison,
      candidateId: candidatId,
    })
  }

  return {
    evaluerFondSurMesures: evaluateSubstanceOnMeasures,
    computeSubstanceEvaluation: computeSubstanceEvaluation
  }
}
