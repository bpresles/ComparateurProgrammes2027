import { Info } from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import type { CandidateId, SeriesId } from '../../../../../domain/shared/types'

interface Props {
  activeSeries: readonly SeriesId[]
  onToggle: (id: SeriesId) => void
  onShowAll: () => void
  onBaselineOnly: () => void
  onOpenProfile: (id: CandidateId) => void
}

export function CandidateSelector({
  activeSeries,
  onToggle,
  onShowAll,
  onBaselineOnly,
  onOpenProfile,
}: Props) {
  const { repositories } = useAppContainer()
  const CANDIDATES = repositories.candidates.listCandidates()
  const BASELINE_SERIES = repositories.candidates.getBaseline()
  const toutActif = activeSeries.length === CANDIDATES.length + 1
  const baselineActif = activeSeries.includes('baseline')

  return (
    <section
      data-nosnippet
      aria-label="Sélection des programmes affichés"
      className="rounded-xl border border-line bg-surface p-3.5 shadow-xs sm:p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-ink">
          Candidats affichés <span className="font-normal text-ink-soft">(ordre alphabétique)</span>
        </h2>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={onShowAll}
            disabled={toutActif}
            className="rounded-md border border-line px-2.5 py-1 font-semibold text-brand transition-colors hover:bg-brand-soft disabled:opacity-45"
          >
            Tout afficher
          </button>
          <button
            type="button"
            onClick={onBaselineOnly}
            disabled={activeSeries.length === 1 && baselineActif}
            className="rounded-md border border-line px-2.5 py-1 font-semibold text-ink-soft transition-colors hover:bg-neutre-soft disabled:opacity-45"
          >
            Tendance seule
          </button>
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        {CANDIDATES.map((c) => {
          const actif = activeSeries.includes(c.id)
          return (
            <div
              key={c.id}
              className={`inline-flex items-center rounded-full border text-sm transition-colors ${
                actif
                  ? 'border-line bg-surface shadow-xs'
                  : 'border-line/70 bg-surface-alt opacity-65 hover:opacity-95'
              }`}
            >
              <button
                type="button"
                aria-pressed={actif}
                onClick={() => onToggle(c.id)}
                className="inline-flex items-center gap-2 rounded-l-full py-1.5 pl-3 pr-2 font-semibold text-ink"
              >
                <span
                  aria-hidden="true"
                  className="inline-block h-3 w-3 rounded-full border border-black/10"
                  style={{
                    backgroundColor: actif ? c.colorVar : 'transparent',
                    borderColor: c.colorVar,
                    borderWidth: 2,
                  }}
                />
                <span>{c.shortName}</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenProfile(c.id)}
                aria-label={`En savoir plus sur le programme de ${c.name}`}
                title={`Résumé et sources : ${c.name}`}
                className="inline-flex h-8 w-8 items-center justify-center rounded-r-full border-l border-line/70 text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
              >
                <Info aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          )
        })}

        <span aria-hidden="true" className="hidden h-6 w-px bg-line sm:inline-block" />

        <button
          type="button"
          aria-pressed={baselineActif}
          onClick={() => onToggle('baseline')}
          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold transition-colors ${
            baselineActif
              ? 'border-line bg-surface text-ink shadow-xs'
              : 'border-line/70 bg-surface-alt text-ink-soft opacity-65 hover:opacity-95'
          }`}
        >
          <svg width="18" height="8" aria-hidden="true">
            <line
              x1="0"
              x2="18"
              y1="4"
              y2="4"
              stroke={BASELINE_SERIES.colorVar}
              strokeWidth="2.5"
              strokeDasharray="4 3"
            />
          </svg>
          <span>{BASELINE_SERIES.name}</span>
        </button>
      </div>
    </section>
  )
}
