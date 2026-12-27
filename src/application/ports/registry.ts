/** Port sortant de consultation du registre des mesures sourcées. */
import type { ProgramCategoryId } from '../../domain/programs/types'
import type { RegistryIndex, MeasuresByAxis } from '../../domain/registry/registry'
import type { CandidateId } from '../../domain/shared/types'

export interface RegistrySourcePort {
  readIndex(): Promise<RegistryIndex>
  readMeasures(candidatId: CandidateId, categorieId: ProgramCategoryId): Promise<MeasuresByAxis>
}
