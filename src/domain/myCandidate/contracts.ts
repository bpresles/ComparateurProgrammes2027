/** Contrats de données injectables pour le domaine « Mon Candidat » (fiscalité, choix de société). */
import type { ProgramCategoryId } from '../programs/types'
import type { CandidateId, SourceId } from '../shared/types'

export type AgeBracketId = '18-24' | '25-29' | '30-49' | '50-64' | '65-74' | '75-plus'

export interface ReferenceAgeBracket {
  readonly id: AgeBracketId
  readonly label: string
  readonly min: number
  readonly max: number
  readonly representativeAge: number
}

export interface IncomeTaxBracket {
  readonly ceiling: number
  readonly rate: number
}

export interface ReferenceIncomeTaxSchedule {
  readonly incomeYear: number
  readonly brackets: readonly IncomeTaxBracket[]
  readonly allowance10Pct: {
    readonly rate: number
    readonly minPerAdult: number
    readonly maxPerAdult: number
  }
  readonly taxDiscount: {
    readonly rate: number
    readonly singleThreshold: number
    readonly singleFlatAmount: number
    readonly coupleThreshold: number
    readonly coupleFlatAmount: number
  }
  readonly familyQuotientCaps: {
    readonly standardHalfShare: number
    readonly singleParentBoxTShare: number
    readonly halfShareBoxL: number
  }
  readonly sourceId: SourceId
}

export interface FamilyAllowanceBracket {
  readonly baseCeiling: number
  readonly bonusPerExtraChild: number
  readonly monthlyAmount2Children: number
  readonly monthlyAmountPerExtraChild: number
}

export interface ReferenceBenefitSchedules {
  readonly familyAllowances: {
    readonly brackets: readonly FamilyAllowanceBracket[]
    readonly monthlyAge14Bonus: number
  }
  readonly monthlyAsfPerChild: number
  readonly monthlyBaseRsa: {
    readonly single: number
    readonly couple: number
    readonly singleParent1Child: number
    readonly extraChildBonus: number
  }
  readonly sourceId: SourceId
}

export interface ReferenceNonDeductibleCsgRates {
  readonly salarie_prive: number
  readonly fonctionnaire: number
  readonly independant: number
  readonly etudiant_jeune: number
  readonly sans_emploi: number
  readonly retiredRfr1ShareBrackets: readonly { readonly ceiling: number; readonly rate: number }[]
  readonly rfrBonusPerHalfShare: number
}

export interface CandidatePensionBenchmark {
  readonly legalAgeLabel: string
  readonly medianLegalAge: number | null
  readonly yearsDeltaVs64: number | null
  readonly summary: string
  readonly threeChildrenNote?: string
  readonly sourceId: SourceId
}

export interface MicroMeasureParameters {
  readonly monthlyAutonomyGuarantee: number
  readonly glucksmannNetMonthlyGainCap: number
  readonly glucksmannNetMonthlyIncomeCap: number
  readonly glucksmannMonthlyFloorGain: number
  readonly lePenIncomeTaxExemptionAge: number
  readonly philippeIncomeTaxExemptionCap: number
  readonly philippeAnnualizationRatio: number
  readonly retailleauMonthlyFamilyIncome: number
  readonly retailleauMonthly3rdChildFamilyIncome: number
  readonly retailleauMedianContribGain: number
  readonly lisnardUniversalResidentialTax: number
  readonly lisnardMonthlyPensionDeindexThreshold: number
  readonly lisnardPensionDeindexRate: number
  readonly lisnardWorkCsgCut: number
  readonly polonyMonthlyWageGain: number
  readonly polonyGrossMonthlyWageCap: number
  readonly polonyIncomeTaxReturnRate: number
  readonly polonyLowerBoundPrudenceMargin: number
  readonly grossToNetEmployeeRatio: number
  readonly indicativePensionReplacementRate: number
  readonly residualNonYouthLfiYear1Share: number
}

export interface ReferenceMicroMeasure {
  readonly candidateId: CandidateId
  readonly measureId: string
  readonly nature: string
}

