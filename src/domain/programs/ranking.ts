import type { FullComparison } from '../macroeconomics/comparator'
import { OBJECTIVE_RANKING_SCALES, scoreOnScale, type ElementaryCriterion } from './scoringScale'
import { createOrderById, indexById } from '../shared/indexing'
import type { SeriesMetadata, AnnualPoint, ExecutionScenario, SeriesId } from '../shared/types'

export type RankingCriterion =
  | 'global'
  | 'growth'
  | 'unemployment'
  | 'deficit'
  | 'debt'
  | 'gini'
  | 'poverty'
  | 'purchasingPower'
export { OBJECTIVE_RANKING_SCALES, type ElementaryCriterion }
export type RankingHorizon = '2027-2035' | 2030 | 2032 | 2035

export type MacroWeightProfileId =
  | 'equilibre-3-piliers'
  | 'parts-egales'
  | 'finances-publiques'
  | 'emploi-niveau-vie'

export const DEFAULT_MACRO_WEIGHT_PROFILE: MacroWeightProfileId = 'equilibre-3-piliers'

export interface MacroWeightProfileMeta {
  readonly id: MacroWeightProfileId
  readonly label: string
  readonly shortLabel: string
  readonly description: string
  readonly weights: Readonly<Record<ElementaryCriterion, number>>
}

export const MACRO_WEIGHT_PROFILES: readonly MacroWeightProfileMeta[] = [
  {
    id: 'equilibre-3-piliers',
    label: '3 piliers équilibrés (défaut)',
    shortLabel: '3 piliers',
    description:
      '1/3 activité et emploi (croissance 1/6, chômage 1/6), 1/3 finances publiques (déficit 1/6, dette 1/6), 1/3 niveau de vie et inégalités (Gini 1/9, pauvreté 1/9, pouvoir d’achat 1/9).',
    weights: {
      growth: 1 / 6,
      unemployment: 1 / 6,
      deficit: 1 / 6,
      debt: 1 / 6,
      gini: 1 / 9,
      poverty: 1 / 9,
      purchasingPower: 1 / 9,
    },
  },
  {
    id: 'parts-egales',
    label: 'Parts égales (1/7)',
    shortLabel: 'Parts égales',
    description: 'Pondération uniforme de 1/7 (environ 14,3 %) sur chacun des 7 critères.',
    weights: {
      growth: 1 / 7,
      unemployment: 1 / 7,
      deficit: 1 / 7,
      debt: 1 / 7,
      gini: 1 / 7,
      poverty: 1 / 7,
      purchasingPower: 1 / 7,
    },
  },
  {
    id: 'finances-publiques',
    label: 'Priorité finances publiques',
    shortLabel: 'Finances publiques',
    description:
      '60 % déficit et dette (30 % chacun), 20 % activité et emploi, 20 % niveau de vie et inégalités.',
    weights: {
      growth: 0.1,
      unemployment: 0.1,
      deficit: 0.3,
      debt: 0.3,
      gini: 0.05,
      poverty: 0.05,
      purchasingPower: 0.1,
    },
  },
  {
    id: 'emploi-niveau-vie',
    label: 'Priorité emploi et niveau de vie',
    shortLabel: 'Emploi & niveau de vie',
    description:
      '80 % emploi, pouvoir d’achat, pauvreté et inégalités (chômage 25 %, pauvreté 20 %, pouvoir d’achat 20 %, Gini 15 %), 10 % croissance, 10 % finances publiques.',
    weights: {
      growth: 0.1,
      unemployment: 0.25,
      deficit: 0.05,
      debt: 0.05,
      gini: 0.15,
      poverty: 0.2,
      purchasingPower: 0.2,
    },
  },
] as const

export function getMacroWeightProfileMeta(
  id: MacroWeightProfileId = DEFAULT_MACRO_WEIGHT_PROFILE,
): MacroWeightProfileMeta {
  return MACRO_WEIGHT_PROFILES.find((p) => p.id === id) ?? MACRO_WEIGHT_PROFILES[0]!
}

export interface RankingCriterionMeta {
  id: RankingCriterion
  label: string
  shortLabel: string
  description: string
  directionText: string
  higherIsBetter: boolean
}

