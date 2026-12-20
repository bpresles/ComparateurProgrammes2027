import { BASELINE_SERIE, CANDIDATS } from '../data/candidats'
import type { ComparaisonComplete } from './comparateur'
import type { MetadataSerie, PointAnnuel, ScenarioExecution, SerieId } from './types'

export type CritereClassement =
  | 'global'
  | 'croissance'
  | 'chomage'
  | 'deficit'
  | 'dette'
  | 'gini'
  | 'pauvrete'
  | 'pouvoirAchat'
export type CritereElementaire = Exclude<CritereClassement, 'global'>
export type HorizonClassement = '2027-2035' | 2030 | 2032 | 2035

export interface MetaCritereClassement {
  id: CritereClassement
  label: string
  labelCourt: string
  description: string
  directionTexte: string
  plusHautEstMieux: boolean
}

export const CRITERES_CLASSEMENT: readonly MetaCritereClassement[] = [
  {
    id: 'global',
    label: 'Global',
    labelCourt: 'Global',
    description:
      'Indice synthétique sur 100 combinant à parts égales (1/7 chacun) la croissance, le chômage, le déficit, la dette, le Gini, la pauvreté relative et le pouvoir d’achat médian.',
    directionTexte: 'Score le plus élevé en premier (moyenne à parts égales des 7 critères)',
    plusHautEstMieux: true,
  },
  {
    id: 'croissance',
    label: 'Croissance',
    labelCourt: 'Croissance',
    description: 'Croissance annuelle moyenne du PIB réel (hors inflation) sur la période retenue.',
    directionTexte: 'Croissance la plus élevée en premier',
    plusHautEstMieux: true,
  },
  {
    id: 'chomage',
    label: 'Chômage',
    labelCourt: 'Chômage',
    description: 'Taux de chômage BIT en pourcentage de la population active.',
    directionTexte: 'Chômage le plus bas en premier',
    plusHautEstMieux: false,
  },
  {
    id: 'deficit',
    label: 'Déficit public',
    labelCourt: 'Déficit public',
    description: 'Déficit des administrations publiques en pourcentage du PIB (dépenses moins recettes).',
    directionTexte: 'Déficit le plus bas en premier',
    plusHautEstMieux: false,
  },
  {
    id: 'dette',
    label: 'Dette publique',
    labelCourt: 'Dette publique',
    description: 'Ratio dette publique sur PIB (au sens de Maastricht) à l’horizon retenu.',
    directionTexte: 'Dette la plus basse en premier',
    plusHautEstMieux: false,
  },
  {
    id: 'gini',
    label: 'Inégalités (Gini)',
    labelCourt: 'Gini',
    description: 'Indice de Gini du niveau de vie disponible par UC, entre 0 et 1.',
    directionTexte: 'Gini le plus bas en premier',
    plusHautEstMieux: false,
  },
  {
    id: 'pauvrete',
    label: 'Pauvreté relative',
    labelCourt: 'Pauvreté',
    description: 'Part des personnes sous 60 % du niveau de vie médian contemporain.',
    directionTexte: 'Pauvreté la plus basse en premier',
    plusHautEstMieux: false,
  },
  {
    id: 'pouvoirAchat',
    label: 'Pouvoir d’achat',
    labelCourt: 'Pouvoir d’achat',
    description: 'Niveau de vie médian réel par UC déflaté par l’IPC, base 100 en 2026.',
    directionTexte: 'Pouvoir d’achat le plus élevé en premier',
    plusHautEstMieux: true,
  },
] as const

export interface MetaHorizonClassement {
  id: HorizonClassement
  label: string
  labelCourt: string
  detailMetriques: Record<CritereElementaire, string>
}

