import balivernologieLogoUrl from '../../../../../assets/balivernologie-logo.png'
import type {
  CandidateReportCard,
  ReportCardPoint,
} from '../../../../../domain/programs/reportCard'
import {
  candidateRoleLabel,
  CONCOURS_FILIERE_FOND,
  CONCOURS_FILIERE_FORME,
  CONCOURS_METHOD_FORME,
  CONCOURS_SESSION,
  CONCOURS_TITLE,
  concoursMethodFond,
  formatRankOrdinal,
  REPORT_CARD_VISA,
} from '../../../../../domain/programs/reportCardLabels'
import type { ProgramCategoryId } from '../../../../../domain/programs/types'
import { formatNumber, type DegreeGrade } from '../../formatting/format'
import { seriesBackgroundClass } from '../../formatting/seriesColors'
import { GradeStamp } from '../ranking/GradeStamp'
import { PassStamp } from './PassStamp'
import { Congratulations, gradeLabel, RedScore } from './reportCardElements'

export interface PrintableReportCardProps {
  fondReportCard: CandidateReportCard
  formeReportCard: CandidateReportCard
  totalCandidates: number
  axesCountByCategory: Readonly<Record<ProgramCategoryId, number>>
  className?: string
}

function mentionColorClass(color: DegreeGrade['color']): string {
  if (color === 'vert') return 'text-mention-vert'
  if (color === 'orange') return 'text-mention-orange'
  return 'text-mention-rouge'
}

