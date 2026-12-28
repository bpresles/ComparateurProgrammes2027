/** Moteur macroéconomique pur (offre, demande, marché du travail, finances publiques, dette). */
import type { MacroContext } from '../shared/dataContracts'
import type {
  InstrumentCategory,
  DistributionFlow,
  MonetaryLeverLine,
  StructuralLevers,
  ProgramMeasure,
  EngineOptions,
  LegalTier,
  AnnualPoint,
  CandidateProgram,
  SimulationResult,
  ExecutionScenario,
  MeasureSubType,
} from '../shared/types'
import { createDistributionModule, type PointDistributionContext, type DistributionModule } from './distribution'
import { clamp } from './math'
import type { MacroEnvironment } from './engineEnvironment'
import {
  effectiveMeasureAmount as effectiveMeasureAmountFor,
  investmentPlanRealizationRatio,
  measureExecutionRate as measureExecutionRateFor,
  measureProfile,
  monetaryLeverExecutionRate as monetaryLeverExecutionRateFor,
  offGovernmentInvestmentExecutionRate as offGovernmentInvestmentExecutionRateFor,
  priceRegulationExecutionRate,
  residualEcbStockRatio as residualEcbStockRatioFor,
} from './executionRates'
import {
  aggregateYearMeasures as aggregateYearMeasuresFor,
} from './yearlyMeasures'
import type { YearlyAggregates } from './yearlyMeasures'
import { advanceSupplyState, computeOfferBlock } from './offerBlock'
import { computeDemandBlock } from './demandBlock'
import { computeLaborBlock } from './laborBlock'
import { computePublicFinances } from './publicFinancesBlock'
import { buildProgramYearPoint } from './programYearPoint'
import { applyYearDistribution } from './distributionBlock'
import { computeMigrationFlows, computeSectorJobFlows } from './flowImpulses'
import {
  createInitialProgramSimulationState,
  type ProgramSimulationState,
} from './programSimulationState'

export type { YearlyAggregates } from './yearlyMeasures'

export interface ProgramSimulationInput {
  id: string
  name: string
  measures: readonly ProgramMeasure[]
  levers: StructuralLevers
}

export interface YearDistributionContext {
  reformYearIndex: number
  distributionFlows: DistributionFlow[]
  targetMinWagePct: number
  cumulativeEnergyShockIndex: number
}

