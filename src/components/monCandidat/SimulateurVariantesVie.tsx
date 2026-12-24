import { Minus, Plus } from 'lucide-react'
import { fmtNombre } from '../../lib/format'
import { normaliserProfilFoyer, type ProfilFoyer } from '../../model/fiscaliteFoyer'

interface Props {
  profil: ProfilFoyer
  retraiteSimuleeActive: boolean
  onAjusterEnfants: (delta: -1 | 1) => void
  onAjusterRevenu: (direction: 'hausse' | 'baisse') => void
  onBasculerRetraite: () => void
}

export function SimulateurVariantesVie({
  profil,
  retraiteSimuleeActive,
  onAjusterEnfants,
  onAjusterRevenu,
  onBasculerRetraite,
}: Props) {
  const norm = normaliserProfilFoyer(profil)
  const dejaRetraite = norm.statutPro === 'retraite' && !retraiteSimuleeActive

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
            disabled={norm.nbEnfants <= 0}
            onClick={() => onAjusterEnfants(-1)}
            className="inline-flex items-center gap-0.5 rounded-md bg-surface px-2 py-1 font-semibold text-ink hover:bg-neutre-soft disabled:opacity-40"
          >
            <Minus aria-hidden="true" className="h-3 w-3" />
            <span>1</span>
          </button>
          <span className="nombre px-2 font-bold text-ink">
            {norm.nbEnfants} enfant{norm.nbEnfants > 1 ? 's' : ''} à charge
          </span>
          <button
            type="button"
            aria-label="Ajouter 1 enfant à charge"
            disabled={norm.nbEnfants >= 8}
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
            disabled={norm.revenuNetImposable <= 0}
            onClick={() => onAjusterRevenu('baisse')}
            className="nombre rounded-md bg-surface px-2 py-1 font-semibold text-ink hover:bg-neutre-soft disabled:opacity-40"
          >
            −20 %
          </button>
          <span className="nombre px-2 font-bold text-ink">
            {fmtNombre(norm.revenuNetImposable, 0)} €/an
          </span>
          <button
            type="button"
            aria-label="Augmenter le revenu de 20 %"
            disabled={norm.revenuNetImposable >= 1_000_000}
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
