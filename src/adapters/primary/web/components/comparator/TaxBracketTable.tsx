import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import { scheduleBrackets, type ProgressiveTaxSchedule, type TaxBracket } from '../../../../../domain/macroeconomics/taxBrackets'
import type { CandidateId, SourceId } from '../../../../../domain/shared/types'

const nombre = (v: number) =>
  formatNumber(v, Number.isInteger(v) ? 0 : Math.min(3, String(v).split('.')[1]?.length ?? 0))

function bracketLabel({ from, to }: TaxBracket): string {
  return to === null ? `Au-delà de ${nombre(from)} €` : `De ${nombre(from)} € à ${nombre(to)} €`
}

function ScheduleTable({ title, taxBase, schedule }: { title: string; taxBase: string; schedule: ProgressiveTaxSchedule }) {
  return (
    <table className="w-full text-xs">
      <caption className="pb-1 text-left font-semibold text-ink">{title}</caption>
      <thead>
        <tr className="border-b border-line text-ink-soft">
          <th scope="col" className="py-1 text-left font-medium">{taxBase}</th>
          <th scope="col" className="py-1 text-right font-medium">Taux</th>
        </tr>
      </thead>
      <tbody>
        {scheduleBrackets(schedule).map((t) => (
          <tr key={t.from} className="border-b border-line/60">
            <td className="py-1 text-ink">{bracketLabel(t)}</td>
            <td className="nombre py-1 text-right font-semibold text-ink">{nombre(t.rate)} %</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function TableView(props: { title: string; taxBase: string; schedule: ProgressiveTaxSchedule }) {
  return (
    <div className="space-y-1.5">
      <ScheduleTable {...props} />
      <p className="text-xs text-ink-soft">{props.schedule.origin}</p>
      <SourceLink sourceId={props.schedule.sourceId} />
    </div>
  )
}

function SourceLink({ sourceId }: { sourceId: SourceId }) {
  const { repositories } = useAppContainer()
  const s = repositories.sources.getSources()[sourceId]
  return (
    <p className="text-xs text-ink-soft">
      Source : {s.author}, {s.title} ({s.date}).{' '}
      <a
        href={s.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center gap-1 font-semibold text-brand underline underline-offset-2"
      >
        <span>Lien</span>
        <ExternalLinkIcon className="h-3 w-3" />
      </a>
    </p>
  )
}

export function TaxBracketTable({ candidateId, headingLevel }: { candidateId: CandidateId; headingLevel: 'h3' | 'h4' }) {
  const { repositories } = useAppContainer()
  const schedule = repositories.candidates.getTaxSchedules()[candidateId]
  if (!schedule) return null
  const Heading = headingLevel
  return (
    <div className="space-y-3 border-t border-line pt-3">
      <Heading className="text-sm font-bold text-ink">Impôt sur le revenu et CSG à 14 tranches</Heading>
      <p className="rounded-md bg-attention-soft px-2.5 py-1.5 text-xs font-bold text-attention">{schedule.notice}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TableView title="Impôt sur le revenu" taxBase="Revenu imposable annuel par part" schedule={schedule.incomeTax} />
        <TableView title="CSG sur les salaires" taxBase="Salaire brut annuel par personne" schedule={schedule.csg} />
      </div>
      {schedule.details.map((p) => (
        <p key={p} className="text-xs leading-relaxed text-ink-soft">{p}</p>
      ))}
      <p className="text-xs leading-relaxed text-ink-soft">{schedule.previous}</p>
    </div>
  )
}
