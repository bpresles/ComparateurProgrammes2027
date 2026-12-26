import { AlertTriangle } from 'lucide-react'
import { useId } from 'react'
import { fmtNombre, largeurBarreNote } from '../../lib/format'
import type { ResultatMonCandidat } from '../../model/monCandidat'
import type { CandidatId } from '../../model/types'
import { MentionHorsRepere } from '../ui/MentionHorsRepere'

interface Props {
  resultat: ResultatMonCandidat
  onSelectionnerCandidat: (id: CandidatId) => void
}

export function ClassementPersonnalise({
  resultat,
  onSelectionnerCandidat,
}: Props) {
  const titreId = useId()

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
          Classement complet ({resultat.classement.length} candidats)
        </h2>
        <div className="flex flex-wrap items-center gap-3 text-[11px] text-ink-soft">
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-brand" /> Foyer
          </span>
          <span className="inline-flex items-center gap-1">
            <span className="h-2.5 w-2.5 rounded-xs bg-info" /> Priorités
          </span>
          {resultat.pilierCActif && (
            <span className="inline-flex items-center gap-1">
              <span className="h-2.5 w-2.5 rounded-xs bg-mention-vert" /> Société
            </span>
          )}
        </div>
      </div>

      <ol className="mt-3 space-y-2.5">
        {resultat.classement.map((ligne) => {
          const largeurTotale = largeurBarreNote(ligne.scoreGlobal)
          const partFoyer = (1 - resultat.gamma) * resultat.alpha * Math.max(0, ligne.scoreFoyer)
          const partPrio = (1 - resultat.gamma) * (1 - resultat.alpha) * Math.max(0, ligne.scorePriorites)
          const partSoc =
            ligne.scoreSociete !== null ? resultat.gamma * Math.max(0, ligne.scoreSociete) : 0
          const sommeParts = Math.max(1e-6, partFoyer + partPrio + partSoc)

          return (
            <li
              key={ligne.candidatId}
              className="rounded-lg border border-line bg-surface-alt p-2.5 transition-colors hover:border-brand/50"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onSelectionnerCandidat(ligne.candidatId)}
                  className="flex min-w-0 items-center gap-2 text-left hover:underline"
                >
                  <span className="nombre w-7 shrink-0 text-xs font-extrabold text-ink-soft">
                    {ligne.rang}e
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-3 w-3 shrink-0 rounded-full"
                    style={{ backgroundColor: ligne.couleurVar }}
                  />
                  <span className="truncate text-sm font-bold text-ink">{ligne.nom}</span>
                  {ligne.perimetrePartiel && (
                    <span className="inline-flex shrink-0 items-center gap-1 rounded bg-attention-soft px-1.5 py-0.5 text-[10px] font-bold text-attention">
                      <AlertTriangle aria-hidden="true" className="h-3 w-3" />
                      <span>Périmètre partiel</span>
                    </span>
                  )}
                </button>

                <div className="nombre flex shrink-0 items-center gap-3 text-xs">
                  <span className="font-semibold text-ink-soft">
                    {ligne.impactFoyer.deltaTotal >= 0 ? '+' : ''}
                    {fmtNombre(ligne.impactFoyer.deltaTotal, 0)} €/an
                  </span>
                  <span className="text-sm font-extrabold text-ink">
                    {fmtNombre(ligne.scoreGlobal, 1)} %
                    <MentionHorsRepere note={ligne.scoreGlobal} />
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
                  {resultat.pilierCActif && (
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
