import { useId } from 'react'
import type { MyCandidateResult } from '../../../../../domain/myCandidate/orchestration'
import type { CandidateId } from '../../../../../domain/shared/types'
import { useAppContainer } from '../../context/AppContainerContext'

interface Props {
  result: MyCandidateResult
}

export function ModelWeighting({ result: resultat }: Props) {
  const { repositories: referentiels } = useAppContainer()
  const candidats = referentiels.candidates.listCandidates()
  const nomCourtCandidat = (id: CandidateId | null): string => {
    if (!id) return '—'
    return candidats.find((c) => c.id === id)?.lastName ?? id
  }
  const titreId = useId()
  const poidsFoyerEff = Math.round((1 - resultat.gamma) * resultat.alpha * 100)
  const poidsPrioEff = Math.round((1 - resultat.gamma) * (1 - resultat.alpha) * 100)
  const poidsSocieteEff = resultat.pillarCActive ? Math.round(resultat.gamma * 100) : 0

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
          {resultat.sensitivity.stableAlpha
            ? 'Sensibilité : #1 stable à α ± 15 %'
            : `Sensibilité : #1 varie à α ± 15 % (${nomCourtCandidat(resultat.sensitivity.leaderAlphaMinus)} / ${nomCourtCandidat(resultat.sensitivity.leaderAlphaPlus)})`}
        </span>
      </div>

      <div className="mt-2.5">
        <p className="nombre text-xs font-semibold text-ink">
          {poidsFoyerEff} % Impact foyer · {poidsPrioEff} % Priorités (18 domaines)
          {resultat.pillarCActive ? ` · ${poidsSocieteEff} % Choix de société` : ''}
        </p>
        <div
          className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft"
          aria-hidden="true"
        >
          <div className="h-full bg-brand" style={{ width: `${poidsFoyerEff}%` }} />
          <div className="h-full bg-info" style={{ width: `${poidsPrioEff}%` }} />
          {resultat.pillarCActive && (
            <div className="h-full bg-mention-vert" style={{ width: `${poidsSocieteEff}%` }} />
          )}
        </div>
      </div>
    </section>
  )
}
