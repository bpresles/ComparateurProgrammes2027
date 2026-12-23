import { CATEGORIES_PROGRAMMES_PAR_ID, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { fmtNombre, fmtPct, fmtPts } from '../lib/format'
import { calculerClassement, ECHELLES_OBJECTIVES_CLASSEMENT, type LigneClassement } from './classement'
import type { ComparaisonComplete } from './comparateur'
import { ECHELLE_EVOLUTION_CHOMAGE, ECHELLE_PIB_POTENTIEL, noterSurEchelle } from './echelleNotation'
import { coefficientRealisationFond } from './evaluationMesures'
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

interface ContexteDimensionMacro {
  dim: DimensionFond
  candidatId: CandidatId
  comparaison: ComparaisonComplete
  ligne: LigneClassement
}

interface ScoreDimensionMacro {
  score: number
  detailMacro: readonly SousNoteCritere[]
}

function noterEconomie({ dim, candidatId, comparaison, ligne }: ContexteDimensionMacro): ScoreDimensionMacro {
  const ptsCand = comparaison.parId[candidatId].points
  const ptsBase = comparaison.baseline.points
  const p2035 = ptsCand[ptsCand.length - 1]
  const base2035 = ptsBase[ptsBase.length - 1]
  const gainPibPotentielPct = (p2035.pibPotentiel / base2035.pibPotentiel - 1) * 100
  const scoreCroiss = ligne.sousScores.croissance
  const scorePotentiel = noterSurEchelle(gainPibPotentielPct, ECHELLE_PIB_POTENTIEL)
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
      (ligne.sousScores.chomage +
        ligne.sousScores.deficit +
        ligne.sousScores.dette +
        ligne.sousScores.gini +
        ligne.sousScores.pauvrete)
  const score = (pct / 100) * dim.poids
  const detail = (
    id: string,
    libelle: string,
    scoreSur100: number,
    poids: number,
    precision: string,
  ): SousNoteCritere => ({
    id,
    libelle,
    score: (scoreSur100 / 100) * dim.poids * poids,
    max: dim.poids * poids,
    detail: precision,
  })

  return {
    score,
    detailMacro: [
      detail(
        'eco-f-m1',
        `Croissance réelle moy. 2027–2035 (${fmtNombre(ligne.metriques.croissance, 2, true)}\u00A0%/an)`,
        scoreCroiss,
        poidsCroissance,
        `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.croissance.labelReference} ; poids direct 45 % + part des autres critères.`,
      ),
      detail(
        'eco-f-m2',
        `Capacité de production (PIB potentiel) en 2035 : ${fmtPct(gainPibPotentielPct, 2, true)} vs tendance sans réforme`,
        scorePotentiel,
        poidsPotentiel,
        `Repère absolu ${ECHELLE_PIB_POTENTIEL.labelReference}.`,
      ),
      detail(
        'eco-f-m3',
        `Chômage BIT moy. 2027–2035 (${fmtPct(ligne.metriques.chomage, 1)})`,
        ligne.sousScores.chomage,
        poidsCritereGlobal,
        `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.chomage.labelReference}.`,
      ),
      detail(
        'eco-f-m4',
        `Déficit public moy. 2027–2035 (${fmtPct(ligne.metriques.deficit, 1)})`,
        ligne.sousScores.deficit,
        poidsCritereGlobal,
        `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.deficit.labelReference}.`,
      ),
      detail(
        'eco-f-m5',
        `Dette publique en 2035 (${fmtPct(ligne.metriques.dette, 1)})`,
        ligne.sousScores.dette,
        poidsCritereGlobal,
        `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.dette.labelReference}.`,
      ),
      detail(
        'eco-f-m6',
        `Gini du niveau de vie (${fmtNombre(ligne.metriques.gini, 3)})`,
        ligne.sousScores.gini,
        poidsCritereGlobal,
        `Repère de notation ${ECHELLES_OBJECTIVES_CLASSEMENT.gini.labelReference} ; plus bas est meilleur.`,
      ),
      detail(
        'eco-f-m7',
        `Pauvreté relative sous 60 % du médian (${fmtPct(ligne.metriques.pauvrete, 1)})`,
        ligne.sousScores.pauvrete,
        poidsCritereGlobal,
        `Repère de notation ${ECHELLES_OBJECTIVES_CLASSEMENT.pauvrete.labelReference} ; seuil mobile, plus bas est meilleur.`,
      ),
    ],
  }
}

/** Finances publiques : une dimension entière par sous-note (déficit, puis dette). */
function noterSousScoreSeul(
  id: string,
  libelle: string,
  critere: 'deficit' | 'dette',
  { dim, ligne }: ContexteDimensionMacro,
): ScoreDimensionMacro {
  const score = (ligne.sousScores[critere] / 100) * dim.poids
  return {
    score,
    detailMacro: [
      {
        id,
        libelle,
        score,
        max: dim.poids,
        detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT[critere].labelReference}.`,
      },
    ],
  }
}

function noterDeficit(contexte: ContexteDimensionMacro): ScoreDimensionMacro {
  const libelle = `Déficit public moy. 2027–2035 (${fmtPct(contexte.ligne.metriques.deficit, 1)})`
  return noterSousScoreSeul('fin-f-m1', libelle, 'deficit', contexte)
}

function noterDette(contexte: ContexteDimensionMacro): ScoreDimensionMacro {
  const libelle = `Dette publique en 2035 (${fmtPct(contexte.ligne.metriques.dette, 1)})`
  return noterSousScoreSeul('fin-f-m2', libelle, 'dette', contexte)
}

function noterEmploi({ candidatId, comparaison, ligne }: ContexteDimensionMacro): ScoreDimensionMacro {
  const ptsCand = comparaison.parId[candidatId].points
  const p2026 = ptsCand[0]
  const p2035 = ptsCand[ptsCand.length - 1]
  const scoreChom = ligne.sousScores.chomage * 0.2
  const deltaChomage = p2035.chomageBit - p2026.chomageBit
  const scoreBaisse = (noterSurEchelle(deltaChomage, ECHELLE_EVOLUTION_CHOMAGE) / 100) * 15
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

/** Retraite ret-d1 (30 pts : 15 pts macro + 15 pts couverture COR ret-c1). */
function noterRetraite({ candidatId, ligne }: ContexteDimensionMacro): ScoreDimensionMacro {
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

const NOTATIONS_MACRO: Partial<
  Record<string, (contexte: ContexteDimensionMacro) => ScoreDimensionMacro>
> = {
  'eco-d1': noterEconomie,
  'fin-d1': noterDeficit,
  'fin-d2': noterDette,
  'emp-d1': noterEmploi,
}

function calculerScoreDimensionMacro(
  dim: DimensionFond,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): ScoreDimensionMacro {
  const classement = calculerClassement(comparaison, 'global', '2027-2035')
  const ligne = classement.lignes.find((l) => l.id === candidatId)!
  const noter = NOTATIONS_MACRO[dim.id] ?? noterRetraite
  return noter({ dim, candidatId, comparaison, ligne })
}

/**
 * Dimension mixte : une part fixe des points vient du pouvoir d’achat médian simulé (même sous-score
 * et même échelle que le classement), le reste des mesures, évaluées comme une dimension non simulée.
 */
function evaluerDimensionMixte(
  dim: DimensionFond,
  pointsSimules: number,
  mesures: readonly MesureThematique[],
  scenario: ScenarioExecution,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): SousNoteDimensionFond {
  const ligne = calculerClassement(comparaison, 'global', '2027-2035').lignes.find(
    (l) => l.id === candidatId,
  )!
  const scoreSimule = (ligne.sousScores.pouvoirAchat / 100) * pointsSimules
  const partMesures = evaluerDimensionNonMacro(
    { ...dim, poids: dim.poids - pointsSimules },
    mesures,
    scenario,
  )

  return {
    ...partMesures,
    score: scoreSimule + partMesures.score,
    max: dim.poids,
    detailMacro: [
      {
        id: 'eco-f-pa',
        libelle: `Pouvoir d’achat médian simulé en 2035 (${fmtNombre(ligne.metriques.pouvoirAchat, 1)} base 100 en 2026)`,
        score: scoreSimule,
        max: pointsSimules,
        detail: `Repère de notation ${ECHELLES_OBJECTIVES_CLASSEMENT.pouvoirAchat.labelReference} ; plus haut est meilleur. Les ${fmtNombre(partMesures.max, 0)} autres points évaluent les mesures : ${fmtNombre(partMesures.score, 1)}/${fmtNombre(partMesures.max, 0)}.`,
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
      const coeffRealisation = coefficientRealisationFond(m, imp.amplitude, scenario, imp.risqueJuridiqueUe)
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
 * Évalue l'impact sur le fond d'un ensemble arbitraire de mesures pour une catégorie et un scénario.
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
          const coeffRealisation = coefficientRealisationFond(m, imp.amplitude, scenario, imp.risqueJuridiqueUe)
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

    const resDim =
      dim.pointsSimules && options?.comparaison && options?.candidatId
        ? evaluerDimensionMixte(
            dim,
            dim.pointsSimules,
            mesures,
            scenario,
            options.candidatId,
            options.comparaison,
          )
        : evaluerDimensionNonMacro(dim, mesures, scenario)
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
