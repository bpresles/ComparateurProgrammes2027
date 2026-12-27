/** Ports sortants de lecture des référentiels statiques (adaptés par `adapters/secondary/statique/`). */
import type { ReformulationLexicons } from '../../domain/ingestion/contracts'
import type { TaxSchedulesByCandidate } from '../../domain/macroeconomics/taxBrackets'
import type {
  SocietyChoicesConfig,
  ProposalDictionary,
  ReferenceTaxationData,
  ReferenceSampleProfile,
  ReferenceAgeBracket,
} from '../../domain/myCandidate/contracts'
import type {
  ProgramCategoryId,
  ProgramCategoryData,
  SectoralPrecedent,
  CategoryDefinition,
} from '../../domain/programs/types'
import type { MacroContext, ProgramsContext } from '../../domain/shared/dataContracts'
import type {
  CandidateId,
  SeriesMetadata,
  HistoricalPrecedent,
  CandidateProgram,
  SourceId,
  SourceReference,
} from '../../domain/shared/types'

export interface CandidateRepositoryPort {
  listCandidates(): readonly CandidateProgram[]
  getCandidate(id: CandidateId): CandidateProgram
  getBaseline(): SeriesMetadata
  listAllSeries(): readonly SeriesMetadata[]
  getSpectrumOrder(): readonly CandidateId[]
  listCandidatesSpectrum(): readonly CandidateProgram[]
  sortLeftToRight(ids: readonly CandidateId[]): CandidateId[]
  getTaxSchedules(): TaxSchedulesByCandidate
}

export interface MacroRepositoryPort {
  getMacroContext(): MacroContext
  listHistoricalPrecedents(): readonly HistoricalPrecedent[]
}

export interface CategoryMetadata {
  readonly axesPerCategoryLabel: string
  readonly dimensionsPerCategoryLabel: string
  readonly domainWeightLabel: string
  readonly totalAxesCount: number
  readonly categoriesCount: number
}

export interface ProgramRepositoryPort {
  listCategories(): readonly CategoryDefinition[]
  getCategoriesById(): Readonly<Record<ProgramCategoryId, CategoryDefinition>>
  getThematicPrograms(): Readonly<Record<ProgramCategoryId, ProgramCategoryData>>
  getCategoryMetadata(): CategoryMetadata
  getProgramsContext(candidats: CandidateRepositoryPort): ProgramsContext
  listSectoralPrecedents(): readonly SectoralPrecedent[]
}

export interface TaxRepositoryPort {
  getTaxData(): ReferenceTaxationData
  listAgeBrackets(): readonly ReferenceAgeBracket[]
  listSampleProfiles(): readonly ReferenceSampleProfile[]
}

/** Port séparé pour préserver le code-splitting de `dictionnairePropositions.json`. */
export interface ProposalRepositoryPort {
  getDictionary(): ProposalDictionary
  getSocietyChoicesConfig(): SocietyChoicesConfig
}

export interface SourceRepositoryPort {
  getSources(): Readonly<Record<SourceId, SourceReference>>
  getCategoryLabels(): Readonly<Record<SourceReference['category'], string>>
  getVerificationDate(): string
}

/** Port offline CLI uniquement (ne doit jamais être câblé dans le bundle navigateur). */
export interface LexiconRepositoryPort {
  getReformulationLexicons(): ReformulationLexicons
}