export const RANKING_CRITERIA: readonly RankingCriterionMeta[] = [
  {
    id: 'global',
    label: 'Global',
    shortLabel: 'Global',
    description:
      'Indice synthétique sur 100 combinant les 7 indicateurs macroéconomiques et distributionnels (par défaut : 3 piliers équilibrés — 1/3 activité et emploi, 1/3 finances publiques, 1/3 niveau de vie et inégalités ; profils de pondération sélectionnables).',
    directionText: 'Score le plus élevé en premier (indice pondéré des 7 critères)',
    higherIsBetter: true,
  },
  {
    id: 'growth',
    label: 'Croissance',
    shortLabel: 'Croissance',
    description: 'Croissance annuelle moyenne du PIB réel (hors inflation) sur la période retenue.',
    directionText: 'Croissance la plus élevée en premier',
    higherIsBetter: true,
  },
  {
    id: 'unemployment',
    label: 'Chômage',
    shortLabel: 'Chômage',
    description: 'Taux de chômage BIT en pourcentage de la population active.',
    directionText: 'Chômage le plus bas en premier',
    higherIsBetter: false,
  },
  {
    id: 'deficit',
    label: 'Déficit public',
    shortLabel: 'Déficit public',
    description: 'Déficit des administrations publiques en pourcentage du PIB (dépenses moins recettes).',
    directionText: 'Déficit le plus bas en premier',
    higherIsBetter: false,
  },
  {
    id: 'debt',
    label: 'Dette publique',
    shortLabel: 'Dette publique',
    description: 'Ratio dette publique sur PIB (au sens de Maastricht) à l’horizon retenu.',
    directionText: 'Dette la plus basse en premier',
    higherIsBetter: false,
  },
  {
    id: 'gini',
    label: 'Inégalités (Gini)',
    shortLabel: 'Gini',
    description: 'Indice de Gini du niveau de vie disponible par UC, entre 0 et 1.',
    directionText: 'Gini le plus bas en premier',
    higherIsBetter: false,
  },
  {
    id: 'poverty',
    label: 'Pauvreté relative',
    shortLabel: 'Pauvreté',
    description: 'Part des personnes sous 60 % du niveau de vie médian contemporain.',
    directionText: 'Pauvreté la plus basse en premier',
    higherIsBetter: false,
  },
  {
    id: 'purchasingPower',
    label: 'Pouvoir d’achat',
    shortLabel: 'Pouvoir d’achat',
    description: 'Niveau de vie médian réel par UC déflaté par l’IPC, base 100 en 2026.',
    directionText: 'Pouvoir d’achat le plus élevé en premier',
    higherIsBetter: true,
  },
] as const

export interface RankingHorizonMeta {
  id: RankingHorizon
  label: string
  shortLabel: string
  metricsDetail: Record<ElementaryCriterion, string>
}

export const RANKING_HORIZONS: readonly RankingHorizonMeta[] = [
  {
    id: '2027-2035',
    label: 'Trajectoire 2027–2035',
    shortLabel: '2027–2035',
    metricsDetail: {
      growth: 'Croissance moy. 2027–2035',
      unemployment: 'Chômage moyen 2027–2035',
      deficit: 'Déficit moyen 2027–2035',
      debt: 'Dette en 2035',
      gini: 'Gini moy. 2027–2035',
      poverty: 'Pauvreté moy. 2027–2035',
      purchasingPower: 'Pouvoir d’achat en 2035',
    },
  },
  {
    id: 2030,
    label: 'Horizon 2030',
    shortLabel: '2030',
    metricsDetail: {
      growth: 'Croissance moy. 2027–2030',
      unemployment: 'Chômage en 2030',
      deficit: 'Déficit en 2030',
      debt: 'Dette en 2030',
      gini: 'Gini en 2030',
      poverty: 'Pauvreté en 2030',
      purchasingPower: 'Pouvoir d’achat en 2030',
    },
  },
  {
    id: 2032,
    label: 'Fin de quinquennat (2032)',
    shortLabel: '2032',
    metricsDetail: {
      growth: 'Croissance moy. 2027–2032',
      unemployment: 'Chômage en 2032',
      deficit: 'Déficit en 2032',
      debt: 'Dette en 2032',
      gini: 'Gini en 2032',
      poverty: 'Pauvreté en 2032',
      purchasingPower: 'Pouvoir d’achat en 2032',
    },
  },
  {
    id: 2035,
    label: 'Horizon 2035',
    shortLabel: '2035',
    metricsDetail: {
      growth: 'Croissance moy. 2027–2035',
      unemployment: 'Chômage en 2035',
      deficit: 'Déficit en 2035',
      debt: 'Dette en 2035',
      gini: 'Gini en 2035',
      poverty: 'Pauvreté en 2035',
      purchasingPower: 'Pouvoir d’achat en 2035',
    },
  },
] as const

export interface RankingSeriesMetrics {
  growth: number
  unemployment: number
  deficit: number
  debt: number
  /** Gini moyen sur la période, ou valeur à l’année cible. */
  gini: number
  /** Pauvreté relative moyenne sur la période, ou valeur à l’année cible (%). */
  poverty: number
  /** Indice de pouvoir d’achat médian à l’année de fin de période (base 100 en 2026). */
  purchasingPower: number
}

