/** Cas d’usage de navigation, de métadonnées SEO et de gestion du thème. */
import type { FullComparison } from '../../../domain/macroeconomics/comparator'
import {
  addComparedCandidatePure,
  toggleComparedCandidatePure,
  buildComparatorUrl,
  readComparatorRoute,
  replaceComparedCandidatePure,
  resolveScenario,
  removeComparedCandidatePure,
  type SummaryYear,
  type NavigationConfig,
  type NavRankingDomain,
  type ComparatorUrlState,
  type NavEconomySubView,
  type AppView,
} from '../../../domain/navigation/navigationState'
import { listStaticRoutes, type StaticRoute } from '../../../domain/navigation/routes'
import { RANKING_CRITERIA, RANKING_HORIZONS } from '../../../domain/programs/ranking'
import {
  createSeoMetadataModule,
  type PageMetadata,
} from '../../../domain/publication/seoMetadata'
import type { EvaluationMode } from '../../../domain/programs/types'
import type { CandidateId, ExecutionScenario } from '../../../domain/shared/types'
import type { Theme, ThemePort } from '../../ports/browser'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
} from '../../ports/repositories'
import type { SiteConfigPort } from '../../ports/system'
import { buildProgramsContext } from '../programs/programsContext'

export class ResolveNavigation {
  readonly config: NavigationConfig
  private readonly candidates: CandidateRepositoryPort

  constructor(deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
    macro: MacroRepositoryPort
  }) {
    this.candidates = deps.candidates
    this.config = {
      candidateIds: deps.candidates.listCandidates().map((c) => c.id),
      spectrumOrder: deps.candidates.getSpectrumOrder(),
      categoryIds: deps.programs.listCategories().map((c) => c.id),
      criterionIds: RANKING_CRITERIA.map((c) => c.id),
      horizonIds: RANKING_HORIZONS.map((h) => h.id),
      summaryYears: deps.macro.getMacroContext().summaryYears as readonly SummaryYear[],
      sortLeftToRight: (ids) => deps.candidates.sortLeftToRight(ids),
    }
  }

  readRoute(pathname: string, search = ''): ComparatorUrlState {
    return readComparatorRoute(pathname, search, this.config)
  }

  buildUrl(etat: ComparatorUrlState): string {
    return buildComparatorUrl(etat, this.config)
  }

  resolveEffectiveScenario(
    scenario: ExecutionScenario,
    modeEvaluation: EvaluationMode,
    vue: AppView,
    domaineClassement: NavRankingDomain,
    critereClassement: NavEconomySubView,
  ) {
    return resolveScenario(scenario, modeEvaluation, vue, domaineClassement, critereClassement)
  }

  listStaticRoutes(): readonly StaticRoute[] {
    return listStaticRoutes({
      candidateIds: this.config.candidateIds,
      categoryIds: this.config.categoryIds,
      criterionIds: this.config.criterionIds,
    })
  }

  toggleComparedCandidate(
    prev: readonly CandidateId[],
    id: CandidateId,
    maxColonnes = this.config.candidateIds.length,
  ): CandidateId[] {
    return toggleComparedCandidatePure(
      prev,
      id,
      maxColonnes,
      (ids) => this.candidates.sortLeftToRight(ids),
      this.config.candidateIds.length,
    )
  }

  replaceComparedCandidate(
    prev: readonly CandidateId[],
    index: number,
    nouveauId: CandidateId,
  ): CandidateId[] {
    return replaceComparedCandidatePure(prev, index, nouveauId, (ids) =>
      this.candidates.sortLeftToRight(ids),
    )
  }

  addComparedCandidate(
    prev: readonly CandidateId[],
    maxColonnes = this.config.candidateIds.length,
  ): CandidateId[] {
    return addComparedCandidatePure(prev, maxColonnes, this.config.spectrumOrder, (ids) =>
      this.candidates.sortLeftToRight(ids),
    )
  }

  showAllComparedCandidates(maxColonnes = this.config.candidateIds.length): CandidateId[] {
    const limite = Math.max(1, Math.min(this.config.candidateIds.length, maxColonnes))
    return this.config.spectrumOrder.slice(0, limite)
  }

  removeComparedCandidate(prev: readonly CandidateId[], index: number): CandidateId[] {
    return removeComparedCandidatePure(prev, index)
  }
}

export class BuildPageMetadata {
  private readonly moduleMeta: ReturnType<typeof createSeoMetadataModule>
  private readonly siteConfig: SiteConfigPort

  constructor(deps: {
    macro: MacroRepositoryPort
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
    sources: SourceRepositoryPort
    siteConfig: SiteConfigPort
  }) {
    const metaRubriques = deps.programs.getCategoryMetadata()
    this.siteConfig = deps.siteConfig
    this.moduleMeta = createSeoMetadataModule({
      macroContext: deps.macro.getMacroContext(),
      programsContext: buildProgramsContext({
        candidates: deps.candidates,
        programs: deps.programs,
      }),
      sources: deps.sources.getSources(),
      verificationDate: deps.sources.getVerificationDate(),
      axesPerCategoryLabel: metaRubriques.axesPerCategoryLabel,
      dimensionsPerCategoryLabel: metaRubriques.dimensionsPerCategoryLabel,
      totalAxesCount: metaRubriques.totalAxesCount,
      categoriesCount: metaRubriques.categoriesCount,
    })
  }

  execute(
    etat: ComparatorUrlState,
    comparaison: FullComparison,
    siteUrl = this.siteConfig.getSiteUrl(),
  ): PageMetadata {
    return this.moduleMeta.buildPageMetadata(etat, comparaison, siteUrl)
  }

  serializeHead(meta: PageMetadata): string {
    return this.moduleMeta.serializeHeadHtml(meta)
  }
}

export class ManageTheme {
  private readonly theme: ThemePort

  constructor(theme: ThemePort) {
    this.theme = theme
  }

  readClientSnapshot = (): Theme => this.theme.readClientSnapshot()
  readServerSnapshot = (): Theme => this.theme.readServerSnapshot()
  apply = (t: Theme): void => this.theme.apply(t)
  toggle = (): void => this.theme.toggle()
  subscribe = (cb: () => void): (() => void) => this.theme.subscribe(cb)
}
