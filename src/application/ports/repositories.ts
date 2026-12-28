/** Ports sortants de lecture des référentiels statiques (adaptés par `adapters/secondary/static/`). */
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
import type { MacroContext } from '../../domain/shared/dataContracts'
import type {
  CandidateId,
  SeriesMetadata,
  HistoricalPrecedent,
  CandidateProgram,
  SourceId,
  SourceReference,
  SourceSummary,
} from '../../domain/shared/types'

export interface CandidateRepositoryPort {
  listCandidates(): readonly CandidateProgram[]
  getCandidate(id: CandidateId): CandidateProgram
  getBaseline(): SeriesMetadata
  listAllSeries(): readonly SeriesMetadata[]
  getSpectrumOrder(): readonly CandidateId[]
  listCandidatesSpectrum(): readonly CandidateProgram[]
  sortLeftToRight(ids: readonly CandidateId[]): CandidateId[]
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

export interface ProgramCatalogRepositoryPort {
  listCategories(): readonly CategoryDefinition[]
  getCategoriesById(): Readonly<Record<ProgramCategoryId, CategoryDefinition>>
  getCategoryMetadata(): CategoryMetadata
}

export interface SectoralPrecedentsRepositoryPort {
  listSectoralPrecedents(): readonly SectoralPrecedent[]
}

export interface ProgramRepositoryPort
  extends ProgramCatalogRepositoryPort,
    SectoralPrecedentsRepositoryPort {
  getThematicPrograms(): Readonly<Record<ProgramCategoryId, ProgramCategoryData>>
}

export interface TaxRepositoryPort {
  getTaxData(): ReferenceTaxationData
  listAgeBrackets(): readonly ReferenceAgeBracket[]
  listSampleProfiles(): readonly ReferenceSampleProfile[]
  getTaxSchedules(): TaxSchedulesByCandidate
}

/** Port séparé pour préserver le code-splitting du dictionnaire des propositions. */
export interface ProposalRepositoryPort {
  getDictionary(): ProposalDictionary
  getSocietyChoicesConfig(): SocietyChoicesConfig
  /** Charge à la demande les explications et mesures d’origine d’un domaine (no-op en statique). */
  loadDomainDetails(domain: ProgramCategoryId): Promise<void>
  /** Charge tous les fragments de détails (no-op en statique). */
  loadAllDomainDetails(): Promise<void>
  /** Abonnement aux chargements de fragments (pour re-rendre les propositions enrichies). */
  subscribeDetails(listener: () => void): () => void
}

export interface SourceLookupRepositoryPort {
  getSource(id: SourceId): SourceSummary
}

export interface SourceMetadataRepositoryPort {
  getCategoryLabels(): Readonly<Record<SourceReference['category'], string>>
  getVerificationDate(): string
  getSourceCount(): number
}

export interface SourceSummaryRepositoryPort
  extends SourceLookupRepositoryPort,
    SourceMetadataRepositoryPort {}

export interface SourceRepositoryPort extends SourceSummaryRepositoryPort {
  getSources(): Readonly<Record<SourceId, SourceReference>>
}

/** Port offline CLI uniquement (ne doit jamais être câblé dans le bundle navigateur). */
export interface LexiconRepositoryPort {
  getReformulationLexicons(): ReformulationLexicons
}
