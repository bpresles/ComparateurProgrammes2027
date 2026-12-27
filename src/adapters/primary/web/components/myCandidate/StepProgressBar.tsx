import { Check } from 'lucide-react'
import type { ProgressBarStep, MyCandidateStep } from '../../../../../domain/myCandidate/journey'

export type { ProgressBarStep, MyCandidateStep }

interface Props {
  activeStep: MyCandidateStep
  steps: readonly ProgressBarStep[]
  onGoToStep: (etape: MyCandidateStep) => void
}

/**
 * Stepper horizontal unifié (Desktop + Mobile) à 4 étapes pour « Qui est mon candidat ? ».
 * États visuels distincts : complétée (icône Check, cliquable), active (aria-current="step"),
 * verrouillée (disabled).
 */
export function StepProgressBar({ activeStep: etapeActive, steps: etapes, onGoToStep: onAllerEtape }: Props) {
  return (
    <nav
      aria-label="Étapes de la simulation"
      className="rounded-xl border border-line bg-surface p-2 shadow-xs sm:p-3"
    >
      <ol className="grid grid-cols-4 gap-1.5 sm:gap-2">
        {etapes.map((e) => {
          const active = e.number === etapeActive
          const completee = e.completed && !active
          const verrouillee = !e.accessible && !active

          return (
            <li key={e.number} className="min-w-0">
              <button
                type="button"
                aria-current={active ? 'step' : undefined}
                disabled={verrouillee}
                onClick={() => onAllerEtape(e.number)}
                className={`flex w-full items-center gap-1.5 rounded-lg border px-2 py-2 text-left transition-colors sm:gap-2 sm:px-3 sm:py-2.5 ${
                  active
                    ? 'border-brand bg-brand text-on-brand shadow-xs'
                    : completee
                      ? 'border-mention-vert/40 bg-surface-alt text-ink hover:border-brand/60 hover:bg-brand-soft/60'
                      : verrouillee
                        ? 'border-line/70 bg-surface-alt/60 text-ink-soft opacity-60'
                        : 'border-line bg-surface-alt text-ink hover:border-brand/60'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`nombre flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold sm:h-6 sm:w-6 sm:text-xs ${
                    active
                      ? 'bg-on-brand/20 text-on-brand'
                      : completee
                        ? 'bg-mention-vert text-on-brand'
                        : 'bg-neutre-soft text-ink-soft'
                  }`}
                >
                  {completee ? <Check className="h-3.5 w-3.5" /> : e.number}
                </span>
                <span className="min-w-0 flex-1 truncate text-[11px] font-bold sm:text-xs">
                  <span className="sr-only">
                    {completee ? 'Étape complétée : ' : verrouillee ? 'Étape verrouillée : ' : ''}
                  </span>
                  <span className="sm:hidden">{e.shortTitle}</span>
                  <span className="hidden sm:inline">{e.title}</span>
                </span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
