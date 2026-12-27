import type {
  ExecutionCapacity,
  ThematicMeasure,
  CostingLevel,
  PrecisionLevel,
  LegalVector,
} from './types'
import type { ExecutionScenario } from '../shared/types'

export const PRECISION_SCORE: Record<PrecisionLevel, number> = {
  'chiffre-calendrier': 1.0,
  'mesure-concrete': 0.7,
  orientation: 0.3,
  'non-precise': 0.0,
}

export const COSTING_SCORE: Record<Exclude<CostingLevel, 'sans-objet'>, number> = {
  'chiffre-finance': 1.0,
  'chiffre-partiel': 0.5,
  'non-chiffre': 0.0,
}

export const LEGAL_SCORE: Record<ExecutionScenario, Record<LegalVector, number>> = {
  median: {
    'loi-ordinaire-decret': 1.0,
    'accord-social-ou-lo': 0.7,
    'revision-constitution': 0.4,
    'accord-ue-ou-traite': 0.3,
    'non-applicable': 0.0,
  },
  rupture: {
    'loi-ordinaire-decret': 1.0,
    'accord-social-ou-lo': 0.7,
    'revision-constitution': 0.4,
    'accord-ue-ou-traite': 0.85,
    'non-applicable': 0.0,
  },
  '100': {
    'loi-ordinaire-decret': 1.0,
    'accord-social-ou-lo': 0.85,
    'revision-constitution': 0.6,
    'accord-ue-ou-traite': 0.55,
    'non-applicable': 0.0,
  },
}

export const CAPACITY_SCORE: Record<ExecutionScenario, Record<ExecutionCapacity, number>> = {
  median: {
    directe: 1.0,
    'tensions-capacite': 0.65,
    'contrainte-majeure': 0.35,
    'non-applicable': 0.0,
  },
  rupture: {
    directe: 1.0,
    'tensions-capacite': 0.65,
    'contrainte-majeure': 0.35,
    'non-applicable': 0.0,
  },
  '100': {
    directe: 1.0,
    'tensions-capacite': 0.8,
    'contrainte-majeure': 0.55,
    'non-applicable': 0.0,
  },
}

export function computeMeasureRatios(
  mesures: readonly ThematicMeasure[],
  scenario: ExecutionScenario,
) {
  const nbAxes = mesures.length
  let sommePrecision = 0
  let sommeChiffrage = 0
  let nbBudgetaires = 0
  let sommeFaisabilite = 0
  let axesDocumentes = 0
  let axesChiffres = 0

  for (const m of mesures) {
    sommePrecision += PRECISION_SCORE[m.precisionLevel]
    if (m.precisionLevel !== 'non-precise') {
      axesDocumentes += 1
    }
    if (m.costingLevel !== 'sans-objet') {
      nbBudgetaires += 1
      sommeChiffrage += COSTING_SCORE[m.costingLevel]
      if (m.costingLevel !== 'non-chiffre') {
        axesChiffres += 1
      }
    }
    if (m.precisionLevel !== 'non-precise') {
      const j = LEGAL_SCORE[scenario][m.legalVector]
      const k = CAPACITY_SCORE[scenario][m.executionCapacity]
      sommeFaisabilite += 0.6 * j + 0.4 * k
    }
  }

  const precision = nbAxes > 0 ? sommePrecision / nbAxes : 0
  const chiffrage = nbBudgetaires > 0 ? sommeChiffrage / nbBudgetaires : 0
  const faisabilite = nbAxes > 0 ? sommeFaisabilite / nbAxes : 0

  return {
    precision,
    costing: chiffrage,
    feasibility: faisabilite,
    documentedAxes: axesDocumentes,
    costedAxes: axesChiffres,
  }
}

/**
 * Pondération de réalisation sur le fond selon le scénario :
 * - En « Programme à 100 % », les effets positifs sont évalués à plein régime (1,0).
 * - En « Rupture / Révision des traités », les verrous juridiques européens/monétaires sont levés
 *   (accord-ue-ou-traite relevé), mais les contraintes capacitaires et domestiques restent identiques au médian.
 * - En « Scénario médian », un effet positif dépendant d'un accord UE/traité ou d'une contrainte majeure
 *   est pondéré à la baisse (facteur ∈ [0,56 ; 1,0]).
 * - Les amplitudes négatives (effets pervers documentés) restent à 1,0 dans les trois scénarios, sauf
 *   lorsque le tort est un conflit avec le droit de l'Union (`risqueJuridiqueUe`) : 1,0 à traités constants,
 *   puis le complément à 1 du score juridique « accord UE ou traité » du scénario (ce verrou levé réduit
 *   d'autant le risque de contentieux).
 */
export function substanceRealizationCoefficient(
  mesure: ThematicMeasure,
  amplitude: number,
  scenario: ExecutionScenario,
  risqueJuridiqueUe?: boolean,
): number {
  if (amplitude < 0 && risqueJuridiqueUe && scenario !== 'median') {
    return 1 - LEGAL_SCORE[scenario]['accord-ue-ou-traite']
  }
  if (amplitude <= 0 || scenario === '100') return 1.0
  const j = LEGAL_SCORE[scenario][mesure.legalVector]
  const k = CAPACITY_SCORE[scenario][mesure.executionCapacity]
  return 0.35 + 0.65 * (0.6 * j + 0.4 * k)
}
