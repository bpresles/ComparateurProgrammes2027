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
  step,
  step1Valid,
  step2Completed,
  step3Valid,
}: {
  step: MyCandidateStep
  step1Valid: boolean
  step2Completed: boolean
  step3Valid: boolean
}): MyCandidateStep {
  if (step === 4 && !(step2Completed && step3Valid)) {
    return !step1Valid ? 1 : !step2Completed ? 2 : 3
  }
  if (step === 3 && !step2Completed) {
    return !step1Valid ? 1 : 2
  }
  if (step === 2 && !step1Valid) {
    return 1
  }
  return step
}

export function buildProgressBarSteps({
  step1Valid,
  step2Completed,
  step3Valid,
  step4Completed,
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
      completed: step1Valid,
      accessible: true,
    },
    {
      number: 2,
      title: 'Vos priorités',
      shortTitle: 'Priorités',
      completed: step2Completed,
      accessible: step1Valid,
    },
    {
      number: 3,
      title: 'Vos souhaits & choix',
      shortTitle: 'Souhaits',
      completed: step3Valid,
      accessible: step2Completed,
    },
    {
      number: 4,
      title: 'Votre résultat',
      shortTitle: 'Résultat',
      completed: step4Completed,
      accessible: step2Completed && step3Valid,
    },
  ]
}
