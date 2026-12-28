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
import type { ProgramsContext } from '../../../domain/shared/dataContracts'
import type { EvaluationMode } from '../../../domain/programs/types'
import type { CandidateId, ExecutionScenario } from '../../../domain/shared/types'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramCatalogRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
  SourceSummaryRepositoryPort,
} from '../../ports/repositories'
import type { SiteConfigPort } from '../../ports/system'
import { buildProgramsContext } from '../programs/programsContext'

export class ResolveNavigation {
  readonly config: NavigationConfig
  private readonly candidates: CandidateRepositoryPort

  constructor(deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramCatalogRepositoryPort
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
  private readonly candidates: CandidateRepositoryPort
  private readonly listeners = new Set<() => void>()
  private sourceRepository: SourceSummaryRepositoryPort
  private heavyContext: ProgramsContext | null = null
  private revision = 0
  private cache: {
    readonly etat: ComparatorUrlState
    readonly comparaison: FullComparison
    readonly siteUrl: string
    readonly heavyContext: ProgramsContext | null
    readonly result: PageMetadata
  } | null = null

  constructor(deps: {
    macro: MacroRepositoryPort
    candidates: CandidateRepositoryPort
    programs: ProgramCatalogRepositoryPort
    sources: SourceSummaryRepositoryPort
    siteConfig: SiteConfigPort
    heavy?: { programs: ProgramRepositoryPort; sources: SourceRepositoryPort }
  }) {
    const metaRubriques = deps.programs.getCategoryMetadata()
    this.siteConfig = deps.siteConfig
    this.candidates = deps.candidates
    this.sourceRepository = deps.sources
    this.moduleMeta = createSeoMetadataModule({
      macroContext: deps.macro.getMacroContext(),
      programsContext: {
        candidates: deps.candidates.listCandidates(),
        allSeries: deps.candidates.listAllSeries(),
        categories: deps.programs.listCategories(),
        categoriesById: deps.programs.getCategoriesById(),
      },
      sourceLookup: (id) => this.sourceRepository.getSource(id),
      sourceCount: deps.sources.getSourceCount(),
      verificationDate: deps.sources.getVerificationDate(),
      axesPerCategoryLabel: metaRubriques.axesPerCategoryLabel,
      dimensionsPerCategoryLabel: metaRubriques.dimensionsPerCategoryLabel,
      totalAxesCount: metaRubriques.totalAxesCount,
      categoriesCount: metaRubriques.categoriesCount,
      resolveHeavyContext: () =>
        this.heavyContext ? { programsContext: this.heavyContext } : null,
    })
    if (deps.heavy) this.setHeavy(deps.heavy)
  }

  private setHeavy(deps: {
    programs: ProgramRepositoryPort
    sources: SourceRepositoryPort
  }): void {
    this.sourceRepository = deps.sources
    this.heavyContext = buildProgramsContext({
      candidates: this.candidates,
      programs: deps.programs,
    })
  }

  /** Branche le contexte complet une fois les données thématiques chargées côté navigateur. */
  attachHeavy(deps: { programs: ProgramRepositoryPort; sources: SourceRepositoryPort }): void {
    if (this.heavyContext) return
    this.setHeavy(deps)
    this.revision += 1
    for (const listener of this.listeners) listener()
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  getSnapshot(): number {
    return this.revision
  }

  execute(
    etat: ComparatorUrlState,
    comparaison: FullComparison,
    siteUrl = this.siteConfig.getSiteUrl(),
  ): PageMetadata {
    if (
      this.cache &&
      this.cache.etat === etat &&
      this.cache.comparaison === comparaison &&
      this.cache.siteUrl === siteUrl &&
      this.cache.heavyContext === this.heavyContext
    ) {
      return this.cache.result
    }
    const result = this.moduleMeta.buildPageMetadata(etat, comparaison, siteUrl)
    this.cache = {
      etat,
      comparaison,
      siteUrl,
      heavyContext: this.heavyContext,
      result,
    }
    return result
  }

  serializeHead(meta: PageMetadata): string {
    return this.moduleMeta.serializeHeadHtml(meta)
  }
}
