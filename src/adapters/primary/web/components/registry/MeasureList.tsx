import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import type { RecordedMeasure } from '../../../../../domain/registry/registry'
import type { AsyncLoadState } from '../../hooks/useAsyncLoad'

function SourceLink({ url, label }: { url: string; label: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-2 hover:opacity-80"
    >
      <span>{label}</span>
      <ExternalLinkIcon className="h-3 w-3" />
    </a>
  )
}

function siteDisplayName(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

function MeasureRow({ measure }: { measure: RecordedMeasure }) {
  const reperes = [measure.location, measure.date].filter(Boolean).join(' · ')
  return (
    <li className="rounded-lg border border-line/70 bg-surface-alt/60 p-3 text-xs">
      <p className="font-semibold text-ink">{measure.measure}</p>
      <blockquote className="mt-1 border-l-2 border-line pl-2 italic text-ink-soft">
        « {measure.quote} »
      </blockquote>
      <p className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-ink-soft">
        <SourceLink url={measure.source} label={`Source : ${siteDisplayName(measure.source)}`} />
        {measure.otherSources.map((url) => (
          <SourceLink key={url} url={url} label={`Aussi : ${siteDisplayName(url)}`} />
        ))}
        {reperes && <span>{reperes}</span>}
      </p>
    </li>
  )
}

export function MeasureList({ state }: { state: AsyncLoadState<readonly RecordedMeasure[]> }) {
  if (state.status === 'chargement') return <p className="text-xs text-ink-soft">Chargement des mesures…</p>
  if (state.status === 'erreur') {
    return <p className="text-xs text-ink-soft">Les mesures n’ont pas pu être chargées.</p>
  }
  return (
    <ul className="space-y-2">
      {state.value.map((mesure, idx) => (
        <MeasureRow key={idx} measure={mesure} />
      ))}
    </ul>
  )
}
