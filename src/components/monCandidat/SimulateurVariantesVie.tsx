import { simulerVariantesVie } from '../../model/monCandidat'
import type { ProfilFoyer } from '../../model/fiscaliteFoyer'

interface Props {
  profil: ProfilFoyer
  onAppliquerVariante: (nouveauProfil: ProfilFoyer) => void
}

export function SimulateurVariantesVie({ profil, onAppliquerVariante }: Props) {
  const variantes = simulerVariantesVie(profil)

  return (
    <div className="mt-4 border-t border-line pt-3">
      <p className="text-xs font-bold text-ink">Et si ma situation changeait ?</p>
      <p className="mt-0.5 text-[11px] text-ink-soft">
        Testez en 1 clic l’effet d’un événement de vie sur votre classement :
      </p>
      <div className="mt-2 flex flex-wrap gap-1.5">
        {variantes.map((v) => (
          <button
            key={v.id}
            type="button"
            title={v.description}
            onClick={() => onAppliquerVariante(v.profil)}
            className="rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand/60 hover:bg-brand-soft/60"
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  )
}
