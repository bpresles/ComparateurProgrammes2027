/** Moteur pur d’impact individuel sur le foyer (Option 2 : partition disjointe). */
import type { TaxSchedulesByCandidate } from '../macroeconomics/taxBrackets'
import { createDistributionModule, type DistributionModule } from '../macroeconomics/distribution'
import { createMacroEngine, type ProgramSimulationInput, type MacroEngine } from '../macroeconomics/engine'
import type { MacroContext } from '../shared/dataContracts'
import type {
  CandidateId,
  DistributionComponent,
  ProgramMeasure,
  EngineOptions,
  AnnualPoint,
  CandidateProgram,
  SimulationResult,
  ExecutionScenario,
} from '../shared/types'
import type { ReferenceTaxationData, CandidatePensionBenchmark } from './contracts'
import {
  createHouseholdTaxModule,
  type HouseholdTaxDiagnosis,
  type HouseholdTaxModule,
  type HouseholdProfile,
} from './householdTax'

export const AVAILABLE_HORIZONS = [2028, 2032, 2035] as const

export type ImpactHorizon = (typeof AVAILABLE_HORIZONS)[number]

export const DEFAULT_HORIZON: ImpactHorizon = 2032

export interface MicroMeasureDetail {
  readonly measureId: string
  readonly label: string
  readonly annualAmount: number
  readonly note?: string
}

export interface HouseholdDisputedMeasure {
  readonly measureId: string
  readonly label: string
  readonly verdict: 'hors-fourchette' | 'conteste' | 'annonce-confirmee'
  readonly explanation: string
}

export interface ProgramHouseholdImpact {
  readonly candidateId: string
  readonly horizon: ImpactHorizon
  readonly scenario: ExecutionScenario
  readonly baselineDisposableIncomeHorizon: number
  readonly scoreReferenceIncome: number
  readonly macroPriceDelta: number
  readonly potentialPriceDelta: number
  readonly unemploymentDelta: number
  readonly minWageDelta: number
  readonly microDelta: number
  readonly residualDelta: number
  readonly deltaTotal: number
  readonly deltaPct: number
  readonly householdScore: number
  readonly lowerBound: number
  readonly upperBound: number
  readonly polonyLowPrudenceMargin: number
  readonly partialScope: boolean
  readonly microDetails: readonly MicroMeasureDetail[]
  readonly cautionNotes: readonly string[]
  readonly disputedMeasures: readonly HouseholdDisputedMeasure[]
  readonly pensionBenchmark: CandidatePensionBenchmark | null
  readonly threeChildrenPensionNote: string | null
}

