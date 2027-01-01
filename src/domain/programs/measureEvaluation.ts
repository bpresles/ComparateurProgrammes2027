import type {
  ExecutionCapacity,
  ThematicMeasure,
  CostingLevel,
  PrecisionLevel,
  LegalVector,
} from './types'
import type { AmountDispute, ExecutionScenario } from '../shared/types'

export type CandidateDisputeLookup =
  | ReadonlyMap<string, AmountDispute>
  | Readonly<Record<string, AmountDispute>>

function getDispute(
  disputes: CandidateDisputeLookup | undefined,
  measureId: string,
): AmountDispute | undefined {
  if (!disputes) return undefined
  if (disputes instanceof Map) return disputes.get(measureId)
  if (typeof (disputes as ReadonlyMap<string, AmountDispute>).get === 'function') {
    return (disputes as ReadonlyMap<string, AmountDispute>).get(measureId)
  }
  return (disputes as Readonly<Record<string, AmountDispute>>)[measureId]
}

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
  candidateDisputes?: CandidateDisputeLookup,
) {
  const nbAxes = mesures.length
  let sommePrecision = 0
  let sommeChiffrage = 0
  let nbBudgetaires = 0
  let sommeFaisabilite = 0
  let axesDocumentes = 0
  let axesChiffres = 0
  let disputedAxes = 0
  let outOfRangeAxes = 0

  for (const m of mesures) {
    sommePrecision += PRECISION_SCORE[m.precisionLevel]
    if (m.precisionLevel !== 'non-precise') {
      axesDocumentes += 1
    }
    if (m.costingLevel !== 'sans-objet') {
      nbBudgetaires += 1
      let axisCosting = COSTING_SCORE[m.costingLevel]
      let hasContested = false
      let hasOutOfRange = false
      let hasOutOfRangeHigh = false
      for (const id of m.modelMeasures ?? []) {
        const dispute = getDispute(candidateDisputes, id)
        if (!dispute) continue
        if (dispute.verdict === 'hors-fourchette') {
          hasOutOfRange = true
          if (dispute.confidence === 'haute') hasOutOfRangeHigh = true
        } else if (dispute.verdict === 'conteste') {
          hasContested = true
        }
      }
      if (hasOutOfRangeHigh) {
        axisCosting = Math.min(axisCosting, 0.0)
      } else if (hasOutOfRange) {
        axisCosting = Math.min(axisCosting, 0.15)
      } else if (hasContested) {
        axisCosting = Math.min(axisCosting, 0.5)
      }
      if (hasOutOfRange) outOfRangeAxes += 1
      if (hasOutOfRange || hasContested) disputedAxes += 1
      sommeChiffrage += axisCosting
      if (m.costingLevel !== 'non-chiffre') {
        axesChiffres += 1
      }
    }
    if (m.precisionLevel !== 'non-precise') {
      let j = LEGAL_SCORE[scenario][m.legalVector]
      if (m.substanceImpacts?.some((imp) => imp.euLegalRisk)) {
        j = Math.min(j, 0.15)
      }
      const k = CAPACITY_SCORE[scenario][m.executionCapacity]
      sommeFaisabilite += 0.6 * j + 0.4 * k
    }
  }

  const precision = nbAxes > 0 ? sommePrecision / nbAxes : 0
  const chiffrage = nbBudgetaires > 0 ? sommeChiffrage / nbBudgetaires : 0
  const coverageGuard =
    axesDocumentes === 0 ? 0 : Math.min(1, axesDocumentes / Math.min(3, nbAxes))
  const faisabilite =
    axesDocumentes > 0 ? (sommeFaisabilite / axesDocumentes) * coverageGuard : 0

  return {
    precision,
    costing: chiffrage,
    feasibility: faisabilite,
    documentedAxes: axesDocumentes,
    costedAxes: axesChiffres,
    disputedAxes,
    outOfRangeAxes,
  }
}

/**
 * Pondération de réalisation sur le fond (périmètre étanche Fond vs Forme) :
 * - Tout conflit avec le droit de l'Union (`risqueJuridiqueUe`) relève exclusivement du pilier F3
 *   de la Qualité formelle et crédibilité, jamais de l'Impact sur le fond (coefficient 0).
 * - Tous les autres impacts documentés (positifs comme négatifs) s'appliquent à 1,0 sans décote
 *   juridique ni capacitaire, assurant une symétrie stricte entre effets favorables et défavorables.
 */
export function substanceRealizationCoefficient(
  _mesure: ThematicMeasure,
  _amplitude: number,
  _scenario: ExecutionScenario,
  risqueJuridiqueUe?: boolean,
): number {
  if (risqueJuridiqueUe) return 0
  return 1.0
}
