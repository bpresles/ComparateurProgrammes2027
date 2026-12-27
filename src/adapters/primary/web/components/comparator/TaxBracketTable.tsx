import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { useAppContainer } from '../../context/AppContainerContext'
import { scheduleBrackets, type ProgressiveTaxSchedule, type TaxBracket } from '../../../../../domain/macroeconomics/taxBrackets'
import type { CandidateId, SourceId } from '../../../../../domain/shared/types'

const nombre = (v: number) => v.toLocaleString('fr-FR')

function bracketLabel({ from: de, a }: TaxBracket): string {
  return a === null ? `Au-delà de ${nombre(de)} €` : `De ${nombre(de)} € à ${nombre(a)} €`
}

function ScheduleTable({ title: titre, taxBase: assiette, schedule: bareme }: { title: string; taxBase: string; schedule: ProgressiveTaxSchedule }) {
  return (
    <table className="w-full text-xs">
      <caption className="pb-1 text-left font-semibold text-ink">{titre}</caption>
      <thead>
        <tr className="border-b border-line text-ink-soft">
          <th scope="col" className="py-1 text-left font-medium">{assiette}</th>
          <th scope="col" className="py-1 text-right font-medium">Taux</th>
        </tr>
      </thead>
      <tbody>
        {scheduleBrackets(bareme).map((t) => (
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
  const { repositories: referentiels } = useAppContainer()
  const s = referentiels.sources.getSources()[sourceId]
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

export function TaxBracketTable({ candidateId: candidatId, headingLevel: niveauTitre }: { candidateId: CandidateId; headingLevel: 'h3' | 'h4' }) {
  const { repositories: referentiels } = useAppContainer()
  const bareme = referentiels.candidates.getTaxSchedules()[candidatId]
  if (!bareme) return null
  const Titre = niveauTitre
  return (
    <div className="space-y-3 border-t border-line pt-3">
      <Titre className="text-sm font-bold text-ink">Impôt sur le revenu et CSG à 14 tranches</Titre>
      <p className="rounded-md bg-attention-soft px-2.5 py-1.5 text-xs font-bold text-attention">{bareme.notice}</p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <TableView title="Impôt sur le revenu" taxBase="Revenu imposable annuel par part" schedule={bareme.incomeTax} />
        <TableView title="CSG sur les salaires" taxBase="Salaire brut annuel par personne" schedule={bareme.csg} />
      </div>
      {bareme.details.map((p) => (
        <p key={p} className="text-xs leading-relaxed text-ink-soft">{p}</p>
      ))}
      <p className="text-xs leading-relaxed text-ink-soft">{bareme.previous}</p>
    </div>
  )
}
