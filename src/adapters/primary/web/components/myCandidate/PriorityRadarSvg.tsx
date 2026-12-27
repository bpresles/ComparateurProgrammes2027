import { useId, useState } from 'react'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import type { MyCandidateRankingRow } from '../../../../../domain/myCandidate/orchestration'
import type { CandidateId } from '../../../../../domain/shared/types'

interface Props {
  candidates: readonly MyCandidateRankingRow[]
  domainCount: number
}

const GRADUATIONS = [25, 50, 75, 100] as const
const TIRETS_PAR_INDEX = ['', '5 3', '2 2', '7 2 2 2', '4 4', '8 3', '2 3'] as const

function coordinates(
  index: number,
  total: number,
  valeur: number,
  cx: number,
  cy: number,
  rayonMax: number,
): { x: number; y: number; cos: number; sin: number } {
  const angle = -Math.PI / 2 + (index * 2 * Math.PI) / total
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const r = (Math.max(0, Math.min(100, valeur)) / 100) * rayonMax
  return {
    x: cx + r * cos,
    y: cy + r * sin,
    cos,
    sin,
  }
}

function polygonPoints(
  valeurs: readonly number[],
  cx: number,
  cy: number,
  rayonMax: number,
): string {
  const total = valeurs.length
  return valeurs
    .map((v, i) => {
      const { x, y } = coordinates(i, total, v, cx, cy, rayonMax)
      return `${x.toFixed(1)},${y.toFixed(1)}`
    })
    .join(' ')
}

