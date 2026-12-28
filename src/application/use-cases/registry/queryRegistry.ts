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

export class UnknownCategoryError extends Error {
  constructor(categoryId: ProgramCategoryId) {
    super(`Catégorie inconnue dans le registre des mesures : ${categoryId}`)
    this.name = 'UnknownCategoryError'
  }
}

export class QueryAxisMeasures {
  private readonly options: {
    registry: RegistrySourcePort
    axesByCategory: Readonly<Record<ProgramCategoryId, { axes: readonly { id: string }[] }>>
  }

  constructor(options: QueryAxisMeasures['options']) {
    this.options = options
  }

  async execute({ candidateId, categoryId, axisId }: MeasuresRequest): Promise<readonly RecordedMeasure[]> {
    const category = this.options.axesByCategory[categoryId]
    if (!category) throw new UnknownCategoryError(categoryId)
    if (!category.axes.some((a) => a.id === axisId)) {
      throw new UnknownAxisError(axisId, categoryId)
    }
    const parAxe = await this.options.registry.readMeasures(candidateId, categoryId)
    return parAxe[axisId] ?? []
  }
}

export class CountAxisMeasures {
  private readonly options: { registry: RegistrySourcePort }

  constructor(options: CountAxisMeasures['options']) {
    this.options = options
  }

  async execute({ candidateId, axisId }: Pick<MeasuresRequest, 'candidateId' | 'axisId'>): Promise<number> {
    const index = await this.options.registry.readIndex()
    return index[candidateId]?.[axisId] ?? 0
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
