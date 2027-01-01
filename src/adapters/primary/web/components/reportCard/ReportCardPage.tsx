import { ArrowLeft, Download, Printer, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useAppContainer, useContentContainer } from '../../context/AppContainerContext'
import { useCallback, useMemo, useState, useSyncExternalStore } from 'react'
import { flushSync } from 'react-dom'
import { seriesBackgroundClass } from '../../formatting/seriesColors'
import type { DomainReportCard, ReportCardPoint } from '../../../../../domain/programs/reportCard'
import type { FullComparison } from '../../../../../domain/macroeconomics/comparator'
import type { EvaluationMode, ProgramCategoryId } from '../../../../../domain/programs/types'
import type { CandidateId } from '../../../../../domain/shared/types'
import { candidateUrl, programCategoryUrl, rankingUrl } from '../../../../../domain/navigation/routes'
import { SLUG_BY_CANDIDATE } from '../../../../../domain/navigation/slugs'
import { GradeStamp } from '../ranking/GradeStamp'
import { CandidateCostingDetails } from '../comparator/CandidateProfileModal'
import { InternalLink } from '../ui/InternalLink'
import { PassStamp } from './PassStamp'
import { PrintableReportCard } from './PrintableReportCard'
import { Congratulations, gradeLabel, RedScore } from './reportCardElements'

export interface ReportCardPageProps {
  comparison: FullComparison
  candidateId: CandidateId
  evaluationMode: EvaluationMode
  onChangeEvaluationMode: (m: EvaluationMode) => void
  onNavigate: (href: string) => void
  onPrint?: () => void
  onDownloadPdf?: () => void | Promise<void>
}

