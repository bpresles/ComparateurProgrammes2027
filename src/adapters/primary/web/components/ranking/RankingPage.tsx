import { useMemo } from 'react'
import {
  ArrowRight,
  Award,
  BookOpen,
  Briefcase,
  Columns3,
  Factory,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Info,
  Landmark,
  Leaf,
  LineChart,
  Palette,
  Scale,
  Shield,
  Globe,
  Map,
  House,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
  TrendingUp,
  Users,
  Wallet,
} from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatNumber, formatPts, scoreBarWidth } from '../../formatting/format'
import {
  RANKING_CRITERIA,
  RANKING_HORIZONS,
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
import type { ProgramCategoryIcon, EvaluationMode } from '../../../../../domain/programs/types'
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
import { GradeBadge, GradeStamp } from './GradeStamp'

interface Props {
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

const ICONES_CATEGORIES: Record<ProgramCategoryIcon, typeof Factory> = {
  Factory,
  Briefcase,
  Leaf,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Scale,
  Landmark,
  Palette,
  Shield,
  Globe,
  Map,
  House,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
  Users,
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

function RankBadge({ rank: rang }: { rank: number }) {
  return (
    <span
      className={`nombre mt-0.5 inline-flex h-10 w-11 shrink-0 items-center justify-center rounded-lg text-base font-extrabold ${
        rang === 1 ? 'bg-brand text-on-brand' : 'border border-line bg-surface-alt text-ink'
      }`}
      aria-label={`Rang ${formatRank(rang)}`}
    >
      {formatRank(rang)}
    </span>
  )
}

/** Valeur d’un critère et, au classement global, sa sous-note. */
function CriterionTile({
  label: libelle,
  value: valeur,
  subScore: sousScore,
  active: actif,
}: {
  label: string
  value: string
  subScore: number | null
  active: boolean
}) {
  return (
    <div
      className={`rounded-lg border px-2.5 py-2 ${
        actif ? 'border-brand bg-brand-soft/60' : 'border-line/70 bg-surface-alt/60'
      }`}
    >
      <div className="text-[11px] font-semibold text-ink-soft">{libelle}</div>
      <div className="mt-0.5 flex items-baseline justify-between gap-1">
        <span className="nombre text-sm font-bold text-ink">{valeur}</span>
        {sousScore !== null && (
          <span className="nombre text-[11px] font-semibold text-ink-soft">
            {formatNumber(sousScore, 0)}/100
          </span>
        )}
      </div>
      {sousScore !== null && <OutOfBoundsLabel note={sousScore} />}
    </div>
  )
}

function MacroRowCard({
  row: ligne,
  criterion: critere,
  metricsDetail: detailMetriques,
  onOpenProfile: onOuvrirFiche,
  onNavigate: onNaviguer,
}: {
  row: RankingRow
  criterion: RankingCriterion
  metricsDetail: Record<ElementaryCriterion, string>
  onOpenProfile: (id: CandidateId) => void
  onNavigate: (href: string) => void
}) {
  const estRef = ligne.isBaseline
  const largeurBarre = scoreBarWidth(ligne.visualScore)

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
            <RankBadge rank={ligne.rank!} />
          )}

          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span
                aria-hidden="true"
                className="inline-block h-3 w-3 shrink-0 rounded-full"
                style={{ backgroundColor: ligne.colorVar }}
              />
              <h3 className="text-base font-extrabold text-ink sm:text-lg">{ligne.name}</h3>
              {!estRef && (
                <>
                  <button
                    type="button"
                    onClick={() => onOuvrirFiche(ligne.id as CandidateId)}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    <span>Fiche chiffrée</span>
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </button>
                  <InternalLink
                    href={candidateUrl(ligne.id as CandidateId)}
                    onNavigate={onNaviguer}
                    className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                  >
                    <span>Appréciation</span>
                    <ArrowRight aria-hidden="true" className="h-3 w-3" />
                  </InternalLink>
                </>
              )}
            </div>
            <p className="mt-0.5 text-xs text-ink-soft">{ligne.party}</p>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 text-right">
          {critere === 'global' && <GradeStamp scoreOutOf100={ligne.primaryValue} />}
          <div>
            {critere === 'global' ? (
              <>
                <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                  {formatNumber(ligne.primaryValue / 5, 1)}&nbsp;/&nbsp;20
                </div>
                <div className="nombre mt-0.5 text-xs font-semibold text-ink-soft">
                  {formatNumber(ligne.primaryValue, 1)}&nbsp;/&nbsp;100
                </div>
              </>
            ) : (
              <div className="nombre text-xl font-extrabold text-ink sm:text-2xl">
                {formatMacroValue(critere, ligne.primaryValue)}
              </div>
            )}
            <div className="mt-1 text-xs font-medium text-ink-soft">
              {estRef ? (
                <span>Trajectoire de référence</span>
              ) : (
                <span
                  className={`inline-flex items-center rounded-full px-2 py-0.5 font-semibold ${
                    ligne.betterThanBaseline === true
                      ? 'bg-info-soft text-info'
                      : ligne.betterThanBaseline === false
                        ? 'bg-attention-soft text-attention'
                        : 'bg-neutre-soft text-ink-soft'
                  }`}
                >
                  {formatMacroGap(critere, ligne.baselineGap)}
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-3.5" aria-hidden="true">
        <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${largeurBarre}%`,
              backgroundColor: ligne.colorVar,
              opacity: estRef ? 0.65 : 1,
            }}
          />
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-7">
        {CRITERES_MACRO_DETAIL.map((item) => (
          <CriterionTile
            key={item.id}
            label={detailMetriques[item.id]}
            value={item.format(ligne.metrics[item.id])}
            subScore={critere === 'global' ? ligne.subScores[item.id] : null}
            active={critere === item.id}
          />
        ))}
      </div>
    </li>
  )
}

export function RankingPage({
  comparison: comparaison,
  domain: domaine,
  criterion: critere,
  horizon,
  onChangeHorizon: onChangerHorizon,
  evaluationMode: modeEvaluation,
  onChangeEvaluationMode: onChangerModeEvaluation,
  onOpenProfile: onOuvrirFiche,
  onNavigate: onNaviguer,
}: Props) {
  const { repositories: referentiels, getRanking: consulterClassement } = useAppContainer()
  const PROGRAM_CATEGORIES = referentiels.programs.listCategories()
  const PROGRAM_CATEGORIES_BY_ID = referentiels.programs.getCategoriesById()
  const {
    axesPerCategoryLabel: AXES_PER_CATEGORY_LABEL,
    domainWeightLabel: DOMAIN_WEIGHT_LABEL,
    categoriesCount: CATEGORIES_COUNT,
  } = referentiels.programs.getCategoryMetadata()
  const SOURCES = referentiels.sources.getSources()

  const estVueMacro = domaine === 'economie' && critere !== 'programme'
  const critereMacroActif: RankingCriterion | null =
    domaine === 'economie' && critere !== 'programme' ? critere : null

  const classementGlobal = useMemo(
    () =>
      domaine === 'global-domaines'
        ? consulterClassement.globalDomains(comparaison, modeEvaluation)
        : null,
    [consulterClassement, comparaison, domaine, modeEvaluation],
  )

  const classementDomaine = useMemo(
    () =>
      domaine !== 'global-domaines' && !estVueMacro
        ? consulterClassement.domain(comparaison, domaine, modeEvaluation)
        : null,
    [consulterClassement, comparaison, domaine, estVueMacro, modeEvaluation],
  )

  const classementMacro = useMemo(
    () =>
      critereMacroActif
        ? consulterClassement.macro(comparaison, critereMacroActif, horizon)
        : null,
    [consulterClassement, comparaison, critereMacroActif, horizon],
  )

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
              Classement par défaut selon l’<strong className="text-ink">impact sur le fond (/100)</strong>, avec la <strong className="text-ink">qualité formelle (/100)</strong> affichée en parallèle et bascule dédiée. L’onglet « Économie » intègre les sept indicateurs macro-économiques et distributionnels 2026–2035, y compris dans le score Global et l’Impact sur le fond.
            </p>
          </div>

        {domaine === 'economie' && (
          <p className="mt-2 rounded-lg bg-surface-alt px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Gini, pauvreté relative et pouvoir d’achat médian sont des estimations conditionnelles du module distributionnel simplifié (nowcast ERFS 2024 pour 2026), pas des mesures officielles. Leurs échelles de notation sont des conventions affichées dans le détail.
          </p>
        )}

        {estVueMacro && (
          <p className="mt-2 rounded-lg bg-surface-alt px-3 py-2 text-xs leading-relaxed text-ink-soft">
            Les notes 0 et 100 sont des repères, pas des limites : au-delà, une note peut être négative. Une aide ciblée sur les ménages modestes peut relever la note globale même financée par la dette.{' '}
            <InternalLink href={methodologyUrl()} onNavigate={onNaviguer} className="font-semibold text-brand underline">
              Voir la méthode
            </InternalLink>
          </p>
        )}

          {!estVueMacro ? (
            <div
              role="group"
              aria-label="Mode de classement : Impact sur le fond ou Qualité formelle"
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
                    onClick={() => onChangerHorizon(h.id)}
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
            aria-current={domaine === 'global-domaines' ? 'page' : undefined}
            onNavigate={onNaviguer}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
              domaine === 'global-domaines'
                ? 'border-brand bg-brand text-on-brand shadow-xs'
                : 'border-line bg-surface-alt text-ink hover:border-brand/50 hover:bg-brand-soft hover:text-brand'
            }`}
          >
            <Award aria-hidden="true" className="h-4 w-4 shrink-0" />
            <span>Global</span>
          </InternalLink>

          {PROGRAM_CATEGORIES.map((cat) => {
            const actif = domaine === cat.id
            const Icone = ICONES_CATEGORIES[cat.icon]
            return (
              <InternalLink
                key={cat.id}
                href={domainRankingUrl(cat.id)}
                aria-current={actif ? 'page' : undefined}
                onNavigate={onNaviguer}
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
        {domaine === 'economie' && (
          <nav
            aria-label="Sous-critères Économie et macro-économie"
            className="mt-3 flex flex-wrap items-center gap-2 border-t border-line/70 pt-3"
          >
            <InternalLink
              href={domainRankingUrl('economie')}
              aria-current={critere === 'programme' ? 'page' : undefined}
              onNavigate={onNaviguer}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors sm:text-sm ${
                critere === 'programme'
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
              const actif = c.id === critere
              const Icone = ICONES_CRITERES_MACRO[c.id]
              return (
                <InternalLink
                  key={c.id}
                  href={macroRankingUrl(c.id)}
                  aria-current={actif ? 'page' : undefined}
                  onNavigate={onNaviguer}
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
        {domaine === 'global-domaines' && (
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
                const s = SOURCES[refId]
                return (
                  <a
                    key={refId}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`${s.author} — ${s.title}`}
                    className="inline-flex items-center gap-0.5 rounded-md border border-line bg-surface px-2 py-0.5 text-[11px] font-semibold text-brand hover:bg-brand-soft"
                  >
                    <span>{s.author.split('(')[0].split('/')[0].trim()}</span>
                    <ExternalLinkIcon className="h-2.5 w-2.5" />
                  </a>
                )
              })}
            </div>
          </div>
        )}

        {classementMacro && (
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
            <span>
              <strong className="text-ink">{classementMacro.criterionMeta.label}</strong> (
              {classementMacro.horizonMeta.label}) : {classementMacro.criterionMeta.description}
            </span>
            <span className="min-w-0 font-semibold text-brand sm:shrink-0">
              {classementMacro.criterionMeta.directionText}
            </span>
          </div>
        )}
      </section>

      {/* Liste classée — Mode Global (moyenne des domaines) */}
      {classementGlobal && (
        <section aria-label={`Classement global sur les ${CATEGORIES_COUNT} domaines`}>
          <h2 className="sr-only">Classement global sur les {CATEGORIES_COUNT} domaines</h2>
          <ol className="space-y-3">
            {classementGlobal.rows.map((ligne) => (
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
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: ligne.colorVar }}
                        />
                        <h3 className="text-base font-extrabold text-ink sm:text-lg">
                          {ligne.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onOuvrirFiche(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Fiche chiffrée</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </button>
                        <InternalLink
                          href={candidateUrl(ligne.id)}
                          onNavigate={onNaviguer}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Appréciation</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </InternalLink>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">{ligne.party}</p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 text-right">
                    <div className="flex items-center gap-3">
                      <GradeStamp scoreOutOf100={ligne.exactScore} />
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                          {modeEvaluation === 'fond' ? 'Impact fond' : 'Qualité formelle'}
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

                <div className="mt-3.5" aria-hidden="true">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${scoreBarWidth(ligne.exactScore)}%`,
                        backgroundColor: ligne.colorVar,
                      }}
                    />
                  </div>
                </div>

                {/* Détail cliquable des domaines */}
                <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {PROGRAM_CATEGORIES.map((cat) => {
                    const ev = ligne.byCategory[cat.id]
                    const notePrimaire =
                      modeEvaluation === 'fond'
                        ? ev.substanceEvaluation.exactSum
                        : ev.formalEvaluation.exactSum
                    return (
                      <InternalLink
                        key={cat.id}
                        href={domainRankingUrl(cat.id)}
                        onNavigate={onNaviguer}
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
            ))}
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
            {classementDomaine.rows.map((ligne) => (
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
                          className="inline-block h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: ligne.colorVar }}
                        />
                        <h3 className="text-base font-extrabold text-ink sm:text-lg">
                          {ligne.name}
                        </h3>
                        <InternalLink
                          href={programCategoryUrl(classementDomaine.domain)}
                          onNavigate={onNaviguer}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <Columns3 aria-hidden="true" className="h-3 w-3" />
                          <span>Voir les {PROGRAM_CATEGORIES_BY_ID[classementDomaine.domain].axes.length} mesures</span>
                        </InternalLink>
                        <button
                          type="button"
                          onClick={() => onOuvrirFiche(ligne.id)}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-ink-soft transition-colors hover:bg-brand-soft hover:text-brand"
                        >
                          <span>Fiche chiffrée</span>
                        </button>
                        <InternalLink
                          href={candidateUrl(ligne.id)}
                          onNavigate={onNaviguer}
                          className="inline-flex items-center gap-1 rounded-md border border-line bg-surface-alt px-2 py-0.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                        >
                          <span>Appréciation</span>
                          <ArrowRight aria-hidden="true" className="h-3 w-3" />
                        </InternalLink>
                      </div>
                      <p className="mt-0.5 text-xs text-ink-soft">
                        {ligne.party} · {ligne.evaluation.ratios.documentedAxes}/{PROGRAM_CATEGORIES_BY_ID[ligne.evaluation.categoryId].axes.length} axes documentés
                        · {ligne.evaluation.ratios.costedAxes} chiffrés
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-3 text-right">
                    <div className="flex items-center gap-3">
                      <GradeStamp scoreOutOf100={ligne.exactScore} />
                      <div>
                        <div className="text-[10px] font-bold uppercase tracking-wide text-ink-soft">
                          {modeEvaluation === 'fond' ? 'Impact fond' : 'Qualité formelle'}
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

                <div className="mt-3.5" aria-hidden="true">
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-neutre-soft">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${scoreBarWidth(ligne.exactScore)}%`,
                        backgroundColor: ligne.colorVar,
                      }}
                    />
                  </div>
                </div>

                {/* Détail des dimensions de fond ou des 3 piliers formels */}
                {modeEvaluation === 'fond' ? (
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
                              ? 'Volet non encore publié : neutre sur le fond (50 %), sanctionné en Qualité formelle.'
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
                        className="rounded-lg border border-line/70 bg-surface-alt/60 px-2.5 py-2"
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
            ))}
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
                onOpenProfile={onOuvrirFiche}
                onNavigate={onNaviguer}
              />
            ))}
          </ol>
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
                Un classement dissociant Impact sur le fond (/100) et Qualité formelle (/100) :
              </strong>{' '}
              l’onglet « Global » calcule la moyenne exacte à parts égales ({DOMAIN_WEIGHT_LABEL}&nbsp;% chacun) des notes obtenues dans les {CATEGORIES_COUNT} domaines. Par défaut, le classement reflète l’<strong className="text-ink">Impact sur le fond</strong> (cohérence macroéconomique simulée 2026–2035 pour Économie, Emploi, Retraite et Finances publiques, et bilan empirique pondéré des mesures et de l’inaction sur les 4 dimensions de chaque secteur). La bascule <strong className="text-ink">Qualité formelle</strong> permet à tout moment de reclasser les programmes selon leur degré de précision, chiffrage et faisabilité (F1/F2/F3), tout en conservant les deux notes visibles côte à côte.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <InternalLink
                href={programCategoryUrl(classementDomaine ? classementDomaine.domain : 'economie')}
                onNavigate={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <Columns3 aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Comparer les mesures en colonnes</span>
              </InternalLink>
              <InternalLink
                href={comparatorUrl()}
                onNavigate={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <LineChart aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Explorer les courbes 2026–2035</span>
              </InternalLink>
              <InternalLink
                href={methodologyUrl()}
                onNavigate={onNaviguer}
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
