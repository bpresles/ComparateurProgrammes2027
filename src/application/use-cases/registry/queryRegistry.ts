/** Cas d’usage de consultation du registre des mesures sourcées. */
import type { ProgramCategoryId, ThematicMeasure } from '../../../domain/programs/types'
import {
  UnknownAxisError,
  computeCoverage,
  type RegistryCoverage,
  type RecordedMeasure,
} from '../../../domain/registry/registry'
import type { CandidateId } from '../../../domain/shared/types'
import type { RegistrySourcePort } from '../../ports/registry'

export interface MeasuresRequest {
  candidateId: CandidateId
  categoryId: ProgramCategoryId
  axisId: string
}

export class QueryAxisMeasures {
  private readonly options: {
    registry: RegistrySourcePort
    axesByCategory: Readonly<Record<ProgramCategoryId, { axes: readonly { id: string }[] }>>
  }

  constructor(options: QueryAxisMeasures['options']) {
    this.options = options
  }

  async execute({ candidateId: candidatId, categoryId: categorieId, axisId: axeId }: MeasuresRequest): Promise<readonly RecordedMeasure[]> {
    if (!this.options.axesByCategory[categorieId].axes.some((a) => a.id === axeId)) {
      throw new UnknownAxisError(axeId, categorieId)
    }
    const parAxe = await this.options.registry.readMeasures(candidatId, categorieId)
    return parAxe[axeId] ?? []
  }
}

export class CountAxisMeasures {
  private readonly options: { registry: RegistrySourcePort }

  constructor(options: CountAxisMeasures['options']) {
    this.options = options
  }

  async execute({ candidateId: candidatId, axisId: axeId }: Pick<MeasuresRequest, 'candidateId' | 'axisId'>): Promise<number> {
    const index = await this.options.registry.readIndex()
    return index[candidatId]?.[axeId] ?? 0
  }
}

export class MeasureCoverage {
  private readonly options: {
    registry: RegistrySourcePort
    entries: (candidatId: CandidateId) => readonly Pick<ThematicMeasure, 'axisId' | 'precisionLevel'>[]
  }

  constructor(options: MeasureCoverage['options']) {
    this.options = options
  }

  async execute(candidatId: CandidateId): Promise<RegistryCoverage> {
    const index = await this.options.registry.readIndex()
    return computeCoverage(this.options.entries(candidatId), index[candidatId] ?? {})
  }
}