export const HORIZONS_CLASSEMENT: readonly MetaHorizonClassement[] = [
  {
    id: '2027-2035',
    label: 'Trajectoire 2027–2035',
    labelCourt: '2027–2035',
    detailMetriques: {
      croissance: 'Croissance moy. 2027–2035',
      chomage: 'Chômage moyen 2027–2035',
      deficit: 'Déficit moyen 2027–2035',
      dette: 'Dette en 2035',
      gini: 'Gini moy. 2027–2035',
      pauvrete: 'Pauvreté moy. 2027–2035',
      pouvoirAchat: 'Pouvoir d’achat en 2035',
    },
  },
  {
    id: 2030,
    label: 'Horizon 2030',
    labelCourt: '2030',
    detailMetriques: {
      croissance: 'Croissance moy. 2027–2030',
      chomage: 'Chômage en 2030',
      deficit: 'Déficit en 2030',
      dette: 'Dette en 2030',
      gini: 'Gini en 2030',
      pauvrete: 'Pauvreté en 2030',
      pouvoirAchat: 'Pouvoir d’achat en 2030',
    },
  },
  {
    id: 2032,
    label: 'Fin de quinquennat (2032)',
    labelCourt: '2032',
    detailMetriques: {
      croissance: 'Croissance moy. 2027–2032',
      chomage: 'Chômage en 2032',
      deficit: 'Déficit en 2032',
      dette: 'Dette en 2032',
      gini: 'Gini en 2032',
      pauvrete: 'Pauvreté en 2032',
      pouvoirAchat: 'Pouvoir d’achat en 2032',
    },
  },
  {
    id: 2035,
    label: 'Horizon 2035',
    labelCourt: '2035',
    detailMetriques: {
      croissance: 'Croissance moy. 2027–2035',
      chomage: 'Chômage en 2035',
      deficit: 'Déficit en 2035',
      dette: 'Dette en 2035',
      gini: 'Gini en 2035',
      pauvrete: 'Pauvreté en 2035',
      pouvoirAchat: 'Pouvoir d’achat en 2035',
    },
  },
] as const

export interface MetriquesSerieClassement {
  croissance: number
  chomage: number
  deficit: number
  dette: number
  /** Gini moyen sur la période, ou valeur à l’année cible. */
  gini: number
  /** Pauvreté relative moyenne sur la période, ou valeur à l’année cible (%). */
  pauvrete: number
  /** Indice de pouvoir d’achat médian à l’année de fin de période (base 100 en 2026). */
  pouvoirAchat: number
}

export interface SousScoresClassement {
  croissance: number
  chomage: number
  deficit: number
  dette: number
  gini: number
  pauvrete: number
  pouvoirAchat: number
  global: number
}

export interface LigneClassement {
  id: SerieId
  nom: string
  nomCourt: string
  parti: string
  couleurVar: string
  estReference: boolean
  /** Rang de 1 à 6 parmi les candidats ; null pour la trajectoire de référence « Sans réforme ». */
  rang: number | null
  valeurPrincipale: number
  /** Écart vs « Sans réforme » dans l'unité du critère (points de % ou points d'indice global). */
  ecartBaseline: number
  /** Indique si la ligne fait mieux que « Sans réforme » sur le critère sélectionné (null pour la référence). */
  meilleurQueBaseline: boolean | null
  /** Pourcentage 0..100 utilisé pour la barre visuelle comparative sur le critère actif. */
  scoreVisuel: number
  metriques: MetriquesSerieClassement
  ecartsBaseline: MetriquesSerieClassement
  sousScores: SousScoresClassement
}

export interface ResultatClassement {
  scenario: ScenarioExecution
  critere: CritereClassement
  horizon: HorizonClassement
  metaCritere: MetaCritereClassement
  metaHorizon: MetaHorizonClassement
  lignes: readonly LigneClassement[]
  reference: LigneClassement
}

const METAS_PAR_ID: Record<SerieId, MetadataSerie> = {
  baseline: BASELINE_SERIE,
  glucksmann: CANDIDATS[0],
  lepen: CANDIDATS[1],
  lisnard: CANDIDATS[2],
  melenchon: CANDIDATS[3],
  philippe: CANDIDATS[4],
  retailleau: CANDIDATS[5],
}

const ORDRE_ALPHA_ID: Record<SerieId, number> = {
  glucksmann: 0,
  lepen: 1,
  lisnard: 2,
  melenchon: 3,
  philippe: 4,
  retailleau: 5,
  baseline: 6,
}

