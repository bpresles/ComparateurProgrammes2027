import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
  FrameworkAlignmentLevel,
} from '../../../../../../domain/programs/types'
import type { SourceId } from '../../../../../../domain/shared/types'

/** Absence documentaire explicite : neutre sur le fond, sanctionnée uniquement dans la qualité formelle. */
export function unpublished(
  axeId: string,
  resume: string,
  refs: readonly SourceId[],
): ThematicMeasure {
  return {
    axisId: axeId,
    title: 'Non précisé à ce stade',
    summary: resume,
    precisionLevel: 'non-precise',
    absenceNature: 'non-publie',
    costingLevel: 'non-chiffre',
    legalVector: 'non-applicable',
    executionCapacity: 'non-applicable',
    refs,
  }
}

export function critere(
  critereId: string,
  score: FrameworkAlignmentLevel,
  justification: string,
  refs: readonly SourceId[],
): CandidateFrameworkEvaluation['criteria'][number] {
  return { criterionId: critereId, score, justification, refs }
}
