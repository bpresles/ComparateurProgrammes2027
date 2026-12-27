import { ArrowLeft, ThumbsDown, ThumbsUp } from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import { useMemo } from 'react'
import { formatNumber, type DegreeGrade } from '../../formatting/format'
import type { DomainReportCard, ReportCardPoint } from '../../../../../domain/programs/reportCard'
import type { FullComparison } from '../../../../../domain/macroeconomics/comparator'
import type { EvaluationMode } from '../../../../../domain/programs/types'
import type { CandidateId } from '../../../../../domain/shared/types'
import { candidateUrl, programCategoryUrl, rankingUrl } from '../../../../../domain/navigation/routes'
import { GradeStamp } from '../ranking/GradeStamp'
import { CandidateCostingDetails } from '../comparator/CandidateProfileModal'
import { InternalLink } from '../ui/InternalLink'
import { PassStamp } from './PassStamp'

interface Props {
  comparison: FullComparison
  candidateId: CandidateId
  evaluationMode: EvaluationMode
  onChangeEvaluationMode: (m: EvaluationMode) => void
  onNavigate: (href: string) => void
}

/** Écriture « stylo rouge de correcteur ». */
const STYLO = {
  fontFamily: '"Segoe Script", "Bradley Hand", "Comic Sans MS", "Brush Script MT", cursive',
} as const

/** Libellé de mention : « Très bien » également à partir de 18/20 (les félicitations sont signalées sous la note). */
function gradeLabel(mention: DegreeGrade): string {
  return mention.level === 'felicitations' ? 'Très bien' : mention.short
}

/** « Félicitations » écrites au stylo rouge sous la note, uniquement à partir de 18/20. */
function Congratulations({ notice: mention }: { notice: DegreeGrade }) {
  if (mention.level !== 'felicitations') return null
  return (
    <div style={STYLO} className="mt-1 text-center text-xs font-semibold text-mention-rouge">
      {mention.short}
    </div>
  )
}

function RedScore({ scoreOutOf20: noteSur20, large: grande = false }: { scoreOutOf20: number; large?: boolean }) {
  return (
    <div
      style={STYLO}
      className={`inline-flex -rotate-3 items-baseline font-bold leading-none text-mention-rouge ${
        grande ? 'text-6xl sm:text-7xl' : 'text-3xl'
      }`}
      aria-label={`Note : ${formatNumber(noteSur20, 1)} sur 20`}
    >
      <span className="underline decoration-2 underline-offset-4">{formatNumber(noteSur20, 1)}</span>
      <span className={grande ? 'ml-1 text-3xl sm:text-4xl' : 'ml-0.5 text-lg'}>/20</span>
    </div>
  )
}

