import { CATEGORIES_PROGRAMMES_PAR_ID, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { fmtNombre, fmtPct, fmtPts } from '../lib/format'
import { calculerClassement, ECHELLES_OBJECTIVES_CLASSEMENT } from './classement'
import type { ComparaisonComplete } from './comparateur'
import { clamp01, coefficientRealisationFond } from './evaluationMesures'
import type {
  CategorieProgrammeId,
  DimensionFond,
  EvaluationFond,
  ImpactAppliqueFond,
  MesureThematique,
  SousNoteCritere,
  SousNoteDimensionFond,
} from './programmesTypes'
import type { CandidatId, ScenarioExecution } from './types'

const SOCLE_TENDANCIEL = 0.5
const PENALITE_INACTION = 0.1
const PLANCHER_DIMENSION = 0.05
const PLAFOND_DIMENSION = 0.95
const CONSTANTE_SATURATION = 3.0

interface OptionsEvaluationFond {
  comparaison?: ComparaisonComplete
  candidatId?: CandidatId
}

function calculerScoreDimensionMacro(
  categorieId: CategorieProgrammeId,
  dim: DimensionFond,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): { score: number; detailMacro: readonly SousNoteCritere[] } {
  const classement = calculerClassement(comparaison, 'global', '2027-2035')
  const ligne = classement.lignes.find((l) => l.id === candidatId)!
  const ptsCand = comparaison.parId[candidatId].points
  const ptsBase = comparaison.baseline.points
  const p2026 = ptsCand[0]
  const p2035 = ptsCand[ptsCand.length - 1]
  const base2035 = ptsBase[ptsBase.length - 1]

  if (categorieId === 'economie' && dim.id === 'eco-d1') {
    const gainPibPotentielPct = (p2035.pibPotentiel / base2035.pibPotentiel - 1) * 100
    const scoreCroiss = ligne.sousScores.croissance
    const scorePotentiel = clamp01((gainPibPotentielPct - -3.0) / (4.0 - -3.0)) * 100
    const scoreGlobal = ligne.sousScores.global
    const pct = 0.45 * scoreCroiss + 0.3 * scorePotentiel + 0.25 * scoreGlobal
    const score = (pct / 100) * dim.poids

    return {
      score,
      detailMacro: [
        {
          id: 'eco-f-m1',
          libelle: `Croissance réelle moy. 2027–2035 (${fmtNombre(ligne.metriques.croissance, 2, true)}\u00A0%/an)`,
          score: (scoreCroiss / 100) * dim.poids * 0.45,
          max: dim.poids * 0.45,
          detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.croissance.labelReference}.`,
        },
        {
          id: 'eco-f-m2',
          libelle: `Capacité de production (PIB potentiel) en 2035 : ${fmtPct(gainPibPotentielPct, 2, true)} vs tendance sans réforme`,
          score: (scorePotentiel / 100) * dim.poids * 0.3,
          max: dim.poids * 0.3,
          detail: 'Repère absolu de −3,0 % à +4,0 % de PIB potentiel cumulé en 2035.',
        },
        {
          id: 'eco-f-m3',
          libelle: `Équilibre macroéconomique d’ensemble (${fmtNombre(scoreGlobal, 1)}/100)`,
          score: (scoreGlobal / 100) * dim.poids * 0.25,
          max: dim.poids * 0.25,
          detail: 'Intègre les boucles chômage, déficit et dette du simulateur macro.',
        },
      ],
    }
  }

  if (categorieId === 'finances_publiques' && dim.id === 'fin-d1') {
    const score = (ligne.sousScores.deficit / 100) * dim.poids
    return {
      score,
      detailMacro: [
        {
          id: 'fin-f-m1',
          libelle: `Déficit public moy. 2027–2035 (${fmtPct(ligne.metriques.deficit, 1)})`,
          score,
          max: dim.poids,
          detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.deficit.labelReference}.`,
        },
      ],
    }
  }

  if (categorieId === 'finances_publiques' && dim.id === 'fin-d2') {
    const score = (ligne.sousScores.dette / 100) * dim.poids
    return {
      score,
      detailMacro: [
        {
          id: 'fin-f-m2',
          libelle: `Dette publique en 2035 (${fmtPct(ligne.metriques.dette, 1)})`,
          score,
          max: dim.poids,
          detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.dette.labelReference}.`,
        },
      ],
    }
  }

  if (categorieId === 'emploi' && dim.id === 'emp-d1') {
    const scoreChom = ligne.sousScores.chomage * 0.2
    const deltaChomage = p2035.chomageBit - p2026.chomageBit
    const scoreBaisse = clamp01((1.5 - deltaChomage) / 4.0) * 15
    const score = scoreChom + scoreBaisse
    return {
      score,
      detailMacro: [
        {
          id: 'emp-f-m1',
          libelle: `Chômage BIT moy. 2027–2035 (${fmtPct(ligne.metriques.chomage, 1)})`,
          score: scoreChom,
          max: 20,
          detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.chomage.labelReference}.`,
        },
        {
          id: 'emp-f-m2',
          libelle: `Évolution du chômage en 2035 vs 2026 (${fmtPts(deltaChomage, 1, true)})`,
          score: scoreBaisse,
          max: 15,
          detail: 'Repère absolu de +1,5 pt (0) à −2,5 pts (15) par rapport au socle 2026 (8,2 %).',
        },
      ],
    }
  }

  // retraite ret-d1 (30 pts : 15 pts macro + 15 pts couverture COR ret-c1)
  const scoreSout = ((ligne.sousScores.deficit + ligne.sousScores.dette) / 2) * 0.15
  const evalRef = PROGRAMMES_THEMATIQUES.retraite.referentielParCandidat?.[candidatId]
  const corC1 = evalRef?.criteres.find((c) => c.critereId === 'ret-c1')
  const scoreCor1 = (corC1?.score ?? 0) * 15
  return {
    score: scoreSout + scoreCor1,
    detailMacro: [
      {
        id: 'ret-f-m1',
        libelle: `Soutenabilité macro-budgétaire (déficit moy. ${fmtPct(ligne.metriques.deficit, 1)}, dette 2035 ${fmtPct(ligne.metriques.dette, 1)})`,
        score: scoreSout,
        max: 15,
        detail: 'Moyenne des scores objectifs déficit et dette du simulateur.',
      },
      {
        id: 'ret-f-m2',
        libelle: 'Équilibre financier des régimes à horizon 2030–2040 (COR)',
        score: scoreCor1,
        max: 15,
        detail: corC1?.justification ?? 'Critère COR non renseigné.',
        refs: corC1?.refs,
      },
    ],
  }
}

