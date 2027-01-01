/** Cas d’usage des programmes thématiques, classements, bulletins, méthodologie et sources. */
import type { FullComparison } from '../../../domain/macroeconomics/comparator'
import type { DistributionModule } from '../../../domain/macroeconomics/distribution'
import type { MacroEngine } from '../../../domain/macroeconomics/engine'
import {
  computeMacroSensitivity,
  type MacroSensitivityResult,
} from '../../../domain/macroeconomics/sensitivity'
import { DEFAULT_SCENARIO } from '../../../domain/navigation/slugs'
import {
  createReportCardModule,
  type CandidateReportCard,
} from '../../../domain/programs/reportCard'
import type {
  ReportCardPdfFile,
  ReportCardPdfInput,
} from '../../../domain/programs/reportCardPdf'
import {
  createRankingModule,
  DEFAULT_MACRO_WEIGHT_PROFILE,
  type MacroWeightProfileId,
  type RankingCriterion,
  type RankingHorizon,
  type RankingResult,
} from '../../../domain/programs/ranking'
import {
  createDomainRankingModule,
  type DomainRankingResult,
  type GlobalDomainRankingResult,
} from '../../../domain/programs/domainRanking'
import { createProgramEvaluationModule } from '../../../domain/programs/programEvaluation'
import type {
  ProgramCategoryId,
  CategoryEvaluation,
  EvaluationMode,
  CategoryDefinition,
} from '../../../domain/programs/types'
import type {
  CandidateId,
  SourceCategory,
  CandidateProgram,
  SourceReference,
} from '../../../domain/shared/types'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramCatalogRepositoryPort,
  ProgramRepositoryPort,
  SectoralPrecedentsRepositoryPort,
  SourceRepositoryPort,
} from '../../ports/repositories'
import type { FileExportPort, PdfFontLoaderPort } from '../../ports/sharing'
import { GetBaselineTrajectory, type BaselineTrajectory } from '../macroeconomics/macroeconomics'
import { buildProgramsContext } from './programsContext'

export class EvaluateDomainPrograms {
  private readonly evaluation: ReturnType<typeof createProgramEvaluationModule>
  private readonly programs: ProgramRepositoryPort

  constructor(deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
  }) {
    this.programs = deps.programs
    this.evaluation = createProgramEvaluationModule(
      buildProgramsContext({ candidates: deps.candidates, programs: deps.programs }),
    )
  }

  execute(
    categorieId: ProgramCategoryId,
    candidatsIds: readonly CandidateId[],
    comparaison: FullComparison,
  ): {
    categoryDef: CategoryDefinition
    evaluations: readonly CategoryEvaluation[]
  } {
    return {
      categoryDef: this.programs.getCategoriesById()[categorieId],
      evaluations: this.evaluation.computeCategoryComparison(categorieId, candidatsIds, comparaison),
    }
  }

  evaluateOne(
    categorieId: ProgramCategoryId,
    candidatId: CandidateId,
    comparaison: FullComparison,
  ): CategoryEvaluation {
    return this.evaluation.computeCategoryEvaluation(categorieId, candidatId, comparaison)
  }
}

export class GetRanking {
  private readonly classementMacro: ReturnType<typeof createRankingModule>
  private readonly domainRanking: ReturnType<typeof createDomainRankingModule>
  private readonly candidatesRepo: CandidateRepositoryPort
  private readonly macroRepo: MacroRepositoryPort
  private readonly sensitivityCache = new WeakMap<
    FullComparison,
    Map<string, MacroSensitivityResult>
  >()

