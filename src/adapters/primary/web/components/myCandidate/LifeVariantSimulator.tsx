import { Minus, Plus } from 'lucide-react'
import { useMyCandidateContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import type { HouseholdProfile } from '../../../../../domain/myCandidate/householdTax'

interface Props {
  profile: HouseholdProfile
  simulatedRetirementActive: boolean
  onAdjustChildren: (delta: -1 | 1) => void
  onAdjustIncome: (direction: 'hausse' | 'baisse') => void
  onToggleRetirement: () => void
}

export function LifeVariantSimulator({
  profile: profil,
  simulatedRetirementActive: retraiteSimuleeActive,
  onAdjustChildren: onAjusterEnfants,
  onAdjustIncome: onAjusterRevenu,
  onToggleRetirement: onBasculerRetraite,
}: Props) {
  const { diagnoseHousehold: diagnostiquerFoyer } = useMyCandidateContainer()
  const norm = diagnostiquerFoyer.normalizeProfile(profil)
  const dejaRetraite = norm.employmentStatus === 'retraite' && !retraiteSimuleeActive

  return (
    <div className="mt-4 border-t border-line pt-3">
      <p className="text-xs font-bold text-ink">Et si ma situation changeait ?</p>
      <p className="mt-0.5 text-[11px] text-ink-soft">
        Ajustez en direct le nombre d’enfants, le revenu ou simulez un passage à la retraite :
      </p>

      <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
        {/* 1. Stepper enfants */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt p-1 text-xs">
          <button
            type="button"
            aria-label="Retirer 1 enfant à charge"
            disabled={norm.childCount <= 0}
            onClick={() => onAjusterEnfants(-1)}
            className="inline-flex items-center gap-0.5 rounded-md bg-surface px-2 py-1 font-semibold text-ink hover:bg-neutre-soft disabled:opacity-40"
          >
            <Minus aria-hidden="true" className="h-3 w-3" />
            <span>1</span>
          </button>
          <span className="nombre px-2 font-bold text-ink">
            {norm.childCount} enfant{norm.childCount > 1 ? 's' : ''} à charge
          </span>
          <button
            type="button"
            aria-label="Ajouter 1 enfant à charge"
            disabled={norm.childCount >= 8}
            onClick={() => onAjusterEnfants(1)}
            className="inline-flex items-center gap-0.5 rounded-md bg-surface px-2 py-1 font-semibold text-ink hover:bg-neutre-soft disabled:opacity-40"
          >
            <Plus aria-hidden="true" className="h-3 w-3" />
            <span>1</span>
          </button>
        </div>

        {/* 2. Stepper revenu */}
        <div className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt p-1 text-xs">
          <button
            type="button"
            aria-label="Baisser le revenu de 20 %"
            disabled={norm.taxableNetIncome <= 0}
            onClick={() => onAjusterRevenu('baisse')}
            className="nombre rounded-md bg-surface px-2 py-1 font-semibold text-ink hover:bg-neutre-soft disabled:opacity-40"
          >
            −20 %
          </button>
          <span className="nombre px-2 font-bold text-ink">
            {formatNumber(norm.taxableNetIncome, 0)} €/an
          </span>
          <button
            type="button"
            aria-label="Augmenter le revenu de 20 %"
            disabled={norm.taxableNetIncome >= 1_000_000}
            onClick={() => onAjusterRevenu('hausse')}
            className="nombre rounded-md bg-surface px-2 py-1 font-semibold text-ink hover:bg-neutre-soft disabled:opacity-40"
          >
            +20 %
          </button>
        </div>

        {/* 3. Toggle Passage à la retraite */}
        <button
          type="button"
          aria-pressed={retraiteSimuleeActive}
          disabled={dejaRetraite}
          onClick={onBasculerRetraite}
          className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors disabled:opacity-45 ${
            retraiteSimuleeActive
              ? 'border-brand bg-brand text-on-brand'
              : 'border-line bg-surface-alt text-ink hover:border-brand/60'
          }`}
        >
          {dejaRetraite ? 'Déjà retraité(e)' : 'Passage à la retraite'}
        </button>
      </div>
    </div>
  )
}
