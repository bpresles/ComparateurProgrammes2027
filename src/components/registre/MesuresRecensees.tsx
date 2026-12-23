import { useCallback, useState } from 'react'
import type { DemandeMesures } from '../../application/consulterRegistre'
import { compterMesuresAxe } from './composition'
import { DialogueMesures } from './DialogueMesures'
import { useChargement } from './useChargement'

/** Accès, depuis une fiche, aux mesures du registre qu’elle couvre. */
export function MesuresRecensees(props: DemandeMesures & { candidatNom: string; axeLibelle: string }) {
  const { candidatId, axeId } = props
  const [ouvert, setOuvert] = useState(false)
  const charger = useCallback(() => compterMesuresAxe.execute({ candidatId, axeId }), [candidatId, axeId])
  const nombre = useChargement(charger)
  const fermer = useCallback(() => setOuvert(false), [])

  if (nombre.statut === 'chargement') return null
  if (nombre.statut === 'erreur') {
    return <p className="mt-2 text-[11px] text-ink-soft">Registre des mesures indisponible.</p>
  }
  if (nombre.valeur === 0) {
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
        Voir les mesures recensées ({nombre.valeur})
      </button>
      {ouvert && <DialogueMesures {...props} onFermer={fermer} />}
    </>
  )
}
