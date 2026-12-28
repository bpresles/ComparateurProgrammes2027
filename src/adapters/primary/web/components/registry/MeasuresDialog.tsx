import { useCallback } from 'react'
import { X } from 'lucide-react'
import type { MeasuresRequest } from '../../../../../application/use-cases/registry/queryRegistry'
import { useAppContainer } from '../../context/AppContainerContext'
import { MeasureList } from './MeasureList'
import { CoverageRate } from './CoverageRate'
import { useAsyncLoad } from '../../hooks/useAsyncLoad'
import { ModalDialog } from '../ui/ModalDialog'

export interface MeasuresDialogProps extends MeasuresRequest {
  candidateName: string
  axisLabel: string
  onClose: () => void
}

export function MeasuresDialog({
  candidateId,
  categoryId,
  axisId,
  candidateName,
  axisLabel,
  onClose,
}: MeasuresDialogProps) {
  const { queryAxisMeasures } = useAppContainer()
  const charger = useCallback(
    () => queryAxisMeasures.execute({ candidateId: candidateId, categoryId: categoryId, axisId: axisId }),
    [queryAxisMeasures, candidateId, categoryId, axisId],
  )
  const etat = useAsyncLoad(charger)

  return (
    <ModalDialog
      label={`Mesures recensées — ${candidateName} — ${axisLabel}`}
      onClose={onClose}
      panelClassName="space-y-3 text-left"
    >
        <div className="flex items-start justify-between gap-3 border-b border-line pb-3">
          <div>
            <h2 className="text-base font-extrabold text-ink">Mesures recensées — {candidateName}</h2>
            <p className="text-xs text-ink-soft">{axisLabel}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la liste des mesures"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-line text-ink-soft hover:bg-neutre-soft hover:text-ink"
          >
            <X aria-hidden="true" className="h-5 w-5" />
          </button>
        </div>
        <CoverageRate candidateId={candidateId} />
        <MeasureList state={etat} />
    </ModalDialog>
  )
}
