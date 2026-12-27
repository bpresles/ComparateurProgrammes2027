import { useCallback, useState } from 'react'
import type { MeasuresRequest } from '../../../../../application/use-cases/registry/queryRegistry'
import { useAppContainer } from '../../context/AppContainerContext'
import { MeasuresDialog } from './MeasuresDialog'
import { useAsyncLoad } from '../../hooks/useAsyncLoad'

/** Accès, depuis une fiche, aux mesures du registre qu’elle couvre. */
export function RecordedMeasures(props: MeasuresRequest & { candidateName: string; axisLabel: string }) {
  const { countAxisMeasures: compterMesuresAxe } = useAppContainer()
  const { candidateId: candidatId, axisId: axeId } = props
  const [ouvert, setOuvert] = useState(false)
  const charger = useCallback(
    () => compterMesuresAxe.execute({ candidateId: candidatId, axisId: axeId }),
    [compterMesuresAxe, candidatId, axeId],
  )
  const nombre = useAsyncLoad(charger)
  const fermer = useCallback(() => setOuvert(false), [])

  if (nombre.status === 'chargement') return null
  if (nombre.status === 'erreur') {
    return <p className="mt-2 text-[11px] text-ink-soft">Registre des mesures indisponible.</p>
  }
  if (nombre.value === 0) {
    return <p className="mt-2 text-[11px] text-ink-soft">Aucune mesure recensée à ce jour pour ce thème.</p>
  }
  return (
    <>
      <button
        type="button"
        onClick={() => setOuvert(true)}
        aria-haspopup="dialog"
        className="mt-2 self-start text-[11px] font-semibold text-brand underline underline-offset-2 hover:opacity-80"
      >
        Voir les mesures recensées ({nombre.value})
      </button>
      {ouvert && <MeasuresDialog {...props} onClose={fermer} />}
    </>
  )
}
