import { useId, type PointerEvent } from 'react'
import { formatNumber } from '../../formatting/format'
import { useContainerWidth } from '../../hooks/useContainerWidth'
import { DataTable } from '../ui/DataTable'
import { computeBounds, computeScale, computeTicks, resolveYCollisions } from './scale'

export interface ChartSeries {
  id: string
  name: string
  shortName: string
  color: string
  dashed?: boolean
  values: number[]
}

interface Props {
  title: string
  description: string
  years: readonly number[]
  series: readonly ChartSeries[]
  unit: string
  decimals?: number
  benchmark?: { value: number; label: string }
  zeroLine?: boolean
  hoveredYear: number | null
  onHoverYear: (annee: number | null) => void
}

const H = 250
const L = 44
const T = 20
const B = 28

export function ComparisonCurves({
  title: titre,
  description,
  years: annees,
  series,
  unit: unite,
  decimals: decimales = 1,
  benchmark: repere,
  zeroLine: ligneZero = false,
  hoveredYear: anneeSurvolee,
  onHoverYear: onSurvolAnnee,
}: Props) {
  const id = useId()
  const [ref, W] = useContainerWidth<HTMLDivElement>(540)
  const etiquettesDirectes = W >= 460 && series.length > 0
  const R = etiquettesDirectes ? 98 : 14

  const toutes = series.flatMap((s) => s.values)
  if (repere) toutes.push(repere.value)
  if (ligneZero) toutes.push(0)

  const [lo, hi] = computeBounds(toutes, 0.12)
  const x = computeScale(annees[0], annees[annees.length - 1], L, W - R)
  const y = computeScale(lo, hi, H - B, T)
  const ticks = computeTicks(lo, hi, 5)
  const decTicksBase =
    ticks.length > 1 && !Number.isInteger(Math.round((ticks[1] - ticks[0]) * 1e9) / 1e9) ? 1 : 0
  // Au-delà d'une décimale (notamment pour le Gini), conserver la précision de l'indicateur
  // sur les graduations : un arrondi à une décimale afficherait plusieurs fois le même libellé.
  const decTicks = decimales > 1 ? Math.max(decimales, decTicksBase) : decTicksBase

  const idxSurvol = anneeSurvolee !== null ? annees.indexOf(anneeSurvolee) : -1
  const survolActif = idxSurvol >= 0

  const etiquettePlacees = etiquettesDirectes
    ? resolveYCollisions(
        series.map((s) => ({ item: s, y: y(s.values[s.values.length - 1]) })),
        13,
        T + 4,
        H - B - 4,
      )
    : []

  const gererPointeur = (e: PointerEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    if (rect.width <= 0) return
    const posX = ((e.clientX - rect.left) / rect.width) * W
    if (posX < L - 12 || posX > W - R + 12) {
      onSurvolAnnee(null)
      return
    }
    let meilleureAnnee = annees[0]
    let distMin = Infinity
    for (const a of annees) {
      const d = Math.abs(x(a) - posX)
      if (d < distMin) {
        distMin = d
        meilleureAnnee = a
      }
    }
    onSurvolAnnee(meilleureAnnee)
  }

  const anneesAxe = W < 400 ? annees.filter((a) => a === 2026 || a === 2029 || a === 2032 || a === 2035) : annees

  const xCurseur = survolActif ? x(annees[idxSurvol]) : 0
  const tooltipADroite = survolActif && xCurseur <= (L + (W - R)) / 2

  return (
    <figure className="min-w-0">
      <div ref={ref} className="relative w-full min-w-0 select-none">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          className="block touch-pan-y"
          role="img"
          aria-labelledby={`${id}-t ${id}-d`}
          onPointerMove={gererPointeur}
          onPointerDown={gererPointeur}
          onPointerLeave={() => onSurvolAnnee(null)}
        >
          <title id={`${id}-t`}>{titre}</title>
          <desc id={`${id}-d`}>{description}</desc>

          {ticks.map((t) => (
            <g key={t}>
              <line
                x1={L}
                x2={W - R}
                y1={y(t)}
                y2={y(t)}
                stroke={ligneZero && Math.abs(t) < 1e-9 ? 'var(--color-ink-soft)' : 'var(--color-line)'}
                strokeWidth={ligneZero && Math.abs(t) < 1e-9 ? 1.3 : 1}
              />
              <text x={L - 6} y={y(t) + 3.5} textAnchor="end" fontSize="10.5" fill="var(--color-ink-soft)">
                {formatNumber(t, decTicks)}
              </text>
            </g>
          ))}

          {repere && (
            <g>
              <line
                x1={L}
                x2={W - R}
                y1={y(repere.value)}
                y2={y(repere.value)}
                stroke="var(--color-attention)"
                strokeWidth={1.5}
                strokeDasharray="4 4"
              />
              <text
                x={L + 4}
                y={y(repere.value) - 5}
                fontSize="10.5"
                fontWeight="600"
                fill="var(--color-attention)"
              >
                {repere.label}
              </text>
            </g>
          )}

          {anneesAxe.map((a) => (
            <text key={a} x={x(a)} y={H - 8} textAnchor="middle" fontSize="10.5" fill="var(--color-ink-soft)">
              {a}
            </text>
          ))}

          {survolActif && (
            <line
              x1={xCurseur}
              x2={xCurseur}
              y1={T - 4}
              y2={H - B}
              stroke="var(--color-ink-soft)"
              strokeOpacity={0.55}
              strokeWidth={1.2}
              strokeDasharray="3 3"
            />
          )}

          {series.map((s) => {
            const pts = s.values
              .map((v, i) => `${x(annees[i]).toFixed(1)},${y(v).toFixed(1)}`)
              .join(' ')
            return (
              <g key={s.id}>
                <polyline
                  points={pts}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={s.dashed ? 2.1 : 2.5}
                  strokeDasharray={s.dashed ? '6 4' : undefined}
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
                {survolActif ? (
                  <circle
                    cx={xCurseur}
                    cy={y(s.values[idxSurvol])}
                    r={4.2}
                    fill={s.color}
                    stroke="var(--color-surface)"
                    strokeWidth={1.5}
                  />
                ) : (
                  <circle
                    cx={x(annees[annees.length - 1])}
                    cy={y(s.values[s.values.length - 1])}
                    r={2.8}
                    fill={s.color}
                  />
                )}
              </g>
            )
          })}

          {etiquettePlacees.map(({ item, targetY: yCible, displayedY: yAffiche }) => {
            const xFin = x(annees[annees.length - 1])
            return (
              <g key={item.id}>
                <line
                  x1={xFin + 3}
                  y1={yCible}
                  x2={xFin + 10}
                  y2={yAffiche}
                  stroke={item.color}
                  strokeOpacity={0.55}
                  strokeWidth={1}
                />
                <text
                  x={xFin + 12}
                  y={yAffiche + 3.5}
                  fontSize="10.5"
                  fontWeight={item.dashed ? '500' : '600'}
                  fill={item.color}
                >
                  {item.shortName}
                </text>
              </g>
            )
          })}

          <text x={4} y={12} fontSize="10.5" fill="var(--color-ink-soft)">
            {unite}
          </text>
        </svg>

        {survolActif && series.length > 0 && (
          <div
            role="status"
            aria-live="off"
            className="pointer-events-none absolute top-2 z-10 w-44 rounded-lg border border-line bg-surface/95 px-2.5 py-2 text-xs shadow-md backdrop-blur-xs"
            style={
              tooltipADroite
                ? { left: `${Math.min(Math.max(8, xCurseur + 10), Math.max(8, W - 184))}px` }
                : { right: `${Math.min(Math.max(8, W - xCurseur + 10), Math.max(8, W - 184))}px` }
            }
          >
            <p className="mb-1 border-b border-line pb-0.5 font-bold text-ink">
              Année {annees[idxSurvol]}
            </p>
            <ul className="space-y-0.5">
              {series.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-2">
                  <span className="flex min-w-0 items-center gap-1.5">
                    <span
                      className="inline-block h-2 w-2 shrink-0 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="truncate text-ink-soft">{s.shortName}</span>
                  </span>
                  <span className="nombre shrink-0 font-semibold text-ink">
                    {formatNumber(s.values[idxSurvol], decimales)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {!etiquettesDirectes && series.length > 0 && (
        <ul className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
          {series.map((s) => (
            <li key={s.id} className="flex items-center gap-1.5">
              <svg width="20" height="8" aria-hidden="true">
                <line
                  x1="0"
                  x2="20"
                  y1="4"
                  y2="4"
                  stroke={s.color}
                  strokeWidth="2.8"
                  strokeDasharray={s.dashed ? '5 3' : undefined}
                />
              </svg>
              <span>{s.shortName}</span>
            </li>
          ))}
        </ul>
      )}

      {series.length > 0 ? (
        <DataTable
          legend={titre}
          columns={['Année', ...series.map((s) => s.shortName)]}
          rows={annees.map((a, i) => [
            String(a),
            ...series.map((s) => formatNumber(s.values[i], decimales)),
          ])}
        />
      ) : (
        <p className="mt-2 text-xs text-ink-soft">
          Sélectionnez au moins un candidat ou la tendance de référence pour afficher les courbes.
        </p>
      )}
    </figure>
  )
}
