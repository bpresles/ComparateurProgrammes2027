/** Construction pure du point annuel simulé avant application distributionnelle. */
import type { AnnualPoint } from '../shared/types'
import type { PublicFinancesResult } from './publicFinancesBlock'

export interface ProgramYearPointInput {
  readonly year: number
  readonly pibNominal: number
  readonly pibReel: number
  readonly pibPotentiel: number
  readonly deflateur: number
  readonly outputGap: number
  readonly croissanceReelle: number
  readonly croissancePotentielle: number
  readonly inflation: number
  readonly inflationConso: number
  readonly indicePrixConso: number
  readonly chomageBit: number
  readonly nairu: number
  readonly finances: PublicFinancesResult
  readonly fuiteExterieureActive: boolean
  readonly ogFiscalBrut: number
}

export function buildProgramYearPoint(input: ProgramYearPointInput): AnnualPoint {
  const finances = input.finances
  return {
    year: input.year,
    nominalGdp: input.pibNominal,
    realGdp: input.pibReel,
    potentialGdp: input.pibPotentiel,
    deflator: input.deflateur,
    outputGap: input.outputGap,
    realGrowth: input.croissanceReelle,
    potentialGrowth: input.croissancePotentielle,
    inflation: input.inflation,
    cpiInflation: input.inflationConso,
    cpiIndex: input.indicePrixConso,
    iloUnemployment: input.chomageBit,
    nairu: input.nairu,
    revenueBn: finances.recettesMd,
    primarySpendingBn: finances.depensesPrimairesMd,
    interestExpenseBn: finances.chargeInteretsMd,
    totalSpendingBn: finances.depensesTotalesMd,
    deficitBn: finances.deficitMd,
    equityPurchasesBn: finances.achatsTitresMd,
    debtBn: finances.detteMd,
    revenuePct: (finances.recettesMd / input.pibNominal) * 100,
    spendingPct: (finances.depensesTotalesMd / input.pibNominal) * 100,
    deficitPct: (finances.deficitMd / input.pibNominal) * 100,
    debtPct: (finances.detteMd / input.pibNominal) * 100,
    sovereignSpread: finances.spreadSouverain,
    marketRate: finances.tauxMarche,
    implicitRate: finances.tauxApparent,
    directNewRevenueBn: finances.recettesNouvellesDirectesMd,
    externalLeakageActive: input.fuiteExterieureActive,
    rawFiscalOg: input.ogFiscalBrut,
    livingStandardGini: 0,
    povertyRate: 0,
    realMedianLivingStandard: 0,
    medianPurchasingPower: 100,
  }
}
