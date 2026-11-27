import { fmtNombre } from '../../lib/format'
import { CourbesComparees, type SerieGraphique } from '../charts/CourbesComparees'

interface Props {
  titre: string
  sousTitre: string
  unite: string
  annees: readonly number[]
  series: readonly SerieGraphique[]
  valeur2026: number
  valeurBase2035: number
  decimales?: number
  repere?: { valeur: number; label: string }
  ligneZero?: boolean
  anneeSurvolee: number | null
  onSurvolAnnee: (annee: number | null) => void
}

export function CarteIndicateur({
  titre,
  sousTitre,
  unite,
  annees,
  series,
  valeur2026,
  valeurBase2035,
  decimales = 1,
  repere,
  ligneZero = false,
  anneeSurvolee,
  onSurvolAnnee,
}: Props) {
  return (
    <article className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">
            {titre} <span className="font-normal text-ink-soft">({unite})</span>
          </h3>
          <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">{sousTitre}</p>
        </div>
      </div>

      <CourbesComparees
        titre={`${titre} (${unite})`}
        description={`${sousTitre} Trajectoire annuelle comparée de 2026 à 2035.`}
        annees={annees}
        series={series}
        unite={unite}
        decimales={decimales}
        repere={repere}
        ligneZero={ligneZero}
        anneeSurvolee={anneeSurvolee}
        onSurvolAnnee={onSurvolAnnee}
      />

      <p className="mt-2.5 border-t border-line/60 pt-2 text-xs text-ink-soft">
        Point de départ 2026 :{' '}
        <strong className="nombre text-ink">
          {fmtNombre(valeur2026, decimales)} {unite}
        </strong>
        {' · '}
        Sans réforme en 2035 :{' '}
        <strong className="nombre text-ink">
          {fmtNombre(valeurBase2035, decimales)} {unite}
        </strong>
      </p>
    </article>
  )
}
