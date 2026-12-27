import { useCallback } from 'react'
import type { RegistryCoverage } from '../../../../../domain/registry/registry'
import type { CandidateId } from '../../../../../domain/shared/types'
import { useAppContainer } from '../../context/AppContainerContext'
import { useAsyncLoad, type AsyncLoadState } from '../../hooks/useAsyncLoad'

export function CoverageText({ state }: { state: AsyncLoadState<RegistryCoverage> }) {
  if (state.status === 'chargement') return <p className="text-xs text-ink-soft">Chargement du registre…</p>
  if (state.status === 'erreur') return <p className="text-xs text-ink-soft">Registre des mesures indisponible.</p>
  const { rate, backedEntries, documentedEntries } = state.value
  return (
    <div className="rounded-lg border border-line bg-surface-alt p-3 text-xs leading-relaxed text-ink-soft">
      <p>
        <strong className="text-ink">Couverture par le registre des mesures : {rate} %</strong> (avancement
        du recensement, pas une note).
      </p>
      <details className="mt-1">
        <summary className="cursor-pointer font-semibold">Comment lire ce taux</summary>
        <p className="mt-1">
          {backedEntries} des {documentedEntries} fiches thématiques qui décrivent une proposition sont
          accompagnées d’au moins une mesure recensée, avec sa source.
        </p>
        <p className="mt-1">
          Le recensement n’est pas exhaustif : une fiche sans mesure recensée ne signifie pas que la
          proposition n’existe pas. Le nombre de mesures n’est pas comparable d’un candidat à l’autre, car
          chaque programme a été découpé différemment. Ce taux mesure l’avancement du recensement, pas la
          qualité du programme.
        </p>
      </details>
    </div>
  )
}

export function CoverageRate({ candidateId }: { candidateId: CandidateId }) {
  const { measureCoverage } = useAppContainer()
  const charger = useCallback(
    () => measureCoverage.execute(candidateId),
    [measureCoverage, candidateId],
  )
  return <CoverageText state={useAsyncLoad(charger)} />
}
