import { useCallback, useState, type ReactNode } from 'react'
import type { MeasuresRequest } from '../../../../../application/use-cases/registry/queryRegistry'
import { useAppContainer } from '../../context/AppContainerContext'
import { MeasuresDialog } from './MeasuresDialog'
import { useAsyncLoad } from '../../hooks/useAsyncLoad'

/** Zone de hauteur stable réservée sous une mesure, quel que soit l’état du compteur. */
function MeasuresSlot({ hidden = false, children }: { hidden?: boolean; children?: ReactNode }) {
  return (
    <div className="mt-2 min-h-4 text-[11px] leading-4" aria-hidden={hidden || undefined}>
      {children}
    </div>
  )
}

/** Accès, depuis une fiche, aux mesures du registre qu’elle couvre. */
export function RecordedMeasures(props: MeasuresRequest & { candidateName: string; axisLabel: string }) {
  const { countAxisMeasures } = useAppContainer()
  const { candidateId, axisId } = props
  const [ouvert, setOuvert] = useState(false)
  const charger = useCallback(
    () => countAxisMeasures.execute({ candidateId: candidateId, axisId: axisId }),
    [countAxisMeasures, candidateId, axisId],
  )
  const nombre = useAsyncLoad(charger)
  const fermer = useCallback(() => setOuvert(false), [])

  if (nombre.status === 'chargement') return <MeasuresSlot hidden />
  if (nombre.status === 'erreur') {
    return (
      <MeasuresSlot>
        <p className="text-ink-soft">Registre des mesures indisponible.</p>
      </MeasuresSlot>
    )
  }
  if (nombre.value === 0) {
    return (
      <MeasuresSlot>
        <p className="text-ink-soft">Aucune mesure recensée à ce jour pour ce thème.</p>
      </MeasuresSlot>
    )
  }
  return (
    <>
      <MeasuresSlot>
        <button
          type="button"
          onClick={() => setOuvert(true)}
          aria-haspopup="dialog"
          className="text-left font-semibold text-brand underline underline-offset-2 hover:opacity-80"
        >
          Voir les mesures recensées ({nombre.value})
        </button>
      </MeasuresSlot>
      {ouvert && <MeasuresDialog {...props} onClose={fermer} />}
    </>
  )
}