function PointsColumn({
  title,
  points,
  positive,
}: {
  title: string
  points: readonly ReportCardPoint[]
  positive: boolean
}) {
  const Icone = positive ? ThumbsUp : ThumbsDown
  const couleur = positive ? 'text-mention-vert' : 'text-mention-rouge'
  return (
    <div>
      <h4 className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide ${couleur}`}>
        <Icone aria-hidden="true" className="h-3.5 w-3.5" />
        {title}
      </h4>
      {points.length === 0 ? (
        <p className="mt-2 text-xs italic text-ink-soft">
          {positive
            ? 'Aucun élément favorable identifié dans les sources publiques.'
            : 'Aucun élément défavorable identifié.'}
        </p>
      ) : (
        <ul className="mt-2 list-disc space-y-2 pl-4 text-sm marker:text-ink-soft">
          {points.map((p, i) => (
            <li key={`${i}-${p.title}`} className="text-ink">
              <span className="font-semibold">{p.title}</span>
              {p.detail && <span className="block text-xs leading-relaxed text-ink-soft">{p.detail}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function DomainCard({
  domain,
  onNavigate,
}: {
  domain: DomainReportCard
  onNavigate: (href: string) => void
}) {
  const { repositories } = useAppContainer()
  const PROGRAM_CATEGORIES_BY_ID = repositories.programs.getCategoriesById()
  return (
    <section
      aria-label={`Domaine ${domain.label}`}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="border-b border-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{domain.label}</h3>
              <InternalLink
                href={programCategoryUrl(domain.id)}
                onNavigate={onNavigate}
                className="text-xs font-semibold text-brand hover:underline"
              >
                Comparer les {PROGRAM_CATEGORIES_BY_ID[domain.id].axes.length} axes →
              </InternalLink>
            </div>
            <p
              className={`text-xs font-bold ${
                domain.notice.color === 'vert'
                  ? 'text-mention-vert'
                  : domain.notice.color === 'orange'
                    ? 'text-mention-orange'
                    : 'text-mention-rouge'
              }`}
            >
              {gradeLabel(domain.notice)}
            </p>
          </div>
          <div>
            <RedScore scoreOutOf20={domain.scoreOutOf20} />
            <Congratulations notice={domain.notice} />
          </div>
        </div>

        <blockquote className="handwriting mt-3 rounded-lg border-l-4 border-mention-rouge bg-surface-alt px-4 py-3 text-sm leading-relaxed text-mention-rouge">
          {domain.reportCard}
        </blockquote>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
        <PointsColumn title="Points positifs" points={domain.positives} positive />
        <PointsColumn title="Points négatifs" points={domain.negative} positive={false} />
      </div>
    </section>
  )
}

/** Bulletin de notes de l'« Épreuve nationale de Balivernologie » pour un candidat. */
const subscribeNoop = () => () => {}
const getClientMounted = () => true
const getServerMounted = () => false

export function ReportCardPage({
  comparison,
  candidateId,
  evaluationMode,
  onChangeEvaluationMode,
  onNavigate,
  onPrint,
  onDownloadPdf,
}: ReportCardPageProps) {
  const { repositories, getCandidateReportCard, simulateComparison, exportReportCardPdf } =
    useContentContainer()
  const CANDIDATES = repositories.candidates.listCandidates()
  const CANDIDATES_SPECTRUM = repositories.candidates.listCandidatesSpectrum()
  const CATEGORIES_COUNT = repositories.programs.getCategoryMetadata().categoriesCount
  const isClient = useSyncExternalStore(subscribeNoop, getClientMounted, getServerMounted)
  const [printRequested, setPrintRequested] = useState(false)
  const [isDownloadingPdf, setIsDownloadingPdf] = useState(false)
  const printMounted = isClient || printRequested

  const bulletin = useMemo(
    () => getCandidateReportCard.execute(comparison, candidateId, evaluationMode).reportCard,
    [getCandidateReportCard, comparison, candidateId, evaluationMode],
  )
  const candidat = useMemo(
    () => CANDIDATES.find((c) => c.id === candidateId)!,
    [CANDIDATES, candidateId],
  )
  const autresCandidats = useMemo(
    () => CANDIDATES_SPECTRUM.filter((c) => c.id !== candidateId),
    [CANDIDATES_SPECTRUM, candidateId],
  )
  const axesCountByCategory = useMemo(() => {
    const byId = repositories.programs.getCategoriesById()
    const entries = (Object.keys(byId) as ProgramCategoryId[]).map(
      (id) => [id, byId[id].axes.length] as const,
    )
    return Object.fromEntries(entries) as Record<ProgramCategoryId, number>
  }, [repositories.programs])

  const computeBothReportCards = useCallback(() => {
    const fondComparison =
      comparison.scenario === 'rupture' ? comparison : simulateComparison.execute('rupture')
    const formeComparison =
      comparison.scenario === 'median' ? comparison : simulateComparison.execute('median')
    const fondReportCard =
      evaluationMode === 'fond' && comparison.scenario === 'rupture'
        ? bulletin
        : getCandidateReportCard.execute(fondComparison, candidateId, 'fond').reportCard
    const formeReportCard =
      evaluationMode === 'forme' && comparison.scenario === 'median'
        ? bulletin
        : getCandidateReportCard.execute(formeComparison, candidateId, 'forme').reportCard
    return { fondReportCard, formeReportCard }
  }, [comparison, simulateComparison, evaluationMode, bulletin, getCandidateReportCard, candidateId])

  const printable = useMemo(
    () => (printMounted ? computeBothReportCards() : null),
    [printMounted, computeBothReportCards],
  )

  const handlePrint = () => {
    if (onPrint) {
      onPrint()
      return
    }
    flushSync(() => setPrintRequested(true))
    if (typeof window !== 'undefined') window.print()
  }

  const handleDownloadPdf = async () => {
    if (isDownloadingPdf) return
    setIsDownloadingPdf(true)
    try {
      if (onDownloadPdf) {
        await onDownloadPdf()
        return
      }
      const { fondReportCard, formeReportCard } = computeBothReportCards()
      await exportReportCardPdf.execute({
        fondReportCard,
        formeReportCard,
        candidateSlug: SLUG_BY_CANDIDATE[candidateId],
        candidateColorHex: candidat.lightColor,
        totalCandidates: CANDIDATES.length,
        axesCountByCategory,
      })
    } finally {
      setIsDownloadingPdf(false)
    }
  }

  return (
    <>
      <article className="mx-auto max-w-5xl space-y-5 print:hidden">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <InternalLink
            href={rankingUrl()}
            onNavigate={onNavigate}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
          >
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            <span>Retour au classement</span>
          </InternalLink>
          <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
            <p className="text-xs text-ink-soft">
              Notation selon {evaluationMode === 'fond' ? 'l’impact sur le fond' : 'la qualité formelle et crédibilité'} · rang{' '}
              {bulletin.rank} sur {CANDIDATES.length}
            </p>
            <div
              role="group"
              aria-label="Mode de notation : Impact sur le fond ou Qualité formelle et crédibilité"
              className="inline-flex flex-wrap rounded-lg border border-line bg-surface-alt p-0.5"
            >
              {(
                [
                  { id: 'fond', label: 'Impact sur le fond' },
                  { id: 'forme', label: 'Qualité formelle et crédibilité' },
                ] as const
              ).map((opt) => {
                const actif = evaluationMode === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => onChangeEvaluationMode(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                      actif
                        ? 'bg-brand text-on-brand'
                        : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                    }`}
                  >
                    {opt.label}
                  </button>
                )
              })}
            </div>
            <button
              type="button"
              onClick={handlePrint}
              title="Imprimer les deux bulletins (Impact sur le fond et Qualité formelle et crédibilité)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
            >
              <Printer aria-hidden="true" className="h-4 w-4" />
              <span>Imprimer les bulletins</span>
            </button>
            <button
              type="button"
              onClick={() => void handleDownloadPdf()}
              disabled={isDownloadingPdf}
              title="Télécharger les deux bulletins au format PDF (Impact sur le fond et Qualité formelle et crédibilité)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft disabled:opacity-60"
            >
              <Download aria-hidden="true" className="h-4 w-4" />
              <span>{isDownloadingPdf ? 'Génération du PDF…' : 'Télécharger en PDF'}</span>
            </button>
          </div>
        </div>

      <header className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-ink-soft">
          Épreuve nationale de Balivernologie · Bulletin de notes
        </p>
        <div className="mt-3 flex flex-wrap items-start justify-between gap-5">
          <div className="min-w-0">
            <div className="flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className={`inline-block h-3.5 w-3.5 shrink-0 rounded-full ${seriesBackgroundClass(bulletin.candidateId)}`}
              />
              <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
                {bulletin.name}{' '}
                <span className="block text-sm font-semibold text-ink-soft sm:inline sm:text-base">
                  — Programme Présidentielle 2027
                </span>
              </h1>
            </div>
            <p className="mt-1 text-sm text-ink-soft">{bulletin.party}</p>
          </div>

          <div className="flex items-center gap-4 sm:gap-6">
            <GradeStamp scoreOutOf100={bulletin.scoreOutOf100} />
            <div className="text-center">
              <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                Note globale
              </div>
              <RedScore scoreOutOf20={bulletin.scoreOutOf20} large />
              <Congratulations notice={bulletin.notice} />
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-4">
          <div className="min-w-0 flex-1 basis-80">
            <h2 className="text-xs font-extrabold uppercase tracking-wide text-ink-soft">
              Appréciation générale de Balivernologie
            </h2>
            <div className="handwriting mt-2 space-y-3 text-base leading-relaxed text-mention-rouge sm:text-lg">
              {bulletin.reportCard.split('\n\n').map((paragraphe, i) => (
                <p key={i}>{paragraphe}</p>
              ))}
            </div>
          </div>
          <PassStamp scoreOutOf100={bulletin.scoreOutOf100} />
        </div>
      </header>

      <section aria-label={`Notes par domaine sur ${CATEGORIES_COUNT} thèmes`} className="space-y-4">
        <h2 className="text-lg font-extrabold text-ink">Notes par domaine ({CATEGORIES_COUNT} thèmes)</h2>
        {bulletin.domains.map((d) => (
          <DomainCard key={d.id} domain={d} onNavigate={onNavigate} />
        ))}
      </section>

      <section
        aria-label={`Chiffrage budgétaire et sources du programme de ${candidat.name}`}
        className="rounded-2xl border border-line bg-surface p-5 shadow-xs sm:p-6"
      >
        <h2 className="mb-4 border-b border-line pb-3 text-lg font-extrabold text-ink">
          Chiffrage budgétaire et sources du programme (année pleine, euros 2026)
        </h2>
        <CandidateCostingDetails candidate={candidat} headingLevel="h3" />
      </section>

      <section
        aria-label="Autres candidats à la présidentielle 2027"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <h2 className="text-sm font-bold text-ink">Comparer les autres candidats</h2>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {autresCandidats.map((c) => (
            <InternalLink
              key={c.id}
              href={candidateUrl(c.id)}
              onNavigate={onNavigate}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand sm:text-sm"
            >
              <span
                aria-hidden="true"
                className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full ${seriesBackgroundClass(c.id)}`}
              />
              <span>{c.name}</span>
            </InternalLink>
          ))}
        </div>
      </section>

      <p className="text-center text-xs text-ink-soft">
        Les notes et appréciations sont générées à partir du barème de la méthode. Elles ne constituent pas une recommandation de vote.
      </p>
    </article>

    {printable && (
      <PrintableReportCard
        className="hidden print:block"
        fondReportCard={printable.fondReportCard}
        formeReportCard={printable.formeReportCard}
        totalCandidates={CANDIDATES.length}
        axesCountByCategory={axesCountByCategory}
      />
    )}
    </>
  )
}
