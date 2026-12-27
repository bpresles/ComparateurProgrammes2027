import type { ReferenceSampleProfile } from '../../../../../domain/myCandidate/contracts'
import { useMyCandidateContainer } from '../../context/AppContainerContext'

interface Props {
  activeProfileId: string | null
  onSelect: (profil: ReferenceSampleProfile) => void
}

export function SampleProfileBar({ activeProfileId: profilActifId, onSelect: onChoisir }: Props) {
  const { diagnoseHousehold: diagnostiquerFoyer } = useMyCandidateContainer()
  const SAMPLE_PROFILES = diagnostiquerFoyer.listSampleProfiles()
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-ink-soft">Essayer un profil type :</span>
      <div
        role="group"
        aria-label="Profils types pré-remplis"
        className="flex flex-wrap gap-1.5"
      >
        {SAMPLE_PROFILES.map((p) => {
          const actif = profilActifId === p.id
          return (
            <button
              key={p.id}
              type="button"
              aria-pressed={actif}
              onClick={() => onChoisir(p)}
              className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                actif
                  ? 'border-brand bg-brand text-on-brand'
                  : 'border-line bg-surface text-ink hover:border-brand/60 hover:bg-brand-soft/60'
              }`}
            >
              {p.shortLabel}
            </button>
          )
        })}
      </div>
    </div>
  )
}
