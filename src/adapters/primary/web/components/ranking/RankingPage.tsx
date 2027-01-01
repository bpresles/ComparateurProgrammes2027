import { useMemo, useState } from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Columns3,
  HeartPulse,
  Info,
  Landmark,
  LineChart,
  Scale,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useContentContainer } from '../../context/AppContainerContext'
import { formatNumber, formatPts, scoreBarWidth } from '../../formatting/format'
import { seriesBackgroundClass, seriesFillClass } from '../../formatting/seriesColors'
import {
  DEFAULT_MACRO_WEIGHT_PROFILE,
  MACRO_WEIGHT_PROFILES,
  RANKING_CRITERIA,
  RANKING_HORIZONS,
  type MacroWeightProfileId,
  type RankingCriterion,
  type ElementaryCriterion,
  type RankingHorizon,
  type RankingRow,
} from '../../../../../domain/programs/ranking'
import type {
  RankingDomain,
  EconomyRankingSubView,
} from '../../../../../domain/programs/domainRanking'
import type { FullComparison } from '../../../../../domain/macroeconomics/comparator'
import type { MacroSensitivityRow } from '../../../../../domain/macroeconomics/sensitivity'
import type { EvaluationMode } from '../../../../../domain/programs/types'
import type { CandidateId } from '../../../../../domain/shared/types'
import {
  candidateUrl,
  programCategoryUrl,
  rankingUrl,
  domainRankingUrl,
  macroRankingUrl,
  comparatorUrl,
  methodologyUrl,
} from '../../../../../domain/navigation/routes'
import { InternalLink } from '../ui/InternalLink'
import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { OutOfBoundsLabel } from '../ui/OutOfBoundsLabel'
import { PROGRAM_CATEGORY_ICONS } from '../programCategoryIcons'
import { GradeBadge, GradeStamp } from './GradeStamp'
import { ProgressBar } from '../ui/ProgressBar'

export interface RankingPageProps {
  comparison: FullComparison
  domain: RankingDomain
  criterion: EconomyRankingSubView
  horizon: RankingHorizon
  onChangeHorizon: (h: RankingHorizon) => void
  evaluationMode: EvaluationMode
  onChangeEvaluationMode: (m: EvaluationMode) => void
  onOpenProfile: (id: CandidateId) => void
  onNavigate: (href: string) => void
}

const ICONES_CRITERES_MACRO = {
  global: Award,
  growth: TrendingUp,
  unemployment: Users,
  deficit: Wallet,
  debt: Landmark,
  gini: Scale,
  poverty: HeartPulse,
  purchasingPower: TrendingUp,
} as const

const CRITERES_MACRO_DETAIL: readonly {
  id: ElementaryCriterion
  label: string
  format: (v: number) => string
}[] = [
  { id: 'growth', label: 'Croissance', format: (v) => `${formatNumber(v, 2, true)}\u00A0%/an` },
  { id: 'unemployment', label: 'Chômage BIT', format: (v) => `${formatNumber(v, 1)}\u00A0%` },
  { id: 'deficit', label: 'Déficit public', format: (v) => `${formatNumber(v, 1)}\u00A0%` },
  { id: 'debt', label: 'Dette publique', format: (v) => `${formatNumber(v, 1)}\u00A0%` },
  { id: 'gini', label: 'Gini', format: (v) => formatNumber(v, 3) },
  { id: 'poverty', label: 'Pauvreté relative', format: (v) => `${formatNumber(v, 1)}\u00A0%` },
  { id: 'purchasingPower', label: 'Pouvoir d’achat', format: (v) => `${formatNumber(v, 1)}\u00A0base 100` },
]

function formatRank(rang: number): string {
  return rang === 1 ? '1er' : `${rang}e`
}

function formatMacroValue(critere: RankingCriterion, valeur: number): string {
  switch (critere) {
    case 'global':
      return `${formatNumber(valeur, 0)}\u00A0/\u00A0100`
    case 'growth':
      return `${formatNumber(valeur, 2, true)}\u00A0%/an`
    case 'unemployment':
    case 'deficit':
    case 'debt':
    case 'poverty':
      return `${formatNumber(valeur, 1)}\u00A0%`
    case 'gini':
      return formatNumber(valeur, 3)
    case 'purchasingPower':
      return `${formatNumber(valeur, 1)}\u00A0base 100`
  }
}