export interface RankingSubScores {
  growth: number
  unemployment: number
  deficit: number
  debt: number
  gini: number
  poverty: number
  purchasingPower: number
  global: number
}

export interface RankingRow {
  id: SeriesId
  name: string
  shortName: string
  party: string
  colorVar: string
  isBaseline: boolean
  /** Rang de 1 à 7 parmi les candidats ; null pour la trajectoire de référence « Sans réforme ». */
  rank: number | null
  primaryValue: number
  /** Écart vs « Sans réforme » dans l'unité du critère (points de % ou points d'indice global). */
  baselineGap: number
  /** Indique si la ligne fait mieux que « Sans réforme » sur le critère sélectionné (null pour la référence). */
  betterThanBaseline: boolean | null
  /** Sous-note du critère actif pour la barre visuelle ; peut sortir de 0..100 (la barre seule est bornée). */
  visualScore: number
  metrics: RankingSeriesMetrics
  baselineGaps: RankingSeriesMetrics
  subScores: RankingSubScores
}

export interface RankingResult {
  scenario: ExecutionScenario
  criterion: RankingCriterion
  horizon: RankingHorizon
  weightProfile: MacroWeightProfileId
  weightProfileMeta: MacroWeightProfileMeta
  criterionMeta: RankingCriterionMeta
  horizonMeta: RankingHorizonMeta
  rows: readonly RankingRow[]
  reference: RankingRow
}

function extractMetrics(
  points: readonly AnnualPoint[],
  horizon: RankingHorizon,
): RankingSeriesMetrics {
  const p2026 = points[0]!

  if (horizon === '2027-2035') {
    const periode = points.filter((p) => p.year >= 2027)
    const pFin = points[points.length - 1]!
    const nbAnnees = periode.length
    const croissance = (Math.pow(pFin.realGdp / p2026.realGdp, 1 / nbAnnees) - 1) * 100
    const chomage = periode.reduce((s, p) => s + p.iloUnemployment, 0) / nbAnnees
    const deficit = periode.reduce((s, p) => s + p.deficitPct, 0) / nbAnnees
    const dette = pFin.debtPct
    const gini = periode.reduce((s, p) => s + p.livingStandardGini, 0) / nbAnnees
    const pauvrete = periode.reduce((s, p) => s + p.povertyRate, 0) / nbAnnees
    const pouvoirAchat = pFin.medianPurchasingPower
    return { growth: croissance, unemployment: chomage, deficit, debt: dette, gini, poverty: pauvrete, purchasingPower: pouvoirAchat }
  }

  const pCible = (points.find((p) => p.year === horizon) ?? points[points.length - 1])!
  const nbAnnees = pCible.year - p2026.year
  const croissance = (Math.pow(pCible.realGdp / p2026.realGdp, 1 / nbAnnees) - 1) * 100
  return {
    growth: croissance,
    unemployment: pCible.iloUnemployment,
    deficit: pCible.deficitPct,
    debt: pCible.debtPct,
    gini: pCible.livingStandardGini,
    poverty: pCible.povertyRate,
    purchasingPower: pCible.medianPurchasingPower,
  }
}

/** Sous-notes sur les échelles objectives (non bornées) et indice global pondéré selon le profil choisi. */
export function computeSubScores(
  m: RankingSeriesMetrics,
  weightProfile: MacroWeightProfileId = DEFAULT_MACRO_WEIGHT_PROFILE,
): RankingSubScores {
  const noter = (critere: ElementaryCriterion) =>
    scoreOnScale(m[critere], OBJECTIVE_RANKING_SCALES[critere])
  const croissance = noter('growth')
  const chomage = noter('unemployment')
  const deficit = noter('deficit')
  const dette = noter('debt')
  const gini = noter('gini')
  const pauvrete = noter('poverty')
  const pouvoirAchat = noter('purchasingPower')
  const { weights } = getMacroWeightProfileMeta(weightProfile)
  const global =
    weights.growth * croissance +
    weights.unemployment * chomage +
    weights.deficit * deficit +
    weights.debt * dette +
    weights.gini * gini +
    weights.poverty * pauvrete +
    weights.purchasingPower * pouvoirAchat
  return { growth: croissance, unemployment: chomage, deficit, debt: dette, gini, poverty: pauvrete, purchasingPower: pouvoirAchat, global }
}

/**
 * Calcule le classement déterministe et transparent des 7 programmes (avec positionnement
 * de la trajectoire « Sans réforme » comme repère) pour un critère, un horizon et un profil de pondération donnés.
 */

