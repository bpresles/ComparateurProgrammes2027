/** Règles métier pures du parcours en 4 étapes « Qui veut être mon président ? ». */

export type MyCandidateStep = 1 | 2 | 3 | 4

export interface ProgressBarStep {
  readonly number: MyCandidateStep
  readonly title: string
  readonly shortTitle: string
  readonly completed: boolean
  readonly accessible: boolean
}

export function computeEffectiveStep({
  step: etape,
  step1Valid: etape1Valide,
  step2Completed: etape2Completee,
  step3Valid: etape3Valide,
}: {
  step: MyCandidateStep
  step1Valid: boolean
  step2Completed: boolean
  step3Valid: boolean
}): MyCandidateStep {
  if (etape === 4 && !(etape2Completee && etape3Valide)) {
    return !etape1Valide ? 1 : !etape2Completee ? 2 : 3
  }
  if (etape === 3 && !etape2Completee) {
    return !etape1Valide ? 1 : 2
  }
  if (etape === 2 && !etape1Valide) {
    return 1
  }
  return etape
}

export function buildProgressBarSteps({
  step1Valid: etape1Valide,
  step2Completed: etape2Completee,
  step3Valid: etape3Valide,
  step4Completed: etape4Completee,
}: {
  step1Valid: boolean
  step2Completed: boolean
  step3Valid: boolean
  step4Completed: boolean
}): readonly ProgressBarStep[] {
  return [
    {
      number: 1,
      title: 'Votre foyer',
      shortTitle: 'Foyer',
      completed: etape1Valide,
      accessible: true,
    },
    {
      number: 2,
      title: 'Vos priorités',
      shortTitle: 'Priorités',
      completed: etape2Completee,
      accessible: etape1Valide,
    },
    {
      number: 3,
      title: 'Vos souhaits & choix',
      shortTitle: 'Souhaits',
      completed: etape3Valide,
      accessible: etape2Completee,
    },
    {
      number: 4,
      title: 'Votre résultat',
      shortTitle: 'Résultat',
      completed: etape4Completee,
      accessible: etape2Completee && etape3Valide,
    },
  ]
}