function formatMacroGap(critere: RankingCriterion, ecart: number): string {
  if (critere === 'global') {
    return `${formatPts(ecart, 0, true)} vs sans réforme`
  }
  if (critere === 'growth') {
    return `${formatPts(ecart, 2, true)}/an vs sans réforme`
  }
  if (critere === 'gini') {
    return `${formatNumber(ecart, 3, true)} vs sans réforme`
  }
  if (critere === 'purchasingPower') {
    return `${formatPts(ecart, 1, true)} d’indice vs sans réforme`
  }
  return `${formatPts(ecart, 1, true)} vs sans réforme`
}

function RankBadge({ rank }: { rank: number }) {
  return (
    <span
      className={`nombre mt-0.5 inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-lg text-base font-extrabold ${
        rank === 1 ? 'bg-brand text-on-brand' : 'border border-line bg-surface-alt text-ink'
      }`}
      aria-label={`Rang ${formatRank(rank)}`}
    >
      {formatRank(rank)}
    </span>
  )
}

/** Valeur d’un critère et, au classement global, sa sous-note. */
function CriterionTile({
  label,
  value,
  subScore,
  active,
}: {
  label: string
  value: string
  subScore: number | null
  active: boolean
}) {
  return (
    <div
      className={`rounded-lg border px-2.5 py-2 ${
        active ? 'border-brand bg-brand-soft/60' : 'border-line/70 bg-surface-alt/60'
      }`}
    >
      <div className="text-[11px] font-semibold text-ink-soft">{label}</div>
      <div className="mt-0.5 flex items-baseline justify-between gap-1">
        <span className="nombre text-sm font-bold text-ink">{value}</span>
        {subScore !== null && (
          <span className="nombre text-[11px] font-semibold text-ink-soft">
            {formatNumber(subScore, 0)}/100
          </span>
        )}
      </div>
      {subScore !== null && <OutOfBoundsLabel note={subScore} />}
    </div>
  )
}