export function createRankingModule(toutesSeries: readonly SeriesMetadata[]) {
  const ALL_SERIES = toutesSeries
  const IDS_SERIES = ALL_SERIES.map((meta) => meta.id)
  const METAS_PAR_ID = indexById(ALL_SERIES, (meta) => meta.id, IDS_SERIES)
  const ORDRE_ALPHA_ID = createOrderById(IDS_SERIES)

  function computeRanking(
    comparaison: FullComparison,
    critere: RankingCriterion,
    horizon: RankingHorizon = '2027-2035',
    weightProfile: MacroWeightProfileId = DEFAULT_MACRO_WEIGHT_PROFILE,
  ): RankingResult {
    const metaCritere =
      (RANKING_CRITERIA.find((c) => c.id === critere) ?? RANKING_CRITERIA[0])!
    const metaHorizon =
      (RANKING_HORIZONS.find((h) => h.id === horizon) ?? RANKING_HORIZONS[0])!
    const weightProfileMeta = getMacroWeightProfileMeta(weightProfile)

    const toutesSeries = [...comparaison.candidates, comparaison.baseline]
    const metriquesParId = new Map<SeriesId, RankingSeriesMetrics>()
    for (const s of toutesSeries) {
      metriquesParId.set(s.id as SeriesId, extractMetrics(s.points, horizon))
    }

    const baseMet = metriquesParId.get('baseline')!

    const sousScoresParId = new Map<SeriesId, RankingSubScores>()
    for (const [id, m] of metriquesParId.entries()) {
      sousScoresParId.set(id, computeSubScores(m, weightProfile))
    }

    const baseScores = sousScoresParId.get('baseline')!

    const brutes: RankingRow[] = toutesSeries.map((s) => {
      const id = s.id as SeriesId
      const meta = METAS_PAR_ID[id]
      const estReference = id === 'baseline'
      const metriques = metriquesParId.get(id)!
      const sousScores = sousScoresParId.get(id)!
      const valeurPrincipale = critere === 'global' ? sousScores.global : metriques[critere]
      const valeurBase = critere === 'global' ? baseScores.global : baseMet[critere]
      const ecartBaseline = valeurPrincipale - valeurBase
      const scoreVisuel = sousScores[critere]

      const meilleurQueBaseline = estReference
        ? null
        : Math.abs(ecartBaseline) < 1e-4
          ? null
          : metaCritere.higherIsBetter
            ? ecartBaseline > 0
            : ecartBaseline < 0

      return {
        id,
        name: meta.name,
        shortName: meta.shortName,
        party: meta.party,
        colorVar: meta.colorVar,
        isBaseline: estReference,
        rank: null,
        primaryValue: valeurPrincipale,
        baselineGap: ecartBaseline,
        betterThanBaseline: meilleurQueBaseline,
        visualScore: scoreVisuel,
        metrics: metriques,
        baselineGaps: {
          growth: metriques.growth - baseMet.growth,
          unemployment: metriques.unemployment - baseMet.unemployment,
          deficit: metriques.deficit - baseMet.deficit,
          debt: metriques.debt - baseMet.debt,
          gini: metriques.gini - baseMet.gini,
          poverty: metriques.poverty - baseMet.poverty,
          purchasingPower: metriques.purchasingPower - baseMet.purchasingPower,
        },
        subScores: sousScores,
      }
    })

    // Tri déterministe : meilleur d'abord, égalité départagée par ordre alphabétique des candidats (référence en dernier en cas d'ex æquo exact).
    brutes.sort((a, b) => {
      const diff = metaCritere.higherIsBetter
        ? b.primaryValue - a.primaryValue
        : a.primaryValue - b.primaryValue
      if (Math.abs(diff) > 1e-6) return diff
      return ORDRE_ALPHA_ID[a.id] - ORDRE_ALPHA_ID[b.id]
    })

    // Attribution des rangs 1..7 uniquement aux candidats (gestion des ex æquo de type 1, 1, 3...)
    let rangCourant = 0
    let dernierRangAttribue = 0
    let derniereValeurCandidat: number | null = null

    const lignes = brutes.map((ligne) => {
      if (ligne.isBaseline) return ligne
      rangCourant += 1
      if (
        derniereValeurCandidat !== null &&
        Math.abs(ligne.primaryValue - derniereValeurCandidat) < 1e-4
      ) {
        return { ...ligne, rank: dernierRangAttribue }
      }
      dernierRangAttribue = rangCourant
      derniereValeurCandidat = ligne.primaryValue
      return { ...ligne, rank: dernierRangAttribue }
    })

    const reference = lignes.find((l) => l.isBaseline)!

    return {
      scenario: comparaison.scenario,
      criterion: critere,
      horizon,
      weightProfile: weightProfileMeta.id,
      weightProfileMeta,
      criterionMeta: metaCritere,
      horizonMeta: metaHorizon,
      rows: lignes,
      reference,
    }
  }

  return { computeRanking: computeRanking }
}
