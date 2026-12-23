/** Cas d’usage de consultation du registre des mesures. */
import {
  AxeInconnuError,
  calculerCouverture,
  type CouvertureRegistre,
  type IndexRegistre,
  type MesureRecensee,
  type MesuresParAxe,
} from '../model/registre'
import type { CategorieProgrammeId, MesureThematique } from '../model/programmesTypes'
import type { CandidatId } from '../model/types'

export interface SourceRegistre {
  lireIndex(): Promise<IndexRegistre>
  lireMesures(candidatId: CandidatId, categorieId: CategorieProgrammeId): Promise<MesuresParAxe>
}

export interface DemandeMesures {
  candidatId: CandidatId
  categorieId: CategorieProgrammeId
  axeId: string
}

export class ConsulterMesuresAxe {
  private readonly options: {
    registre: SourceRegistre
    axesParCategorie: Readonly<Record<CategorieProgrammeId, { axes: readonly { id: string }[] }>>
  }

  constructor(options: ConsulterMesuresAxe['options']) {
    this.options = options
  }

  async execute({ candidatId, categorieId, axeId }: DemandeMesures): Promise<readonly MesureRecensee[]> {
    if (!this.options.axesParCategorie[categorieId].axes.some((a) => a.id === axeId)) {
      throw new AxeInconnuError(axeId, categorieId)
    }
    const parAxe = await this.options.registre.lireMesures(candidatId, categorieId)
    return parAxe[axeId] ?? []
  }
}

export class CompterMesuresAxe {
  private readonly options: { registre: SourceRegistre }

  constructor(options: CompterMesuresAxe['options']) {
    this.options = options
  }

  async execute({ candidatId, axeId }: Pick<DemandeMesures, 'candidatId' | 'axeId'>): Promise<number> {
    const index = await this.options.registre.lireIndex()
    return index[candidatId]?.[axeId] ?? 0
  }
}

export class MesurerCouverture {
  private readonly options: {
    registre: SourceRegistre
    fiches: (candidatId: CandidatId) => readonly Pick<MesureThematique, 'axeId' | 'niveauPrecision'>[]
  }

  constructor(options: MesurerCouverture['options']) {
    this.options = options
  }

  async execute(candidatId: CandidatId): Promise<CouvertureRegistre> {
    const index = await this.options.registre.lireIndex()
    return calculerCouverture(this.options.fiches(candidatId), index[candidatId] ?? {})
  }
}