  constructor(deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
    macro: MacroRepositoryPort
  }) {
    this.candidatesRepo = deps.candidates
    this.macroRepo = deps.macro
    const ctx = buildProgramsContext({ candidates: deps.candidates, programs: deps.programs })
    this.classementMacro = createRankingModule(ctx.allSeries)
    this.domainRanking = createDomainRankingModule(ctx)
  }

  macro(
    comparaison: FullComparison,
    critere: RankingCriterion,
    horizon: RankingHorizon,
    weightProfile: MacroWeightProfileId = DEFAULT_MACRO_WEIGHT_PROFILE,
  ): RankingResult {
    return this.classementMacro.computeRanking(comparaison, critere, horizon, weightProfile)
  }

  macroSensitivity(
    comparaison: FullComparison,
    horizon: RankingHorizon = '2027-2035',
    weightProfile: MacroWeightProfileId = DEFAULT_MACRO_WEIGHT_PROFILE,
  ): MacroSensitivityResult {
    const key = `${comparaison.scenario}|${horizon}|${weightProfile}`
    let byParams = this.sensitivityCache.get(comparaison)
    const cached = byParams?.get(key)
    if (cached) return cached

    const baselineSeries = this.candidatesRepo
      .listAllSeries()
      .find((s) => s.id === 'baseline')!
    const result = computeMacroSensitivity({
      scenario: comparaison.scenario,
      horizon,
      weightProfile,
      baselineSeries,
      candidates: this.candidatesRepo.listCandidates(),
      macroContext: this.macroRepo.getMacroContext(),
      centralComparison: comparaison,
      rankComparison: (comp, h, wp) =>
        this.classementMacro
          .computeRanking(comp, 'global', h, wp)
          .rows.filter((r) => !r.isBaseline)
          .map((r) => ({
            id: r.id as CandidateId,
            name: r.name,
            shortName: r.shortName,
            party: r.party,
            rank: r.rank!,
            score: r.primaryValue,
          })),
    })
    if (!byParams) {
      byParams = new Map<string, MacroSensitivityResult>()
      this.sensitivityCache.set(comparaison, byParams)
    }
    byParams.set(key, result)
    return result
  }

  domain(
    comparaison: FullComparison,
    domaine: ProgramCategoryId,
    mode: EvaluationMode = 'fond',
  ): DomainRankingResult {
    return this.domainRanking.computeDomainRanking(comparaison, domaine, mode)
  }

  globalDomains(
    comparaison: FullComparison,
    mode: EvaluationMode = 'fond',
  ): GlobalDomainRankingResult {
    return this.domainRanking.computeGlobalDomainRanking(comparaison, mode)
  }
}

export class GetCandidateReportCard {
  private readonly reportCard: ReturnType<typeof createReportCardModule>
  private readonly candidates: CandidateRepositoryPort

  constructor(deps: {
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
  }) {
    this.candidates = deps.candidates
    this.reportCard = createReportCardModule(
      buildProgramsContext({ candidates: deps.candidates, programs: deps.programs }),
    )
  }

  execute(
    comparaison: FullComparison,
    candidatId: CandidateId,
    mode: EvaluationMode = 'fond',
  ): { candidate: CandidateProgram; reportCard: CandidateReportCard } {
    return {
      candidate: this.candidates.getCandidate(candidatId),
      reportCard: this.reportCard.buildReportCard(comparaison, candidatId, mode),
    }
  }
}

export type ReportCardPdfBuilder = (input: ReportCardPdfInput) => ReportCardPdfFile

export class ExportReportCardPdf {
  private readonly fileExport: FileExportPort
  private readonly loadBuildPdf: () => Promise<ReportCardPdfBuilder>
  private readonly pdfFontLoader: PdfFontLoaderPort

  constructor(deps: {
    fileExport: FileExportPort
    loadBuildPdf: () => Promise<ReportCardPdfBuilder>
    pdfFontLoader: PdfFontLoaderPort
  }) {
    this.fileExport = deps.fileExport
    this.loadBuildPdf = deps.loadBuildPdf
    this.pdfFontLoader = deps.pdfFontLoader
  }

  async execute(input: ReportCardPdfInput): Promise<ReportCardPdfFile> {
    const [buildReportCardPdf, handwritingFonts, logoJpeg] = await Promise.all([
      this.loadBuildPdf(),
      this.pdfFontLoader.loadHandwritingFonts(),
      this.pdfFontLoader.loadLogoJpeg(),
    ])
    const file = buildReportCardPdf({
      ...input,
      handwritingFonts: input.handwritingFonts ?? handwritingFonts ?? undefined,
      logoJpeg: input.logoJpeg ?? logoJpeg ?? undefined,
    })
    this.fileExport.downloadBlob(
      file.fileName,
      new Blob([file.bytes], { type: 'application/pdf' }),
    )
    return file
  }
}

export const SOURCE_CATEGORY_ORDER: readonly SourceCategory[] = [
  'programme',
  'institution',
  'institution-sectorielle',
  'academique-sectoriel',
  'academique-macro-dette',
  'academique-distribution',
  'academique-salaire-emploi',
  'academique-fiscalite-patrimoine',
  'academique-retraites',
  'academique-prix-marches',
]

