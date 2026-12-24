import { useId } from 'react'
import { CANDIDATS } from '../../data/candidats'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import type { CandidatId } from '../../model/types'

interface Props {
  resultat: ResultatMonCandidat
}

function nomCourtCandidat(id: CandidatId | null): string {
  if (!id) return '—'
  return CANDIDATS.find((c) => c.id === id)?.nomFamille ?? id
}

export function PonderationModele({ resultat }: Props) {
  const titreId = useId()
  const poidsFoyerEff = Math.round((1 - resultat.gamma) * resultat.alpha * 100)
  const poidsPrioEff = Math.round((1 - resultat.gamma) * (1 - resultat.alpha) * 100)
  const poidsSocieteEff = resultat.pilierCActif ? Math.round(resultat.gamma * 100) : 0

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
          {resultat.sensibilite.stableAlpha
            ? 'Sensibilité : #1 stable à α ± 15 %'
            : `Sensibilité : #1 varie à α ± 15 % (${nomCourtCandidat(resultat.sensibilite.leaderAlphaMoins)} / ${nomCourtCandidat(resultat.sensibilite.leaderAlphaPlus)})`}
        </span>
      </div>

      <div className="mt-2.5">
        <p className="nombre text-xs font-semibold text-ink">
          {poidsFoyerEff} % Impact foyer · {poidsPrioEff} % Priorités (18 domaines)
          {resultat.pilierCActif ? ` · ${poidsSocieteEff} % Choix de société` : ''}
        </p>
        <div
          className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft"
          aria-hidden="true"
        >
          <div className="h-full bg-brand" style={{ width: `${poidsFoyerEff}%` }} />
          <div className="h-full bg-info" style={{ width: `${poidsPrioEff}%` }} />
          {resultat.pilierCActif && (
            <div className="h-full bg-mention-vert" style={{ width: `${poidsSocieteEff}%` }} />
          )}
        </div>
      </div>
    </section>
  )
}
