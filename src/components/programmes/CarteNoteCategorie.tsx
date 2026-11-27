import { useState } from 'react'
import { ChevronDown, ChevronUp, ExternalLink, FileText, X } from 'lucide-react'
import { CANDIDATS_ECHIQUIER } from '../../data/candidats'
import { SOURCES } from '../../data/sources'
import { fmtNombre } from '../../lib/format'
import type { EvaluationCategorie } from '../../model/programmesTypes'
import type { CandidatId } from '../../model/types'

interface Props {
  evaluation: EvaluationCategorie
  indexColonne: number
  nbColonnes: number
  onRemplacerCandidat: (index: number, nouveauId: CandidatId) => void
  onRetirerColonne: (index: number) => void
  onOuvrirFiche: (id: CandidatId) => void
}

export function CarteNoteCategorie({
  evaluation,
  indexColonne,
  nbColonnes,
  onRemplacerCandidat,
  onRetirerColonne,
  onOuvrirFiche,
}: Props) {
  const [detailOuvert, setDetailOuvert] = useState(false)
  const candidat = CANDIDATS_ECHIQUIER.find((c) => c.id === evaluation.candidatId)!
  const largeurBarre = Math.max(4, Math.min(100, evaluation.sommeExacte))

  return (
    <div className="flex h-full flex-col justify-between rounded-xl border border-line bg-surface p-3.5 shadow-xs">
      <div>
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span
              aria-hidden="true"
              className="inline-block h-3 w-3 shrink-0 rounded-full"
              style={{ backgroundColor: candidat.couleurVar }}
            />
            <label htmlFor={`select-colonne-${indexColonne}`} className="sr-only">
              Candidat de la colonne {indexColonne + 1}
            </label>
            <select
              id={`select-colonne-${indexColonne}`}
              value={candidat.id}
              onChange={(e) => onRemplacerCandidat(indexColonne, e.target.value as CandidatId)}
              className="min-w-0 flex-1 truncate rounded-md border border-line bg-surface-alt px-2 py-1 text-sm font-bold text-ink focus:border-brand"
            >
              {CANDIDATS_ECHIQUIER.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom} ({c.parti})
                </option>
              ))}
            </select>
          </div>

          {nbColonnes > 1 && (
            <button
              type="button"
              onClick={() => onRetirerColonne(indexColonne)}
              aria-label={`Retirer ${candidat.nom} de la comparaison`}
              title={`Retirer ${candidat.nom}`}
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-line text-ink-soft transition-colors hover:bg-neutre-soft hover:text-ink"
            >
              <X aria-hidden="true" className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        <div className="mt-1 flex items-center justify-between gap-2 text-xs text-ink-soft">
          <span className="truncate">{candidat.parti}</span>
          <button
            type="button"
            onClick={() => onOuvrirFiche(candidat.id)}
            className="inline-flex shrink-0 items-center gap-1 font-semibold text-brand hover:underline"
          >
            <FileText aria-hidden="true" className="h-3 w-3" />
            <span>Fiche chiffrée</span>
          </button>
        </div>

        {/* Score objectif sur 100 */}
        <div className="mt-3 flex items-baseline justify-between gap-2">
          <div className="flex items-baseline gap-1">
            <span className="nombre text-2xl font-extrabold text-ink">
              {evaluation.noteFinale}
            </span>
            <span className="nombre text-xs font-semibold text-ink-soft">/ 100</span>
          </div>
          <span className="text-[11px] font-medium text-ink-soft">
            {evaluation.ratios.axesDocumentes}/15 axes · {evaluation.ratios.axesChiffres} chiffrés
          </span>
        </div>

        <div className="mt-1.5" aria-hidden="true">
          <div className="h-2 w-full overflow-hidden rounded-full bg-neutre-soft">
            <div
              className="h-full rounded-full transition-all duration-300"
              style={{
                width: `${largeurBarre}%`,
                backgroundColor: candidat.couleurVar,
              }}
            />
          </div>
        </div>
      </div>

      <div className="mt-3 border-t border-line/70 pt-2">
        <button
          type="button"
          aria-expanded={detailOuvert}
          onClick={() => setDetailOuvert((prev) => !prev)}
          className="flex w-full items-center justify-between text-xs font-semibold text-brand hover:underline"
        >
          <span>Détail de la note (4 piliers)</span>
          {detailOuvert ? (
            <ChevronUp aria-hidden="true" className="h-4 w-4" />
          ) : (
            <ChevronDown aria-hidden="true" className="h-4 w-4" />
          )}
        </button>

        {detailOuvert && (
          <div className="mt-2.5 space-y-2 text-xs">
            {evaluation.piliers.map((pilier) => (
              <div
                key={pilier.id}
                className="rounded-lg border border-line/80 bg-surface-alt/70 p-2"
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="font-bold text-ink">
                    Pilier {pilier.id} — {pilier.titre}
                  </span>
                  <span className="nombre shrink-0 font-bold text-brand">
                    {fmtNombre(pilier.score, 1)} / {pilier.max}
                  </span>
                </div>
                <p className="mt-0.5 text-[11px] leading-snug text-ink-soft">
                  {pilier.description}
                </p>

                {pilier.criteres && pilier.criteres.length > 0 && (
                  <ul className="mt-2 space-y-1.5 border-t border-line/60 pt-1.5">
                    {pilier.criteres.map((crit) => (
                      <li key={crit.id} className="text-[11px] leading-snug">
                        <div className="flex items-baseline justify-between gap-1.5">
                          <span className="font-semibold text-ink">{crit.libelle}</span>
                          <span className="nombre shrink-0 font-semibold text-ink">
                            {fmtNombre(crit.score, 2)}/{crit.max}
                          </span>
                        </div>
                        <p className="mt-0.5 text-ink-soft">{crit.detail}</p>
                        {crit.refs && crit.refs.length > 0 && (
                          <div className="mt-0.5 flex flex-wrap gap-1.5">
                            {crit.refs.map((refId) => {
                              const s = SOURCES[refId]
                              return (
                                <a
                                  key={refId}
                                  href={s.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title={`${s.auteur} — ${s.titre}`}
                                  className="inline-flex items-center gap-0.5 text-[10px] font-semibold text-brand underline underline-offset-2 hover:opacity-80"
                                >
                                  <span>{s.auteur.split('/')[0].trim()}</span>
                                  <ExternalLink aria-hidden="true" className="h-2.5 w-2.5" />
                                </a>
                              )
                            })}
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}

            <div className="flex items-baseline justify-between rounded-md bg-brand-soft/60 px-2.5 py-1.5 font-bold text-ink">
              <span>Somme exacte</span>
              <span className="nombre">
                {fmtNombre(evaluation.sommeExacte, 1)} / 100 → {evaluation.noteFinale}
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
