import { formatNumber } from '../../formatting/format'
import { ComparisonCurves, type ChartSeries } from '../charts/ComparisonCurves'

interface Props {
  title: string
  subtitle: string
  unit: string
  years: readonly number[]
  series: readonly ChartSeries[]
  value2026: number
  baselineValue2035: number
  decimals?: number
  benchmark?: { value: number; label: string }
  zeroLine?: boolean
  hoveredYear: number | null
  onHoverYear: (annee: number | null) => void
}

export function IndicatorCard({
  title: titre,
  subtitle: sousTitre,
  unit: unite,
  years: annees,
  series,
  value2026: valeur2026,
  baselineValue2035: valeurBase2035,
  decimals: decimales = 1,
  benchmark: repere,
  zeroLine: ligneZero = false,
  hoveredYear: anneeSurvolee,
  onHoverYear: onSurvolAnnee,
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

      <ComparisonCurves
        title={`${titre} (${unite})`}
        description={`${sousTitre} Trajectoire annuelle comparée de 2026 à 2035.`}
        years={annees}
        series={series}
        unit={unite}
        decimals={decimales}
        benchmark={repere}
        zeroLine={ligneZero}
        hoveredYear={anneeSurvolee}
        onHoverYear={onSurvolAnnee}
      />

      <p className="mt-2.5 border-t border-line/60 pt-2 text-xs text-ink-soft">
        Point de départ 2026 :{' '}
        <strong className="nombre text-ink">
          {formatNumber(valeur2026, decimales)} {unite}
        </strong>
        {' · '}
        Sans réforme en 2035 :{' '}
        <strong className="nombre text-ink">
          {formatNumber(valeurBase2035, decimales)} {unite}
        </strong>
      </p>
    </article>
  )
}