export function PriorityRadarSvg({ candidates: candidats, domainCount: nbDomaines }: Props) {
  const { repositories: referentiels } = useAppContainer()
  const PROGRAM_CATEGORIES_BY_ID = referentiels.programs.getCategoriesById()
  const baseId = useId()
  const titleId = `${baseId}-title`
  const descId = `${baseId}-desc`

  const cleCandidats = candidats.map((c) => c.candidateId).join(',')
  const [masques, setMasques] = useState<ReadonlySet<CandidateId>>(() => new Set())
  const [prevCleCandidats, setPrevCleCandidats] = useState(cleCandidats)
  if (prevCleCandidats !== cleCandidats) {
    setPrevCleCandidats(cleCandidats)
    setMasques(new Set())
  }

  const premier = candidats[0]
  if (!premier) return null

  const n = Math.max(3, Math.min(nbDomaines, premier.priorityDetails.length || nbDomaines))
  const modeLarge = n > 5
  const viewBox = modeLarge ? '0 0 520 440' : '0 0 320 280'
  const cx = modeLarge ? 260 : 160
  const cy = modeLarge ? 220 : 142
  const rayonMax = modeLarge ? 132 : 88
  const rayonLabels = modeLarge ? 150 : 128
  const fontSize = modeLarge ? 9 : 10

  const detailsRef = premier.priorityDetails.slice(0, n)
  const labels = detailsRef.map(
    (d) => PROGRAM_CATEGORIES_BY_ID[d.categoryId]?.shortLabel ?? d.categoryId,
  )

  const candidatsVisiblesAvecIndex = candidats
    .map((cand, idx) => ({ cand, idx }))
    .filter(({ cand }) => !masques.has(cand.candidateId))

  const horsRepere = candidatsVisiblesAvecIndex.some(({ cand }) =>
    cand.priorityDetails.slice(0, n).some((d) => d.score < 0 || d.score > 100),
  )

  const basculerCandidat = (id: CandidateId) => {
    setMasques((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const nomsVisibles = candidatsVisiblesAvecIndex.map(({ cand }) => cand.lastName).join(', ')
  const desc =
    candidatsVisiblesAvecIndex.length === 0
      ? `Radar sur ${n} priorités : aucun candidat sélectionné.`
      : `Radar sur vos ${n} premières priorités (${nomsVisibles}) : ` +
        labels
          .map((l, i) => {
            const scores = candidatsVisiblesAvecIndex
              .map(({ cand }) => {
                const s = cand.priorityDetails[i]?.score ?? 0
                return `${cand.lastName} ${formatNumber(s, 0)}`
              })
              .join(', ')
            return `${l} (${scores})`
          })
          .join(' ; ')

  return (
    <div className="flex flex-col items-center">
      <svg
        viewBox={viewBox}
        role="img"
        aria-labelledby={`${titleId} ${descId}`}
        className={modeLarge ? 'h-auto w-full max-w-[520px]' : 'h-auto w-full max-w-[320px]'}
      >
        <title id={titleId}>
          {`Radar de vos ${n} premières priorités (${candidatsVisiblesAvecIndex.length} candidat${candidatsVisiblesAvecIndex.length > 1 ? 's' : ''} affiché${candidatsVisiblesAvecIndex.length > 1 ? 's' : ''})`}
        </title>
        <desc id={descId}>{desc}</desc>

        {/* Graduations polygonales à N sommets */}
        {GRADUATIONS.map((g) => (
          <polygon
            key={g}
            points={polygonPoints(
              Array.from({ length: n }, () => g),
              cx,
              cy,
              rayonMax,
            )}
            fill="none"
            stroke="var(--color-line)"
            strokeWidth={g === 100 ? 1.2 : 0.8}
          />
        ))}

        {/* Axes radiaux et libellés */}
        {labels.map((label, i) => {
          const ext = coordinates(i, n, 100, cx, cy, rayonMax)
          const posLabel = coordinates(i, n, (rayonLabels / rayonMax) * 100, cx, cy, rayonMax)
          const textAnchor = modeLarge
            ? Math.abs(posLabel.cos) < 0.15
              ? 'middle'
              : posLabel.cos > 0
                ? 'start'
                : 'end'
            : Math.abs(posLabel.x - cx) < 8
              ? 'middle'
              : posLabel.x > cx
                ? 'start'
                : 'end'
          const decalageY = modeLarge
            ? posLabel.sin < -0.5
              ? -2
              : posLabel.sin > 0.5
                ? 7
                : 3
            : 4

          return (
            <g key={label}>
              <line
                x1={cx}
                y1={cy}
                x2={ext.x}
                y2={ext.y}
                stroke="var(--color-line)"
                strokeWidth={0.8}
              />
              <text
                x={posLabel.x}
                y={posLabel.y + decalageY}
                textAnchor={textAnchor}
                fontSize={fontSize}
                fontWeight={600}
                fill="var(--color-ink)"
              >
                {label}
              </text>
            </g>
          )
        })}

        {/* Polygones tracés en ordre inverse pour garder #1 au-dessus */}
        {[...candidatsVisiblesAvecIndex].reverse().map(({ cand, idx }) => {
          const scores = cand.priorityDetails.slice(0, n).map((d) => d.score)
          const dash = TIRETS_PAR_INDEX[idx] ?? '4 4'
          const estPremier = idx === 0
          return (
            <polygon
              key={cand.candidateId}
              points={polygonPoints(scores, cx, cy, rayonMax)}
              fill={cand.colorVar}
              fillOpacity={estPremier ? '0.22' : '0.08'}
              stroke={cand.colorVar}
              strokeWidth={estPremier ? '2.5' : '1.8'}
              strokeDasharray={dash || undefined}
            />
          )
        })}
      </svg>

      {/* Légende interactive accessible */}
      <div
        role="group"
        aria-label="Afficher ou masquer des candidats sur le radar"
        className="mt-2 flex flex-wrap items-center justify-center gap-1.5 text-xs"
      >
        {candidats.map((cand, idx) => {
          const estVisible = !masques.has(cand.candidateId)
          const dash = TIRETS_PAR_INDEX[idx] ?? '4 4'
          return (
            <button
              key={cand.candidateId}
              type="button"
              aria-pressed={estVisible}
              onClick={() => basculerCandidat(cand.candidateId)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2 py-1 text-xs font-semibold transition-colors ${
                estVisible
                  ? 'border-line bg-surface-alt text-ink hover:border-brand/60'
                  : 'border-line/60 bg-surface text-ink-soft opacity-55 hover:opacity-85'
              }`}
            >
              <svg aria-hidden="true" width="20" height="6" viewBox="0 0 20 6">
                <line
                  x1="0"
                  y1="3"
                  x2="20"
                  y2="3"
                  stroke={cand.colorVar}
                  strokeWidth="2.5"
                  strokeDasharray={dash || undefined}
                />
              </svg>
              <span className="nombre">#{cand.rank}</span>
              <span>{cand.lastName}</span>
            </button>
          )
        })}
        {masques.size > 0 && (
          <button
            type="button"
            onClick={() => setMasques(new Set())}
            className="rounded-lg border border-brand/40 bg-brand-soft/60 px-2 py-1 text-xs font-semibold text-brand hover:bg-brand-soft"
          >
            Tout réafficher
          </button>
        )}
      </div>

      {horsRepere && (
        <p className="mt-1 text-center text-[10px] text-attention">
          Tracé borné visuellement à [0, 100] ; les notes exactes hors repère figurent dans la matrice.
        </p>
      )}
    </div>
  )
}