export class UnknownSourceCategoryError extends Error {
  readonly category: string
  readonly sourceId: string

  constructor(category: string, sourceId: string) {
    super(`Catégorie de source inconnue « ${category} » pour la source ${sourceId}`)
    this.name = 'UnknownSourceCategoryError'
    this.category = category
    this.sourceId = sourceId
  }
}

export class GetSourceRegistry {
  private readonly sources: SourceRepositoryPort
  private readonly candidates: CandidateRepositoryPort

  constructor(deps: {
    sources: SourceRepositoryPort
    candidates: CandidateRepositoryPort
  }) {
    this.sources = deps.sources
    this.candidates = deps.candidates
  }

  execute() {
    const toutes = Object.values(this.sources.getSources())
    const parCategorie = new Map<SourceCategory, SourceReference[]>()
    for (const cat of SOURCE_CATEGORY_ORDER) parCategorie.set(cat, [])
    for (const src of toutes) {
      const entries = parCategorie.get(src.category)
      if (!entries) throw new UnknownSourceCategoryError(src.category, src.id)
      entries.push(src)
    }

    return {
      total: toutes.length,
      nbCandidats: this.candidates.listCandidates().length,
      verificationDate: this.sources.getVerificationDate(),
      labelsCategories: this.sources.getCategoryLabels(),
      ordreCategories: SOURCE_CATEGORY_ORDER,
      byCategory: parCategorie,
    }
  }
}

export class GetMethodology {
  private readonly macro: MacroRepositoryPort
  private readonly programs: ProgramCatalogRepositoryPort & SectoralPrecedentsRepositoryPort
  private readonly candidates: CandidateRepositoryPort
  private readonly sourceRegistry: GetSourceRegistry
  private readonly consulterTrajectoire: GetBaselineTrajectory
  private cacheTrajectoire: BaselineTrajectory | null = null
  private cacheSensitivity: MacroSensitivityResult | null = null

  constructor(deps: {
    macro: MacroRepositoryPort
    programs: ProgramCatalogRepositoryPort & SectoralPrecedentsRepositoryPort
    candidates: CandidateRepositoryPort
    sourceRegistry: GetSourceRegistry
    distribution?: DistributionModule
    engine?: MacroEngine
  }) {
    this.macro = deps.macro
    this.programs = deps.programs
    this.candidates = deps.candidates
    this.sourceRegistry = deps.sourceRegistry
    this.consulterTrajectoire = new GetBaselineTrajectory(deps.macro, {
      distribution: deps.distribution,
      engine: deps.engine,
    })
  }

  execute() {
    if (!this.cacheTrajectoire) {
      this.cacheTrajectoire = this.consulterTrajectoire.execute()
    }
    const ctxMacro = this.macro.getMacroContext()
    if (!this.cacheSensitivity) {
      const allSeries = this.candidates.listAllSeries()
      const baselineSeries = allSeries.find((s) => s.id === 'baseline')!
      const { computeRanking } = createRankingModule(allSeries)
      this.cacheSensitivity = computeMacroSensitivity({
        scenario: DEFAULT_SCENARIO,
        horizon: '2027-2035',
        weightProfile: DEFAULT_MACRO_WEIGHT_PROFILE,
        baselineSeries,
        candidates: this.candidates.listCandidates(),
        macroContext: ctxMacro,
        rankComparison: (comp, h, wp) =>
          computeRanking(comp, 'global', h, wp)
            .rows.filter((r) => !r.isBaseline)
            .map((r) => ({
              id: r.id as CandidateId,
              name: r.name,
              shortName: r.shortName,
              party: r.party,
              rank: r.rank!,
              score: r.primaryValue,
            })),
      })
    }
    const registreSources = this.sourceRegistry.execute()

    return {
      baseline2026: ctxMacro.baseline2026,
      distributionCalibration: ctxMacro.distributionCalibration,
      trajectoireBase: this.cacheTrajectoire,
      sensitivitySummary: this.cacheSensitivity,
      historicalPrecedents: this.macro.listHistoricalPrecedents(),
      precedentsSectoriels: this.programs.listSectoralPrecedents(),
      categoriesById: this.programs.getCategoriesById(),
      categoriesCount: this.programs.getCategoryMetadata().categoriesCount,
      nbCandidats: this.candidates.listCandidates().length,
      registreSources,
    }
  }
}
