import type { ProgramCategoryId } from '../../../../domain/programs/types'
import type { CandidateId, SourceId } from '../../../../domain/shared/types'

/**
 * Données de référence socio-fiscales 2026 (revenus 2025), profils types
 * et table des mesures micro-simulées. Zéro logique ici.
 */

export type AgeBracketId = '18-24' | '25-29' | '30-49' | '50-64' | '65-74' | '75-plus'

export interface ReferenceAgeBracket {
  readonly id: AgeBracketId
  readonly label: string
  readonly min: number
  readonly max: number
  readonly representativeAge: number
}

export const AGE_BRACKETS: readonly ReferenceAgeBracket[] = [
  { id: '18-24', label: '18–24 ans', min: 18, max: 24, representativeAge: 21 },
  { id: '25-29', label: '25–29 ans', min: 25, max: 29, representativeAge: 27 },
  { id: '30-49', label: '30–49 ans', min: 30, max: 49, representativeAge: 40 },
  { id: '50-64', label: '50–64 ans', min: 50, max: 64, representativeAge: 57 },
  { id: '65-74', label: '65–74 ans', min: 65, max: 74, representativeAge: 69 },
  { id: '75-plus', label: '75 ans et +', min: 75, max: 95, representativeAge: 79 },
]

export interface IncomeTaxBracket {
  readonly ceiling: number
  readonly rate: number
}

export const INCOME_TAX_SCHEDULE_2026: {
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
} = {
  incomeYear: 2025,
  brackets: [
    { ceiling: 11_600, rate: 0 },
    { ceiling: 29_579, rate: 0.11 },
    { ceiling: 84_577, rate: 0.3 },
    { ceiling: 181_917, rate: 0.41 },
    { ceiling: Number.POSITIVE_INFINITY, rate: 0.45 },
  ],
  allowance10Pct: {
    rate: 0.1,
    minPerAdult: 509,
    maxPerAdult: 14_555,
  },
  taxDiscount: {
    rate: 0.4525,
    singleThreshold: 1_982,
    singleFlatAmount: 897,
    coupleThreshold: 3_277,
    coupleFlatAmount: 1_483,
  },
  familyQuotientCaps: {
    standardHalfShare: 1_807,
    singleParentBoxTShare: 4_262,
    halfShareBoxL: 1_079,
  },
  sourceId: 'DGFIP_BAREME_IR_2026',
}

export interface FamilyAllowanceBracket {
  readonly baseCeiling: number
  readonly bonusPerExtraChild: number
  readonly monthlyAmount2Children: number
  readonly monthlyAmountPerExtraChild: number
}

export const BENEFIT_SCHEDULES_2026: {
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
} = {
  familyAllowances: {
    brackets: [
      {
        baseCeiling: 74_966,
        bonusPerExtraChild: 6_247,
        monthlyAmount2Children: 151.05,
        monthlyAmountPerExtraChild: 193.53,
      },
      {
        baseCeiling: 99_922,
        bonusPerExtraChild: 6_247,
        monthlyAmount2Children: 75.53,
        monthlyAmountPerExtraChild: 96.77,
      },
      {
        baseCeiling: Number.POSITIVE_INFINITY,
        bonusPerExtraChild: 0,
        monthlyAmount2Children: 37.77,
        monthlyAmountPerExtraChild: 48.39,
      },
    ],
    monthlyAge14Bonus: 75.53,
  },
  monthlyAsfPerChild: 195.85,
  monthlyBaseRsa: {
    single: 646.52,
    couple: 969.78,
    singleParent1Child: 1_107.88,
    extraChildBonus: 258.61,
  },
  sourceId: 'CAF_BAREMES_2026',
}

export const NON_DEDUCTIBLE_CSG_RATES_2026 = {
  salarie_prive: 0.0365,
  fonctionnaire: 0.0365,
  independant: 0.029,
  etudiant_jeune: 0,
  sans_emploi: 0.005,
  retiredRfr1ShareBrackets: [
    { ceiling: 12_817, rate: 0 },
    { ceiling: 16_755, rate: 0.005 },
    { ceiling: 26_002, rate: 0.024 },
    { ceiling: Number.POSITIVE_INFINITY, rate: 0.029 },
  ],
  rfrBonusPerHalfShare: 3_422,
} as const

export interface CandidatePensionBenchmark {
  readonly legalAgeLabel: string
  readonly medianLegalAge: number | null
  readonly yearsDeltaVs64: number | null
  readonly summary: string
  readonly threeChildrenNote?: string
  readonly sourceId: SourceId
}