export function createMacroEngine(ctx: MacroContext, distOverride?: DistributionModule) {
  const {
    years: YEARS,
    baseline2026: BASELINE_2026,
    baselineTrend: BASELINE_TREND_PARAMS,
    modelParameters: pm,
    distributionCalibration: cal,
  } = ctx
  const { laborCoeff: LABOR_COEFF } = pm
  const dist = distOverride ?? createDistributionModule(cal)
  const { applyDistributionAtPoint, regleDistributionMesure: measureDistributionRule } = dist

  const env: MacroEnvironment = {
    baseline2026: BASELINE_2026,
    householdConsumption2026Bn: cal.householdConsumption2026Bn,
    demandCoeff: pm.demandCoeff,
    supplyCoeff: pm.supplyCoeff,
    laborCoeff: LABOR_COEFF,
    financesCoeff: pm.financesCoeff,
    categoryDirection: pm.categoryDirection,
    irfTable: pm.irfTable,
    medianLeverExecutionRates: pm.medianLeverExecutionRates,
    medianExecutionRates: pm.medianExecutionRates,
    medianSubTypeExecutionRates: pm.medianSubTypeExecutionRates,
    medianTierBRates: pm.medianTierBRates,
    legalTierRates: pm.legalTierRates,
  }

  function residualEcbStockRatio(annee: number): number {
    return residualEcbStockRatioFor(env, annee)
  }

  function measureExecutionRate(
    categorie: InstrumentCategory,
    sousType: MeasureSubType | undefined,
    scenario: ExecutionScenario,
    montantAnneePleine?: number,
    palierJuridique: LegalTier = 'A',
    transfertInterneApu = false,
  ): number {
    return measureExecutionRateFor(
      env,
      categorie,
      sousType,
      scenario,
      montantAnneePleine,
      palierJuridique,
      transfertInterneApu,
    )
  }

  function effectiveMeasureAmount(m: ProgramMeasure, scenario: ExecutionScenario): number {
    return effectiveMeasureAmountFor(env, m, scenario)
  }

  function monetaryLeverExecutionRate(
    ligne: MonetaryLeverLine,
    scenario: ExecutionScenario,
  ): number {
    return monetaryLeverExecutionRateFor(env, ligne, scenario)
  }

  function offGovernmentInvestmentExecutionRate(
    h: NonNullable<StructuralLevers['offGovernmentInvestment']>,
    scenario: ExecutionScenario,
  ): number {
    return offGovernmentInvestmentExecutionRateFor(env, h, scenario)
  }

  function aggregateYearMeasures(
    mesures: readonly ProgramMeasure[],
    leviers: StructuralLevers,
    indexAnneeReforme: number,
    scenario: ExecutionScenario,
  ): YearlyAggregates {
    return aggregateYearMeasuresFor(
      env,
      mesures,
      leviers,
      indexAnneeReforme,
      scenario,
      measureDistributionRule,
    )
  }

  function createPoint2026(og2026: number, options: EngineOptions = {}): AnnualPoint {
    const y = BASELINE_2026.nominalGdpBn
    const recettesMd = (BASELINE_2026.revenuePctGdp / 100) * y
    const depensesPrimairesMd = (BASELINE_2026.primarySpendingPctGdp / 100) * y
    const chargeInteretsMd = (BASELINE_2026.interestPctGdp / 100) * y
    const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
    const deficitMd = depensesTotalesMd - recettesMd
    const detteMd = BASELINE_2026.debt2026Bn
    const pibPotentiel = y / (1 + og2026 / 100)

    const point: AnnualPoint = {
      year: BASELINE_2026.year,
      nominalGdp: y,
      realGdp: y,
      potentialGdp: pibPotentiel,
      deflator: 1.0,
      outputGap: og2026,
      realGrowth: BASELINE_2026.realGrowthPct,
      potentialGrowth: BASELINE_2026.realGrowthPct,
      inflation: BASELINE_2026.deflatorPct,
      cpiInflation: BASELINE_2026.cpiInflationPct,
      cpiIndex: 1,
      iloUnemployment: BASELINE_2026.iloUnemploymentPct,
      nairu: BASELINE_2026.nairuPct,
      revenueBn: recettesMd,
      primarySpendingBn: depensesPrimairesMd,
      interestExpenseBn: chargeInteretsMd,
      totalSpendingBn: depensesTotalesMd,
      deficitBn: deficitMd,
      equityPurchasesBn: 0,
      debtBn: detteMd,
      revenuePct: (recettesMd / y) * 100,
      spendingPct: (depensesTotalesMd / y) * 100,
      deficitPct: (deficitMd / y) * 100,
      debtPct: (detteMd / y) * 100,
      sovereignSpread: 0,
      marketRate: BASELINE_TREND_PARAMS.oatMarketRatePct[0] ?? 0,
      implicitRate: BASELINE_2026.implicitRatePct,
      directNewRevenueBn: 0,
      externalLeakageActive: false,
      rawFiscalOg: 0,
      livingStandardGini: 0,
      povertyRate: 0,
      realMedianLivingStandard: 0,
      medianPurchasingPower: 100,
    }
    return applyDistributionAtPoint({ point, base: point, base2026: point, options })
  }

  /** Calcule la trajectoire tendancielle « Sans réforme » (2026–2035), alignée sur Insee / Banque de France / PLF 2027. */
  function computeBaselineTrajectory(options: EngineOptions = {}): AnnualPoint[] {
    const ogSerie = options.ogBaseOverride ?? BASELINE_TREND_PARAMS.outputGapPct
    const base2026 = createPoint2026(ogSerie[0] ?? 0, options)
    const points: AnnualPoint[] = [base2026]

    for (let i = 1; i < YEARS.length; i++) {
      const prev = points[i - 1]
      const annee = YEARS[i]
      if (prev === undefined || annee === undefined) {
        throw new Error(`Point de référence manquant à l’indice ${i}`)
      }
      const gPot = BASELINE_TREND_PARAMS.potentialGrowthPct[i] ?? 0
      const og = ogSerie[i] ?? 0
      const pi = BASELINE_TREND_PARAMS.inflationPct[i] ?? 0
      const inflationConso = BASELINE_TREND_PARAMS.cpiInflationPct[i] ?? 0
      const indicePrixConso = prev.cpiIndex * (1 + inflationConso / 100)
      const nairu = BASELINE_TREND_PARAMS.nairuPct[i] ?? 0
      const tauxMarche = BASELINE_TREND_PARAMS.oatMarketRatePct[i] ?? 0

      const pibPotentiel = prev.potentialGdp * (1 + gPot / 100)
      const pibReel = pibPotentiel * (1 + og / 100)
      const croissanceReelle = (pibReel / prev.realGdp - 1) * 100
      const deflateur = prev.deflator * (1 + pi / 100)
      const pibNominal = prev.nominalGdp * (1 + croissanceReelle / 100) * (1 + pi / 100)

      const chomageBit = clamp(
        prev.iloUnemployment -
          LABOR_COEFF.okun * (croissanceReelle - gPot) +
          LABOR_COEFF.nairuConvergence * (nairu - prev.iloUnemployment),
        LABOR_COEFF.minUnemployment,
        LABOR_COEFF.maxUnemployment,
      )

      const recettesMd = (BASELINE_2026.revenuePctGdp / 100) * pibNominal
      const depPrimPct = BASELINE_TREND_PARAMS.primarySpendingPctGdp[i] ?? 0
      const depensesPrimairesMd = (depPrimPct / 100) * pibNominal
      const interetsFixesPct = BASELINE_TREND_PARAMS.interestPctGdp[i] ?? null
      let chargeInteretsMd: number
      if (interetsFixesPct !== null) {
        chargeInteretsMd = (interetsFixesPct / 100) * pibNominal
      } else {
        // Renouvellement progressif du stock existant (maturité 8,5 ans, mu = 0,118) et financement du besoin net
        // nouveau au taux OAT de marché : assure une convergence cohérente du taux apparent (CE DSM 2025 / PFL 2026).
        const prev2 = (i >= 2 ? points[i - 2] : prev) ?? prev
        const partAncienne =
          prev.debtBn > 0
            ? clamp(((1 - BASELINE_2026.rolloverRate) * prev2.debtBn) / prev.debtBn, 0, 1)
            : 0
        const tauxApparentCourant =
          partAncienne * prev.implicitRate + (1 - partAncienne) * tauxMarche
        chargeInteretsMd = (tauxApparentCourant / 100) * prev.debtBn
      }
      const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
      const deficitMd = depensesTotalesMd - recettesMd
      const detteMd = prev.debtBn + deficitMd

      const point: AnnualPoint = {
        year: annee,
        nominalGdp: pibNominal,
        realGdp: pibReel,
        potentialGdp: pibPotentiel,
        deflator: deflateur,
        outputGap: og,
        realGrowth: croissanceReelle,
        potentialGrowth: gPot,
        inflation: pi,
        cpiInflation: inflationConso,
        cpiIndex: indicePrixConso,
        iloUnemployment: chomageBit,
        nairu,
        revenueBn: recettesMd,
        primarySpendingBn: depensesPrimairesMd,
        interestExpenseBn: chargeInteretsMd,
        totalSpendingBn: depensesTotalesMd,
        deficitBn: deficitMd,
        equityPurchasesBn: 0,
        debtBn: detteMd,
        revenuePct: (recettesMd / pibNominal) * 100,
        spendingPct: (depensesTotalesMd / pibNominal) * 100,
        deficitPct: (deficitMd / pibNominal) * 100,
        debtPct: (detteMd / pibNominal) * 100,
        sovereignSpread: 0,
        marketRate: tauxMarche,
        implicitRate: prev.debtBn > 0 ? (chargeInteretsMd / prev.debtBn) * 100 : BASELINE_2026.implicitRatePct,
        directNewRevenueBn: 0,
        externalLeakageActive: false,
        rawFiscalOg: 0,
        livingStandardGini: 0,
        povertyRate: 0,
        realMedianLivingStandard: 0,
        medianPurchasingPower: 100,
      }
      points.push(
        applyDistributionAtPoint({ point, base: point, base2026, options }),
      )
    }

    return points
  }

  /**
   * Calcule le contexte distributionnel exact pour une année cible (sans alourdir `PointAnnuel`),
   * en réutilisant la même logique que `simulerProgramme`.
   */
  function computeYearDistributionContext(
    programme: ProgramSimulationInput | CandidateProgram,
    scenario: ExecutionScenario,
    annee: number,
  ): YearDistributionContext {
    const is100 = scenario === '100'
    const indexCible = YEARS.indexOf(annee as (typeof YEARS)[number])
    if (indexCible <= 0) {
      return {
        reformYearIndex: -1,
        distributionFlows: [],
        targetMinWagePct: 0,
        cumulativeEnergyShockIndex: 1,
      }
    }

    let indiceChocEnergieCumul = 1
    let chocPrixEnergiePrec = 0
    let fluxDistribution: DistributionFlow[] = []
    let smicCiblePct = 0

    for (let i = 1; i <= indexCible; i++) {
      const k = i - 1
      const agg = aggregateYearMeasures(programme.measures, programme.levers, k, scenario)
      const piReg = programme.levers.energyPriceRegulation
        ? (programme.levers.energyPriceRegulation.inflationImpactProfilePts[k] ?? 0) *
          priceRegulationExecutionRate(env, programme.levers.energyPriceRegulation, scenario)
        : 0
      indiceChocEnergieCumul = Math.max(
        0.01,
        indiceChocEnergieCumul *
          (1 + (piReg + agg.directEnergyPriceShockPts - chocPrixEnergiePrec) / 100),
      )
      chocPrixEnergiePrec = agg.directEnergyPriceShockPts

      if (i === indexCible) {
        fluxDistribution = agg.distributionFlows
        smicCiblePct = programme.levers.minWageRealShockPct
          ? programme.levers.minWageRealShockPct.targetPct *
            (programme.levers.minWageRealShockPct.profile[k] ?? 1) *
            (is100 ? 1.0 : env.medianLeverExecutionRates.smic)
          : 0
      }
    }

    return {
      reformYearIndex: indexCible - 1,
      distributionFlows: fluxDistribution,
      targetMinWagePct: smicCiblePct,
      cumulativeEnergyShockIndex: indiceChocEnergieCumul,
    }
  }

  /**
   * Simule la trajectoire macroéconomique et budgétaire 2026–2035 d'un programme
   * à partir d'une trajectoire de référence déjà calculée (lecture seule).
   */
  function simulateProgramFromBaseline(
    programme: ProgramSimulationInput | CandidateProgram,
    scenario: ExecutionScenario,
    base: readonly AnnualPoint[],
    options: EngineOptions = {},
  ): SimulationResult {
    const firstBase = base[0]
    if (firstBase === undefined) {
      throw new Error('Trajectoire de référence vide')
    }
    const points: AnnualPoint[] = [{ ...firstBase }]
    const is100 = scenario === '100'
    const ratioInvestPlan = investmentPlanRealizationRatio(
      env,
      programme.measures,
      programme.levers,
      scenario,
    )
    let state: ProgramSimulationState = createInitialProgramSimulationState()

    for (let i = 1; i < YEARS.length; i++) {
      const k = i - 1
      const annee = YEARS[i]
      const prev = points[i - 1]
      const b = base[i]
      const bPrev = base[i - 1]
      if (
        annee === undefined ||
        prev === undefined ||
        b === undefined ||
        bPrev === undefined
      ) {
        throw new Error(`Point manquant à l’indice ${i}`)
      }

      const agg = aggregateYearMeasures(programme.measures, programme.levers, k, scenario)

      const sectorJobs = computeSectorJobFlows({
        investSectorJobs: programme.levers.investSectorJobs,
        profileIndex: k,
        is100,
        ratioInvestPlan,
        previousState: state.sectorJobs,
      })
      const migration = computeMigrationFlows(env, {
        migration: programme.levers.migrationActivePopulationM,
        scenario,
        profileIndex: k,
        previousState: state.migration,
      })

      // 1. Bloc Offre : PIB potentiel Y*_t (rendement durable à 2 %/an net uniquement sur l'ajout net de capacité productive)
      const offer = computeOfferBlock(env, {
        levers: programme.levers,
        profileIndex: k,
        is100,
        previousSupply: state.supply,
        previousSmoothing: state.offerSmoothing,
        prevPoint: prev,
        baselinePoint: b,
        aggregates: agg,
        immigresFilieres: sectorJobs.immigresFilieres,
        actifsMigPolitique: migration.actifsMigPolitique,
      })

      // 2. Bloc Demande : convolution IRF, fuite extérieure (demande courante + FBCF équipements), taux, prix
      const demand = computeDemandBlock(env, {
        levers: programme.levers,
        scenario,
        profileIndex: k,
        is100,
        previousState: state.demand,
        prevPoint: prev,
        baselinePoint: b,
        baselinePrevPoint: bPrev,
        aggregates: agg,
        pibPotentiel: offer.pibPotentiel,
        deltaActifsMigPolitique: migration.deltaActifsMigPolitique,
      })

      // 3. Marché du travail : NAIRU, loi d'Okun, emplois publics et emplois directs des filières productives
      const labor = computeLaborBlock(env, {
        levers: programme.levers,
        profileIndex: k,
        is100,
        previousState: state.labor,
        prevPoint: prev,
        baselinePoint: b,
        aggregates: agg,
        smicCible: demand.smicCible,
        ageCible: offer.ageCible,
        croissanceReelle: demand.croissanceReelle,
        croissancePotentielle: offer.croissancePotentielle,
        actifsMigPolitique: migration.actifsMigPolitique,
        immigresFilieres: sectorJobs.immigresFilieres,
        deltaImmigresFilieres: sectorJobs.deltaImmigresFilieres,
        deltaEmploisChomFilieres: sectorJobs.deltaEmploisChomFilieres,
        emploisChomFilieresPrec: sectorJobs.nextState.emploisChomFilieresPrec,
      })

      // 4. Finances publiques, leviers monétaires (4 paliers + stock BCE décroissant), spread souverain symétrique et dette
      const finances = computePublicFinances(env, {
        levers: programme.levers,
        scenario,
        profileIndex: k,
        is100,
        year: annee,
        previousState: state.finances,
        prevPoint: prev,
        baselinePoint: b,
        baselinePrevPoint: bPrev,
        aggregates: agg,
        ratioInvestPlan,
        pibReel: demand.pibReel,
        pibNominal: demand.pibNominal,
        deflateur: demand.deflateur,
        chomageBit: labor.chomageBit,
      })

      const point = buildProgramYearPoint({
        year: annee,
        pibNominal: demand.pibNominal,
        pibReel: demand.pibReel,
        pibPotentiel: offer.pibPotentiel,
        deflateur: demand.deflateur,
        outputGap: demand.outputGap,
        croissanceReelle: demand.croissanceReelle,
        croissancePotentielle: offer.croissancePotentielle,
        inflation: demand.inflation,
        inflationConso: demand.inflationConso,
        indicePrixConso: demand.indicePrixConso,
        chomageBit: labor.chomageBit,
        nairu: labor.nairu,
        finances,
        fuiteExterieureActive: demand.fuiteExterieureActive,
        ogFiscalBrut: demand.ogFiscalBrut,
      })

      const distributedPoint = applyYearDistribution(applyDistributionAtPoint, {
        point,
        base: b,
        base2026: firstBase,
        distributionFlows: agg.distributionFlows,
        targetMinWagePct: demand.smicCible,
        cumulativeEnergyShockIndex: demand.nextState.indiceChocEnergieCumul,
        options,
      })
      points.push(distributedPoint)

      state = {
        supply: advanceSupplyState(env, state.supply, agg, demand.outputGap, b.outputGap),
        sectorJobs: sectorJobs.nextState,
        migration: migration.nextState,
        offerSmoothing: offer.nextSmoothing,
        demand: demand.nextState,
        labor: labor.nextState,
        finances: finances.nextState,
      }
    }

    return {
      id: programme.id,
      name: programme.name,
      scenario,
      points,
    }
  }

  /**
   * Simule un programme en calculant sa baseline si elle n'est pas fournie par l'appelant.
   */
  function simulateProgram(
    programme: ProgramSimulationInput | CandidateProgram,
    scenario: ExecutionScenario,
    options: EngineOptions = {},
  ): SimulationResult {
    return simulateProgramFromBaseline(
      programme,
      scenario,
      computeBaselineTrajectory(options),
      options,
    )
  }

  return {
    ratioStockBceResiduel: residualEcbStockRatio,
    tauxExecutionMesure: measureExecutionRate,
    montantEffectifMesure: effectiveMeasureAmount,
    profilMesure: measureProfile,
    tauxExecutionLevierMonetaire: monetaryLeverExecutionRate,
    tauxExecutionInvHorsApu: offGovernmentInvestmentExecutionRate,
    computeBaselineTrajectory: computeBaselineTrajectory,
    agregerMesuresAnnee: aggregateYearMeasures,
    computeYearDistributionContext: computeYearDistributionContext,
    simulateProgram: simulateProgram,
    simulateProgramFromBaseline: simulateProgramFromBaseline
  }
}

export type MacroEngine = ReturnType<typeof createMacroEngine>
export type { PointDistributionContext }
