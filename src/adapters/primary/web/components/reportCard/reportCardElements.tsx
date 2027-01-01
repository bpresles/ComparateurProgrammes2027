import { formatNumber, type DegreeGrade } from '../../formatting/format'

/** Libellé de mention : « Très bien » également à partir de 18/20 (les félicitations sont signalées sous la note). */
export function gradeLabel(mention: DegreeGrade): string {
  return mention.level === 'felicitations' ? 'Très bien' : mention.short
}

/** « Félicitations » écrites au stylo rouge sous la note, uniquement à partir de 18/20. */
export function Congratulations({
  notice,
  compact = false,
}: {
  notice: DegreeGrade
  compact?: boolean
}) {
  if (notice.level !== 'felicitations') return null
  return (
    <div
      className={`handwriting text-center font-semibold text-mention-rouge ${
        compact ? 'mt-0.5 text-[7.5pt] leading-tight' : 'mt-1 text-xs'
      }`}
    >
      {notice.short}
    </div>
  )
}

export type RedScoreSize = 'sm' | 'md' | 'print-lg' | 'lg'

const SCORE_TEXT_CLASS: Readonly<Record<RedScoreSize, string>> = {
  sm: 'text-xl',
  md: 'text-3xl',
  'print-lg': 'text-4xl',
  lg: 'text-6xl sm:text-7xl',
}

const SCORE_SUFFIX_CLASS: Readonly<Record<RedScoreSize, string>> = {
  sm: 'ml-0.5 text-xs',
  md: 'ml-0.5 text-lg',
  'print-lg': 'ml-1 text-xl',
  lg: 'ml-1 text-3xl sm:text-4xl',
}

export function RedScore({
  scoreOutOf20,
  large = false,
  size,
}: {
  scoreOutOf20: number
  large?: boolean
  size?: RedScoreSize
}) {
  const resolved: RedScoreSize = size ?? (large ? 'lg' : 'md')
  return (
    <div
      className={`handwriting inline-flex -rotate-3 items-baseline font-bold leading-none text-mention-rouge ${SCORE_TEXT_CLASS[resolved]}`}
      aria-label={`Note : ${formatNumber(scoreOutOf20, 1)} sur 20`}
    >
      <span className="underline decoration-2 underline-offset-4">{formatNumber(scoreOutOf20, 1)}</span>
      <span className={SCORE_SUFFIX_CLASS[resolved]}>/20</span>
    </div>
  )
}
