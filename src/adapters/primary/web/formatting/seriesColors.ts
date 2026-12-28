/** Classes utilitaires littérales (scannées par Tailwind) pour chaque série et candidat. */
import type { SeriesId } from '../../../../domain/shared/types'

const SERIES_BACKGROUND_CLASS: Record<SeriesId, string> = {
  baseline: 'bg-cand-baseline',
  glucksmann: 'bg-cand-glucksmann',
  lepen: 'bg-cand-lepen',
  lisnard: 'bg-cand-lisnard',
  melenchon: 'bg-cand-melenchon',
  philippe: 'bg-cand-philippe',
  polony: 'bg-cand-polony',
  retailleau: 'bg-cand-retailleau',
}

const SERIES_FILL_CLASS: Record<SeriesId, string> = {
  baseline: 'fill-cand-baseline',
  glucksmann: 'fill-cand-glucksmann',
  lepen: 'fill-cand-lepen',
  lisnard: 'fill-cand-lisnard',
  melenchon: 'fill-cand-melenchon',
  philippe: 'fill-cand-philippe',
  polony: 'fill-cand-polony',
  retailleau: 'fill-cand-retailleau',
}

const SERIES_BORDER_CLASS: Record<SeriesId, string> = {
  baseline: 'border-cand-baseline',
  glucksmann: 'border-cand-glucksmann',
  lepen: 'border-cand-lepen',
  lisnard: 'border-cand-lisnard',
  melenchon: 'border-cand-melenchon',
  philippe: 'border-cand-philippe',
  polony: 'border-cand-polony',
  retailleau: 'border-cand-retailleau',
}

export function seriesBackgroundClass(id: SeriesId): string {
  return SERIES_BACKGROUND_CLASS[id]
}

export function seriesFillClass(id: SeriesId): string {
  return SERIES_FILL_CLASS[id]
}

export function seriesBorderClass(id: SeriesId): string {
  return SERIES_BORDER_CLASS[id]
}