function extraireMetriques(
  points: readonly PointAnnuel[],
  horizon: HorizonClassement,
): MetriquesSerieClassement {
  const p2026 = points[0]

  if (horizon === '2027-2035') {
    const periode = points.filter((p) => p.annee >= 2027)
    const pFin = points[points.length - 1]
    const nbAnnees = periode.length
    const croissance = (Math.pow(pFin.pibReel / p2026.pibReel, 1 / nbAnnees) - 1) * 100
    const chomage = periode.reduce((s, p) => s + p.chomageBit, 0) / nbAnnees
    const deficit = periode.reduce((s, p) => s + p.deficitPct, 0) / nbAnnees
    const dette = pFin.dettePct
    const gini = periode.reduce((s, p) => s + p.giniNiveauVie, 0) / nbAnnees
    const pauvrete = periode.reduce((s, p) => s + p.tauxPauvrete, 0) / nbAnnees
    const pouvoirAchat = pFin.pouvoirAchatMedian
    return { croissance, chomage, deficit, dette, gini, pauvrete, pouvoirAchat }
  }

  const pCible = points.find((p) => p.annee === horizon) ?? points[points.length - 1]
  const nbAnnees = pCible.annee - p2026.annee
  const croissance = (Math.pow(pCible.pibReel / p2026.pibReel, 1 / nbAnnees) - 1) * 100
  return {
    croissance,
    chomage: pCible.chomageBit,
    deficit: pCible.deficitPct,
    dette: pCible.dettePct,
    gini: pCible.giniNiveauVie,
    pauvrete: pCible.tauxPauvrete,
    pouvoirAchat: pCible.pouvoirAchatMedian,
  }
}

/**
 * Échelles objectives et absolues (indépendantes de l'échantillon des candidats) :
 * - Croissance : −1,0 %/an (0) à +2,5 %/an (100, forte expansion soutenue)
 * - Chômage BIT : 11,5 % (0, chômage de masse) à 4,5 % (100, plein emploi frictionnel OCDE)
 * - Déficit public : 8,0 % PIB (0, dérive critique) à 0,0 % PIB (100, équilibre budgétaire ; 3 % Maastricht = 62,5)
 * - Dette publique : 160 % PIB (0, tension critique) à 60 % PIB (100, critère de Maastricht)
 * - Gini : 0,45 (0, inégalités très élevées) à 0,20 (100, inégalités faibles)
 * - Pauvreté relative : 25 % (0) à 5 % (100)
 * - Pouvoir d’achat médian : indice 90 (0) à 110 (100), base 100 en 2026
 * Les trois derniers repères sont des conventions de notation explicites, pas des seuils optimaux estimés.
 * Aucun programme ne peut ainsi obtenir artificiellement 100/100 ou 0/100 par simple comparaison relative.
 */
export const ECHELLES_OBJECTIVES_CLASSEMENT: Record<
  CritereElementaire,
  { plancherZero: number; plafondCent: number; labelReference: string }
> = {
  croissance: {
    plancherZero: -1.0,
    plafondCent: 2.5,
    labelReference: 'de −1,0 %/an à +2,5 %/an',
  },
  chomage: {
    plancherZero: 11.5,
    plafondCent: 4.5,
    labelReference: 'de 11,5 % à 4,5 % (plein emploi)',
  },
  deficit: {
    plancherZero: 8.0,
    plafondCent: 0.0,
    labelReference: 'de 8,0 % à 0,0 % du PIB (équilibre)',
  },
  dette: {
    plancherZero: 160.0,
    plafondCent: 60.0,
    labelReference: 'de 160 % à 60 % du PIB (Maastricht)',
  },
  gini: {
    plancherZero: 0.45,
    plafondCent: 0.2,
    labelReference: 'de 0,45 à 0,20 (convention de notation, pas un optimum estimé)',
  },
  pauvrete: {
    plancherZero: 25.0,
    plafondCent: 5.0,
    labelReference: 'de 25 % à 5 % de pauvreté relative (convention de notation)',
  },
  pouvoirAchat: {
    plancherZero: 90.0,
    plafondCent: 110.0,
    labelReference: 'd’un indice 90 à 110, base 100 en 2026 (convention de notation)',
  },
} as const

function scoreSurEchelleObjective(critere: CritereElementaire, valeur: number): number {
  const { plancherZero, plafondCent } = ECHELLES_OBJECTIVES_CLASSEMENT[critere]
  const brut = ((valeur - plancherZero) / (plafondCent - plancherZero)) * 100
  return Math.max(0, Math.min(100, brut))
}

/**
 * Calcule le classement déterministe et transparent des 6 programmes (avec positionnement
 * de la trajectoire « Sans réforme » comme repère) pour un critère et un horizon donnés.
 */
