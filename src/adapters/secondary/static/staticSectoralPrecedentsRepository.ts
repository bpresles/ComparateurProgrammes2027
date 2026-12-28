/** Adaptateur secondaire statique pour les précédents sectoriels. */
import type { SectoralPrecedentsRepositoryPort } from '../../../application/ports/repositories'
import { SECTORAL_PRECEDENTS } from './data/sectoralPrecedents'

export function createStaticSectoralPrecedentsRepository(): SectoralPrecedentsRepositoryPort {
  return {
    listSectoralPrecedents: () => SECTORAL_PRECEDENTS,
  }
}