export function createHouseholdImpactModule(deps: {
  macroContext: MacroContext
  taxation: ReferenceTaxationData
  taxSchedules: TaxSchedulesByCandidate
  distribution?: DistributionModule
  engine?: MacroEngine
  taxModule?: HouseholdTaxModule
}) {
  const CENTRAL_DISTRIBUTION_PARAMS = deps.macroContext.distributionCalibration.centralDistributionParams
  const {
    referenceMicroMeasures: REFERENCE_MICRO_MEASURES,
    microMeasureParams: MICRO_MEASURE_PARAMS,
    candidatePensionBenchmarks: CANDIDATE_PENSION_BENCHMARKS,
  } = deps.taxation
  const {
    categoryDirection: CATEGORY_DIRECTION,
    legalTierRates: LEGAL_TIER_RATES,
  } = deps.macroContext.modelParameters

  const dist = deps.distribution ?? createDistributionModule(deps.macroContext.distributionCalibration)
  const {
    decomposeDistributionAtPoint: decomposeDistributionAtPoint,
    interpolerDeciles: interpolateDeciles,
    medianReelNowcast2026: realMedianNowcast2026,
    regleDistributionMesure: measureDistributionRule,
    repartitionMontant: amountBreakdown,
    sensibilitesEnergie: energySensitivities,
  } = dist

  const moteur = deps.engine ?? createMacroEngine(deps.macroContext, dist)
  const {
    computeYearDistributionContext: computeYearDistributionContext,
    computeBaselineTrajectory: computeBaselineTrajectory,
    montantEffectifMesure: effectiveMeasureAmount,
    profilMesure: measureProfile,
    simulateProgram: simulateProgram,
  } = moteur

  const fisc = deps.taxModule ?? createHouseholdTaxModule({
    taxation: deps.taxation,
    taxSchedules: deps.taxSchedules,
    distributionCalibration: deps.macroContext.distributionCalibration,
    distribution: dist,
  })
  const {
    computeMelenchonIncomeTax: computeMelenchonIncomeTax,
    computeReferenceIncomeTax: computeReferenceIncomeTax,
    diagnoseHouseholdTax: diagnoseHouseholdTax,
    normalizeHouseholdProfile: normalizeHouseholdProfile,
  } = fisc





  const MESURES_MICRO_IDS: ReadonlySet<string> = new Set(
    REFERENCE_MICRO_MEASURES.map((m) => m.measureId),
  )







  function roundTo50(valeur: number): number {
    return Math.round(valeur / 50) * 50
  }

  function effectiveMeasureCoefficient(
    mesure: ProgramMeasure,
    scenario: ExecutionScenario,
    indexAnneeReforme: number,
  ): number {
    if (indexAnneeReforme < 0 || mesure.internalGovTransfer) return 0
    if (Math.abs(mesure.fullYearAmount) < 1e-12) return 0
    const montantEff = effectiveMeasureAmount(mesure, scenario)
    const coefProfil = measureProfile(mesure, scenario)[indexAnneeReforme] ?? 1
    return (montantEff / mesure.fullYearAmount) * coefProfil
  }

  function individualRightCoefficient(
    mesure: ProgramMeasure,
    scenario: ExecutionScenario,
    indexAnneeReforme: number,
  ): number {
    if (indexAnneeReforme < 0 || mesure.internalGovTransfer) return 0
    const coefProfil = measureProfile(mesure, scenario)[indexAnneeReforme] ?? 1
    const rhoJuridique = LEGAL_TIER_RATES[scenario][mesure.legalTier ?? 'A']
    return coefProfil * rhoJuridique
  }

  function findMeasure(
    mesures: readonly ProgramMeasure[],
    id: string,
  ): ProgramMeasure | undefined {
    return mesures.find((m) => m.id === id)
  }

  function isCandidateId(id: string): id is CandidateId {
    return id in CANDIDATE_PENSION_BENCHMARKS
  }

  function residualEligibilityWeight(
    composante: DistributionComponent,
    centileMin: number,
    profilNorm: ReturnType<typeof normalizeHouseholdProfile>,
    q0: number,
  ): number {
    const estActif =
      profilNorm.employmentStatus === 'salarie_prive' ||
      profilNorm.employmentStatus === 'fonctionnaire' ||
      profilNorm.employmentStatus === 'independant'

    switch (composante) {
      case 'pensions':
        return profilNorm.employmentStatus === 'retraite' ? 1 : 0
      case 'allocations_chomage':
        if (profilNorm.employmentStatus === 'sans_emploi') return 1
        if (profilNorm.employmentStatus === 'salarie_prive') return 0.25
        return 0
      case 'salaires':
        return estActif ? 1 : 0
      case 'prestations_familiales':
        return profilNorm.childCount >= 1 ? 1 : 0
      case 'prestations_familiales_prime_activite':
        if (profilNorm.childCount >= 1) return 1
        return estActif && q0 < 0.55 ? 0.5 : 0
      case 'prestations_logement':
        if (profilNorm.housing === 'locataire_prive' || profilNorm.housing === 'locataire_hlm') {
          return 1
        }
        if (profilNorm.housing === 'non_precise') return q0 < 0.5 ? 0.5 : 0
        return 0
      case 'ir_patrimoine':
        if (centileMin >= 0.9) {
          return profilNorm.wealthExposure !== 'standard' || q0 >= 0.92 ? 1 : 0
        }
        return 1
      case 'prestations_sociales':
        return profilNorm.childCount >= 1 || profilNorm.employmentStatus === 'sans_emploi' || q0 < 0.5 ? 1 : 0
      case 'minima_sociaux':
      case 'minima_sociaux_chomage':
        if (profilNorm.employmentStatus === 'sans_emploi') return 1
        return q0 < 0.25 && profilNorm.employmentStatus !== 'retraite' ? 0.5 : 0
      case 'prime_activite':
        return estActif && q0 < 0.55 ? 1 : 0
      case 'revenus_patrimoine':
        return profilNorm.wealthExposure !== 'standard' || q0 >= 0.7 ? 1 : 0
      case 'revenus_independants':
        return profilNorm.employmentStatus === 'independant' ? 1 : 0
      case 'prelevements_menages':
      case 'uniforme':
        return 1
    }
  }

  function computeMicroLayer(
    programme: ProgramSimulationInput | CandidateProgram,
    profilNorm: ReturnType<typeof normalizeHouseholdProfile>,
    diagnostic: HouseholdTaxDiagnosis,
    scenario: ExecutionScenario,
    indexAnneeReforme: number,
  ): {
    microDelta: number
    details: MicroMeasureDetail[]
    cautionNotes: string[]
    partialScope: boolean
    polonyLowPrudenceMargin: number
    affectedMeasures: ProgramMeasure[]
  } {
    const details: MicroMeasureDetail[] = []
    const notesPrudence: string[] = []
    const mesuresTouchees: ProgramMeasure[] = []
    let deltaMicro = 0
    let perimetrePartiel = false
    let margePrudenceBassePolony = 0

    const p = MICRO_MEASURE_PARAMS
    const rImp = diagnostic.taxableNetIncome
    const rNet = diagnostic.netIncomeBeforeAllowance
    const nbAdultes = diagnostic.adultCount
    const netMensuelParAdulte = nbAdultes > 0 ? rNet / 12 / nbAdultes : 0
    const irBase = diagnostic.referenceIncomeTax
    const estSalarieOuFonct =
      profilNorm.employmentStatus === 'salarie_prive' || profilNorm.employmentStatus === 'fonctionnaire'
    const estActif = estSalarieOuFonct || profilNorm.employmentStatus === 'independant'

    if (programme.id === 'melenchon') {
      const mGains = findMeasure(programme.measures, 'lfi-ap-ir-gains')
      const mCsg = findMeasure(programme.measures, 'lfi-ap-ir-csg')
      const ir14 = computeMelenchonIncomeTax(
        rImp,
        diagnostic.taxShares,
        profilNorm.familyStatus,
        profilNorm.childCount,
        profilNorm.boxL,
        netMensuelParAdulte,
      )
      const ecartIr = irBase - ir14 // positif = gain pour le foyer
      if (ecartIr >= 0 && mGains) {
        const phi = effectiveMeasureCoefficient(mGains, scenario, indexAnneeReforme)
        const montant = ecartIr * phi
        if (Math.abs(montant) > 1e-6) {
          deltaMicro += montant
          details.push({
            measureId: mGains.id,
            label: 'Barème IR à 14 tranches (clause de sauvegarde ≤ 4 000 €/mois)',
            annualAmount: montant,
          })
          mesuresTouchees.push(mGains)
        }
      } else if (ecartIr < 0 && mCsg) {
        const phi = effectiveMeasureCoefficient(mCsg, scenario, indexAnneeReforme)
        const montant = ecartIr * phi
        if (Math.abs(montant) > 1e-6) {
          deltaMicro += montant
          details.push({
            measureId: mCsg.id,
            label: 'Barème IR à 14 tranches (tranches supérieures)',
            annualAmount: montant,
            note: 'La CSG progressive NFP 2024 est présentée pour information sans être chiffrée pour 2027.',
          })
          mesuresTouchees.push(mCsg)
        }
      }

      const mJeunes = findMeasure(programme.measures, 'lfi-transf-an1')
      if (
        mJeunes &&
        profilNorm.employmentStatus === 'etudiant_jeune' &&
        profilNorm.age >= 18 &&
        profilNorm.age <= 25
      ) {
        const phi = effectiveMeasureCoefficient(mJeunes, scenario, indexAnneeReforme)
        const complement = Math.max(0, p.monthlyAutonomyGuarantee * 12 - diagnostic.disposableIncome2026) * phi
        if (complement > 0) {
          deltaMicro += complement
          details.push({
            measureId: mJeunes.id,
            label: 'Garantie d’autonomie jeunes (1 337 €/mois)',
            annualAmount: complement,
          })
          mesuresTouchees.push(mJeunes)
        }
      }
    } else if (programme.id === 'glucksmann') {
      const mCsg = findMeasure(programme.measures, 'gluck-csg')
      if (mCsg && estSalarieOuFonct && netMensuelParAdulte > 0 && netMensuelParAdulte <= p.glucksmannNetMonthlyIncomeCap) {
        const phi = individualRightCoefficient(mCsg, scenario, indexAnneeReforme)
        const ratio = Math.min(1, Math.max(0, (netMensuelParAdulte - 1_400) / (p.glucksmannNetMonthlyIncomeCap - 1_400)))
        // Gain progressif de 85 € à 150 €/mois centré sur la classe moyenne puis dégressif jusqu'à 4 000 €
        const gainMensuel =
          netMensuelParAdulte <= 2_600
            ? p.glucksmannMonthlyFloorGain +
              (p.glucksmannNetMonthlyGainCap - p.glucksmannMonthlyFloorGain) * Math.min(1, ratio * 2)
            : p.glucksmannNetMonthlyGainCap *
              (1 - 0.43 * ((netMensuelParAdulte - 2_600) / (p.glucksmannNetMonthlyIncomeCap - 2_600)))
        const montant = gainMensuel * 12 * nbAdultes * phi
        if (montant > 0) {
          deltaMicro += montant
          details.push({
            measureId: mCsg.id,
            label: 'Baisse de CSG progressive (salariés ≤ 4 000 € net/mois)',
            annualAmount: montant,
          })
          mesuresTouchees.push(mCsg)
        }
      }
    } else if (programme.id === 'lepen') {
      const mIr = findMeasure(programme.measures, 'rn-ir-menages')
      if (mIr) {
        const phi = effectiveMeasureCoefficient(mIr, scenario, indexAnneeReforme)
        let gainIr = 0
        if (profilNorm.age < p.lePenIncomeTaxExemptionAge && irBase > 0) {
          gainIr = irBase
          details.push({
            measureId: mIr.id,
            label: 'Exonération d’impôt sur le revenu des moins de 30 ans',
            annualAmount: gainIr * phi,
          })
        } else {
          if (profilNorm.childCount >= 2) {
            const irAvecPart = computeReferenceIncomeTax(
              rImp,
              diagnostic.taxShares + 0.5,
              profilNorm.familyStatus,
              profilNorm.childCount,
              profilNorm.boxL,
            )
            const gain2eEnfant = Math.max(0, irBase - irAvecPart.netIncomeTax)
            if (gain2eEnfant > 0) {
              gainIr += gain2eEnfant
              details.push({
                measureId: mIr.id,
                label: 'Part fiscale pleine dès le 2e enfant (+0,5 part)',
                annualAmount: gain2eEnfant * phi,
              })
            }
          }

          if (profilNorm.familyStatus === 'veuf' && profilNorm.childCount === 0) {
            if (profilNorm.boxL) {
              notesPrudence.push(
                'Vous bénéficiez déjà d’une demi-part (case L, plafonnée à 1 079 €) : la généralisation de la demi-part veuf/veuve n’ajoute pas de seconde demi-part. Un éventuel alignement sur le plafond général (1 807 € vs 1 079 €) pourrait représenter un écart marginal non comptabilisé ici.',
              )
            } else {
              const irVeuf = computeReferenceIncomeTax(
                rImp,
                diagnostic.taxShares + 0.5,
                profilNorm.familyStatus,
                0,
                false,
              )
              const gainVeuf = Math.max(0, irBase - irVeuf.netIncomeTax)
              if (gainVeuf > 0) {
                gainIr += gainVeuf
                details.push({
                  measureId: mIr.id,
                  label: 'Demi-part fiscale veuf / veuve sans enfant à charge',
                  annualAmount: gainVeuf * phi,
                })
              }
            }
          }
        }

        if (gainIr > 0) {
          deltaMicro += gainIr * phi
          mesuresTouchees.push(mIr)
        }
      }
    } else if (programme.id === 'philippe') {
      const mParents = findMeasure(programme.measures, 'phil-ir-parents')
      if (mParents && profilNorm.hasChildUnder3 && irBase > 0) {
        const phi = effectiveMeasureCoefficient(mParents, scenario, indexAnneeReforme)
        const montant = Math.min(irBase * p.philippeAnnualizationRatio, p.philippeIncomeTaxExemptionCap) * phi
        if (montant > 0) {
          deltaMicro += montant
          details.push({
            measureId: mParents.id,
            label: 'Exonération d’IR pendant 3 ans à la naissance (annualisée)',
            annualAmount: montant,
          })
          mesuresTouchees.push(mParents)
        }
      }
    } else if (programme.id === 'retailleau') {
      const mRet = findMeasure(programme.measures, 'ret-menages')
      if (mRet) {
        const phi = individualRightCoefficient(mRet, scenario, indexAnneeReforme)
        let totalRet = 0
        if (estActif && rNet > 0) {
          const gainCotis = p.retailleauMedianContribGain * nbAdultes
          totalRet += gainCotis
          details.push({
            measureId: mRet.id,
            label: 'Baisse des cotisations salariales',
            annualAmount: gainCotis * phi,
          })
        }
        if (profilNorm.childCount >= 1) {
          const nb1a2 = Math.min(2, profilNorm.childCount)
          const nb3Plus = Math.max(0, profilNorm.childCount - 2)
          const revenuFamilialBrut =
            (nb1a2 * p.retailleauMonthlyFamilyIncome +
              nb3Plus * p.retailleauMonthly3rdChildFamilyIncome) *
            12
          const netFamille =
            revenuFamilialBrut -
            diagnostic.baseFamilyAllowances -
            diagnostic.incomeTaxDetail.familyQuotientBenefit
          totalRet += netFamille
          details.push({
            measureId: mRet.id,
            label: 'Revenu familial unique (net de la suppression AF et QF)',
            annualAmount: netFamille * phi,
          })
        }
        if (Math.abs(totalRet) > 1e-6) {
          deltaMicro += totalRet * phi
          mesuresTouchees.push(mRet)
        }
      }
    } else if (programme.id === 'lisnard') {
      const mIr = findMeasure(programme.measures, 'lisn-ir-menages')
      if (mIr && (estSalarieOuFonct || profilNorm.childCount >= 1)) {
        const phi = effectiveMeasureCoefficient(mIr, scenario, indexAnneeReforme)
        let gainLisn = 0
        if (estSalarieOuFonct && rNet > 0) {
          const baisseCsg =
            Math.min(rNet, 150_000) *
            p.lisnardWorkCsgCut *
            (1 - diagnostic.incomeTaxDetail.marginalRate)
          gainLisn += baisseCsg
          details.push({
            measureId: mIr.id,
            label: 'Baisse de 3 pts de la CSG d’activité (nette du retour IR)',
            annualAmount: baisseCsg * phi,
          })
        }
        if (profilNorm.childCount >= 1) {
          const deplafQf = Math.max(
            0,
            diagnostic.incomeTaxDetail.uncappedFamilyQuotientBenefit -
              diagnostic.incomeTaxDetail.familyQuotientBenefit,
          )
          if (deplafQf > 0) {
            gainLisn += deplafQf
            details.push({
              measureId: mIr.id,
              label: 'Déplafonnement du quotient familial (estimation micro)',
              annualAmount: deplafQf * phi,
              note: 'Estimation micro non chiffrée séparément dans le budget global du programme.',
            })
          }
        }
        if (gainLisn > 0) {
          deltaMicro += gainLisn * phi
          mesuresTouchees.push(mIr)
        }
      }

      const mLocale = findMeasure(programme.measures, 'lisn-contrib-locale')
      if (mLocale) {
        const phi = individualRightCoefficient(mLocale, scenario, indexAnneeReforme)
        const montant = -p.lisnardUniversalResidentialTax * phi
        deltaMicro += montant
        details.push({
          measureId: mLocale.id,
          label: 'Impôt résidentiel universel',
          annualAmount: montant,
        })
        mesuresTouchees.push(mLocale)
      }

      const mRet = findMeasure(programme.measures, 'lisn-retraites')
      if (
        mRet &&
        profilNorm.employmentStatus === 'retraite' &&
        netMensuelParAdulte > p.lisnardMonthlyPensionDeindexThreshold
      ) {
        const phi = effectiveMeasureCoefficient(mRet, scenario, indexAnneeReforme)
        const pertePension =
          -(netMensuelParAdulte - p.lisnardMonthlyPensionDeindexThreshold) *
          12 *
          p.lisnardPensionDeindexRate *
          nbAdultes *
          phi
        if (Math.abs(pertePension) > 1e-6) {
          deltaMicro += pertePension
          details.push({
            measureId: mRet.id,
            label: 'Désindexation partielle des pensions > 2 200 €/mois',
            annualAmount: pertePension,
          })
          mesuresTouchees.push(mRet)
        }
      }
    } else if (programme.id === 'polony') {
      perimetrePartiel = true
      notesPrudence.push(
        'Périmètre partiel : le financement par CSG élargie n’est pas encore chiffré ni simulé — l’impact net réel pour votre foyer sera inférieur une fois le financement publié.',
      )
      const mSal = findMeasure(programme.measures, 'polony-salaires-250')
      const salaireBrutMensuel = netMensuelParAdulte * p.grossToNetEmployeeRatio
      if (
        mSal &&
        estSalarieOuFonct &&
        netMensuelParAdulte > 0 &&
        salaireBrutMensuel <= p.polonyGrossMonthlyWageCap
      ) {
        const phi = individualRightCoefficient(mSal, scenario, indexAnneeReforme)
        const gainBrut = p.polonyMonthlyWageGain * 12 * nbAdultes * phi
        const gainNet = gainBrut * (1 - p.polonyIncomeTaxReturnRate)
        margePrudenceBassePolony = p.polonyLowerBoundPrudenceMargin * gainBrut
        deltaMicro += gainNet
        details.push({
          measureId: mSal.id,
          label: 'Hausse de +250 € net/mois (salaires ≤ 4 500 € brut/mois, avant financement CSG)',
          annualAmount: gainNet,
          note: 'Borne basse abaissée de −30 % du gain salarial brut par prudence.',
        })
        mesuresTouchees.push(mSal)
      }
    }

    return {
      microDelta: deltaMicro,
      details,
      cautionNotes: notesPrudence,
      partialScope: perimetrePartiel,
      polonyLowPrudenceMargin: margePrudenceBassePolony,
      affectedMeasures: mesuresTouchees,
    }
  }

  /**
   * Convertit un écart de revenu disponible (`deltaPct`, en %) en Score Impact Foyer borné dans `[0, 100]`.
   * Courbe sigmoïde centrée en 50 avec pente exacte de 5 pts / % autour de 0 % :
   * `50 + 50 × tanh(Δ% / 10)`.
   */
  function convertDeltaPctToHouseholdScore(deltaPct: number): number {
    return 50 + 50 * Math.tanh(deltaPct / 10)
  }

  /**
   * Évalue l'impact financier et fiscal estimé d'un programme pour un foyer donné à l'horizon `t*`.
   */
  function evaluateProgramHouseholdImpact(
    programme: ProgramSimulationInput | CandidateProgram,
    profil: HouseholdProfile,
    scenario: ExecutionScenario,
    options: {
      horizon?: ImpactHorizon
      base?: readonly AnnualPoint[]
      simulation?: SimulationResult
      diagnosis?: HouseholdTaxDiagnosis
      engineOptions?: EngineOptions
    } = {},
  ): ProgramHouseholdImpact {
    const horizon: ImpactHorizon = options.horizon ?? DEFAULT_HORIZON
    const profilNorm = normalizeHouseholdProfile(profil)
    const diagnostic = options.diagnosis ?? diagnoseHouseholdTax(profilNorm)
    const base = options.base ?? computeBaselineTrajectory(options.engineOptions)
    const sim = options.simulation ?? simulateProgram(programme, scenario, options.engineOptions)

    const pointBase = base.find((pt) => pt.year === horizon) ?? base[base.length - 1]
    const pointBase2026 = base[0]
    const pointSim = sim.points.find((pt) => pt.year === horizon) ?? sim.points[sim.points.length - 1]

    const ctxDist = computeYearDistributionContext(programme, scenario, horizon)
    const decomp = decomposeDistributionAtPoint({
      point: pointSim,
      base: pointBase,
      base2026: pointBase2026,
      distributionFlows: [], // Flux résiduels calculés explicitement par éligibilité ci-dessous
      targetMinWagePct: ctxDist.targetMinWagePct,
      cumulativeEnergyShockIndex: ctxDist.cumulativeEnergyShockIndex,
      options: options.engineOptions,
    })

    const i0 = diagnostic.initialClass
    const q0 = diagnostic.quantile
    const uc = diagnostic.consumptionUnits
    const parametresDist = {
      ...CENTRAL_DISTRIBUTION_PARAMS,
      ...options.engineOptions?.distribution,
    }

    // Facteur énergie : +30 % de sensibilité si forte dépense énergie/carburant
    let facteurEnergie = decomp.energyFactors[i0]
    if (profilNorm.highEnergySpending) {
      const sensibs = energySensitivities(parametresDist.energyInflationLowHighRatio)
      const sensibBase = interpolateDeciles(sensibs, q0)
      const sensibAjustee = sensibBase * 1.3
      facteurEnergie = Math.pow(
        Math.max(0.01, ctxDist.cumulativeEnergyShockIndex),
        -(sensibAjustee - 1),
      )
    }

    // Couche 1 : macro, prix, énergie, chômage, SMIC
    const rDispBaseHorizon = diagnostic.disposableIncome2026 * decomp.baselineIncomeIndex
    const facteurRel = decomp.potentialRatio * decomp.priceRatio * facteurEnergie
    const deltaPotentielPrix = rDispBaseHorizon * (facteurRel - 1)

    const chomageEligible =
      profilNorm.employmentStatus !== 'fonctionnaire' &&
      profilNorm.employmentStatus !== 'retraite' &&
      profilNorm.employmentStatus !== 'etudiant_jeune'
    const deltaChomage = chomageEligible ? decomp.unemploymentShockPerCu[i0] * uc : 0

    const smicEligible = profilNorm.employmentStatus === 'salarie_prive' && q0 < 0.4
    const deltaSmic = smicEligible ? rDispBaseHorizon * facteurRel * (decomp.minWageFactors[i0] - 1) : 0

    const deltaMacroPrix = deltaPotentielPrix + deltaChomage + deltaSmic

    // Couche 2A : mesures micro-simulées (M_micro)
    const micro = computeMicroLayer(
      programme,
      profilNorm,
      diagnostic,
      scenario,
      ctxDist.reformYearIndex,
    )

    // Couche 2B : flux distributionnels résiduels (M_residuel = M \ M_micro)
    let deltaResiduel = 0
    const mesuresContesteesMap = new Map<string, HouseholdDisputedMeasure>()
    for (const m of micro.affectedMeasures) {
      if (m.dispute) {
        mesuresContesteesMap.set(m.id, {
          measureId: m.id,
          label: m.label,
          verdict: m.dispute.verdict,
          explanation: m.dispute.explanation,
        })
      }
    }

    const estEtudiantJeune18a25 =
      profilNorm.employmentStatus === 'etudiant_jeune' && profilNorm.age >= 18 && profilNorm.age <= 25

    if (ctxDist.reformYearIndex >= 0) {
      for (const m of programme.measures) {
        if (m.internalGovTransfer) continue

        let facteurPartResiduelle = 1
        if (MESURES_MICRO_IDS.has(m.id)) {
          // Pour lfi-transf-an1 (enveloppe mixte garantie jeunes + allocations/APL/chômage),
          // la part résiduelle hors garantie jeunes s'applique aux foyers non-étudiants (zéro double compte).
          if (m.id === 'lfi-transf-an1' && !estEtudiantJeune18a25) {
            facteurPartResiduelle = MICRO_MEASURE_PARAMS.residualNonYouthLfiYear1Share
          } else {
            continue
          }
        }

        const regle = measureDistributionRule(m)
        if (!regle.incomeFlows) continue

        const coefProfil = measureProfile(m, scenario)[ctxDist.reformYearIndex] ?? 1
        const montantEff = effectiveMeasureAmount(m, scenario) * coefProfil * facteurPartResiduelle
        if (Math.abs(montantEff) < 1e-12) continue

        const poids = residualEligibilityWeight(
          regle.incomeFlows.component,
          regle.incomeFlows.minPercentile,
          profilNorm,
          q0,
        )
        if (poids <= 0) continue

        const sensRevenu = CATEGORY_DIRECTION[m.category] === 'depense' ? 1 : -1
        const flux = {
          component: regle.incomeFlows.component,
          minPercentile: regle.incomeFlows.minPercentile,
          maxPercentile: regle.incomeFlows.maxPercentile,
          incomeAmountBnConst: montantEff * regle.incomeFlows.disposableIncomeShare * sensRevenu,
        }
        const montantClasseUc = amountBreakdown(flux, horizon, parametresDist.cuGrowth)[i0]
        if (Math.abs(montantClasseUc) > 1e-9) {
          deltaResiduel += montantClasseUc * uc * poids
          if (m.dispute) {
            mesuresContesteesMap.set(m.id, {
              measureId: m.id,
              label: m.label,
              verdict: m.dispute.verdict,
              explanation: m.dispute.explanation,
            })
          }
        }
      }
    }

    const deltaTotal = deltaMacroPrix + micro.microDelta + deltaResiduel

    // Fourchette d'incertitude arrondie à 50 € près
    const deltaIncert = Math.max(
      150,
      0.15 * Math.abs(deltaMacroPrix) +
        0.2 * Math.abs(deltaResiduel) +
        0.1 * Math.abs(micro.microDelta),
    )
    const borneBasse = roundTo50(deltaTotal - deltaIncert - micro.polonyLowPrudenceMargin)
    const borneHaute = roundTo50(deltaTotal + deltaIncert)

    // Conversion en Score Impact Foyer borné dans [0, 100] (50 + 50 × tanh(Δ% / 10), pente 5 pts / % autour de 0 %)
    const rRef = Math.max(rDispBaseHorizon, 0.6 * realMedianNowcast2026() * uc)
    const deltaPct = rRef > 0 ? (100 * deltaTotal) / rRef : 0
    const scoreFoyer = convertDeltaPctToHouseholdScore(deltaPct)

    const repereRetraite = isCandidateId(programme.id)
      ? CANDIDATE_PENSION_BENCHMARKS[programme.id]
      : null
    const noteTroisEnfantsRetraite =
      profilNorm.hadThreeOrMoreChildren && repereRetraite?.threeChildrenNote
        ? repereRetraite.threeChildrenNote
        : null

    return {
      candidateId: programme.id,
      horizon,
      scenario,
      baselineDisposableIncomeHorizon: rDispBaseHorizon,
      scoreReferenceIncome: rRef,
      macroPriceDelta: deltaMacroPrix,
      potentialPriceDelta: deltaPotentielPrix,
      unemploymentDelta: deltaChomage,
      minWageDelta: deltaSmic,
      microDelta: micro.microDelta,
      residualDelta: deltaResiduel,
      deltaTotal,
      deltaPct,
      householdScore: scoreFoyer,
      lowerBound: borneBasse,
      upperBound: borneHaute,
      polonyLowPrudenceMargin: micro.polonyLowPrudenceMargin,
      partialScope: micro.partialScope,
      microDetails: micro.details,
      cautionNotes: micro.cautionNotes,
      disputedMeasures: [...mesuresContesteesMap.values()],
      pensionBenchmark: repereRetraite,
      threeChildrenPensionNote: noteTroisEnfantsRetraite,
    }
  }

  return {
    MESURES_MICRO_IDS,
    convertirDeltaPctEnScoreFoyer: convertDeltaPctToHouseholdScore,
    evaluateProgramHouseholdImpact: evaluateProgramHouseholdImpact
  }
}

export type HouseholdImpactModule = ReturnType<typeof createHouseholdImpactModule>