function evaluerDimensionNonMacro(
  dim: DimensionFond,
  mesures: readonly MesureThematique[],
  scenario: ScenarioExecution,
): SousNoteDimensionFond {
  const mesuresDimension = mesures.filter((m) => dim.axeIds.includes(m.axeId))
  const aUneMesureActive = mesures.some(
    (m) =>
      m.niveauPrecision !== 'non-precise' &&
      m.natureAbsence !== 'inaction-assumee' &&
      (dim.axeIds.includes(m.axeId) ||
        (m.impactsFond?.some((imp) => imp.dimensionId === dim.id) ?? false)),
  )

  // Étanchéité Fond vs Forme :
  // - Inaction / statu quo assumé (natureAbsence === 'inaction-assumee') -> pénalité −10 % (socle 40 %) ;
  // - Livret thématique ou chiffrage non encore publié (natureAbsence === 'non-publie' / par défaut) ->
  //   neutre sur le fond (socle conservé à 50 %), sanctionné uniquement dans la Qualité formelle (F1 / F2).
  const inactionAssumee =
    !aUneMesureActive && mesuresDimension.some((m) => m.natureAbsence === 'inaction-assumee')
  const penaliteInactionAppliquee = dim.critiqueSiInaction && inactionAssumee
  const statutCouverture: SousNoteDimensionFond['statutCouverture'] = aUneMesureActive
    ? 'documente'
    : penaliteInactionAppliquee
      ? 'inaction-assumee'
      : 'non-publie'
  const socle = penaliteInactionAppliquee
    ? SOCLE_TENDANCIEL - PENALITE_INACTION
    : SOCLE_TENDANCIEL

  const impactsAppliques: ImpactAppliqueFond[] = []
  const precedentsSet = new Set<string>()
  let deltaBrut = 0

  for (const m of mesures) {
    if (!m.impactsFond || m.niveauPrecision === 'non-precise') continue
    for (const imp of m.impactsFond) {
      if (imp.dimensionId !== dim.id) continue
      const coeffRealisation = coefficientRealisationFond(m, imp.amplitude, scenario)
      const contributionPonderee = imp.amplitude * coeffRealisation
      deltaBrut += contributionPonderee
      impactsAppliques.push({
        ...imp,
        axeId: m.axeId,
        mesureTitre: m.titre,
        coeffRealisation,
        contributionPonderee,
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
    libelle: dim.libelle,
    description: dim.description,
    score: ratio * dim.poids,
    max: dim.poids,
    estMacro: false,
    penaliteInactionAppliquee,
    statutCouverture,
    impactsAppliques,
    precedentsIds: Array.from(precedentsSet),
    ancrageEmpirique: dim.ancrageEmpirique,
  }
}

/**
 * Évalue l'impact sur le fond d'un ensemble arbitraire de 15 mesures pour une catégorie et un scénario.
 * Utile pour les programmes réels comme pour les tests synthétiques d'invariants (neutre, adverse, scénario).
 */
export function evaluerFondSurMesures(
  categorieId: CategorieProgrammeId,
  mesures: readonly MesureThematique[],
  scenario: ScenarioExecution,
  options?: OptionsEvaluationFond,
): EvaluationFond {
  const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[categorieId]
  const precedentsMobilisesSet = new Set<string>()

  const dimensions: SousNoteDimensionFond[] = rubrique.dimensionsFond.map((dim) => {
    if (dim.estDimensionMacro && options?.comparaison && options?.candidatId) {
      const macro = calculerScoreDimensionMacro(
        categorieId,
        dim,
        options.candidatId,
        options.comparaison,
      )
      const impactsAppliques: ImpactAppliqueFond[] = []
      const precedentsDim = new Set<string>()
      for (const m of mesures) {
        if (!m.impactsFond || m.niveauPrecision === 'non-precise') continue
        for (const imp of m.impactsFond) {
          if (imp.dimensionId !== dim.id) continue
          const coeffRealisation = coefficientRealisationFond(m, imp.amplitude, scenario)
          impactsAppliques.push({
            ...imp,
            axeId: m.axeId,
            mesureTitre: m.titre,
            coeffRealisation,
            contributionPonderee: imp.amplitude * coeffRealisation,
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
        libelle: dim.libelle,
        description: dim.description,
        score: macro.score,
        max: dim.poids,
        estMacro: true,
        penaliteInactionAppliquee: false,
        statutCouverture: 'documente',
        detailMacro: macro.detailMacro,
        impactsAppliques,
        precedentsIds: Array.from(precedentsDim),
        ancrageEmpirique: dim.ancrageEmpirique,
      }
    }

    const resDim = evaluerDimensionNonMacro(dim, mesures, scenario)
    for (const pId of resDim.precedentsIds) precedentsMobilisesSet.add(pId)
    return resDim
  })

  const sommeExacte = dimensions.reduce((acc, d) => acc + d.score, 0)
  return {
    sommeExacte,
    noteFinale: Math.round(sommeExacte),
    dimensions,
    precedentsMobilises: Array.from(precedentsMobilisesSet),
  }
}

/**
 * Calcule l'évaluation pure sur le fond (/100) d'un candidat dans une catégorie et un scénario donnés.
 */
export function calculerEvaluationFond(
  categorieId: CategorieProgrammeId,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): EvaluationFond {
  const mesures = PROGRAMMES_THEMATIQUES[categorieId].mesuresParCandidat[candidatId]
  return evaluerFondSurMesures(categorieId, mesures, comparaison.scenario, {
    comparaison,
    candidatId,
  })
}