function MacroRowCard({
  row,
  criterion,
  metricsDetail,
  sensitivityRow,
  onOpenProfile,
  onNavigate,
}: {
  row: RankingRow
  criterion: RankingCriterion
  metricsDetail: Record<ElementaryCriterion, string>
  sensitivityRow?: MacroSensitivityRow
  onOpenProfile: (id: CandidateId) => void
  onNavigate: (href: string) => void
}) {
  const estRef = row.isBaseline
  const largeurBarre = scoreBarWidth(row.visualScore)

  return (
    <li
      className={`rounded-xl border p-4 transition-colors sm:p-5 ${
        estRef
          ? 'border-dashed border-line bg-surface-alt/75'
          : 'border-line bg-surface shadow-xs'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          {estRef ? (
            <span className="mt-0.5 inline-flex h-10 shrink-0 items-center justify-center rounded-lg border border-dashed border-line bg-surface px-2.5 text-xs font-bold uppercase tracking-wide text-ink-soft">
              Repère
            </span>
          ) : (
            <RankBadge rank={row.rank!} />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                aria-hidden="true"
                className={`inline-block h-3 w-3 shrink-0 rounded-full ${seriesBackgroundClass(row.id)}`}
              />
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{row.name}</h3>
              {!estRef && (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenProfile(row.id as CandidateId)}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    <span>Fiche chiffrée</span>
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </button>
                  <InternalLink
                    href={candidateUrl(row.id as CandidateId)}
                    onNavigate={onNavigate}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    <span>Appréciation</span>
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </InternalLink>
                  {sensitivityRow?.closeToPrevious && (
                    <span
                      className="inline-flex items-center rounded-full bg-neutre-soft px-2 py-0.5 text-[11px] font-semibold text-ink-soft"
                      title={`Groupe d’incertitude #${sensitivityRow.uncertaintyGroup} : écart faible ou plages paramétriques chevauchantes avec le rang précédent`}
                    >
                      Écart dans la marge d’incertitude (groupe {sensitivityRow.uncertaintyGroup})
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ink-soft">{row.party}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 text-right">
          {criterion === 'global' && <GradeStamp scoreOutOf100={row.primaryValue} />}
          <div>
            {criterion === 'global' ? (
              <>
                <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                  {formatNumber(row.primaryValue / 5, 1)}&nbsp;/&nbsp;20
                </div>
                <div className="nombre mt-0.5 text-xs font-semibold text-ink-soft">
                  {formatNumber(row.primaryValue, 1)}&nbsp;/&nbsp;100
                </div>
              </>
            ) : (
              <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                {formatMacroValue(criterion, row.primaryValue)}
              </div>
            )}
            {criterion === 'global' && sensitivityRow && (
              <div className="nombre mt-0.5 text-[11px] font-medium text-ink-soft">
                Fourchette de sensibilité : {formatNumber(sensitivityRow.parametricMin, 1)} –{' '}
                {formatNumber(sensitivityRow.parametricMax, 1)} / 100
              </div>
            )}
            <div className="mt-1 text-xs font-medium text-ink-soft">
              {estRef ? (
                <span>Trajectoire de référence</span>
              ) : (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 font-semibold ${
                    row.betterThanBaseline === true
                      ? 'bg-info-soft text-info'
                      : row.betterThanBaseline === false
                        ? 'bg-attention-soft text-attention'
                        : 'bg-neutre-soft text-ink-soft'
                  }`}
                >
                  {formatMacroGap(criterion, row.baselineGap)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <ProgressBar
        className="mt-3.5"
        aria-hidden="true"
        segments={[
          {
            fillWidthPct: largeurBarre,
            fillClass: `${seriesFillClass(row.id)} ${estRef ? 'opacity-[0.65]' : ''}`.trim(),
          },
        ]}
      />

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
        {CRITERES_MACRO_DETAIL.map((item) => (
          <CriterionTile
            key={item.id}
            label={metricsDetail[item.id]}
            value={item.format(row.metrics[item.id])}
            subScore={criterion === 'global' ? row.subScores[item.id] : null}
            active={criterion === item.id}
          />
        ))}
      </div>
    </li>
  )
}

export function RankingPage({
  comparison,
  domain,
  criterion,
  horizon,
  onChangeHorizon,
  evaluationMode,
  onChangeEvaluationMode,
  onOpenProfile,
  onNavigate,
}: RankingPageProps) {
  const { repositories, getRanking } = useContentContainer()
  const PROGRAM_CATEGORIES = repositories.programs.listCategories()
  const PROGRAM_CATEGORIES_BY_ID = repositories.programs.getCategoriesById()
  const {
    axesPerCategoryLabel: AXES_PER_CATEGORY_LABEL,
    domainWeightLabel: DOMAIN_WEIGHT_LABEL,
    categoriesCount: CATEGORIES_COUNT,
  } = repositories.programs.getCategoryMetadata()

  const [weightProfile, setWeightProfile] = useState<MacroWeightProfileId>(
    DEFAULT_MACRO_WEIGHT_PROFILE,
  )

  const estVueMacro = domain === 'economie' && criterion !== 'programme'
  const critereMacroActif: RankingCriterion | null =
    domain === 'economie' && criterion !== 'programme' ? criterion : null
  const totalAxesGlobal = useMemo(
    () => PROGRAM_CATEGORIES.reduce((acc, cat) => acc + cat.axes.length, 0),
    [PROGRAM_CATEGORIES],
  )

  const classementGlobal = useMemo(
    () =>
      domain === 'global-domaines'
        ? getRanking.globalDomains(comparison, evaluationMode)
        : null,
    [getRanking, comparison, domain, evaluationMode],
  )

  const classementDomaine = useMemo(
    () =>
      domain !== 'global-domaines' && !estVueMacro
        ? getRanking.domain(comparison, domain, evaluationMode)
        : null,
    [getRanking, comparison, domain, estVueMacro, evaluationMode],
  )

  const classementMacro = useMemo(
    () =>
      critereMacroActif
        ? getRanking.macro(comparison, critereMacroActif, horizon, weightProfile)
        : null,
    [getRanking, comparison, critereMacroActif, horizon, weightProfile],
  )

  const sensitivity = useMemo(
    () =>
      critereMacroActif === 'global'
        ? getRanking.macroSensitivity(comparison, horizon, weightProfile)
        : null,
    [getRanking, comparison, critereMacroActif, horizon, weightProfile],
  )

  const sensitivityById = useMemo(() => {
    if (!sensitivity) return new Map<CandidateId, MacroSensitivityRow>()
    return new Map<CandidateId, MacroSensitivityRow>(sensitivity.rows.map((r) => [r.id, r]))
  }, [sensitivity])

  const titreH1 = classementMacro
    ? `Classement macro-économique 2027 : ${classementMacro.criterionMeta.label}`
    : classementDomaine
      ? `Classement des programmes 2027 : ${classementDomaine.categoryDef.label}`
      : 'Classement des programmes — Présidentielle 2027'

  return (
    <div className="space-y-5">
      {/* Barre de sélection du domaine (identique au comparateur de programmes + Global) */}
      <section
        aria-label="Choix du domaine de classement"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-ink sm:text-xl">{titreH1}</h1>
            <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
              Classement par défaut selon l’<strong className="text-ink">impact sur le fond (/100)</strong>, avec la <strong className="text-ink">qualité formelle et crédibilité (/100)</strong> affichée en parallèle et bascule dédiée. L’onglet « Économie » intègre les sept indicateurs macro-économiques et distributionnels 2026–2035, y compris dans le score Global et l’Impact sur le fond.
            </p>
          </div>

        {domain === 'economie' && (
          <p className="mt-2 rounded-lg bg-surface-alt px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Gini, pauvreté relative et pouvoir d’achat médian sont des estimations conditionnelles du module distributionnel simplifié (nowcast ERFS 2024 pour 2026), pas des mesures officielles. Leurs échelles de notation sont des conventions affichées dans le détail.
          </p>
        )}

        {estVueMacro && (
          <p className="mt-2 rounded-lg bg-surface-alt px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Les notes 0 et 100 sont des repères, pas des limites : au-delà, une note peut être négative. Une aide ciblée sur les ménages modestes peut relever la note globale même financée par la dette.{' '}
            <InternalLink href={methodologyUrl()} onNavigate={onNavigate} className="font-semibold text-brand underline">
              Voir la méthode
            </InternalLink>
          </p>
        )}

          {!estVueMacro ? (
            <div
              role="group"
              aria-label="Mode de classement : Impact sur le fond ou Qualité formelle et crédibilité"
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
          ) : (
            <div
              role="group"
              aria-label="Choisir la période de classement macro-économique"
              className="inline-flex flex-wrap rounded-lg border border-line bg-surface-alt p-0.5"
            >
              {RANKING_HORIZONS.map((h) => {
                const actif = h.id === horizon
                return (
                  <button
                    key={String(h.id)}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => onChangeHorizon(h.id)}
                    className={`nombre rounded-md px-2.5 py-1 text-xs font-semibold transition-colors sm:px-3 sm:text-sm ${
                      actif
                        ? 'bg-brand text-on-brand'
                        : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                    }`}
                  >
                    {h.shortLabel}
                  </button>
                )
              })}
            </div>
          )}
        </div>

        {/* Sélecteur de domaine (ligne 1) */}
        <nav
          aria-label="Domaine de classement"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          <InternalLink
            href={rankingUrl()}
            aria-current={domain === 'global-domaines' ? 'page' : undefined}
            onNavigate={onNavigate}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              domain === 'global-domaines'
                ? 'border-brand bg-brand text-on-brand shadow-xs'
                : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
            }`}
          >
            <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Global</span>
          </InternalLink>

          {PROGRAM_CATEGORIES.map((cat) => {
            const actif = domain === cat.id
            const Icone = PROGRAM_CATEGORY_ICONS[cat.icon]
            return (
              <InternalLink
                key={cat.id}
                href={domainRankingUrl(cat.id)}
                aria-current={actif ? 'page' : undefined}
                onNavigate={onNavigate}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                  actif
                    ? 'border-brand bg-brand text-on-brand shadow-xs'
                    : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
                }`}
              >
                <Icone aria-hidden="true" className="h-4 w-4 shrink-0" />
                <span>{cat.label}</span>
              </InternalLink>
            )
          })}
        </nav>

        {/* Deuxième ligne quand Économie est sélectionnée : Note programme + indicateurs macro-économiques */}
        {domain === 'economie' && (
          <nav
            aria-label="Sous-critères Économie et macro-économie"
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3"
          >
            <InternalLink
              href={domainRankingUrl('economie')}
              aria-current={criterion === 'programme' ? 'page' : undefined}
              onNavigate={onNavigate}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                criterion === 'programme'
                  ? 'border-brand bg-brand-soft text-brand shadow-2xs'
                  : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink'
              }`}
            >
              <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
              <span>Note programme ({AXES_PER_CATEGORY_LABEL} axes)</span>
            </InternalLink>

            <span
              aria-hidden="true"
              className="hidden h-5 w-px bg-line sm:inline-block"
            />
            <span className="text-xs font-semibold text-ink-soft">
              Indicateurs macro-économiques :
            </span>

            {RANKING_CRITERIA.map((c) => {
              const actif = c.id === criterion
              const Icone = ICONES_CRITERES_MACRO[c.id]
              return (
                <InternalLink
                  key={c.id}
                  href={macroRankingUrl(c.id)}
                  aria-current={actif ? 'page' : undefined}
                  onNavigate={onNavigate}
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                    actif
                      ? 'border-brand bg-brand-soft text-brand shadow-2xs'
                      : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink'
                  }`}
                >
                  <Icone aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>{c.label}</span>
                </InternalLink>
              )
            })}
          </nav>
        )}

        {/* Bandeau descriptif + référentiels */}
        {domain === 'global-domaines' && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">Global ({CATEGORIES_COUNT} domaines) :</strong> moyenne exacte à parts
              égales ({DOMAIN_WEIGHT_LABEL}&nbsp;% chacun) des notes objectives obtenues dans les {CATEGORIES_COUNT} catégories du
              comparateur de programmes.
            </span>
            <span className="shrink-0 font-semibold text-brand">
              Moyenne la plus élevée en premier
            </span>
          </div>
        )}

        {classementDomaine && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">{classementDomaine.categoryDef.label} :</strong>{' '}
              {classementDomaine.categoryDef.description}
            </span>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              <span className="font-semibold text-ink-soft">Référentiels :</span>
              {classementDomaine.categoryDef.institutionalFrameworks.map((refId) => {
                const s = repositories.sources.getSource(refId)
                return (
                  <a
                    key={refId}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${s.author} — ${s.title}`}
                    className="inline-flex items-center gap-0.5 rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-brand hover:bg-brand-soft"
                  >
                    <span>{(s.author.split('(')[0]?.split('/')[0] ?? '').trim()}</span>
                    <ExternalLinkIcon className="h-2.5 w-2.5" />
                  </a>
                )
              })}
            </div>
          </div>
        )}

        {classementMacro && (
          <div className="mt-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
              <span>
                <strong className="text-ink">{classementMacro.criterionMeta.label}</strong> (
                {classementMacro.horizonMeta.label}) : {classementMacro.criterionMeta.description}
              </span>
              <span className="min-w-0 font-semibold text-brand sm:shrink-0">
                {classementMacro.criterionMeta.directionText}
              </span>
            </div>

            {critereMacroActif === 'global' && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-line/70 bg-surface-alt/60 px-3.5 py-2.5 text-xs">
                <div className="space-y-0.5">
                  <span className="font-bold text-ink">Profil de pondération : </span>
                  <span className="text-ink-soft">{classementMacro.weightProfileMeta.description}</span>
                </div>
                <div
                  role="group"
                  aria-label="Profil de pondération de l’indice macroéconomique global"
                  className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-surface p-0.5"
                >
                  {MACRO_WEIGHT_PROFILES.map((profile) => {
                    const actif = profile.id === weightProfile
                    return (
                      <button
                        key={profile.id}
                        type="button"
                        aria-pressed={actif}
                        title={profile.description}
                        onClick={() => setWeightProfile(profile.id)}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                          actif
                            ? 'bg-brand text-on-brand'
                            : 'text-ink-soft hover:bg-brand-soft hover:text-brand'
                        }`}
                      >
                        {profile.shortLabel}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* Liste classée — Mode Global (moyenne des domaines) */}
      {classementGlobal && (
        <section aria-label={`Classement global sur les ${CATEGORIES_COUNT} domaines`}>
          <h2 className="sr-only">Classement global sur les {CATEGORIES_COUNT} domaines</h2>
          <ol className="space-y-3">
            {classementGlobal.rows.map((ligne, idx) => {
              const prev = idx > 0 ? classementGlobal.rows[idx - 1]! : null
              const ecartSerre =
                evaluationMode === 'fond' &&
                prev !== null &&
                prev.exactScore - ligne.exactScore < 1.5
              const documentedTotal = PROGRAM_CATEGORIES.reduce(
                (acc, cat) => acc + ligne.byCategory[cat.id].ratios.documentedAxes,
                0,
              )
              const coveragePct =
                totalAxesGlobal > 0 ? Math.round((documentedTotal / totalAxesGlobal) * 100) : 0

              return (
                <li
                  key={ligne.id}
                  className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <RankBadge rank={ligne.rank} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={`inline-block h-3 w-3 shrink-0 rounded-full ${seriesBackgroundClass(ligne.id)}`}
                          />
                          <h3 className="text-base font-extrabold text-ink sm:text-lg">
                            {ligne.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onOpenProfile(ligne.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                          >
                            <span>Fiche chiffrée</span>
                            <ArrowRight aria-hidden="true" className="h-3 w-3" />
                          </button>
                          <InternalLink
                            href={candidateUrl(ligne.id)}
                            onNavigate={onNavigate}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                          >
                            <span>Appréciation</span>
                            <ArrowRight aria-hidden="true" className="h-3 w-3" />
                          </InternalLink>
                          {evaluationMode === 'fond' && ligne.id === 'polony' && (
                            <span
                              className="inline-flex items-center rounded-full bg-attention-soft px-2 py-0.5 text-[11px] font-semibold text-attention"
                              title="Programme intégralement chiffré et bouclage budgétaire non encore publiés"
                            >
                              Périmètre partiel
                            </span>
                          )}
                          {ecartSerre && (
                            <span className="inline-flex items-center rounded-full bg-neutre-soft px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                              Écart serré (&lt; 1,5 pt)
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {ligne.party}
                          {evaluationMode === 'fond' && ` · ${coveragePct} % des axes documentés`}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 text-right">
                      <div className="flex items-center gap-3">
                        <GradeStamp scoreOutOf100={ligne.exactScore} />
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                            {evaluationMode === 'fond'
                              ? 'Impact fond'
                              : 'Qualité formelle et crédibilité'}
                          </div>
                          <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                            {formatNumber(ligne.exactScore / 5, 1)}&nbsp;/&nbsp;20
                          </div>
                          <div className="nombre mt-0.5 text-[11px] font-semibold text-ink-soft">
                            {formatNumber(ligne.exactScore, 1)}&nbsp;/&nbsp;100
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <ProgressBar
                    className="mt-3.5"
                    aria-hidden="true"
                    segments={[
                      {
                        fillWidthPct: scoreBarWidth(ligne.exactScore),
                        fillClass: seriesFillClass(ligne.id),
                      },
                    ]}
                  />

                  {/* Détail cliquable des domaines */}
                  <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                    {PROGRAM_CATEGORIES.map((cat) => {
                      const ev = ligne.byCategory[cat.id]
                      const notePrimaire =
                        evaluationMode === 'fond'
                          ? ev.substanceEvaluation.exactSum
                          : ev.formalEvaluation.exactSum
                      return (
                        <InternalLink
                          key={cat.id}
                          href={domainRankingUrl(cat.id)}
                          onNavigate={onNavigate}
                          className="@container flex items-baseline justify-between gap-1.5 rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-1.5 text-left transition-colors hover:border-brand/60 hover:bg-brand-soft/40"
                        >
                          <span className="truncate text-[11px] font-semibold text-ink-soft">
                            {cat.shortLabel}
                          </span>
                          <GradeBadge scoreOutOf100={notePrimaire} />
                          <span className="nombre shrink-0 text-xs font-bold text-ink">
                            {formatNumber(notePrimaire, 1)}
                          </span>
                        </InternalLink>
                      )
                    })}
                  </div>
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {/* Liste classée — Mode Domaine thématique (une catégorie) */}
      {classementDomaine && (
        <section aria-label={`Classement pour le domaine ${classementDomaine.categoryDef.label}`}>
          <h2 className="sr-only">
            Classement pour le domaine {classementDomaine.categoryDef.label}
          </h2>
          <ol className="space-y-3">
            {classementDomaine.rows.map((ligne, idx) => {
              const prev = idx > 0 ? classementDomaine.rows[idx - 1]! : null
              const ecartSerre =
                evaluationMode === 'fond' &&
                prev !== null &&
                prev.exactScore - ligne.exactScore < 1.5
              const nbAxesCat = PROGRAM_CATEGORIES_BY_ID[ligne.evaluation.categoryId].axes.length
              const coveragePct =
                nbAxesCat > 0
                  ? Math.round((ligne.evaluation.ratios.documentedAxes / nbAxesCat) * 100)
                  : 0

              return (
                <li
                  key={ligne.id}
                  className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex min-w-0 items-start gap-3">
                      <RankBadge rank={ligne.rank} />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            aria-hidden="true"
                            className={`inline-block h-3 w-3 shrink-0 rounded-full ${seriesBackgroundClass(ligne.id)}`}
                          />
                          <h3 className="text-base font-extrabold text-ink sm:text-lg">
                            {ligne.name}
                          </h3>
                          <InternalLink
                            href={programCategoryUrl(classementDomaine.domain)}
                            onNavigate={onNavigate}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                          >
                            <Columns3 aria-hidden="true" className="h-3 w-3" />
                            <span>Voir les {nbAxesCat} mesures</span>
                          </InternalLink>
                          <button
                            type="button"
                            onClick={() => onOpenProfile(ligne.id)}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
                          >
                            <span>Fiche chiffrée</span>
                          </button>
                          <InternalLink
                            href={candidateUrl(ligne.id)}
                            onNavigate={onNavigate}
                            className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                          >
                            <span>Appréciation</span>
                            <ArrowRight aria-hidden="true" className="h-3 w-3" />
                          </InternalLink>
                          {evaluationMode === 'fond' && ligne.id === 'polony' && (
                            <span
                              className="inline-flex items-center rounded-full bg-attention-soft px-2 py-0.5 text-[11px] font-semibold text-attention"
                              title="Programme intégralement chiffré et bouclage budgétaire non encore publiés"
                            >
                              Périmètre partiel
                            </span>
                          )}
                          {ecartSerre && (
                            <span className="inline-flex items-center rounded-full bg-neutre-soft px-2 py-0.5 text-[11px] font-semibold text-ink-soft">
                              Écart serré (&lt; 1,5 pt)
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-xs text-ink-soft">
                          {ligne.party} · {ligne.evaluation.ratios.documentedAxes}/{nbAxesCat} axes documentés
                          {evaluationMode === 'fond' && ` (${coveragePct} % des axes documentés)`}
                          {' · '}
                          {ligne.evaluation.ratios.costedAxes} chiffrés
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-3 text-right">
                      <div className="flex items-center gap-3">
                        <GradeStamp scoreOutOf100={ligne.exactScore} />
                        <div>
                          <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                            {evaluationMode === 'fond'
                              ? 'Impact fond'
                              : 'Qualité formelle et crédibilité'}
                          </div>
                          <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                            {formatNumber(ligne.exactScore / 5, 1)}&nbsp;/&nbsp;20
                          </div>
                          <div className="nombre mt-0.5 text-[11px] font-semibold text-ink-soft">
                            {formatNumber(ligne.exactScore, 1)}&nbsp;/&nbsp;100
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <ProgressBar
                    className="mt-3.5"
                    aria-hidden="true"
                    segments={[
                      {
                        fillWidthPct: scoreBarWidth(ligne.exactScore),
                        fillClass: seriesFillClass(ligne.id),
                      },
                    ]}
                  />

                  {/* Détail des dimensions de fond ou des 3 piliers formels */}
                  {evaluationMode === 'fond' ? (
                    <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-4">
                      {ligne.evaluation.substanceEvaluation.dimensions.map((dim) => (
                        <div
                          key={dim.dimensionId}
                          className="rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-2"
                        >
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="text-[11px] font-semibold text-ink-soft">
                              {dim.code} — {dim.label}
                            </span>
                            <span className="nombre shrink-0 text-xs font-bold text-ink">
                              {formatNumber(dim.score, 1)}/{dim.max}
                            </span>
                          </div>
                          <OutOfBoundsLabel note={dim.score} max={dim.max} />
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-soft">
                            {dim.inactionPenaltyApplied
                              ? 'Pénalité d’inaction (−10 %) : statu quo assumé.'
                              : dim.coverageStatus === 'non-publie' && !dim.macroDetail
                                ? 'Volet non encore publié : neutre sur le fond (50 %), sanctionné en Qualité formelle et crédibilité.'
                                : dim.empiricalAnchor}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="mt-3.5 grid grid-cols-1 gap-2 sm:grid-cols-3">
                      {ligne.evaluation.formalEvaluation.pillars.map((pilier) => (
                        <div
                          key={pilier.id}
                          className="rounded-lg border border-line/70 bg-surface-alt/50 px-2.5 py-2"
                        >
                          <div className="flex items-baseline justify-between gap-1.5">
                            <span className="text-[11px] font-semibold text-ink-soft">
                              {pilier.id} — {pilier.title}
                            </span>
                            <span className="nombre shrink-0 text-xs font-bold text-ink">
                              {formatNumber(pilier.score, 1)}/{pilier.max}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-2 text-[11px] text-ink-soft">
                            {pilier.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      )}

      {/* Liste classée — Mode Macro-économie (sous Économie, trajectoires 2026–2035) */}
      {classementMacro && critereMacroActif && (
        <section aria-label={`Résultats du classement par ${classementMacro.criterionMeta.label}`}>
          <h2 className="sr-only">
            Résultats du classement par {classementMacro.criterionMeta.label}
          </h2>
          <ol className="space-y-3">
            {classementMacro.rows.map((ligne) => (
              <MacroRowCard
                key={ligne.id}
                row={ligne}
                criterion={critereMacroActif}
                metricsDetail={classementMacro.horizonMeta.metricsDetail}
                sensitivityRow={
                  !ligne.isBaseline
                    ? sensitivityById.get(ligne.id as CandidateId)
                    : undefined
                }
                onOpenProfile={onOpenProfile}
                onNavigate={onNavigate}
              />
            ))}
          </ol>

          {sensitivity && (
            <details className="mt-4 rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5">
              <summary className="cursor-pointer text-sm font-bold text-ink hover:text-brand">
                Analyse de sensibilité (trajectoires de référence &amp; paramètres)
              </summary>
              <div className="mt-3 space-y-3 text-xs text-ink-soft">
                <p>
                  {sensitivity.baselineRanksIdentical
                    ? 'Les rangs des 7 programmes sont identiques sur les trois trajectoires de référence (optimiste, centrale et dégradée).'
                    : 'Certains rangs varient selon la trajectoire tendancielle retenue (optimiste, centrale ou dégradée).'}
                  {' '}La fourchette paramétrique couvre l’ensemble des {sensitivity.variantCount} variantes (multiplicateurs ±20 %, élasticité migratoire prudente, tirage des prêts hors APU 40–80 %, transmission revenu médian et répercussion TVA).
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-line text-ink-soft">
                        <th scope="col" className="py-1.5 pr-3 font-semibold whitespace-nowrap">
                          Candidat
                        </th>
                        <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                          Optimiste
                        </th>
                        <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                          Centrale
                        </th>
                        <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                          Dégradée
                        </th>
                        <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                          Fourchette paramétrique
                        </th>
                        <th scope="col" className="pl-2 py-1.5 text-right font-semibold whitespace-nowrap">
                          Plage de rangs
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {sensitivity.rows.map((sRow) => (
                        <tr key={sRow.id} className="border-b border-line/60 last:border-b-0">
                          <th scope="row" className="py-1.5 pr-3 font-semibold text-ink whitespace-nowrap">
                            {sRow.name}
                          </th>
                          <td className="nombre px-2 py-1.5 text-right whitespace-nowrap">
                            {formatNumber(sRow.baselineScores.optimiste, 1)} (#{sRow.baselineRanks.optimiste})
                          </td>
                          <td className="nombre px-2 py-1.5 text-right font-semibold text-ink whitespace-nowrap">
                            {formatNumber(sRow.baselineScores.centrale, 1)} (#{sRow.baselineRanks.centrale})
                          </td>
                          <td className="nombre px-2 py-1.5 text-right whitespace-nowrap">
                            {formatNumber(sRow.baselineScores.degradee, 1)} (#{sRow.baselineRanks.degradee})
                          </td>
                          <td className="nombre px-2 py-1.5 text-right whitespace-nowrap">
                            [{formatNumber(sRow.parametricMin, 1)} – {formatNumber(sRow.parametricMax, 1)}]
                          </td>
                          <td className="nombre pl-2 py-1.5 text-right whitespace-nowrap">
                            {sRow.minRank === sRow.maxRank
                              ? formatRank(sRow.minRank)
                              : `${formatRank(sRow.minRank)} – ${formatRank(sRow.maxRank)}`}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </details>
          )}
        </section>
      )}

      {/* Note de transparence et raccourcis */}
      <section
        aria-label="Comment lire ce classement"
        className="rounded-xl border border-line bg-surface p-4 text-xs leading-relaxed text-ink-soft shadow-xs sm:p-5 sm:text-sm"
      >
        <div className="flex items-start gap-2.5">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <div className="space-y-2">
            <p>
              <strong className="text-ink">
                Un classement dissociant Impact sur le fond (/100) et Qualité formelle et crédibilité (/100) :
              </strong>{' '}
              l’onglet « Global » calcule la moyenne exacte à parts égales ({DOMAIN_WEIGHT_LABEL}&nbsp;% chacun) des notes obtenues dans les {CATEGORIES_COUNT} domaines. Par défaut, le classement reflète l’<strong className="text-ink">Impact sur le fond</strong> (cohérence macroéconomique simulée 2026–2035 pour Économie, Emploi, Retraite et Finances publiques, et bilan empirique des mesures et de l’inaction sur les 4 dimensions de chaque secteur). La bascule <strong className="text-ink">Qualité formelle et crédibilité</strong> permet à tout moment de reclasser les programmes selon leur précision (F1 sur 35 pts), la rigueur et crédibilité du chiffrage (F2 sur 35 pts) et la faisabilité juridique et opérationnelle à droit existant (F3 sur 30 pts), tout en conservant la seconde note visible dans le tableau de classement (et les deux cartes côte à côte dans le comparateur de programmes).
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <InternalLink
                href={programCategoryUrl(classementDomaine ? classementDomaine.domain : 'economie')}
                onNavigate={onNavigate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Comparer les mesures en colonnes</span>
              </InternalLink>
              <InternalLink
                href={comparatorUrl()}
                onNavigate={onNavigate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <LineChart aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Explorer les courbes 2026–2035</span>
              </InternalLink>
              <InternalLink
                href={methodologyUrl()}
                onNavigate={onNavigate}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <BookOpen aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Consulter la méthode et les sources</span>
              </InternalLink>
            </div>
          </div>
        </div>
      </section>
    </div>
  )
}
