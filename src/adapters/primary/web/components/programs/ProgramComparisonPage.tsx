import { useCallback, useEffect, useMemo, useRef, useState, type ComponentProps } from 'react'
import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Factory,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Info,
  Landmark,
  Leaf,
  LineChart,
  Palette,
  Plus,
  Scale,
  Search,
  Shield,
  Globe,
  Map,
  House,
  Users,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
  Trophy,
  X,
} from 'lucide-react'
import { useAppContainer } from '../../context/AppContainerContext'
import { formatNumber, degreeGradeLabel } from '../../formatting/format'
import type { FullComparison } from '../../../../../domain/macroeconomics/comparator'
import { indexById } from '../../../../../domain/shared/indexing'
import type {
  ProgramCategoryId,
  ProgramCategoryIcon,
  ThematicMeasure,
  EvaluationMode,
  SubstanceEvidenceLevel,
  PrecisionLevel,
} from '../../../../../domain/programs/types'
import type { CandidateId, ProgramMeasure, SourceId, SourceReference } from '../../../../../domain/shared/types'
import {
  candidateUrl,
  programCategoryUrl,
  rankingUrl,
  comparatorUrl,
  methodologyUrl,
} from '../../../../../domain/navigation/routes'
import { InternalLink } from '../ui/InternalLink'
import { ExternalLinkIcon } from '../ui/ExternalLinkIcon'
import { DisputedAmounts, MeasureNoticeBadge } from '../ui/DisputedAmount'
import { RecordedMeasures } from '../registry/RecordedMeasures'
import { CategoryScoreCard } from './CategoryScoreCard'
import { PrecedentBadges } from './PrecedentBadges'

interface Props {
  comparison: FullComparison
  category: ProgramCategoryId
  evaluationMode: EvaluationMode
  onChangeEvaluationMode: (m: EvaluationMode) => void
  comparedCandidates: readonly CandidateId[]
  onToggleCandidate: (id: CandidateId) => void
  onReplaceCandidate: (index: number, nouveauId: CandidateId) => void
  onAddCandidate: () => void
  onShowAllCandidates: () => void
  onRemoveCandidate: (index: number) => void
  onOpenProfile: (id: CandidateId) => void
  onNavigate: (href: string) => void
}

type MeasureFilter = 'toutes' | 'chiffrees'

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
  Users,
  Baby,
  Stamp,
  Gavel,
  ShieldAlert,
}

const STATUT_BADGES: Record<
  PrecisionLevel,
  { label: string; cssClass: string }
> = {
  'chiffre-calendrier': {
    label: 'Mesure chiffrée',
    cssClass: 'bg-info-soft text-info',
  },
  'mesure-concrete': {
    label: 'Proposition précise',
    cssClass: 'bg-brand-soft text-brand',
  },
  orientation: {
    label: 'Orientation générale',
    cssClass: 'bg-neutre-soft text-ink-soft',
  },
  'non-precise': {
    label: 'Non précisé à ce stade',
    cssClass: 'border border-dashed border-line bg-surface-alt text-ink-soft',
  },
}

const BADGE_PREUVE_COURT: Record<SubstanceEvidenceLevel, { label: string; cssClass: string }> = {
  'consensus-empirique': {
    label: 'Consensus empirique',
    cssClass: 'bg-info-soft text-info',
  },
  'evaluation-institutionnelle': {
    label: 'Éval. institutionnelle',
    cssClass: 'bg-brand-soft text-brand',
  },
  'debat-academique': {
    label: 'Débat académique',
    cssClass: 'bg-attention-soft text-attention',
  },
}

function formatAmplitudePill(amplitude: number): string {
  if (amplitude === 0) return 'Neutre (0)'
  return `Fond ${amplitude > 0 ? '+' : '−'}${Math.abs(amplitude)}`
}

