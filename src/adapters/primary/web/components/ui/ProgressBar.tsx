import type { HTMLAttributes } from 'react'

export interface ProgressBarSegment {
  /** Largeur en pourcentage de la piste complète (0 à 100). */
  fillWidthPct: number
  /** Classe utilitaire de remplissage, par exemple `fill-brand`. */
  fillClass: string
}

interface ProgressBarProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  segments: readonly ProgressBarSegment[]
  heightClass?: string
}

/**
 * Piste de progression décorative en SVG : les largeurs sont portées par les attributs
 * `x`/`width` (jamais par un attribut `style`), ce qui reste compatible avec une CSP
 * `style-src 'self'` et avec le pré-rendu statique.
 */
export function ProgressBar({
  segments,
  heightClass = 'h-2.5',
  className = '',
  ...rest
}: ProgressBarProps) {
  const widths = segments.map((segment) => Math.max(0, Math.min(100, segment.fillWidthPct)))
  const rects = segments.map((segment, index) => ({
    key: index,
    x: Math.min(100, widths.slice(0, index).reduce((sum, width) => sum + width, 0)),
    width: widths[index] ?? 0,
    fillClass: segment.fillClass,
  }))

  return (
    <div
      className={`w-full overflow-hidden rounded-full bg-neutre-soft ${heightClass} ${className}`.trim()}
      {...rest}
    >
      <svg
        aria-hidden="true"
        className="block h-full w-full"
        viewBox="0 0 100 1"
        preserveAspectRatio="none"
      >
        {rects.map((rect) => (
          <rect
            key={rect.key}
            x={rect.x}
            y={0}
            width={rect.width}
            height={1}
            className={rect.fillClass}
          />
        ))}
      </svg>
    </div>
  )
}
