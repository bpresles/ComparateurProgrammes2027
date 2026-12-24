import { useId } from 'react'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import { fmtNombre } from '../../lib/format'
import type { LigneClassementMonCandidat } from '../../model/monCandidat'

interface Props {
  premier: LigneClassementMonCandidat
  second?: LigneClassementMonCandidat
}

const CX = 160
const CY = 142
const RAYON_MAX = 88
const GRADUATIONS = [25, 50, 75, 100] as const

function coordonnees(index: number, valeur: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / 5
  const r = (Math.max(0, Math.min(100, valeur)) / 100) * RAYON_MAX
  return {
    x: CX + r * Math.cos(angle),
    y: CY + r * Math.sin(angle),
  }
}

function pointsPolygone(valeurs: readonly number[]): string {
  return valeurs
    .map((v, i) => {
      const { x, y } = coordonnees(i, v)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function RadarPrioritesSvg({ premier, second }: Props) {
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descId = `${baseId}-desc`
  const top5Premier = premier.detailsPriorites.slice(0, 5)
  const top5Second = second ? second.detailsPriorites.slice(0, 5) : []
  const labels = top5Premier.map(
    (d) => CATEGORIES_PROGRAMMES_PAR_ID[d.categorieId]?.labelCourt ?? d.categorieId,
  )
  const scores1 = top5Premier.map((d) => d.score)
  const scores2 = top5Second.map((d) => d.score)

  const horsRepere1 = scores1.some((s) => s < 0 || s > 100)
  const horsRepere2 = scores2.some((s) => s < 0 || s > 100)

  const desc = second
    ? `Comparaison radar sur vos 5 premières priorités entre ${premier.nom} et ${second.nom} : ` +
      labels
        .map((l, i) => `${l} (${fmtNombre(scores1[i], 0)} vs ${fmtNombre(scores2[i], 0)})`)
        .join(', ')
    : `Profil radar sur vos 5 premières priorités pour ${premier.nom} : ` +
      labels.map((l, i) => `${l} (${fmtNombre(scores1[i], 0)})`).join(', ')

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox="0 0 320 280"
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className="h-auto w-full max-w-[320px]"
      >
        <title id={titleId}>
          {`Radar de vos 5 premières priorités : ${premier.nomFamille}${second ? ` vs ${second.nomFamille}` : ''}`}
        </title>
        <desc id={descId}>{desc}</desc>

        {/* Graduations pentagonales */}
        {GRADUATIONS.map((g) => (
          <polygon
            key={g}
            points={pointsPolygone([g, g, g, g, g])}
            fill="none"
            stroke="var(--color-line)"
            strokeWidth={g === 100 ? 1.2 : 0.8}
          />
        ))}

        {/* Axes radiaux et libellés */}
        {labels.map((label, i) => {
          const ext = coordonnees(i, 100)
          const posLabel = coordonnees(i, 128)
          const textAnchor =
            Math.abs(posLabel.x - CX) < 8 ? 'middle' : posLabel.x > CX ? 'start' : 'end'
          return (
            <g key={label}>
              <line
                x1={CX}
                y1={CY}
                x2={ext.x}
                y2={ext.y}
                stroke="var(--color-line)"
                strokeWidth={0.8}
              />
              <text
                x={posLabel.x}
                y={posLabel.y + 4}
                textAnchor={textAnchor}
                fontSize={10}
                fontWeight={600}
                fill="var(--color-ink)"
              >
                {label}
              </text>
            </g>
          )
        })}

        {/* Polygone #2 (contour pointillé, double encodage daltonisme) */}
        {second && (
          <polygon
            points={pointsPolygone(scores2)}
            fill={second.couleurVar}
            fillOpacity="0.10"
            stroke={second.couleurVar}
            strokeWidth="2"
            strokeDasharray="5 3"
          />
        )}

        {/* Polygone #1 (contour plein) */}
        <polygon
          points={pointsPolygone(scores1)}
          fill={premier.couleurVar}
          fillOpacity="0.22"
          stroke={premier.couleurVar}
          strokeWidth="2.5"
        />
      </svg>

      {/* Légende accessible */}
      <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-xs">
        <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
          <span
            aria-hidden="true"
            className="inline-block h-0.5 w-5"
            style={{ backgroundColor: premier.couleurVar }}
          />
          #{premier.rang} {premier.nomFamille}
        </span>
        {second && (
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink-soft">
            <span
              aria-hidden="true"
              className="inline-block h-0 w-5 border-t-2 border-dashed"
              style={{ borderColor: second.couleurVar }}
            />
            #{second.rang} {second.nomFamille}
          </span>
        )}
      </div>

      {(horsRepere1 || horsRepere2) && (
        <p className="mt-1 text-center text-[10px] text-attention">
          Tracé borné visuellement à [0, 100] ; les notes exactes hors repère figurent dans la matrice.
        </p>
      )}
    </div>
  )
}