export function calculerClassement(
  comparaison: ComparaisonComplete,
  critere: CritereClassement,
  horizon: HorizonClassement = '2027-2035',
): ResultatClassement {
  const metaCritere =
    CRITERES_CLASSEMENT.find((c) => c.id === critere) ?? CRITERES_CLASSEMENT[0]
  const metaHorizon =
    HORIZONS_CLASSEMENT.find((h) => h.id === horizon) ?? HORIZONS_CLASSEMENT[0]

  const toutesSeries = [...comparaison.candidats, comparaison.baseline]
  const metriquesParId = new Map<SerieId, MetriquesSerieClassement>()
  for (const s of toutesSeries) {
    metriquesParId.set(s.id as SerieId, extraireMetriques(s.points, horizon))
  }

  const baseMet = metriquesParId.get('baseline')!

  const sousScoresParId = new Map<SerieId, SousScoresClassement>()
  for (const [id, m] of metriquesParId.entries()) {
    const croissance = scoreSurEchelleObjective('croissance', m.croissance)
    const chomage = scoreSurEchelleObjective('chomage', m.chomage)
    const deficit = scoreSurEchelleObjective('deficit', m.deficit)
    const dette = scoreSurEchelleObjective('dette', m.dette)
    const gini = scoreSurEchelleObjective('gini', m.gini)
    const pauvrete = scoreSurEchelleObjective('pauvrete', m.pauvrete)
    const pouvoirAchat = scoreSurEchelleObjective('pouvoirAchat', m.pouvoirAchat)
    const global =
      (croissance + chomage + deficit + dette + gini + pauvrete + pouvoirAchat) / 7
    sousScoresParId.set(id, {
      croissance,
      chomage,
      deficit,
      dette,
      gini,
      pauvrete,
      pouvoirAchat,
      global,
    })
  }

  const baseScores = sousScoresParId.get('baseline')!

  const brutes: LigneClassement[] = toutesSeries.map((s) => {
    const id = s.id as SerieId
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
        : metaCritere.plusHautEstMieux
          ? ecartBaseline > 0
          : ecartBaseline < 0

    return {
      id,
      nom: meta.nom,
      nomCourt: meta.nomCourt,
      parti: meta.parti,
      couleurVar: meta.couleurVar,
      estReference,
      rang: null,
      valeurPrincipale,
      ecartBaseline,
      meilleurQueBaseline,
      scoreVisuel,
      metriques,
      ecartsBaseline: {
        croissance: metriques.croissance - baseMet.croissance,
        chomage: metriques.chomage - baseMet.chomage,
        deficit: metriques.deficit - baseMet.deficit,
        dette: metriques.dette - baseMet.dette,
        gini: metriques.gini - baseMet.gini,
        pauvrete: metriques.pauvrete - baseMet.pauvrete,
        pouvoirAchat: metriques.pouvoirAchat - baseMet.pouvoirAchat,
      },
      sousScores,
    }
  })

  // Tri déterministe : meilleur d'abord, égalité départagée par ordre alphabétique des candidats (référence en dernier en cas d'ex æquo exact).
  brutes.sort((a, b) => {
    const diff = metaCritere.plusHautEstMieux
      ? b.valeurPrincipale - a.valeurPrincipale
      : a.valeurPrincipale - b.valeurPrincipale
    if (Math.abs(diff) > 1e-6) return diff
    return ORDRE_ALPHA_ID[a.id] - ORDRE_ALPHA_ID[b.id]
  })

  // Attribution des rangs 1..5 uniquement aux candidats (gestion des ex æquo de type 1, 1, 3...)
  let rangCourant = 0
  let dernierRangAttribue = 0
  let derniereValeurCandidat: number | null = null

  const lignes = brutes.map((ligne) => {
    if (ligne.estReference) return ligne
    rangCourant += 1
    if (
      derniereValeurCandidat !== null &&
      Math.abs(ligne.valeurPrincipale - derniereValeurCandidat) < 1e-4
    ) {
      return { ...ligne, rang: dernierRangAttribue }
    }
    dernierRangAttribue = rangCourant
    derniereValeurCandidat = ligne.valeurPrincipale
    return { ...ligne, rang: dernierRangAttribue }
  })

  const reference = lignes.find((l) => l.estReference)!

  return {
    scenario: comparaison.scenario,
    critere,
    horizon,
    metaCritere,
    metaHorizon,
    lignes,
    reference,
  }
}
