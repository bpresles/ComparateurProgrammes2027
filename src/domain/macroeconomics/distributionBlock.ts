/** Bloc de distribution : effets directs d'une mesure et application annuelle au point simulé. */
import type {
  AnnualPoint,
  DistributionFlow,
  EngineOptions,
  InstrumentDirection,
} from '../shared/types'
import type { DistributionModule, MeasureDistributionRule } from './distribution'

export interface MeasureDistributionEffect {
  readonly incomeFlow: DistributionFlow | undefined
  readonly cpiPriceShockPts: number
  readonly energyPriceShockPts: number
}

export function computeMeasureDistributionEffect(
  rule: MeasureDistributionRule,
  amountBnConst: number,
  categoryDirection: InstrumentDirection,
  householdConsumption2026Bn: number,
): MeasureDistributionEffect {
  const incomeFlow =
    rule.incomeFlows && Math.abs(amountBnConst) > 1e-12
      ? {
          component: rule.incomeFlows.component,
          minPercentile: rule.incomeFlows.minPercentile,
          maxPercentile: rule.incomeFlows.maxPercentile,
          incomeAmountBnConst:
            amountBnConst *
            rule.incomeFlows.disposableIncomeShare *
            (categoryDirection === 'depense' ? 1 : -1),
        }
      : undefined

  let cpiPriceShockPts = 0
  let energyPriceShockPts = 0
  if (rule.cpiPricePassthrough !== 0) {
    const chocPrix =
      (amountBnConst / householdConsumption2026Bn) * rule.cpiPricePassthrough * 100
    cpiPriceShockPts += chocPrix
    if (rule.energyPriceShock) energyPriceShockPts += chocPrix
  }

  return { incomeFlow, cpiPriceShockPts, energyPriceShockPts }
}

export interface YearDistributionApplication {
  readonly point: AnnualPoint
  readonly base: AnnualPoint
  readonly base2026: AnnualPoint
  readonly distributionFlows: readonly DistributionFlow[]
  readonly targetMinWagePct: number
  readonly cumulativeEnergyShockIndex: number
  readonly options: EngineOptions
}

export function applyYearDistribution(
  applyDistributionAtPoint: DistributionModule['applyDistributionAtPoint'],
  input: YearDistributionApplication,
): AnnualPoint {
  return applyDistributionAtPoint({
    point: input.point,
    base: input.base,
    base2026: input.base2026,
    distributionFlows: input.distributionFlows,
    targetMinWagePct: input.targetMinWagePct,
    cumulativeEnergyShockIndex: input.cumulativeEnergyShockIndex,
    options: input.options,
  })
}