export const CANDIDATE_PENSION_BENCHMARKS: Readonly<Record<CandidateId, CandidatePensionBenchmark>> = {
  glucksmann: {
    legalAgeLabel: '62 ans',
    medianLegalAge: 62,
    yearsDeltaVs64: -2,
    summary: 'Abrogation de la réforme à 64 ans et retour à l’âge légal de 62 ans.',
    sourceId: 'GLUCK_DEBAT_RETRAITES',
  },
  lepen: {
    legalAgeLabel: '60 à 62 ans',
    medianLegalAge: 61,
    yearsDeltaVs64: -3,
    summary: 'Départ dès 60 ans pour les carrières longues (40 annuités) et 62 ans pour les autres parcours.',
    threeChildrenNote:
      'Pour les mères ayant eu 3 enfants ou plus, le programme prévoit de porter la majoration de pension de 10 % à 12 %.',
    sourceId: 'RN_RETRAITES_2027',
  },
  lisnard: {
    legalAgeLabel: '65 ans',
    medianLegalAge: 65,
    yearsDeltaVs64: 1,
    summary: 'Report progressif de l’âge légal à 65 ans avec introduction d’une part de capitalisation.',
    sourceId: 'LISN_RETRAITES',
  },
  melenchon: {
    legalAgeLabel: '60 ans',
    medianLegalAge: 60,
    yearsDeltaVs64: -4,
    summary: 'Retour de l’âge légal de départ à 60 ans à taux plein (40 annuités).',
    sourceId: 'LFI_AEC_2027',
  },
  philippe: {
    legalAgeLabel: '65 ans',
    medianLegalAge: 65,
    yearsDeltaVs64: 1,
    summary: 'Relèvement progressif vers 65 ans à moyen terme pour équilibrer le régime par répartition.',
    sourceId: 'PHIL_RETRAITES',
  },
  polony: {
    legalAgeLabel: 'Points (sans âge pivot)',
    medianLegalAge: null,
    yearsDeltaVs64: null,
    summary: 'Système universel par points tenant compte des carrières longues et de la pénibilité, sans âge couperet unique.',
    sourceId: 'POLONY_MESURES',
  },
  retailleau: {
    legalAgeLabel: '63 à 65 ans',
    medianLegalAge: 64,
    yearsDeltaVs64: 0,
    summary: 'Maintien de la trajectoire vers 64 ans puis allongement progressif selon la démographie (63–65 ans).',
    sourceId: 'RET_PROG',
  },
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
  /** Part résiduelle estimée de l'enveloppe lfi-transf-an1 hors garantie d'autonomie jeunes 18–25 ans (allocations/APL/zéro sans-abri/chômage). */
  readonly residualNonYouthLfiYear1Share: number
}

export const MICRO_MEASURE_PARAMS: MicroMeasureParameters = {
  monthlyAutonomyGuarantee: 1_337,
  glucksmannNetMonthlyGainCap: 150,
  glucksmannNetMonthlyIncomeCap: 4_000,
  glucksmannMonthlyFloorGain: 85,
  lePenIncomeTaxExemptionAge: 30,
  philippeIncomeTaxExemptionCap: 3_000,
  philippeAnnualizationRatio: 3 / 5,
  retailleauMonthlyFamilyIncome: 240,
  retailleauMonthly3rdChildFamilyIncome: 480,
  retailleauMedianContribGain: 500,
  lisnardUniversalResidentialTax: 230,
  lisnardMonthlyPensionDeindexThreshold: 2_200,
  lisnardPensionDeindexRate: 0.025,
  lisnardWorkCsgCut: 0.03,
  polonyMonthlyWageGain: 250,
  polonyGrossMonthlyWageCap: 4_500,
  polonyIncomeTaxReturnRate: 0.1,
  polonyLowerBoundPrudenceMargin: 0.3,
  grossToNetEmployeeRatio: 1 / 0.78,
  indicativePensionReplacementRate: 0.72,
  residualNonYouthLfiYear1Share: 0.55,
}

export const REFERENCE_MICRO_MEASURES = [
  { candidateId: 'melenchon', measureId: 'lfi-ap-ir-gains', nature: 'bareme_ir_14_tranches' },
  { candidateId: 'melenchon', measureId: 'lfi-ap-ir-csg', nature: 'bareme_ir_14_tranches' },
  { candidateId: 'melenchon', measureId: 'lfi-transf-an1', nature: 'garantie_autonomie_18_25' },
  { candidateId: 'glucksmann', measureId: 'gluck-csg', nature: 'csg_progressive' },
  { candidateId: 'lepen', measureId: 'rn-ir-menages', nature: 'ir_jeunes_et_familles' },
  { candidateId: 'philippe', measureId: 'phil-ir-parents', nature: 'exoneration_ir_naissance' },
  { candidateId: 'retailleau', measureId: 'ret-menages', nature: 'cotisations_et_revenu_familial' },
  { candidateId: 'lisnard', measureId: 'lisn-ir-menages', nature: 'baisse_csg_et_qf' },
  { candidateId: 'lisnard', measureId: 'lisn-contrib-locale', nature: 'impot_residentiel_universel' },
  { candidateId: 'lisnard', measureId: 'lisn-retraites', nature: 'desindexation_pensions' },
  { candidateId: 'polony', measureId: 'polony-salaires-250', nature: 'hausse_salaire_net_250' },
] as const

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