function PointsColumn({
  title: titre,
  points,
  positive: positif,
}: {
  title: string
  points: readonly ReportCardPoint[]
  positive: boolean
}) {
  const Icone = positif ? ThumbsUp : ThumbsDown
  const couleur = positif ? 'text-mention-vert' : 'text-mention-rouge'
  return (
    <div>
      <h4 className={`flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wide ${couleur}`}>
        <Icone aria-hidden="true" className="h-3.5 w-3.5" />
        {titre}
      </h4>
      {points.length === 0 ? (
        <p className="mt-2 text-xs italic text-ink-soft">
          {positif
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
  domain: domaine,
  onNavigate: onNaviguer,
}: {
  domain: DomainReportCard
  onNavigate: (href: string) => void
}) {
  const { repositories: referentiels } = useAppContainer()
  const PROGRAM_CATEGORIES_BY_ID = referentiels.programs.getCategoriesById()
  return (
    <section
      aria-label={`Domaine ${domaine.label}`}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="border-b border-line pb-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2.5">
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{domaine.label}</h3>
              <InternalLink
                href={programCategoryUrl(domaine.id)}
                onNavigate={onNaviguer}
                className="text-xs font-semibold text-brand hover:underline"
              >
                Comparer les {PROGRAM_CATEGORIES_BY_ID[domaine.id].axes.length} axes →
              </InternalLink>
            </div>
            <p
              className={`text-xs font-bold ${
                domaine.notice.color === 'vert'
                  ? 'text-mention-vert'
                  : domaine.notice.color === 'orange'
                    ? 'text-mention-orange'
                    : 'text-mention-rouge'
              }`}
            >
              {gradeLabel(domaine.notice)}
            </p>
          </div>
          <div>
            <RedScore scoreOutOf20={domaine.scoreOutOf20} />
            <Congratulations notice={domaine.notice} />
          </div>
        </div>

        <blockquote
          style={STYLO}
          className="mt-3 rounded-lg border-l-4 border-mention-rouge bg-surface-alt px-4 py-3 text-sm leading-relaxed text-mention-rouge"
        >
          {domaine.reportCard}
        </blockquote>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-5 md:grid-cols-2">
        <PointsColumn title="Points positifs" points={domaine.positives} positive />
        <PointsColumn title="Points négatifs" points={domaine.negative} positive={false} />
      </div>
    </section>
  )
}

/** Bulletin de notes de l'« Épreuve nationale de Balivernologie » pour un candidat. */
export function ReportCardPage({
  comparison: comparaison,
  candidateId: candidatId,
  evaluationMode: modeEvaluation,
  onChangeEvaluationMode: onChangerModeEvaluation,
  onNavigate: onNaviguer,
}: Props) {
  const { repositories: referentiels, getCandidateReportCard: consulterBulletinCandidat } = useAppContainer()
  const CANDIDATES = referentiels.candidates.listCandidates()
  const CANDIDATES_SPECTRUM = referentiels.candidates.listCandidatesSpectrum()
  const CATEGORIES_COUNT = referentiels.programs.getCategoryMetadata().categoriesCount

  const bulletin = useMemo(
    () => consulterBulletinCandidat.execute(comparaison, candidatId, modeEvaluation).reportCard,
    [consulterBulletinCandidat, comparaison, candidatId, modeEvaluation],
  )
  const candidat = useMemo(
    () => CANDIDATES.find((c) => c.id === candidatId)!,
    [CANDIDATES, candidatId],
  )
  const autresCandidats = useMemo(
    () => CANDIDATES_SPECTRUM.filter((c) => c.id !== candidatId),
    [CANDIDATES_SPECTRUM, candidatId],
  )

  return (
    <article className="mx-auto max-w-5xl space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <InternalLink
          href={rankingUrl()}
          onNavigate={onNaviguer}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface px-3.5 py-2 text-sm font-semibold text-ink transition-colors hover:bg-neutre-soft"
        >
          <ArrowLeft aria-hidden="true" className="h-4 w-4" />
          <span>Retour au classement</span>
        </InternalLink>
        <div className="flex flex-wrap items-center justify-end gap-x-4 gap-y-2">
          <p className="text-xs text-ink-soft">
            Notation selon {modeEvaluation === 'fond' ? 'l’impact sur le fond' : 'la qualité formelle'} · classé{' '}
            {bulletin.rank}
            {bulletin.rank === 1 ? 'er' : 'e'} sur {CANDIDATES.length}
          </p>
          <div
            role="group"
            aria-label="Mode de notation : Impact sur le fond ou Qualité formelle"
            className="inline-flex flex-wrap rounded-lg border border-line bg-surface-alt p-0.5"
          >
            {(
              [
                { id: 'fond', label: 'Impact sur le fond' },
                { id: 'forme', label: 'Qualité formelle' },
              ] as const
            ).map((opt) => {
              const actif = modeEvaluation === opt.id
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={actif}
                  onClick={() => onChangerModeEvaluation(opt.id)}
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
                className="inline-block h-3.5 w-3.5 shrink-0 rounded-full"
                style={{ backgroundColor: bulletin.colorVar }}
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
            <p style={STYLO} className="mt-2 text-base leading-relaxed text-mention-rouge sm:text-lg">
              {bulletin.reportCard}
            </p>
          </div>
          <PassStamp scoreOutOf100={bulletin.scoreOutOf100} />
        </div>
      </header>

      <section aria-label={`Notes par domaine sur ${CATEGORIES_COUNT} thèmes`} className="space-y-4">
        <h2 className="text-lg font-extrabold text-ink">Notes par domaine ({CATEGORIES_COUNT} thèmes)</h2>
        {bulletin.domains.map((d) => (
          <DomainCard key={d.id} domain={d} onNavigate={onNaviguer} />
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
              onNavigate={onNaviguer}
              className="inline-flex items-center gap-2 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand hover:bg-brand-soft hover:text-brand sm:text-sm"
            >
              <span
                aria-hidden="true"
                className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                style={{ backgroundColor: c.colorVar }}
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
  )
}