export interface ReferenceSampleProfile {
  readonly id: string
  readonly label: string
  readonly shortLabel: string
  readonly taxableNetIncome: number
  readonly familyStatus: 'celibataire' | 'couple' | 'parent_isole' | 'veuf'
  readonly childCount: number
  readonly children14PlusCount: number
  readonly hasChildUnder3: boolean
  readonly age: number
  readonly employmentStatus:
    | 'salarie_prive'
    | 'fonctionnaire'
    | 'independant'
    | 'retraite'
    | 'etudiant_jeune'
    | 'sans_emploi'
  readonly housing: 'non_precise' | 'locataire_prive' | 'locataire_hlm' | 'proprietaire'
  readonly highEnergySpending: boolean
  readonly priorities: readonly ProgramCategoryId[]
}

export interface ReferenceTaxationData {
  readonly ageBrackets: readonly ReferenceAgeBracket[]
  readonly incomeTaxSchedule2026: ReferenceIncomeTaxSchedule
  readonly benefitSchedules2026: ReferenceBenefitSchedules
  readonly nonDeductibleCsgRates2026: ReferenceNonDeductibleCsgRates
  readonly candidatePensionBenchmarks: Readonly<Record<CandidateId, CandidatePensionBenchmark>>
  readonly microMeasureParams: MicroMeasureParameters
  readonly referenceMicroMeasures: readonly ReferenceMicroMeasure[]
  readonly sampleProfiles: readonly ReferenceSampleProfile[]
}

export type LikertResponse =
  | 'totalement_d_accord'
  | 'plutot_d_accord'
  | 'plutot_pas_d_accord'
  | 'pas_du_tout_d_accord'
  | 'pas_d_avis'

export interface LikertOption {
  readonly id: LikertResponse
  readonly label: string
}

export interface ProposalDictionaryEntry {
  readonly id: string
  readonly axisId: string
  readonly statement: string
  readonly explanation: string
  readonly originalMeasure: string
  readonly sourceIdx: number
}

export type ProposalsByCandidate = Readonly<
  Record<CandidateId, readonly ProposalDictionaryEntry[]>
>

export interface ProposalDictionary {
  readonly sources: readonly string[]
  readonly byDomain: Readonly<Record<ProgramCategoryId, ProposalsByCandidate>>
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isProposalDictionaryEntry(
  value: unknown,
  sourcesCount: number,
): value is ProposalDictionaryEntry {
  if (!isPlainObject(value)) return false
  return (
    typeof value.id === 'string' &&
    typeof value.axisId === 'string' &&
    typeof value.statement === 'string' &&
    typeof value.explanation === 'string' &&
    typeof value.originalMeasure === 'string' &&
    typeof value.sourceIdx === 'number' &&
    Number.isInteger(value.sourceIdx) &&
    value.sourceIdx >= 0 &&
    value.sourceIdx < sourcesCount
  )
}

export function isProposalDictionary(value: unknown): value is ProposalDictionary {
  if (!isPlainObject(value)) return false
  if (!Array.isArray(value.sources)) return false
  if (!value.sources.every((s) => typeof s === 'string')) return false
  if (!isPlainObject(value.byDomain)) return false

  const sourcesCount = value.sources.length
  const domainEntries = Object.values(value.byDomain)
  if (domainEntries.length === 0) return false

  for (const byCandidate of domainEntries) {
    if (!isPlainObject(byCandidate)) return false
    const candidateEntries = Object.values(byCandidate)
    if (candidateEntries.length === 0) return false
    for (const entries of candidateEntries) {
      if (!Array.isArray(entries)) return false
      if (!entries.every((entry) => isProposalDictionaryEntry(entry, sourcesCount))) {
        return false
      }
    }
  }

  return true
}

export interface SocietyChoicesConfig {
  readonly likertOptions: readonly LikertOption[]
  readonly proposalsPerDomainCount: number
  readonly societyChoiceDomainsCount: number
  readonly totalSocietyProposalsCount: number
  readonly defaultDrawSeed: number
  readonly jaccardStopWords: ReadonlySet<string>
}
