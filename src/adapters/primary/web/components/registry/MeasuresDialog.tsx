import { useCallback, useEffect } from 'react'
import { X } from 'lucide-react'
import type { MeasuresRequest } from '../../../../../application/use-cases/registry/queryRegistry'
import { useAppContainer } from '../../context/AppContainerContext'
import { MeasureList } from './MeasureList'
import { CoverageRate } from './CoverageRate'
import { useAsyncLoad } from '../../hooks/useAsyncLoad'

export interface MeasuresDialogProps extends MeasuresRequest {
  candidateName: string
  axisLabel: string
  onClose: () => void
}

export function MeasuresDialog({
  candidateId: candidatId,
  categoryId: categorieId,
  axisId: axeId,
  candidateName: candidatNom,
  axisLabel: axeLibelle,
  onClose: onFermer,
}: MeasuresDialogProps) {
  const { queryAxisMeasures: consulterMesuresAxe } = useAppContainer()
  const charger = useCallback(
    () => consulterMesuresAxe.execute({ candidateId: candidatId, categoryId: categorieId, axisId: axeId }),
    [consulterMesuresAxe, candidatId, categorieId, axeId],
  )
  const etat = useAsyncLoad(charger)

  useEffect(() => {
    const surTouche = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFermer()
    }
    window.addEventListener('keydown', surTouche)
    return () => window.removeEventListener('keydown', surTouche)
  }, [onFermer])

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Mesures recensées — ${candidatNom} — ${axeLibelle}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onFermer()
      }}
    >
      <div className="max-h-[90vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-2xl border border-line bg-surface p-5 text-left shadow-xl sm:p-6">
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 className="text-base font-extrabold text-ink">Mesures recensées — {candidatNom}</h2>
            <p className="text-xs text-ink-soft">{axeLibelle}</p>
          </div>
          <button
            type="button"
            autoFocus
            onClick={onFermer}
            aria-label="Fermer la liste des mesures"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-neutre-soft hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <CoverageRate candidateId={candidatId} />
        <MeasureList state={etat} />
      </div>
    </div>
  )
}
