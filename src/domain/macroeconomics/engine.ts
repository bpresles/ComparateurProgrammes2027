/** Moteur macroéconomique pur (offre, demande, marché du travail, finances publiques, dette). */
import type { IrfKey, MacroContext } from '../shared/dataContracts'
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

export interface YearlyAggregates {
  spendingBnConst: number
  revenueBnConst: number
  publicInvBnConst: number
  netProductiveCapitalBnConst: number
  domesticProdCitTaxesBnConst: number
  capitalAndLoopholeTaxesBnConst: number
  standardContributionsBnConst: number
  highContributionsBnConst: number
  offGovInvBnConst: number
  byIrfKey: Partial<Record<IrfKey, number>>
  distributionFlows: DistributionFlow[]
  /** Choc direct sur l'IPC, en points de pourcentage annuels. */
  directCpiPriceShockPts: number
  /** Part énergie du choc direct, pour son incidence différenciée par décile. */
  directEnergyPriceShockPts: number
}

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
  const HOUSEHOLD_CONSUMPTION_2026_BN = cal.householdConsumption2026Bn
  const {
    demandCoeff: DEMAND_COEFF,
    financesCoeff: FINANCES_COEFF,
    supplyCoeff: SUPPLY_COEFF,
    laborCoeff: LABOR_COEFF,
    categoryDirection: CATEGORY_DIRECTION,
    irfTable: IRF_TABLE,
    medianLeverExecutionRates: MEDIAN_LEVER_EXECUTION_RATES,
    medianExecutionRates: MEDIAN_EXECUTION_RATES,
    medianSubTypeExecutionRates: MEDIAN_SUBTYPE_EXECUTION_RATES,
    medianTierBRates: MEDIAN_TIER_B_RATES,
    legalTierRates: LEGAL_TIER_RATES,
  } = pm
  const dist = distOverride ?? createDistributionModule(cal)
  const { applyDistributionAtPoint: applyDistributionAtPoint, regleDistributionMesure: measureDistributionRule } = dist

  const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

  /**
   * Fraction du stock initial d'OAT détenu par l'Eurosystème (597 Md€ fin oct. 2026) encore en portefeuille
   * l'année donnée, compte tenu de l'amortissement naturel PSPP/PEPP (~60 Md€/an de tombées non réinvesties).
   */
  function residualEcbStockRatio(annee: number): number {
    const ecoule = Math.max(0, annee - BASELINE_2026.year)
    const stockResiduel = Math.max(
      0,
      BASELINE_2026.ecbOatStockBn - BASELINE_2026.annualEcbRolloverBn * ecoule,
    )
    return stockResiduel / BASELINE_2026.ecbOatStockBn
  }

  function measureExecutionRate(
    categorie: InstrumentCategory,
    sousType: MeasureSubType | undefined,
    scenario: ExecutionScenario,
    montantAnneePleine?: number,
    palierJuridique: LegalTier = 'A',
    transfertInterneApu = false,
  ): number {
    // Identité comptable SEC 2010 : un transfert interne entre administrations publiques (ex. CADES -> Sécu)
    // a un impact strictement nul (0 Md€) sur le solde public consolidé et la dette Maastricht dans TOUS les scénarios.
    if (transfertInterneApu) return 0.0
    if (scenario === '100') return 1.0

    // Réalisme économique et comportemental (strictement identique en Scénario médian et en Rupture / Révision des traités) :
    // - les hausses de dépenses votées (> 0) et baisses d'impôts (< 0) coûtent 100 % ;
    // - les économies de dépenses (< 0) et hausses de recettes (> 0) subissent les taux empiriques de réalisation/recouvrement.
    let rhoEco: number
    if (montantAnneePleine !== undefined) {
      const sens = CATEGORY_DIRECTION[categorie]
      if (sens === 'depense' && montantAnneePleine > 0) {
        rhoEco = 1.0
      } else if (sens === 'recette' && montantAnneePleine < 0 && sousType !== 'capitalisation') {
        rhoEco = 1.0
      } else if (sousType && MEDIAN_SUBTYPE_EXECUTION_RATES[sousType] !== undefined) {
        rhoEco = MEDIAN_SUBTYPE_EXECUTION_RATES[sousType]!
      } else {
        rhoEco = MEDIAN_EXECUTION_RATES[categorie]
      }
    } else if (sousType && MEDIAN_SUBTYPE_EXECUTION_RATES[sousType] !== undefined) {
      rhoEco = MEDIAN_SUBTYPE_EXECUTION_RATES[sousType]!
    } else {
      rhoEco = MEDIAN_EXECUTION_RATES[categorie]
    }

    // Facteur juridique selon la grille à 4 paliers (A/B/C/D) :
    // en Médian, Palier D = 0 % strict ; en Rupture, Paliers B/C/D débloqués à 100 %.
    const rhoJuridique = LEGAL_TIER_RATES[scenario][palierJuridique]
    return rhoEco * rhoJuridique
  }

  /**
   * Montant effectif d'une mesure en année pleine dans un scénario : montant crédible issu de l'audit
   * (Médian et Rupture), sinon montant annoncé pondéré par le taux d'exécution.
   */
  function effectiveMeasureAmount(m: ProgramMeasure, scenario: ExecutionScenario): number {
    if (m.internalGovTransfer) return 0
    const credible = scenario === '100' ? undefined : m.dispute?.credibleAmount
    if (credible !== undefined) {
      return credible * LEGAL_TIER_RATES[scenario][m.legalTier ?? 'A']
    }
    return (
      m.fullYearAmount *
      measureExecutionRate(m.category, m.subType, scenario, m.fullYearAmount, m.legalTier)
    )
  }

  /** Profil de montée en charge applicable au montant effectif. */
  function measureProfile(m: ProgramMeasure, scenario: ExecutionScenario): readonly number[] {
    return (scenario === '100' ? undefined : m.dispute?.credibleProfile) ?? m.profile
  }

  function monetaryLeverExecutionRate(
    ligne: MonetaryLeverLine,
    scenario: ExecutionScenario,
  ): number {
    if (scenario === '100' || scenario === 'rupture') return 1.0
    if (ligne.legalTier === 'B') {
      return ligne.tierBSubType === 'bce_secondaire'
        ? MEDIAN_TIER_B_RATES.bce_secondaire
        : MEDIAN_TIER_B_RATES.flechage_epargne
    }
    return LEGAL_TIER_RATES.median[ligne.legalTier]
  }

  function offGovernmentInvestmentExecutionRate(
    h: NonNullable<StructuralLevers['offGovernmentInvestment']>,
    scenario: ExecutionScenario,
  ): number {
    if (scenario === '100') return 1.0
    const palier: LegalTier =
      h.legalTier ?? (h.envelopeType === 'co_financement_ue' ? 'C' : 'A')
    const rhoJur = LEGAL_TIER_RATES[scenario][palier]
    const rhoEco =
      h.envelopeType === 'pole_bancaire_national'
        ? MEDIAN_LEVER_EXECUTION_RATES.nationalBankingHub
        : h.envelopeType === 'co_financement_ue'
          ? 1.0
          : MEDIAN_LEVER_EXECUTION_RATES.privateOffGovInvestment
    return rhoEco * rhoJur
  }

  function priceRegulationExecutionRate(
    reg: NonNullable<StructuralLevers['energyPriceRegulation']>,
    scenario: ExecutionScenario,
  ): number {
    if (scenario === '100') return 1.0
    const palier = reg.legalTier ?? 'A'
    const partA = reg.tierAShare ?? (palier === 'A' ? 1.0 : 0.0)
    const rhoJur =
      partA * LEGAL_TIER_RATES[scenario].A +
      (1 - partA) * LEGAL_TIER_RATES[scenario][palier]
    return MEDIAN_LEVER_EXECUTION_RATES.priceRegulation * rhoJur
  }

  function migrationExecutionRate(
    mig: NonNullable<StructuralLevers['migrationActivePopulationM']>,
    scenario: ExecutionScenario,
  ): number {
    if (scenario === '100') return 1.0
    const palier = mig.legalTier ?? 'A'
    const partA = mig.tierAShare ?? (palier === 'A' ? 1.0 : 0.0)
    const rhoJur =
      partA * LEGAL_TIER_RATES[scenario].A +
      (1 - partA) * LEGAL_TIER_RATES[scenario][palier]
    return MEDIAN_LEVER_EXECUTION_RATES.migration * rhoJur
  }

  /**
   * Calcule le ratio moyen de réalisation du plan d'investissement (inv_public > 0 + inv_hors_apu > 0)
   * afin d'aligner strictement les emplois directs des filières et les coûts publics évités sur les
   * volumes d'investissement réellement décaissés dans chaque scénario.
   */
  function investmentPlanRealizationRatio(
    mesures: readonly ProgramMeasure[],
    leviers: StructuralLevers,
    scenario: ExecutionScenario,
  ): number {
    if (scenario === '100') return 1.0
    let totalAnnonce = 0
    let totalRealise = 0

    for (const m of mesures) {
      if (m.category === 'inv_public' && m.fullYearAmount > 0 && !m.internalGovTransfer) {
        totalAnnonce += m.fullYearAmount
        totalRealise += effectiveMeasureAmount(m, scenario)
      }
    }

    if (leviers.offGovernmentInvestment && leviers.offGovernmentInvestment.fullYearAmount > 0) {
      const h = leviers.offGovernmentInvestment
      const rhoH = offGovernmentInvestmentExecutionRate(h, scenario)
      totalAnnonce += h.fullYearAmount
      totalRealise += h.fullYearAmount * rhoH
    }

    return totalAnnonce > 0 ? totalRealise / totalAnnonce : 1.0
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
      marketRate: BASELINE_TREND_PARAMS.oatMarketRatePct[0],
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
    const points: AnnualPoint[] = [createPoint2026(ogSerie[0], options)]

    for (let i = 1; i < YEARS.length; i++) {
      const prev = points[i - 1]
      const gPot = BASELINE_TREND_PARAMS.potentialGrowthPct[i]
      const og = ogSerie[i]
      const pi = BASELINE_TREND_PARAMS.inflationPct[i]
      const inflationConso = BASELINE_TREND_PARAMS.cpiInflationPct[i]
      const indicePrixConso = prev.cpiIndex * (1 + inflationConso / 100)
      const nairu = BASELINE_TREND_PARAMS.nairuPct[i]
      const tauxMarche = BASELINE_TREND_PARAMS.oatMarketRatePct[i]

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
      const depPrimPct = BASELINE_TREND_PARAMS.primarySpendingPctGdp[i]
      const depensesPrimairesMd = (depPrimPct / 100) * pibNominal
      const interetsFixesPct = BASELINE_TREND_PARAMS.interestPctGdp[i]
      let chargeInteretsMd: number
      if (interetsFixesPct !== null) {
        chargeInteretsMd = (interetsFixesPct / 100) * pibNominal
      } else {
        // Renouvellement progressif du stock existant (maturité 8,5 ans, mu = 0,118) et financement du besoin net
        // nouveau au taux OAT de marché : assure une convergence cohérente du taux apparent (CE DSM 2025 / PFL 2026).
        const prev2 = i >= 2 ? points[i - 2] : prev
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
        year: YEARS[i],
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
        applyDistributionAtPoint({ point, base: point, base2026: points[0], options }),
      )
    }

    return points
  }



  function aggregateYearMeasures(
    mesures: readonly ProgramMeasure[],
    leviers: StructuralLevers,
    indexAnneeReforme: number,
    scenario: ExecutionScenario,
  ): YearlyAggregates {
    let depensesMdConst = 0
    let recettesMdConst = 0
    let invPublicMdConst = 0
    let capitalProductifNetMdConst = 0
    let impotsProdIsDomestiquesMdConst = 0
    let impotsCapitalEtNichesMdConst = 0
    let cotisStandardMdConst = 0
    let cotisHautesMdConst = 0
    const parCleIrf: Partial<Record<IrfKey, number>> = {}
    const fluxDistribution: DistributionFlow[] = []
    let chocPrixConsoDirectPts = 0
    let chocPrixEnergieDirectPts = 0

    for (const m of mesures) {
      // Transfert interne APU (ex. CADES -> Sécurité sociale) : strictement 0 Md€ consolidé dans tous les scénarios.
      if (m.internalGovTransfer) continue

      const coefProfil = measureProfile(m, scenario)[indexAnneeReforme] ?? 1
      const montantEff = effectiveMeasureAmount(m, scenario) * coefProfil

      const regleDistribution = measureDistributionRule(m)
      if (regleDistribution.incomeFlows && Math.abs(montantEff) > 1e-12) {
        const sensRevenu = CATEGORY_DIRECTION[m.category] === 'depense' ? 1 : -1
        fluxDistribution.push({
          component: regleDistribution.incomeFlows.component,
          minPercentile: regleDistribution.incomeFlows.minPercentile,
          maxPercentile: regleDistribution.incomeFlows.maxPercentile,
          incomeAmountBnConst:
            montantEff * regleDistribution.incomeFlows.disposableIncomeShare * sensRevenu,
        })
      }
      if (regleDistribution.cpiPricePassthrough !== 0) {
        const chocPrix =
          (montantEff / HOUSEHOLD_CONSUMPTION_2026_BN) *
          regleDistribution.cpiPricePassthrough *
          100
        chocPrixConsoDirectPts += chocPrix
        if (regleDistribution.energyPriceShock) chocPrixEnergieDirectPts += chocPrix
      }

      if (CATEGORY_DIRECTION[m.category] === 'depense') {
        depensesMdConst += montantEff
      } else {
        recettesMdConst += montantEff
      }

      if (m.category === 'inv_public') {
        invPublicMdConst += montantEff
        // Frontière uniforme investissement productif vs substitution (Pisani-Ferry & Mahfouz 2023 ; DG Trésor 2025)
        const partProductive = m.productiveCapacityShare ?? 1.0
        capitalProductifNetMdConst += montantEff * partProductive
      }

      if (m.category === 'impots_production_is') {
        if (m.subType === 'niches_fiscales' || m.subType === 'multinationales') {
          impotsCapitalEtNichesMdConst += montantEff
        } else {
          impotsProdIsDomestiquesMdConst += montantEff
        }
      }
      if (m.category === 'impots_capital_patrimoine') {
        impotsCapitalEtNichesMdConst += montantEff
      }
      if (m.category === 'cotisations_cout_travail') {
        if (m.subType === 'exonerations_hautes') {
          cotisHautesMdConst += montantEff
        } else if (m.subType !== 'capitalisation') {
          cotisStandardMdConst += montantEff
        }
      }

      let cleIrf: IrfKey = m.category
      if (m.subType === 'mutuelles') cleIrf = 'mutuelles'
      else if (m.subType === 'capitalisation') cleIrf = 'capitalisation'
      else if (m.subType === 'regularisation') cleIrf = 'regularisation'
      else if (m.subType === 'contribution_ue') cleIrf = 'contribution_ue'
      else if (m.subType === 'tva_baisse') cleIrf = 'tva_baisse'
      else if (m.subType === 'ttf') cleIrf = 'ttf'
      else if (m.subType === 'fraude' && CATEGORY_DIRECTION[m.category] === 'recette') {
        cleIrf = 'fraude_fiscale'
      } else if (m.subType === 'niches_fiscales' || m.subType === 'multinationales') {
        cleIrf = 'niches_fiscales'
      }

      parCleIrf[cleIrf] = (parCleIrf[cleIrf] ?? 0) + montantEff
    }

    let invHorsApuMdConst = 0
    if (leviers.offGovernmentInvestment) {
      const h = leviers.offGovernmentInvestment
      const rhoH = offGovernmentInvestmentExecutionRate(h, scenario)
      invHorsApuMdConst = h.fullYearAmount * (h.profile[indexAnneeReforme] ?? 1) * rhoH
      const partProductiveH = h.productiveCapacityShare ?? 1.0
      capitalProductifNetMdConst += invHorsApuMdConst * partProductiveH
      parCleIrf.investissement_hors_apu = (parCleIrf.investissement_hors_apu ?? 0) + invHorsApuMdConst
    }

    return {
      spendingBnConst: depensesMdConst,
      revenueBnConst: recettesMdConst,
      publicInvBnConst: invPublicMdConst,
      netProductiveCapitalBnConst: capitalProductifNetMdConst,
      domesticProdCitTaxesBnConst: impotsProdIsDomestiquesMdConst,
      capitalAndLoopholeTaxesBnConst: impotsCapitalEtNichesMdConst,
      standardContributionsBnConst: cotisStandardMdConst,
      highContributionsBnConst: cotisHautesMdConst,
      offGovInvBnConst: invHorsApuMdConst,
      byIrfKey: parCleIrf,
      distributionFlows: fluxDistribution,
      directCpiPriceShockPts: chocPrixConsoDirectPts,
      directEnergyPriceShockPts: chocPrixEnergieDirectPts,
    }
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
          priceRegulationExecutionRate(programme.levers.energyPriceRegulation, scenario)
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
            (is100 ? 1.0 : MEDIAN_LEVER_EXECUTION_RATES.smic)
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
   * selon le scénario d'exécution ('median', 'rupture' ou '100').
   */
  function simulateProgram(
    programme: ProgramSimulationInput | CandidateProgram,
    scenario: ExecutionScenario,
    options: EngineOptions = {},
  ): SimulationResult {
    const base = computeBaselineTrajectory(options)
    const points: AnnualPoint[] = [{ ...base[0] }]
    const is100 = scenario === '100'
    const ratioInvestPlan = investmentPlanRealizationRatio(
      programme.measures,
      programme.levers,
      scenario,
    )

    // Variables d'état dynamiques
    let capitalProdCumuleConst = 0
    let hystereseCumulee = 0
    let deltaAgeLisse = 0
    let heuresTrav = 0
    let deltaTauProd = 0
    let deltaTauCap = 0
    let deltaPopActiveMigLisse = 0
    let actifsMigPolitiquePrec = 0
    let deltaUChomInst = 0
    let frictionRetraite = 0
    let deltaTauxApparent = 0
    let ageCiblePrec = 0
    let smicPrec = 0
    let indiceChocEnergieCumul = 1
    // Le choc d’une taxe est un niveau de prix : seule sa variation d’une année à l’autre est de l’inflation.
    let chocPrixConsoPrec = 0
    let chocPrixEnergiePrec = 0
    let emploisPubPrec = 0
    let emploisChomFilieresPrec = 0
    let immigresFilieresPrec = 0

    const xPrecPct: Partial<Record<IrfKey, number>> = {}
    const deltaXHistorique: Partial<Record<IrfKey, number[]>> = {}

    for (let i = 1; i < YEARS.length; i++) {
      const k = i - 1
      const annee = YEARS[i]
      const prev = points[i - 1]
      const b = base[i]
      const bPrev = base[i - 1]

      const agg = aggregateYearMeasures(programme.measures, programme.levers, k, scenario)

      // Flux d'actifs immigrés (filières productives > 0 ; restriction de politique migratoire < 0)
      let deltaEmploisChomFilieres = 0
      let deltaImmigresFilieres = 0
      let immigresFilieres = 0
      if (programme.levers.investSectorJobs) {
        const ef = programme.levers.investSectorJobs
        const coefSc = is100 ? 1.0 : ratioInvestPlan
        const chomCible = ef.fullYearUnemployedJobsM * (ef.profile[k] ?? 1) * coefSc
        immigresFilieres = ef.fullYearImmigrantWorkersM * (ef.profile[k] ?? 1) * coefSc
        deltaEmploisChomFilieres = chomCible - emploisChomFilieresPrec
        deltaImmigresFilieres = immigresFilieres - immigresFilieresPrec
        emploisChomFilieresPrec = chomCible
        immigresFilieresPrec = immigresFilieres
      }
      const actifsMigPolitique = programme.levers.migrationActivePopulationM
        ? programme.levers.migrationActivePopulationM.targetActiveMillions *
          (programme.levers.migrationActivePopulationM.profile[k] ?? 1) *
          migrationExecutionRate(programme.levers.migrationActivePopulationM, scenario)
        : 0
      const deltaActifsMigPolitique = actifsMigPolitique - actifsMigPolitiquePrec
      actifsMigPolitiquePrec = actifsMigPolitique

      // 1. Bloc Offre : PIB potentiel Y*_t (rendement durable à 2 %/an net uniquement sur l'ajout net de capacité productive)
      const gainCapitalPotentiel =
        SUPPLY_COEFF.netCapitalReturn * (capitalProdCumuleConst / prev.realGdp)

      const ageCible = programme.levers.pensionsAgeDelta
        ? programme.levers.pensionsAgeDelta.targetYearsDelta *
          (programme.levers.pensionsAgeDelta.profile[k] ?? 1) *
          (is100 ? 1.0 : MEDIAN_LEVER_EXECUTION_RATES.pensions)
        : 0
      deltaAgeLisse =
        (1 - SUPPLY_COEFF.pensionSmoothing) * deltaAgeLisse + SUPPLY_COEFF.pensionSmoothing * ageCible

      const heuresCible = programme.levers.hoursSupplyPct
        ? (programme.levers.hoursSupplyPct.targetPct / 100) *
          (is100 ? 1.0 : MEDIAN_LEVER_EXECUTION_RATES.laborMarket)
        : 0
      heuresTrav =
        (1 - SUPPLY_COEFF.laborSmoothing) * heuresTrav + SUPPLY_COEFF.laborSmoothing * heuresCible

      deltaTauProd =
        (1 - SUPPLY_COEFF.prodSmoothing) * deltaTauProd +
        SUPPLY_COEFF.prodSmoothing * (agg.domesticProdCitTaxesBnConst / prev.realGdp)
      deltaTauCap =
        (1 - SUPPLY_COEFF.capSmoothing) * deltaTauCap +
        SUPPLY_COEFF.capSmoothing * (agg.capitalAndLoopholeTaxesBnConst / prev.realGdp)

      const deltaPopActiveMigCible =
        (immigresFilieres + actifsMigPolitique) / BASELINE_2026.activePopulationM
      deltaPopActiveMigLisse =
        (1 - SUPPLY_COEFF.migSmoothing) * deltaPopActiveMigLisse +
        SUPPLY_COEFF.migSmoothing * deltaPopActiveMigCible

      const facteurOffre =
        1 +
        gainCapitalPotentiel -
        hystereseCumulee +
        SUPPLY_COEFF.thetaPension * deltaAgeLisse +
        SUPPLY_COEFF.thetaLabor * heuresTrav +
        SUPPLY_COEFF.thetaMig * deltaPopActiveMigLisse -
        SUPPLY_COEFF.thetaProd * deltaTauProd -
        SUPPLY_COEFF.thetaCap * deltaTauCap

      const pibPotentiel = b.potentialGdp * facteurOffre
      const croissancePotentielle = (pibPotentiel / prev.potentialGdp - 1) * 100

      // 2. Bloc Demande : convolution IRF, fuite extérieure (demande courante + FBCF équipements), taux, prix
      let sommeIrfInvest = 0
      let sommeIrfCourant = 0
      for (const cle of Object.keys(IRF_TABLE) as IrfKey[]) {
        const chocPct = ((agg.byIrfKey[cle] ?? 0) / prev.realGdp) * 100
        const dx = chocPct - (xPrecPct[cle] ?? 0)
        xPrecPct[cle] = chocPct
        let hist = deltaXHistorique[cle]
        if (!hist) {
          hist = []
          deltaXHistorique[cle] = hist
        }
        hist[k] = dx

        const estInvest = cle === 'inv_public' || cle === 'investissement_hors_apu'
        const bonusInv = is100 && estInvest ? SUPPLY_COEFF.confidenceBonus100 : 1.0
        const irf = IRF_TABLE[cle]
        let contrib = 0
        for (let tau = 0; tau <= k; tau++) {
          contrib += irf[tau] * bonusInv * hist[k - tau]
        }
        if (estInvest) sommeIrfInvest += contrib
        else sommeIrfCourant += contrib
      }

      const kappa = clamp(
        1 - DEMAND_COEFF.kappaSlope * prev.outputGap,
        DEMAND_COEFF.kappaMin,
        DEMAND_COEFF.kappaMax,
      )
      const ogInvestBrut = kappa * sommeIrfInvest
      const fuiteInvestActive = ogInvestBrut > DEMAND_COEFF.investOverheatThreshold
      const ogInvestNet = fuiteInvestActive
        ? DEMAND_COEFF.investOverheatThreshold +
          DEMAND_COEFF.postLeakageInvRetention * (ogInvestBrut - DEMAND_COEFF.investOverheatThreshold)
        : ogInvestBrut

      const ogCourantBrut = kappa * sommeIrfCourant
      const fuiteCouranteActive = ogCourantBrut > DEMAND_COEFF.currentOverheatThreshold
      const ogCourantNet = fuiteCouranteActive
        ? DEMAND_COEFF.currentOverheatThreshold +
          DEMAND_COEFF.postLeakageRetention * (ogCourantBrut - DEMAND_COEFF.currentOverheatThreshold)
        : ogCourantBrut

      const fuiteExterieureActive = fuiteCouranteActive || fuiteInvestActive
      const ogFiscalBrut = ogInvestBrut + ogCourantBrut
      const ogFiscalNet = ogInvestNet + ogCourantNet

      // Paradoxe du labeur en union monétaire contrainte (Eggertsson, Ferrero & Raffo 2014) :
      // le taux d'intérêt réel augmente si le programme accentue la désinflation (prev.inflation < bPrev.inflation) ou creuse le spread.
      const deltaTauxReelPrev =
        prev.sovereignSpread -
        DEMAND_COEFF.realRateDisinflationWeight * (prev.inflation - bPrev.inflation)
      const ogTaux = DEMAND_COEFF.rateFeedback * deltaTauxReelPrev
      const piReg = programme.levers.energyPriceRegulation
        ? (programme.levers.energyPriceRegulation.inflationImpactProfilePts[k] ?? 0) *
          priceRegulationExecutionRate(programme.levers.energyPriceRegulation, scenario)
        : 0
      const ogRegPrix = DEMAND_COEFF.priceRegDemandCoeff * Math.abs(piReg)

      const outputGap = b.outputGap + ogFiscalNet + ogTaux + ogRegPrix
      const pibReel = pibPotentiel * (1 + outputGap / 100)
      const croissanceReelle = (pibReel / prev.realGdp - 1) * 100

      const smicCible = programme.levers.minWageRealShockPct
        ? programme.levers.minWageRealShockPct.targetPct *
          (programme.levers.minWageRealShockPct.profile[k] ?? 1) *
          (is100 ? 1.0 : MEDIAN_LEVER_EXECUTION_RATES.smic)
        : 0
      const deltaSmic = smicCible - smicPrec
      smicPrec = smicCible

      const piCouts = DEMAND_COEFF.minWageInflationCost * deltaSmic
      const fluxRestrictionMigPct =
        deltaActifsMigPolitique < 0
          ? (Math.abs(deltaActifsMigPolitique) / BASELINE_2026.activePopulationM) * 100
          : 0
      const piPenurieMig = DEMAND_COEFF.migShortageInflationPerFlowPt * fluxRestrictionMigPct
      const inflation = Math.max(
        DEMAND_COEFF.inflationFloor,
        b.inflation +
          DEMAND_COEFF.phillipsSlope * (outputGap - b.outputGap) +
          piCouts +
          piPenurieMig +
          piReg,
      )
      const deflateur = prev.deflator * (1 + inflation / 100)
      const pibNominal = prev.nominalGdp * (1 + croissanceReelle / 100) * (1 + inflation / 100)
      const inflationConso =
        b.cpiInflation + (inflation - b.inflation) + (agg.directCpiPriceShockPts - chocPrixConsoPrec)
      const indicePrixConso = prev.cpiIndex * (1 + inflationConso / 100)
      indiceChocEnergieCumul = Math.max(
        0.01,
        indiceChocEnergieCumul * (1 + (piReg + agg.directEnergyPriceShockPts - chocPrixEnergiePrec) / 100),
      )
      chocPrixConsoPrec = agg.directCpiPriceShockPts
      chocPrixEnergiePrec = agg.directEnergyPriceShockPts

      // 3. Marché du travail : NAIRU, loi d'Okun, emplois publics et emplois directs des filières productives
      const deltaUCoutTrav =
        LABOR_COEFF.nairuMinWagePer10Pct * (smicCible / 10) +
        LABOR_COEFF.nairuStandardContrib * ((agg.standardContributionsBnConst / prev.realGdp) * 100) +
        LABOR_COEFF.nairuHighContrib * ((agg.highContributionsBnConst / prev.realGdp) * 100)

      const chomInstCible = programme.levers.targetNairuUnemployment
        ? programme.levers.targetNairuUnemployment.deltaPts *
          (is100 ? 1.0 : MEDIAN_LEVER_EXECUTION_RATES.laborMarket)
        : 0
      deltaUChomInst =
        (1 - LABOR_COEFF.instUnemploymentSmoothing) * deltaUChomInst +
        LABOR_COEFF.instUnemploymentSmoothing * chomInstCible

      const deltaAgeEtape = ageCible - ageCiblePrec
      ageCiblePrec = ageCible
      const coeffFriction =
        deltaAgeEtape >= 0
          ? LABOR_COEFF.pensionHikeFriction
          : LABOR_COEFF.pensionCutFriction
      frictionRetraite =
        LABOR_COEFF.pensionFrictionDecay * frictionRetraite + coeffFriction * deltaAgeEtape

      const deltaUNairuPenurieMig =
        actifsMigPolitique < 0
          ? LABOR_COEFF.nairuMigShortagePerPt *
            ((Math.abs(actifsMigPolitique) / BASELINE_2026.activePopulationM) * 100)
          : 0

      const nairu =
        b.nairu + deltaUCoutTrav + deltaUChomInst + frictionRetraite + deltaUNairuPenurieMig

      const empPubCible = programme.levers.publicJobsDelta
        ? programme.levers.publicJobsDelta.positionsMillions *
          (programme.levers.publicJobsDelta.profile[k] ?? 1) *
          (is100
            ? 1.0
            : programme.levers.publicJobsDelta.positionsMillions >= 0
              ? MEDIAN_EXECUTION_RATES.conso_publique_hausse
              : MEDIAN_EXECUTION_RATES.conso_publique_baisse)
        : 0
      const deltaEmploisPub = empPubCible - emploisPubPrec
      emploisPubPrec = empPubCible

      const popActiveCourante = BASELINE_2026.activePopulationM + immigresFilieres
      const effetDilutionImmigres =
        deltaImmigresFilieres > 0
          ? prev.iloUnemployment * (deltaImmigresFilieres / popActiveCourante)
          : 0

      // Ancre structurelle intégrant les créations permanentes d'emplois (filières productives et recrutements nets) ;
      // les non-remplacements de départs à la retraite (empPubCible < 0) sortent de la population active sans relever le NAIRU à long terme.
      const nairuEffectif = clamp(
        nairu -
          LABOR_COEFF.publicEmploymentCoeff * (Math.max(0, empPubCible) / popActiveCourante) * 100 -
          LABOR_COEFF.directSectorEmploymentCoeff * (emploisChomFilieresPrec / popActiveCourante) * 100 -
          (immigresFilieres > 0 ? b.iloUnemployment * (immigresFilieres / popActiveCourante) : 0),
        LABOR_COEFF.minUnemployment,
        LABOR_COEFF.maxUnemployment,
      )

      const chomageBit = clamp(
        prev.iloUnemployment -
          LABOR_COEFF.okun * (croissanceReelle - croissancePotentielle) +
          LABOR_COEFF.nairuConvergence * (nairuEffectif - prev.iloUnemployment) -
          LABOR_COEFF.publicEmploymentCoeff * (deltaEmploisPub / popActiveCourante) * 100 -
          LABOR_COEFF.directSectorEmploymentCoeff *
            (deltaEmploisChomFilieres / popActiveCourante) *
            100 -
          effetDilutionImmigres,
        LABOR_COEFF.minUnemployment,
        LABOR_COEFF.maxUnemployment,
      )

      // 4. Finances publiques, leviers monétaires (4 paliers + stock BCE décroissant), spread souverain symétrique et dette
      const recettesTendancielles = b.revenueBn * (deflateur / b.deflator)
      const recettesNouvellesDirectesMd =
        (agg.revenueBnConst / BASELINE_2026.nominalGdpBn) * pibNominal
      const recettesInduites =
        FINANCES_COEFF.activityRevenueRate * (pibReel - b.realGdp) * deflateur
      const recettesMd = recettesTendancielles + recettesNouvellesDirectesMd + recettesInduites

      const coutsEvitesMd = programme.levers.budgetaryAvoidedCosts
        ? programme.levers.budgetaryAvoidedCosts.fullYearAmount *
          (programme.levers.budgetaryAvoidedCosts.profile[k] ?? 1) *
          (is100 ? 1.0 : MEDIAN_LEVER_EXECUTION_RATES.avoidedCosts * ratioInvestPlan) *
          deflateur
        : 0

      const depensesPrimairesMd =
        b.primarySpendingBn * (deflateur / b.deflator) +
        agg.spendingBnConst * deflateur -
        coutsEvitesMd +
        FINANCES_COEFF.unemploymentStabilizer * (chomageBit - b.iloUnemployment) * pibNominal

      // Leviers monétaires et Trésor sur la charge d'intérêts (grille à 4 paliers + amortissement naturel du stock BCE)
      let leviersMonetairesMd = 0
      let partMarchePrive = 1.0
      if (programme.levers.monetaryInterestLevers) {
        const lm = programme.levers.monetaryInterestLevers
        if (lm.rows && lm.rows.length > 0) {
          for (const ligne of lm.rows) {
            const taux = monetaryLeverExecutionRate(ligne, scenario)
            if (taux <= 0) continue
            const facteurNominal = ligne.ecbStockAmortization
              ? residualEcbStockRatio(annee)
              : deflateur
            leviersMonetairesMd +=
              ligne.maxFullYearAmount * (ligne.profile[k] ?? 1) * taux * facteurNominal
            if (ligne.mitigatesDomesticShareSpread && taux >= 1.0) {
              partMarchePrive = FINANCES_COEFF.privateMarketShareUnderFullTreasury
            }
          }
        } else {
          const tauxDefaut = LEGAL_TIER_RATES[scenario].D
          leviersMonetairesMd =
            lm.maxFullYearAmount * (lm.profile[k] ?? 1) * tauxDefaut * deflateur
        }
      }

      // Spread souverain OAT : fondamentaux continus (Laubach 2009 ; Borgy et al. 2011) + symétrie stricte des chocs de crédibilité
      const effetDetteSpread =
        FINANCES_COEFF.spreadPerDebtPt * (prev.debtPct - bPrev.debtPct) +
        FINANCES_COEFF.spreadSurcharge130 *
          (Math.max(0, prev.debtPct - FINANCES_COEFF.debtSpreadThreshold) -
            Math.max(0, bPrev.debtPct - FINANCES_COEFF.debtSpreadThreshold))
      const effetDeficitSpread =
        FINANCES_COEFF.spreadPerDeficitPt * (prev.deficitPct - bPrev.deficitPct)

      // Canal 1 (symétrique dans les 3 scénarios) : choc de déficit primaire non financé (calibré sur le mini-budget britannique de 2022)
      const defPrimPrevPct = ((prev.primarySpendingBn - prev.revenueBn) / prev.nominalGdp) * 100
      const bDefPrimPrevPct = ((bPrev.primarySpendingBn - bPrev.revenueBn) / bPrev.nominalGdp) * 100
      const deltaDefPrimPrev = defPrimPrevPct - bDefPrimPrevPct
      const spreadChocBudgetaire = Math.min(
        FINANCES_COEFF.primaryDeficitShockCap,
        FINANCES_COEFF.primaryDeficitShockSlope *
          Math.max(0, deltaDefPrimPrev - FINANCES_COEFF.primaryDeficitShockThreshold),
      )

      // Canal 2 (en Scénario médian uniquement) : bras de fer juridique non résolu avec la BCE / traités UE (Palier D)
      // En Rupture / Révision des traités et Programme à 100 %, l'obstacle juridique UE est levé par hypothèse,
      // mais les contraintes macroéconomiques réelles (fondamentaux dette/déficit + Canal 1) restent actives.
      const conflitUeNonResolu =
        scenario === 'median' && Boolean(programme.levers.treatyConfrontationRisk)
      let spreadChocUe = 0
      if (conflitUeNonResolu) {
        const ratioConflit = clamp(
          (prev.deficitPct - FINANCES_COEFF.confrontationDeficitLowThreshold) /
            (FINANCES_COEFF.confrontationDeficitHighThreshold -
              FINANCES_COEFF.confrontationDeficitLowThreshold),
          FINANCES_COEFF.confrontationRatioFloor,
          1.0,
        )
        spreadChocUe = FINANCES_COEFF.confrontationInstSpread * ratioConflit
      }

      let spreadBonusCredibilite = 0
      if (
        programme.levers.goldenRuleOrCredibility &&
        !conflitUeNonResolu &&
        prev.deficitPct <= bPrev.deficitPct - FINANCES_COEFF.credibleDeficitImprovementThreshold
      ) {
        spreadBonusCredibilite = FINANCES_COEFF.goldenRuleInstSpread
      }

      const spreadSouverainBrut = clamp(
        effetDetteSpread +
          effetDeficitSpread +
          spreadChocBudgetaire +
          spreadChocUe +
          spreadBonusCredibilite,
        FINANCES_COEFF.spreadMin,
        FINANCES_COEFF.spreadMax,
      )
      const spreadSouverain = spreadSouverainBrut * partMarchePrive

      const tauxMarche = Math.max(FINANCES_COEFF.minMarketRate, b.marketRate + spreadSouverain)
      const mu = BASELINE_2026.rolloverRate
      deltaTauxApparent = (1 - mu) * deltaTauxApparent + mu * spreadSouverain

      // Dynamique complète de la charge d'intérêts :
      // - renouvellement progressif du stock de base au rythme mu (8,5 ans) ;
      // - écart de dette cumulé (y compris les rachats de titres financiers hors déficit type Engie ~48 Md€, demi-année à l'émission)
      //   financé au taux marginal OAT de marché (tauxMarche).
      const achatsTitresMd = programme.levers.equityPurchasesDebtBn?.[annee] ?? 0
      const ecartDetteBaseMd = prev.debtBn - bPrev.debtBn + 0.5 * achatsTitresMd
      const chargeInteretsMd = Math.max(
        0,
        b.interestExpenseBn * (deflateur / b.deflator) +
          (tauxMarche / 100) * ecartDetteBaseMd +
          (deltaTauxApparent / 100) * bPrev.debtBn -
          leviersMonetairesMd,
      )
      const tauxApparent =
        prev.debtBn > 0 ? (chargeInteretsMd / prev.debtBn) * 100 : BASELINE_2026.implicitRatePct

      const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
      const deficitMd = depensesTotalesMd - recettesMd
      const detteMd = prev.debtBn + deficitMd + achatsTitresMd

      const point: AnnualPoint = {
        year: annee,
        nominalGdp: pibNominal,
        realGdp: pibReel,
        potentialGdp: pibPotentiel,
        deflator: deflateur,
        outputGap,
        realGrowth: croissanceReelle,
        potentialGrowth: croissancePotentielle,
        inflation,
        cpiInflation: inflationConso,
        cpiIndex: indicePrixConso,
        iloUnemployment: chomageBit,
        nairu,
        revenueBn: recettesMd,
        primarySpendingBn: depensesPrimairesMd,
        interestExpenseBn: chargeInteretsMd,
        totalSpendingBn: depensesTotalesMd,
        deficitBn: deficitMd,
        equityPurchasesBn: achatsTitresMd,
        debtBn: detteMd,
        revenuePct: (recettesMd / pibNominal) * 100,
        spendingPct: (depensesTotalesMd / pibNominal) * 100,
        deficitPct: (deficitMd / pibNominal) * 100,
        debtPct: (detteMd / pibNominal) * 100,
        sovereignSpread: spreadSouverain,
        marketRate: tauxMarche,
        implicitRate: tauxApparent,
        directNewRevenueBn: recettesNouvellesDirectesMd,
        externalLeakageActive: fuiteExterieureActive,
        rawFiscalOg: ogFiscalBrut,
        livingStandardGini: 0,
        povertyRate: 0,
        realMedianLivingStandard: 0,
        medianPurchasingPower: 100,
      }
      points.push(
        applyDistributionAtPoint({
          point,
          base: b,
          base2026: base[0],
          distributionFlows: agg.distributionFlows,
          targetMinWagePct: smicCible,
          cumulativeEnergyShockIndex: indiceChocEnergieCumul,
          options,
        }),
      )

      // Accumulation du capital productif net (uniquement la part d'ajout net de capacité productive, hors substitution)
      // et hystérèse potentielle en cas d'aggravation profonde du sous-emploi (DeLong & Summers 2012, FMI 2023).
      capitalProdCumuleConst += agg.netProductiveCapitalBnConst
      const aggravationSousEmploi =
        outputGap < SUPPLY_COEFF.ogHysteresisThreshold
          ? Math.max(0, b.outputGap - outputGap)
          : 0
      if (aggravationSousEmploi > 0) {
        hystereseCumulee = Math.min(
          SUPPLY_COEFF.hysteresisCap,
          hystereseCumulee + SUPPLY_COEFF.hysteresisPerUnderemploymentPt * aggravationSousEmploi,
        )
      }
    }

    return {
      id: programme.id,
      name: programme.name,
      scenario,
      points,
    }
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
    simulateProgram: simulateProgram
  }
}

export type MacroEngine = ReturnType<typeof createMacroEngine>
export type { PointDistributionContext }
