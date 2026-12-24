import { PROFILS_TYPES, type ProfilTypeReference } from '../../data/fiscaliteReference'

interface Props {
  profilActifId: string | null
  onChoisir: (profil: ProfilTypeReference) => void
}

export function BarreProfilsTypes({ profilActifId, onChoisir }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <span className="text-xs font-semibold text-ink-soft">Essayer un profil type :</span>
      <div
        role="group"
        aria-label="Profils types pré-remplis"
        className="flex flex-wrap gap-1.5"
      >
        {PROFILS_TYPES.map((p) => {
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
              {p.labelCourt}
            </button>
          )
        })}
      </div>
    </div>
  )
}
