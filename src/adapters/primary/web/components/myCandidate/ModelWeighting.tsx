import { useId } from 'react'
import type { MyCandidateResult } from '../../../../../domain/myCandidate/orchestration'
import type { CandidateId } from '../../../../../domain/shared/types'
import { useAppContainer } from '../../context/AppContainerContext'
import { ProgressBar } from '../ui/ProgressBar'

interface Props {
  result: MyCandidateResult
}

export function ModelWeighting({ result }: Props) {
  const { repositories } = useAppContainer()
  const candidats = repositories.candidates.listCandidates()
  const nomCourtCandidat = (id: CandidateId | null): string => {
    if (!id) return '—'
    return candidats.find((c) => c.id === id)?.lastName ?? id
  }
  const titreId = useId()
  const poidsFoyerEff = Math.round((1 - result.gamma) * result.alpha * 100)
  const poidsPrioEff = Math.round((1 - result.gamma) * (1 - result.alpha) * 100)
  const poidsSocieteEff = result.pillarCActive ? Math.round(result.gamma * 100) : 0

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
          Pondération du modèle
        </h2>
        <span className="text-[11px] font-medium text-ink-soft">
          {result.sensitivity.stableAlpha
            ? 'Sensibilité : #1 stable à α ± 15 %'
            : `Sensibilité : #1 varie à α ± 15 % (${nomCourtCandidat(result.sensitivity.leaderAlphaMinus)} / ${nomCourtCandidat(result.sensitivity.leaderAlphaPlus)})`}
        </span>
      </div>

      <div className="mt-2.5">
        <p className="nombre text-xs font-semibold text-ink">
          {poidsFoyerEff} % Impact foyer · {poidsPrioEff} % Priorités (18 domaines)
          {result.pillarCActive ? ` · ${poidsSocieteEff} % Choix de société` : ''}
        </p>
        <ProgressBar
          className="mt-2"
          aria-hidden="true"
          segments={[
            { fillWidthPct: poidsFoyerEff, fillClass: 'fill-brand' },
            { fillWidthPct: poidsPrioEff, fillClass: 'fill-info' },
            ...(result.pillarCActive
              ? [{ fillWidthPct: poidsSocieteEff, fillClass: 'fill-mention-vert' }]
              : []),
          ]}
        />
      </div>
    </section>
  )
}
