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
  title,
  subtitle,
  unit,
  years,
  series,
  value2026,
  baselineValue2035,
  decimals = 1,
  benchmark,
  zeroLine = false,
  hoveredYear,
  onHoverYear,
}: Props) {
  return (
    <article className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5">
      <div className="mb-2 flex items-start justify-between gap-2">
        <div>
          <h3 className="text-base font-bold text-ink">
            {title} <span className="font-normal text-ink-soft">({unit})</span>
          </h3>
          <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">{subtitle}</p>
        </div>
      </div>

      <ComparisonCurves
        title={`${title} (${unit})`}
        description={`${subtitle} Trajectoire annuelle comparée de 2026 à 2035.`}
        years={years}
        series={series}
        unit={unit}
        decimals={decimals}
        benchmark={benchmark}
        zeroLine={zeroLine}
        hoveredYear={hoveredYear}
        onHoverYear={onHoverYear}
      />

      <p className="mt-2.5 border-t border-line/60 pt-2 text-xs text-ink-soft">
        Point de départ 2026 :{' '}
        <strong className="nombre text-ink">
          {formatNumber(value2026, decimals)} {unit}
        </strong>
        {' · '}
        Sans réforme en 2035 :{' '}
        <strong className="nombre text-ink">
          {formatNumber(baselineValue2035, decimals)} {unit}
        </strong>
      </p>
    </article>
  )
}