function MeasureCell({
  measure: mesure,
  modelMeasures: mesuresModele,
  registry: registre,
  sources,
}: {
  measure: ThematicMeasure
  modelMeasures: readonly ProgramMeasure[]
  registry: ComponentProps<typeof RecordedMeasures>
  sources: Readonly<Record<SourceId, SourceReference>>
}) {
  const estVide = mesure.precisionLevel === 'non-precise'
  const statut = STATUT_BADGES[mesure.precisionLevel]

  return (
    <div
      className={`flex h-full flex-col justify-between rounded-xl border p-3.5 ${
        estVide
          ? 'border-dashed border-line/80 bg-surface-alt/50'
          : 'border-line bg-surface shadow-2xs'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center gap-1.5">
          <span
            className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${statut.cssClass}`}
          >
            {statut.label}
          </span>
          {mesure.numericBadge && (
            <span className="nombre inline-flex items-center rounded-full border border-line bg-surface-alt px-2 py-0.5 text-[11px] font-bold text-ink">
              {mesure.numericBadge}
            </span>
          )}
        </div>

        <h3
          className={`mt-2 text-sm font-bold leading-snug ${
            estVide ? 'text-ink-soft' : 'text-ink'
          }`}
        >
          {mesure.title}
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-ink-soft">{mesure.summary}</p>
        <DisputedAmounts measures={mesuresModele} ids={mesure.modelMeasures} />
        <MeasureNoticeBadge notice={mesure.notice} />
        <RecordedMeasures {...registre} />

        {mesure.substanceImpacts && mesure.substanceImpacts.length > 0 && (
          <div className="mt-2 space-y-1.5 border-t border-line/60 pt-2">
            {mesure.substanceImpacts.map((imp, idx) => {
              const badge = BADGE_PREUVE_COURT[imp.evidenceLevel]
              return (
                <div
                  key={`${mesure.axisId}-imp-${idx}`}
                  className="rounded-lg border border-line/70 bg-surface-alt/70 p-2 text-[11px] leading-snug"
                >
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="nombre rounded bg-surface px-1.5 py-0.5 text-[10px] font-bold text-ink">
                      {formatAmplitudePill(imp.amplitude)}
                    </span>
                    <span
                      className={`inline-flex items-center rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${badge.cssClass}`}
                    >
                      {badge.label}
                    </span>
                    <PrecedentBadges ids={imp.precedentIds} className="bg-surface px-1 py-0.5" />
                  </div>
                  {imp.label && <p className="mt-1 font-semibold text-ink">{imp.label}</p>}
                  <p className="mt-1 text-ink-soft">{imp.justification}</p>
                  {imp.mitigatedBy && (
                    <p className="mt-1 text-ink-soft">
                      <strong className="text-ink">Atténué par :</strong> {imp.mitigatedBy}
                    </p>
                  )}
                  {imp.theses && (
                    <div className="mt-1 space-y-0.5 rounded bg-surface p-1.5 text-[10px] text-ink-soft">
                      <div>
                        <strong className="text-ink">Thèse favorable :</strong>{' '}
                        {imp.theses.favorableThesis}
                      </div>
                      <div>
                        <strong className="text-ink">Risque / critique :</strong>{' '}
                        {imp.theses.riskOrCritique}
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-line/60 pt-2">
        {mesure.refs.map((refId) => {
          const s = sources[refId]
          return (
            <a
              key={refId}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              title={`${s.author} — ${s.title} (${s.date})`}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-brand underline underline-offset-2 hover:opacity-80"
            >
              <span>{s.author.split('/')[0].trim()}</span>
              <ExternalLinkIcon className="h-3 w-3" />
            </a>
          )
        })}
      </div>
    </div>
  )
}

export function ProgramComparisonPage({
  comparison: comparaison,
  category: categorie,
  evaluationMode: modeEvaluation,
  onChangeEvaluationMode: onChangerModeEvaluation,
  comparedCandidates: candidatsCompares,
  onToggleCandidate: onBasculerCandidat,
  onReplaceCandidate: onRemplacerCandidat,
  onAddCandidate: onAjouterCandidat,
  onShowAllCandidates: onAfficherTousCandidats,
  onRemoveCandidate: onRetirerCandidat,
  onOpenProfile: onOuvrirFiche,
  onNavigate: onNaviguer,
}: Props) {
  const { repositories: referentiels, evaluateDomainPrograms: evaluerProgrammesDomaine, getRanking: consulterClassement } = useAppContainer()
  const CANDIDATES = referentiels.candidates.listCandidates()
  const CANDIDATES_SPECTRUM = referentiels.candidates.listCandidatesSpectrum()
  const MAX_CANDIDATS_COMPARES = CANDIDATES.length
  const CANDIDATS_PAR_ID = useMemo(
    () =>
      indexById(
        CANDIDATES,
        (c) => c.id,
        CANDIDATES.map((c) => c.id),
      ),
    [CANDIDATES],
  )
  const SCENARIO_META = referentiels.macro.getMacroContext().modelParameters.scenarioMeta
  const PROGRAM_CATEGORIES = referentiels.programs.listCategories()
  const PROGRAM_CATEGORIES_BY_ID = referentiels.programs.getCategoriesById()
  const THEMATIC_PROGRAMS = referentiels.programs.getThematicPrograms()
  const {
    axesPerCategoryLabel: AXES_PER_CATEGORY_LABEL,
    dimensionsPerCategoryLabel: DIMENSIONS_PER_CATEGORY_LABEL,
    categoriesCount: CATEGORIES_COUNT,
  } = referentiels.programs.getCategoryMetadata()
  const SECTORAL_PRECEDENTS = referentiels.programs.listSectoralPrecedents()
  const SOURCES = referentiels.sources.getSources()

  const [filtreMesures, setFiltreMesures] = useState<MeasureFilter>('toutes')
  const [masquerSansMesure, setMasquerSansMesure] = useState(false)
  const [recherche, setRecherche] = useState('')
  const headerScrollRef = useRef<HTMLDivElement>(null)
  const bodyScrollRef = useRef<HTMLDivElement>(null)
  const syncingScrollRef = useRef<'header' | 'body' | null>(null)
  const [estDebordeHorizontalement, setEstDebordeHorizontalement] = useState(false)

  const nbColonnes = candidatsCompares.length

  const rubrique = PROGRAM_CATEGORIES_BY_ID[categorie]
  const donneesCategorie = THEMATIC_PROGRAMS[categorie]

  const evaluations = useMemo(
    () => evaluerProgrammesDomaine.execute(categorie, candidatsCompares, comparaison).evaluations,
    [evaluerProgrammesDomaine, categorie, candidatsCompares, comparaison],
  )

  const syntheseDomaine = useMemo(
    () => consulterClassement.domain(comparaison, categorie, modeEvaluation),
    [consulterClassement, comparaison, categorie, modeEvaluation],
  )

  const lignesFiltrees = useMemo(() => {
    const requete = recherche.trim().toLowerCase()

    return rubrique.axes
      .map((axe, idx) => {
        const mesures = candidatsCompares.map(
          (id) => donneesCategorie.measuresByCandidate[id].find((m) => m.axisId === axe.id)!,
        )
        return { axe, number: idx + 1, measures: mesures }
      })
      .filter(({ axe, measures: mesures }) => {
        if (masquerSansMesure && mesures.every((m) => m.precisionLevel === 'non-precise')) {
          return false
        }
        if (
          filtreMesures === 'chiffrees' &&
          !mesures.some(
            (m) => m.costingLevel === 'chiffre-finance' || m.costingLevel === 'chiffre-partiel',
          )
        ) {
          return false
        }
        if (requete.length > 0) {
          const texteAxe = `${axe.label} ${axe.shortDescription}`.toLowerCase()
          const texteMesures = mesures
            .map((m) => `${m.title} ${m.summary} ${m.numericBadge ?? ''}`.toLowerCase())
            .join(' ')
          if (!texteAxe.includes(requete) && !texteMesures.includes(requete)) {
            return false
          }
        }
        return true
      })
  }, [rubrique, candidatsCompares, donneesCategorie, masquerSansMesure, filtreMesures, recherche])

  useEffect(() => {
    const el = bodyScrollRef.current ?? headerScrollRef.current
    if (!el) return
    const mettreAJour = () => {
      setEstDebordeHorizontalement(el.scrollWidth > el.clientWidth + 2)
    }
    mettreAJour()
    if (typeof ResizeObserver !== 'undefined') {
      const obs = new ResizeObserver(mettreAJour)
      obs.observe(el)
      return () => obs.disconnect()
    }
    window.addEventListener('resize', mettreAJour)
    return () => window.removeEventListener('resize', mettreAJour)
  }, [nbColonnes, lignesFiltrees.length])

  const synchroniserScroll = useCallback((source: 'header' | 'body') => {
    if (syncingScrollRef.current === (source === 'header' ? 'body' : 'header')) {
      return
    }
    const headerEl = headerScrollRef.current
    const bodyEl = bodyScrollRef.current
    if (!headerEl || !bodyEl) return

    const srcEl = source === 'header' ? headerEl : bodyEl
    const dstEl = source === 'header' ? bodyEl : headerEl
    if (Math.abs(dstEl.scrollLeft - srcEl.scrollLeft) < 1) return

    syncingScrollRef.current = source
    dstEl.scrollLeft = srcEl.scrollLeft
    window.requestAnimationFrame(() => {
      if (syncingScrollRef.current === source) {
        syncingScrollRef.current = null
      }
    })
  }, [])

  const gridTemplateColonnes =
    nbColonnes === 1
      ? 'grid-cols-[150px_minmax(240px,1fr)] md:grid-cols-[240px_minmax(0,1fr)]'
      : nbColonnes === 2
        ? 'grid-cols-[150px_repeat(2,minmax(240px,1fr))] md:grid-cols-[190px_repeat(2,minmax(240px,1fr))]'
        : nbColonnes === 3
          ? 'grid-cols-[150px_repeat(3,minmax(240px,1fr))] md:grid-cols-[190px_repeat(3,minmax(240px,1fr))]'
          : nbColonnes === 4
            ? 'grid-cols-[150px_repeat(4,minmax(240px,1fr))] md:grid-cols-[190px_repeat(4,minmax(240px,1fr))]'
            : nbColonnes === 5
              ? 'grid-cols-[150px_repeat(5,minmax(240px,1fr))] md:grid-cols-[190px_repeat(5,minmax(240px,1fr))]'
              : nbColonnes === 6
                ? 'grid-cols-[150px_repeat(6,minmax(240px,1fr))] md:grid-cols-[190px_repeat(6,minmax(240px,1fr))]'
                : 'grid-cols-[150px_repeat(7,minmax(240px,1fr))] md:grid-cols-[190px_repeat(7,minmax(240px,1fr))]'

  const titreH1 =
    categorie === 'economie'
      ? 'Comparateur de programmes — Présidentielle 2027 : Économie'
      : `Programmes Présidentielle 2027 : ${rubrique.label}`

  return (
    <div className="w-full max-w-full space-y-5 overflow-x-clip">
      {/* Sélection des catégories + des 1 à 7 candidats + filtres */}
      <section
        aria-label="Paramètres du comparatif des programmes"
        className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-lg font-extrabold text-ink sm:text-xl">{titreH1}</h1>
            <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
              Comparez jusqu’à {MAX_CANDIDATS_COMPARES} candidats côte à côte sur {CATEGORIES_COUNT} rubriques et {AXES_PER_CATEGORY_LABEL} axes concrets chacun, avec sources vérifiées et notation objective sur 100.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Indicateur mis en avant"
              className="inline-flex rounded-lg border border-line bg-surface-alt p-0.5"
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
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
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
            <span className="nombre inline-flex shrink-0 items-center rounded-full border border-line bg-surface-alt px-3 py-1 text-xs font-bold text-ink">
              {nbColonnes} / {MAX_CANDIDATS_COMPARES} colonne{nbColonnes > 1 ? 's' : ''} affichée
              {nbColonnes > 1 ? 's' : ''}
            </span>
          </div>
        </div>

        {/* Barre des catégories */}
        <nav
          aria-label="Catégories thématiques des programmes"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {PROGRAM_CATEGORIES.map((cat) => {
            const actif = cat.id === categorie
            const Icone = ICONES_CATEGORIES[cat.icon]
            return (
              <InternalLink
                key={cat.id}
                href={programCategoryUrl(cat.id)}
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

        {/* Description et référentiels de la catégorie active */}
        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface-alt px-3.5 py-2.5 text-xs text-ink-soft sm:text-sm">
          <span>
            <strong className="text-ink">{rubrique.label} :</strong> {rubrique.description}
          </span>
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="font-semibold text-ink-soft">Référentiels :</span>
            {rubrique.institutionalFrameworks.map((refId) => {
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

        {/* Sélecteur rapide des 1 à 7 candidats (de gauche à droite) */}
        <div data-nosnippet className="mt-4 space-y-2 border-t border-line/70 pt-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-wide text-ink-soft">
              Candidats (de gauche à droite) :
            </span>
            {CANDIDATES_SPECTRUM.map((cand) => {
              const selectionne = candidatsCompares.includes(cand.id)
              const desactive = selectionne && nbColonnes <= 1
              return (
                <button
                  key={cand.id}
                  type="button"
                  aria-pressed={selectionne}
                  disabled={desactive}
                  onClick={() => onBasculerCandidat(cand.id)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                    selectionne
                      ? 'border-brand bg-brand-soft text-ink shadow-2xs'
                      : 'border-line bg-surface-alt text-ink-soft hover:border-brand/50 hover:text-ink disabled:opacity-45'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: cand.colorVar }}
                  />
                  <span>{cand.shortName}</span>
                </button>
              )
            })}

            {nbColonnes < MAX_CANDIDATS_COMPARES && (
              <>
                <button
                  type="button"
                  onClick={() => onAjouterCandidat()}
                  className="inline-flex items-center gap-1 rounded-full border border-dashed border-brand px-3 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  <Plus aria-hidden="true" className="h-3.5 w-3.5" />
                  <span>Ajouter</span>
                </button>
                <button
                  type="button"
                  onClick={() => onAfficherTousCandidats()}
                  className="inline-flex items-center rounded-full border border-line bg-surface px-3 py-1 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
                >
                  Tout afficher ({MAX_CANDIDATS_COMPARES})
                </button>
              </>
            )}
          </div>
        </div>

        {/* Barre de filtres et recherche instantanée */}
        <div data-nosnippet className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line/70 pt-3">
          <div className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Filtrer par chiffrage"
              className="inline-flex rounded-lg border border-line bg-surface-alt p-0.5"
            >
              {(
                [
                  { id: 'toutes', label: `Toutes les mesures (${rubrique.axes.length})` },
                  { id: 'chiffrees', label: 'Mesures chiffrées' },
                ] as const
              ).map((opt) => {
                const actif = filtreMesures === opt.id
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={actif}
                    onClick={() => setFiltreMesures(opt.id)}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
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

            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-ink">
              <input
                type="checkbox"
                checked={masquerSansMesure}
                onChange={(e) => setMasquerSansMesure(e.target.checked)}
                className="h-4 w-4 rounded border-line accent-brand"
              />
              <span>Masquer les axes sans mesure</span>
            </label>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft"
            />
            <input
              type="search"
              value={recherche}
              onChange={(e) => setRecherche(e.target.value)}
              aria-label={`Rechercher dans la catégorie ${rubrique.label}`}
              placeholder="Rechercher (ex. nucléaire, Parcoursup)…"
              className="w-full rounded-lg border border-line bg-surface-alt py-1.5 pl-8 pr-8 text-xs text-ink placeholder:text-ink-soft focus:border-brand focus:bg-surface sm:text-sm"
            />
            {recherche && (
              <button
                type="button"
                onClick={() => setRecherche('')}
                aria-label="Effacer la recherche"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-ink-soft hover:text-ink"
              >
                <X aria-hidden="true" className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>
      </section>

      {estDebordeHorizontalement && (
        <div className="flex items-center gap-1.5 text-xs font-medium text-ink-soft">
          <ArrowLeftRight aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-brand" />
          <span>
            Faites défiler horizontalement le tableau pour comparer les {nbColonnes} colonnes.
          </span>
        </div>
      )}

      {/* En-tête collant des 1 à 7 colonnes */}
      <section
        aria-label="Évaluation synthétique des candidats sélectionnés"
        className="w-full max-w-full min-w-0 md:sticky md:top-2 md:z-20"
      >
        <div
          ref={headerScrollRef}
          onScroll={() => synchroniserScroll('header')}
          className="w-full max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div className={`grid w-fit min-w-full gap-3 ${gridTemplateColonnes}`}>
            <div className="flex flex-col justify-between rounded-xl border border-line bg-surface/95 p-3.5 shadow-xs backdrop-blur-xs">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wide text-brand">
                  {rubrique.isMacro ? 'Connecté au simulateur' : 'Référentiels sectoriels'}
                </span>
                <h2 className="mt-0.5 text-base font-extrabold text-ink">{rubrique.label}</h2>
                <p className="mt-1 text-xs text-ink-soft">
                  {lignesFiltrees.length} axe{lignesFiltrees.length > 1 ? 's' : ''} affiché
                  {lignesFiltrees.length > 1 ? 's' : ''} sur {rubrique.axes.length}
                </p>
              </div>
              <div
                className="mt-2 text-[11px] text-ink-soft"
                title={SCENARIO_META[comparaison.scenario].legend}
              >
                Scénario actif :{' '}
                <strong className="text-ink">
                  {SCENARIO_META[comparaison.scenario].shortLabel}
                </strong>
              </div>
            </div>

            {evaluations.map((evalCat, idx) => (
              <CategoryScoreCard
                key={`${evalCat.candidateId}-${idx}`}
                evaluation={evalCat}
                evaluationMode={modeEvaluation}
                columnIndex={idx}
                columnCount={nbColonnes}
                onReplaceCandidate={onRemplacerCandidat}
                onRemoveColumn={onRetirerCandidat}
                onOpenProfile={onOuvrirFiche}
                onNavigate={onNaviguer}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Grille comparative des axes */}
      <section
        aria-label={`Comparatif détaillé des axes — ${rubrique.label}`}
        className="w-full max-w-full min-w-0"
      >
        {lignesFiltrees.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-ink">
              Aucun axe ne correspond aux filtres sélectionnés dans « {rubrique.label} ».
            </p>
            <button
              type="button"
              onClick={() => {
                setFiltreMesures('toutes')
                setMasquerSansMesure(false)
                setRecherche('')
              }}
              className="mt-3 rounded-lg border border-line bg-surface-alt px-3.5 py-1.5 text-xs font-semibold text-brand hover:bg-brand-soft"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div
            ref={bodyScrollRef}
            onScroll={() => synchroniserScroll('body')}
            className="w-full max-w-full overflow-x-auto pb-2"
          >
            <div className="w-fit min-w-full space-y-3">
              {lignesFiltrees.map(({ axe, number: numero, measures: mesures }) => (
                <article
                  key={axe.id}
                  className={`grid w-fit min-w-full gap-3 ${gridTemplateColonnes}`}
                >
                  {/* Colonne titre de l'axe */}
                  <div className="flex flex-col justify-center rounded-xl border border-line bg-surface p-3.5 shadow-2xs">
                    <span className="nombre text-[11px] font-bold uppercase tracking-wide text-brand">
                      Axe {numero} / {rubrique.axes.length}
                    </span>
                    <h2 className="mt-0.5 text-sm font-extrabold leading-snug text-ink">
                      {axe.label}
                    </h2>
                    <p className="mt-1 text-xs leading-relaxed text-ink-soft">
                      {axe.shortDescription}
                    </p>
                    {rubrique.societyChoiceAxes?.includes(axe.id) && (
                      <p className="mt-1 text-[11px] italic text-ink-soft">
                        Choix de société ou preuves insuffisantes : seule la qualité formelle est notée
                      </p>
                    )}
                  </div>

                  {/* Colonnes candidats */}
                  {mesures.map((mesure, idx) => {
                    const cand = CANDIDATS_PAR_ID[candidatsCompares[idx]]
                    return (
                      <div key={`${axe.id}-${cand.id}-${idx}`} className="flex flex-col">
                        <div className="mb-1 flex items-center gap-1.5 px-1 md:hidden">
                          <span
                            aria-hidden="true"
                            className="inline-block h-2.5 w-2.5 rounded-full"
                            style={{ backgroundColor: cand.colorVar }}
                          />
                          <span className="text-xs font-bold text-ink">{cand.name}</span>
                        </div>
                        <MeasureCell
                          measure={mesure}
                          modelMeasures={cand.measures}
                          sources={SOURCES}
                          registry={{
                            candidateId: cand.id,
                            candidateName: cand.name,
                            categoryId: categorie,
                            axisId: axe.id,
                            axisLabel: axe.label,
                          }}
                        />
                      </div>
                    )
                  })}
                </article>
              ))}
            </div>
          </div>
        )}
      </section>

      {/* Synthèse tabulaire sémantique des notes */}
      <section
        aria-label={`Synthèse des notes — ${rubrique.label}`}
        className="rounded-xl border border-line bg-surface p-3.5 shadow-xs sm:p-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-ink">
            Synthèse des notes — {rubrique.label} ({syntheseDomaine.rows.length} candidats)
          </h2>
          <span className="text-[11px] text-ink-soft">
            Scénario actif :{' '}
            <strong className="text-ink">
              {SCENARIO_META[comparaison.scenario].shortLabel}
            </strong>
          </span>
        </div>
        <div className="mt-2.5 overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <caption className="sr-only">
              Classement et notes comparées des {syntheseDomaine.rows.length} candidats sur le thème {rubrique.label} ({SCENARIO_META[comparaison.scenario].label})
            </caption>
            <thead>
              <tr className="border-b border-line text-xs text-ink-soft">
                <th scope="col" className="py-1.5 pr-2 font-semibold whitespace-nowrap">
                  Rang
                </th>
                <th scope="col" className="px-2 py-1.5 font-semibold whitespace-nowrap">
                  Candidat
                </th>
                <th scope="col" className="px-2 py-1.5 font-semibold whitespace-nowrap">
                  Parti
                </th>
                <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                  Impact fond (/20)
                </th>
                <th scope="col" className="px-2 py-1.5 text-right font-semibold whitespace-nowrap">
                  Qualité formelle (/20)
                </th>
                <th scope="col" className="pl-2 py-1.5 font-semibold whitespace-nowrap">
                  Mention
                </th>
              </tr>
            </thead>
            <tbody>
              {syntheseDomaine.rows.map((ligne) => {
                const mention = degreeGradeLabel(ligne.exactScore)
                return (
                  <tr key={ligne.id} className="border-b border-line/60 last:border-b-0">
                    <td className="nombre py-1.5 pr-2 font-bold text-ink whitespace-nowrap">
                      {ligne.rank}
                    </td>
                    <th scope="row" className="px-2 py-1.5 font-semibold text-ink whitespace-nowrap">
                      <InternalLink
                        href={candidateUrl(ligne.id)}
                        onNavigate={onNaviguer}
                        className="inline-flex items-center gap-1.5 text-brand hover:underline"
                      >
                        <span
                          aria-hidden="true"
                          className="inline-block h-2 w-2 shrink-0 rounded-full"
                          style={{ backgroundColor: ligne.colorVar }}
                        />
                        <span>{ligne.name}</span>
                      </InternalLink>
                    </th>
                    <td className="px-2 py-1.5 text-ink-soft whitespace-nowrap">{ligne.party}</td>
                    <td className="nombre px-2 py-1.5 text-right font-semibold text-ink whitespace-nowrap">
                      {formatNumber(ligne.evaluation.substanceEvaluation.exactSum / 5, 1)}/20
                    </td>
                    <td className="nombre px-2 py-1.5 text-right text-ink-soft whitespace-nowrap">
                      {formatNumber(ligne.evaluation.formalEvaluation.exactSum / 5, 1)}/20
                    </td>
                    <td className="pl-2 py-1.5 text-ink-soft whitespace-nowrap">
                      {mention.short}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Note méthodologique transparente */}
      <section
        aria-label="Comment sont calculées les notes des programmes"
        className="rounded-xl border border-line bg-surface p-4 text-xs leading-relaxed text-ink-soft shadow-xs sm:p-5 sm:text-sm"
      >
        <div className="flex items-start gap-2.5">
          <Info aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
          <div className="space-y-2">
            <p>
              <strong className="text-ink">
                Dissociation étanche entre Impact sur le fond (/100) et Qualité formelle (/100) :
              </strong>{' '}
              l’indicateur principal (<strong className="text-ink">Impact sur le fond</strong>) évalue ce que produisent réellement les mesures sur {DIMENSIONS_PER_CATEGORY_LABEL} dimensions empiriques par secteur : pour <strong className="text-ink">Économie</strong>, <strong className="text-ink">Emploi</strong>, <strong className="text-ink">Retraite</strong> et <strong className="text-ink">Finances publiques</strong>, la dimension macroéconomique (D1, et D2 en finances publiques) est directement issue des trajectoires simulées 2026–2035 (en Économie, le pouvoir d’achat simulé compte aussi pour la moitié de la dimension « Pouvoir d’achat ») ; pour les dimensions structurelles et les 6 secteurs non macroéconomiques, chaque dimension part d’un socle tendanciel de 50 % ajusté des impacts sourcés pondérés par la probabilité de réalisation et par saturation douce. Une <strong className="text-ink">inaction ou un statu quo assumé</strong> face à un problème structurel documenté applique la pénalité de −10 % (socle à 40 %) ; à l’inverse, un <strong className="text-ink">livret thématique ou un chiffrage non encore publié</strong> reste neutre sur le fond (socle conservé à 50 %) et n’est sanctionné que dans la <strong className="text-ink">Qualité formelle</strong> (F1 : précision sur 40 pts, F2 : chiffrage sur 30 pts, F3 : faisabilité sur 30 pts).
            </p>
            <p>
              <strong className="text-ink">Neutralité, précédents et controverses :</strong>{' '}
              les impacts positifs ou négatifs sont calibrés sur des études empiriques et {SECTORAL_PRECEDENTS.length} précédents historiques sectoriels ; les sujets faisant l’objet d’un débat académique documenté restent bornés à ±0,5 et présentent explicitement les deux thèses en présence. Un programme intégralement non encore publié obtient 50/100 sur le fond (neutre) et 0/100 sur la qualité formelle, tandis qu’un statu quo assumé sur des dimensions critiques obtient 40/100 sur le fond.
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <InternalLink
                href={comparatorUrl()}
                onNavigate={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <LineChart aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Comparateur macro-économique (2026–2035)</span>
              </InternalLink>
              <InternalLink
                href={rankingUrl()}
                onNavigate={onNaviguer}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-brand transition-colors hover:bg-brand-soft"
              >
                <Trophy aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Voir le classement général</span>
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
