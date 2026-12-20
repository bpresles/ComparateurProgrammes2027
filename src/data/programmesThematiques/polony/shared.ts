import type {
  EvaluationReferentielCandidat,
  MesureThematique,
  NiveauAlignementReferentiel,
} from '../../../model/programmesTypes'
import type { SourceId } from '../../../model/types'

/** Absence documentaire explicite : neutre sur le fond, sanctionnée uniquement dans la qualité formelle. */
export function nonPublie(
  axeId: string,
  resume: string,
  refs: readonly SourceId[],
): MesureThematique {
  return {
    axeId,
    titre: 'Non précisé à ce stade',
    resume,
    niveauPrecision: 'non-precise',
    natureAbsence: 'non-publie',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'non-applicable',
    capaciteExecution: 'non-applicable',
    refs,
  }
}

export function critere(
  critereId: string,
  score: NiveauAlignementReferentiel,
  justification: string,
  refs: readonly SourceId[],
): EvaluationReferentielCandidat['criteres'][number] {
  return { critereId, score, justification, refs }
}