function PrintPointsColumn({
  symbol,
  title,
  points,
  positive,
}: {
  symbol: '+' | '−'
  title: string
  points: readonly ReportCardPoint[]
  positive: boolean
}) {
  const colorClass = positive ? 'text-mention-vert' : 'text-mention-rouge'
  return (
    <div className="min-w-0">
      <p className={`text-[7.5pt] font-extrabold uppercase tracking-wide ${colorClass}`}>
        <span aria-hidden="true" className="mr-1">
          {symbol}
        </span>
        {title}
      </p>
      {points.length === 0 ? (
        <p className="mt-0.5 text-[7.5pt] italic text-ink-soft">
          {positive ? 'Aucun élément favorable identifié.' : 'Aucun élément défavorable identifié.'}
        </p>
      ) : (
        <ul className="mt-0.5 space-y-1">
          {points.map((p, i) => (
            <li key={`${i}-${p.title}`} className="text-[7.5pt] leading-[1.28] text-ink">
              <span className="font-bold">{p.title}</span>
              {p.detail && <span className="block text-ink-soft">{p.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function PrintableBulletinSheet({
  bulletin,
  voletNumber,
  totalCandidates,
  axesCountByCategory,
}: {
  bulletin: CandidateReportCard
  voletNumber: 1 | 2
  totalCandidates: number
  axesCountByCategory: Readonly<Record<ProgramCategoryId, number>>
}) {
  const isFond = voletNumber === 1
  const filiereLabel = isFond ? CONCOURS_FILIERE_FOND : CONCOURS_FILIERE_FORME
  const methodologySubtitle = isFond
    ? concoursMethodFond(bulletin.domains.length)
    : CONCOURS_METHOD_FORME
  const roleLabel = candidateRoleLabel(bulletin.candidateId)
  const rankOrdinal = formatRankOrdinal(bulletin.rank, bulletin.candidateId)

  return (
    <section
      aria-label={`${CONCOURS_TITLE} — ${filiereLabel}`}
      className="text-ink"
    >
      {/* 1. Bandeau supérieur 3 colonnes façon résultat de concours */}
      <div className="mb-2.5 grid grid-cols-[108px_1fr_108px] items-center gap-3">
        <div className="flex items-center justify-center">
          <img
            src={balivernologieLogoUrl}
            alt="Logo Balivernologie"
            className="h-[58px] w-[58px] shrink-0 object-contain"
          />
        </div>

        <div className="min-w-0 text-center">
          <p className="text-[7.5pt] font-bold tracking-[0.2em] text-[#475569]">
            {CONCOURS_SESSION}
          </p>
          <h2 className="mt-0.5 text-[14.5pt] font-extrabold leading-tight tracking-tight text-[#1e3a5f]">
            {CONCOURS_TITLE}
          </h2>
          <p className="mt-0.5 text-[8pt] font-bold tracking-[0.06em] text-ink">
            {filiereLabel}
          </p>
          <p className="mt-0.5 text-[7.5pt] italic text-[#475569]">{methodologySubtitle}</p>
        </div>

        <div className="flex flex-col items-end pt-1 text-right">
          <span className="nombre inline-block whitespace-nowrap rounded-md border border-[#b8c7d9] bg-[#eef3f8] px-2.5 py-1 text-[8.5pt] font-extrabold text-[#1e3a5f]">
            Volet {voletNumber} / 2
          </span>
          <span className="mt-1 whitespace-nowrap text-[7pt] font-medium text-[#64748b]">Relevé de notes</span>
        </div>
      </div>

      {/* Double filet signature Balivernologie */}
      <div className="mb-2.5 border-t-[1.5pt] border-[#1e3a5f] pt-[1.5pt]">
        <div className="border-t-[0.6pt] border-[#7fb0f0]" />
      </div>

      {/* 2. Fiche Candidat & Moyenne générale (aérée, Libellé : Valeur) */}
      <div className="print-keep-together mb-3 grid grid-cols-[1fr_auto] items-center gap-4 px-0.5 py-1">
        <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-1 text-[8.5pt]">
          <dt className="font-bold text-[#475569]">{roleLabel} :</dt>
          <dd className="flex items-center gap-2">
            <span
              aria-hidden="true"
              className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${seriesBackgroundClass(bulletin.candidateId)}`}
            />
            <h3 className="text-[11.5pt] font-extrabold leading-tight text-ink">
              {bulletin.name}
            </h3>
          </dd>

          <dt className="font-bold text-[#475569]">Formation :</dt>
          <dd className="text-ink-soft">{bulletin.party}</dd>

          <dt className="font-bold text-[#475569]">Classement :</dt>
          <dd className="nombre font-semibold text-ink">
            {rankOrdinal} sur {totalCandidates}
          </dd>

          <dt className="font-bold text-[#475569]">Mention :</dt>
          <dd className={`font-extrabold ${mentionColorClass(bulletin.notice.color)}`}>
            {gradeLabel(bulletin.notice)}
          </dd>
        </dl>

        <div className="flex items-center gap-3.5">
          <GradeStamp scoreOutOf100={bulletin.scoreOutOf100} sizeClassName="h-16 w-16" />
          <div className="text-center">
            <div className="text-[6.8pt] font-bold uppercase tracking-wide text-[#475569]">
              Moyenne générale
            </div>
            <RedScore scoreOutOf20={bulletin.scoreOutOf20} size="print-lg" />
            <Congratulations notice={bulletin.notice} compact />
            <div className="nombre mt-0.5 text-[8pt] font-semibold text-[#475569]">
              {formatNumber(bulletin.scoreOutOf100, 1)} / 100
            </div>
          </div>
        </div>
      </div>

      {/* 3. Tableau officiel des 18 domaines */}
      <table className="print-bulletin-table table-fixed w-full border-collapse border border-[#cbd5e1] text-ink">
        <thead>
          <tr className="border-b border-[#1e3a5f] bg-[#eef3f8] text-[7.5pt] font-extrabold uppercase tracking-wide text-[#1e3a5f]">
            <th scope="col" className="w-[18%] border-r border-[#cbd5e1] px-2 py-1.5 text-left">
              Matière / Domaine
            </th>
            <th scope="col" className="w-[11%] border-r border-[#cbd5e1] px-1.5 py-1.5 text-center">
              Note
            </th>
            <th scope="col" className="w-[71%] px-2.5 py-1.5 text-left">
              Appréciation du jury et points clés
            </th>
          </tr>
        </thead>
        <tbody>
          {bulletin.domains.map((domain) => (
            <tr key={domain.id} className="border-b border-[#cbd5e1] last:border-b-0">
              <th
                scope="row"
                className="w-[18%] border-r border-[#cbd5e1] px-2 py-1.5 text-left align-top font-normal"
              >
                <div className="text-[8.5pt] font-bold leading-snug text-ink">{domain.label}</div>
                <div
                  className={`mt-0.5 text-[7.5pt] font-bold ${mentionColorClass(domain.notice.color)}`}
                >
                  {gradeLabel(domain.notice)}
                </div>
                <div className="mt-0.5 text-[7pt] text-[#64748b]">
                  {axesCountByCategory[domain.id]} axes
                </div>
              </th>
              <td className="w-[11%] border-r border-[#cbd5e1] px-1.5 py-1.5 text-center align-top">
                <RedScore scoreOutOf20={domain.scoreOutOf20} size="sm" />
                <Congratulations notice={domain.notice} compact />
                <div className="nombre mt-0.5 text-[7pt] text-[#64748b]">
                  {formatNumber(domain.scoreOutOf100, 1)}/100
                </div>
              </td>
              <td className="w-[71%] px-2.5 py-1.5 align-top">
                <p className="handwriting text-[8.8pt] leading-[1.35] text-mention-rouge">
                  {domain.reportCard}
                </p>
                <div className="mt-1.5 grid grid-cols-2 gap-x-3 border-t border-[#e2e8f0] pt-1.5">
                  <PrintPointsColumn
                    symbol="+"
                    title="Points positifs"
                    points={domain.positives}
                    positive
                  />
                  <PrintPointsColumn
                    symbol="−"
                    title="Points négatifs"
                    points={domain.negative}
                    positive={false}
                  />
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* 4. Cadre de clôture : Appréciation générale du jury et décision */}
      <div className="print-keep-together mt-3 border border-[#cbd5e1] border-l-[3pt] border-l-[#1e3a5f] bg-[#f8fafc] px-3.5 py-2.5">
        <div className="flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-[8pt] font-extrabold uppercase tracking-wide text-[#1e3a5f]">
              Appréciation générale du jury et décision
            </h3>
            <div className="handwriting mt-1.5 space-y-1.5 text-[9.3pt] leading-[1.38] text-mention-rouge">
              {bulletin.reportCard.split('\n\n').map((paragraphe, i) => (
                <p key={i}>{paragraphe}</p>
              ))}
            </div>
          </div>
          <PassStamp scoreOutOf100={bulletin.scoreOutOf100} sizeClassName="w-36" />
        </div>
        <p className="mt-2.5 border-t border-[#e2e8f0] pt-1.5 text-[7pt] text-[#64748b]">
          {REPORT_CARD_VISA}
        </p>
      </div>
    </section>
  )
}

/** Mise en page A4 dédiée à l’impression des deux bulletins d’un candidat. */
export function PrintableReportCard({
  fondReportCard,
  formeReportCard,
  totalCandidates,
  axesCountByCategory,
  className = '',
}: PrintableReportCardProps) {
  return (
    <div className={className}>
      <PrintableBulletinSheet
        bulletin={fondReportCard}
        voletNumber={1}
        totalCandidates={totalCandidates}
        axesCountByCategory={axesCountByCategory}
      />
      <div className="print-page-break">
        <PrintableBulletinSheet
          bulletin={formeReportCard}
          voletNumber={2}
          totalCandidates={totalCandidates}
          axesCountByCategory={axesCountByCategory}
        />
      </div>
    </div>
  )
}
