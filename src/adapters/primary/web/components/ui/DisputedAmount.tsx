import { ExternalLinkIcon } from './ExternalLinkIcon'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatBn } from '../../formatting/format'
import type { ProgramMeasure, MeasureNotice, SourceId } from '../../../../../domain/shared/types'

const TITRES = {
  'hors-fourchette': 'Montant contesté',
  conteste: 'Montant contesté',
  'annonce-confirmee': 'Montant confirmé par une évaluation',
} as const

function SourceLinks({ refs }: { refs: readonly SourceId[] }) {
  const { repositories: referentiels } = useAppContainer()
  const SOURCES = referentiels.sources.getSources()
  return refs.map((id) => (
    <a
      key={id}
      href={SOURCES[id].url}
      target="_blank"
      rel="noreferrer"
      className="ml-1.5 inline-flex items-center gap-0.5 font-semibold text-brand hover:underline"
    >
      {SOURCES[id].author}
      <ExternalLinkIcon className="h-2.5 w-2.5" />
    </a>
  ))
}

/** Précision sourcée sur une mesure, sans effet sur la simulation. */
export function MeasureNoticeBadge({ notice: signalement }: { notice: MeasureNotice | undefined }) {
  if (!signalement) return null
  return (
    <span className="mt-1 block text-[11px] leading-snug text-ink-soft">
      <strong className="rounded bg-attention-soft px-1.5 py-0.5 font-bold text-attention">
        Précision
      </strong>{' '}
      {signalement.text}
      <SourceLinks refs={signalement.refs} />
    </span>
  )
}

/** Mention d’audit d’une mesure chiffrée : fourchette, montant retenu, explication et sources. */
export function DisputedAmount({ measure: mesure }: { measure: ProgramMeasure }) {
  const c = mesure.dispute
  if (!c) return <MeasureNoticeBadge notice={mesure.notice} />
  return (
    <span className="mt-1 block text-[11px] leading-snug text-ink-soft">
      <strong className="rounded bg-attention-soft px-1.5 py-0.5 font-bold text-attention">
        {TITRES[c.verdict]}
      </strong>{' '}
      Fourchette : {formatBn(c.low)} à {formatBn(c.high)} (confiance {c.confidence}).
      {c.credibleAmount !== undefined &&
        ` En Médian et Rupture, montant effectif retenu : ${formatBn(Math.abs(c.credibleAmount))}.`}{' '}
      {c.explanation}
      <SourceLinks refs={c.refs} />
    </span>
  )
}

/** Mentions des mesures chiffrées citées par un des 15 axes. */
export function DisputedAmounts({
  measures: mesures,
  ids,
}: {
  measures: readonly ProgramMeasure[]
  ids: readonly string[] | undefined
}) {
  const citees = mesures.filter(
    (m) => ids?.includes(m.id) && (m.dispute || m.notice),
  )
  return citees.map((m) => (
    <span key={m.id} className="mt-1.5 block">
      <span className="block text-[11px] font-semibold text-ink">
        {m.label} : {formatBn(Math.abs(m.fullYearAmount))}
      </span>
      <DisputedAmount measure={m} />
    </span>
  ))
}
