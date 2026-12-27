import { AlertTriangle } from 'lucide-react'
import { useId } from 'react'
import { formatNumber, scoreBarWidth } from '../../formatting/format'
import type { MyCandidateResult } from '../../../../../domain/myCandidate/orchestration'
import type { CandidateId } from '../../../../../domain/shared/types'
import { OutOfBoundsLabel } from '../ui/OutOfBoundsLabel'

interface Props {
  result: MyCandidateResult
  onSelectCandidate: (id: CandidateId) => void
}

export function PersonalizedRanking({
  result: resultat,
  onSelectCandidate: onSelectionnerCandidat,
}: Props) {
  const titreId = useId()

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
          Classement complet ({resultat.ranking.length} candidats)
        </h2>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-brand" /> Foyer
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-info" /> Priorités
          </span>
          {resultat.pillarCActive && (
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-mention-vert" /> Société
            </span>
          )}
        </div>
      </div>

      <ol className="mt-3 space-y-2.5">
        {resultat.ranking.map((ligne) => {
          const largeurTotale = scoreBarWidth(ligne.scoreGlobal)
          const partFoyer = (1 - resultat.gamma) * resultat.alpha * Math.max(0, ligne.householdScore)
          const partPrio = (1 - resultat.gamma) * (1 - resultat.alpha) * Math.max(0, ligne.priorityScore)
          const partSoc =
            ligne.societyScore !== null ? resultat.gamma * Math.max(0, ligne.societyScore) : 0
          const sommeParts = Math.max(1e-6, partFoyer + partPrio + partSoc)

          return (
            <li
              key={ligne.candidateId}
              className="rounded-lg border border-line bg-surface-alt p-2.5 transition-colors hover:border-brand/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectionnerCandidat(ligne.candidateId)}
                  className="flex min-w-0 items-center gap-2 text-left hover:underline"
                >
                  <span className="nombre w-7 shrink-0 text-xs font-extrabold text-ink-soft">
                    {ligne.rank}e
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: ligne.colorVar }}
                  />
                  <span className="truncate text-sm font-bold text-ink">{ligne.name}</span>
                  {ligne.partialScope && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                      <AlertTriangle aria-hidden="true" className="h-3 w-3" />
                      <span>Périmètre partiel</span>
                    </span>
                  )}
                </button>

                <div className="nombre flex shrink-0 items-center gap-3 text-xs">
                  <span className="font-semibold text-ink-soft">
                    {ligne.householdImpact.deltaTotal >= 0 ? '+' : ''}
                    {formatNumber(ligne.householdImpact.deltaTotal, 0)} €/an
                  </span>
                  <span className="text-sm font-extrabold text-ink">
                    {formatNumber(ligne.scoreGlobal, 1)} %
                    <OutOfBoundsLabel note={ligne.scoreGlobal} />
                  </span>
                </div>
              </div>

              {/* Barre empilée par pilier */}
              <div
                className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft"
                aria-hidden="true"
              >
                <div className="flex h-full overflow-hidden" style={{ width: `${largeurTotale}%` }}>
                  <div
                    className="h-full bg-brand"
                    style={{ width: `${(partFoyer / sommeParts) * 100}%` }}
                  />
                  <div
                    className="h-full bg-info"
                    style={{ width: `${(partPrio / sommeParts) * 100}%` }}
                  />
                  {resultat.pillarCActive && (
                    <div
                      className="h-full bg-mention-vert"
                      style={{ width: `${(partSoc / sommeParts) * 100}%` }}
                    />
                  )}
                </div>
              </div>
            </li>
          )
        })}
      </ol>
    </section>
  )
}