export const SAMPLE_PROFILES: readonly ReferenceSampleProfile[] = [
  {
    id: 'jeune-actif',
    label: 'Jeune actif (25 ans)',
    shortLabel: 'Jeune actif 25a',
    taxableNetIncome: 22_000,
    familyStatus: 'celibataire',
    childCount: 0,
    children14PlusCount: 0,
    hasChildUnder3: false,
    age: 25,
    employmentStatus: 'salarie_prive',
    housing: 'locataire_prive',
    highEnergySpending: false,
    priorities: [
      'emploi',
      'logement',
      'ecologie',
      'economie',
      'education',
      'affaires_etrangeres',
      'culture',
      'defense',
      'democratie',
      'famille',
      'finances_publiques',
      'immigration',
      'justice',
      'retraite',
      'sante',
      'securite',
      'societe',
      'territoires',
    ],
  },
  {
    id: 'parent-isole',
    label: 'Parent isolé modeste (32 ans)',
    shortLabel: 'Parent isolé 32a',
    taxableNetIncome: 20_000,
    familyStatus: 'parent_isole',
    childCount: 1,
    children14PlusCount: 0,
    hasChildUnder3: true,
    age: 32,
    employmentStatus: 'salarie_prive',
    housing: 'locataire_hlm',
    highEnergySpending: false,
    priorities: [
      'famille',
      'economie',
      'logement',
      'sante',
      'education',
      'affaires_etrangeres',
      'culture',
      'defense',
      'democratie',
      'ecologie',
      'emploi',
      'finances_publiques',
      'immigration',
      'justice',
      'retraite',
      'securite',
      'societe',
      'territoires',
    ],
  },
  {
    id: 'famille-classe-moyenne',
    label: 'Famille classe moyenne (41 ans)',
    shortLabel: 'Famille 41a',
    taxableNetIncome: 56_000,
    familyStatus: 'couple',
    childCount: 2,
    children14PlusCount: 0,
    hasChildUnder3: false,
    age: 41,
    employmentStatus: 'salarie_prive',
    housing: 'proprietaire',
    highEnergySpending: true,
    priorities: [
      'education',
      'economie',
      'famille',
      'sante',
      'securite',
      'affaires_etrangeres',
      'culture',
      'defense',
      'democratie',
      'ecologie',
      'emploi',
      'finances_publiques',
      'immigration',
      'justice',
      'logement',
      'retraite',
      'societe',
      'territoires',
    ],
  },
  {
    id: 'cadre-fin-carriere',
    label: 'Cadre supérieur fin de carrière (57 ans)',
    shortLabel: 'Cadre 57a',
    taxableNetIncome: 115_000,
    familyStatus: 'couple',
    childCount: 2,
    children14PlusCount: 2,
    hasChildUnder3: false,
    age: 57,
    employmentStatus: 'salarie_prive',
    housing: 'proprietaire',
    highEnergySpending: false,
    priorities: [
      'finances_publiques',
      'economie',
      'retraite',
      'securite',
      'defense',
      'affaires_etrangeres',
      'culture',
      'democratie',
      'ecologie',
      'education',
      'emploi',
      'famille',
      'immigration',
      'justice',
      'logement',
      'sante',
      'societe',
      'territoires',
    ],
  },
  {
    id: 'retraite',
    label: 'Retraité(e) (69 ans)',
    shortLabel: 'Retraité(e) 69a',
    taxableNetIncome: 28_000,
    familyStatus: 'veuf',
    childCount: 0,
    children14PlusCount: 0,
    hasChildUnder3: false,
    age: 69,
    employmentStatus: 'retraite',
    housing: 'proprietaire',
    highEnergySpending: false,
    priorities: [
      'sante',
      'retraite',
      'securite',
      'finances_publiques',
      'territoires',
      'affaires_etrangeres',
      'culture',
      'defense',
      'democratie',
      'ecologie',
      'economie',
      'education',
      'emploi',
      'famille',
      'immigration',
      'justice',
      'logement',
      'societe',
    ],
  },
]
