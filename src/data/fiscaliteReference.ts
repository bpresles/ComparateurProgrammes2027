import type { CategorieProgrammeId } from '../model/programmesTypes'
import type { CandidatId, SourceId } from '../model/types'

/**
 * Données de référence socio-fiscales 2026 (revenus 2025), profils types
 * et table des mesures micro-simulées. Zéro logique ici.
 */

export type TrancheAgeId = '18-24' | '25-29' | '30-49' | '50-64' | '65-74' | '75-plus'

export interface TrancheAgeReference {
  readonly id: TrancheAgeId
  readonly label: string
  readonly min: number
  readonly max: number
  readonly ageRepresentatif: number
}

export const TRANCHES_AGE: readonly TrancheAgeReference[] = [
  { id: '18-24', label: '18–24 ans', min: 18, max: 24, ageRepresentatif: 21 },
  { id: '25-29', label: '25–29 ans', min: 25, max: 29, ageRepresentatif: 27 },
  { id: '30-49', label: '30–49 ans', min: 30, max: 49, ageRepresentatif: 40 },
  { id: '50-64', label: '50–64 ans', min: 50, max: 64, ageRepresentatif: 57 },
  { id: '65-74', label: '65–74 ans', min: 65, max: 74, ageRepresentatif: 69 },
  { id: '75-plus', label: '75 ans et +', min: 75, max: 95, ageRepresentatif: 79 },
]

export interface TrancheBaremeIr {
  readonly plafond: number
  readonly taux: number
}

export const BAREME_IR_2026: {
  readonly anneeRevenus: number
  readonly tranches: readonly TrancheBaremeIr[]
  readonly abattement10Pct: {
    readonly taux: number
    readonly minimumParAdulte: number
    readonly maximumParAdulte: number
  }
  readonly decote: {
    readonly taux: number
    readonly seuilCelibataire: number
    readonly forfaitCelibataire: number
    readonly seuilCouple: number
    readonly forfaitCouple: number
  }
  readonly plafondsQuotientFamilial: {
    readonly demiPartStandard: number
    readonly partParentIsoleCaseT: number
    readonly demiPartCaseL: number
  }
  readonly sourceId: SourceId
} = {
  anneeRevenus: 2025,
  tranches: [
    { plafond: 11_600, taux: 0 },
    { plafond: 29_579, taux: 0.11 },
    { plafond: 84_577, taux: 0.3 },
    { plafond: 181_917, taux: 0.41 },
    { plafond: Number.POSITIVE_INFINITY, taux: 0.45 },
  ],
  abattement10Pct: {
    taux: 0.1,
    minimumParAdulte: 509,
    maximumParAdulte: 14_555,
  },
  decote: {
    taux: 0.4525,
    seuilCelibataire: 1_982,
    forfaitCelibataire: 897,
    seuilCouple: 3_277,
    forfaitCouple: 1_483,
  },
  plafondsQuotientFamilial: {
    demiPartStandard: 1_807,
    partParentIsoleCaseT: 4_262,
    demiPartCaseL: 1_079,
  },
  sourceId: 'DGFIP_BAREME_IR_2026',
}

export interface TrancheAllocationsFamiliales {
  readonly plafondBase: number
  readonly majorationParEnfantSupp: number
  readonly montantMensuel2Enfants: number
  readonly montantMensuelParEnfantSupp: number
}

export const BAREMES_PRESTATIONS_2026: {
  readonly allocationsFamiliales: {
    readonly tranches: readonly TrancheAllocationsFamiliales[]
    readonly majoration14AnsMensuelle: number
  }
  readonly asfMensuelleParEnfant: number
  readonly rsaSocleMensuel: {
    readonly celibataire: number
    readonly couple: number
    readonly parentIsole1Enfant: number
    readonly majorationEnfantSupp: number
  }
  readonly sourceId: SourceId
} = {
  allocationsFamiliales: {
    tranches: [
      {
        plafondBase: 74_966,
        majorationParEnfantSupp: 6_247,
        montantMensuel2Enfants: 151.05,
        montantMensuelParEnfantSupp: 193.53,
      },
      {
        plafondBase: 99_922,
        majorationParEnfantSupp: 6_247,
        montantMensuel2Enfants: 75.53,
        montantMensuelParEnfantSupp: 96.77,
      },
      {
        plafondBase: Number.POSITIVE_INFINITY,
        majorationParEnfantSupp: 0,
        montantMensuel2Enfants: 37.77,
        montantMensuelParEnfantSupp: 48.39,
      },
    ],
    majoration14AnsMensuelle: 75.53,
  },
  asfMensuelleParEnfant: 195.85,
  rsaSocleMensuel: {
    celibataire: 646.52,
    couple: 969.78,
    parentIsole1Enfant: 1_107.88,
    majorationEnfantSupp: 258.61,
  },
  sourceId: 'CAF_BAREMES_2026',
}

export const TAUX_CSG_NON_DEDUCTIBLE_2026 = {
  salarie_prive: 0.0365,
  fonctionnaire: 0.0365,
  independant: 0.029,
  etudiant_jeune: 0,
  sans_emploi: 0.005,
  retraiteTranchesRfr1Part: [
    { plafond: 12_817, taux: 0 },
    { plafond: 16_755, taux: 0.005 },
    { plafond: 26_002, taux: 0.024 },
    { plafond: Number.POSITIVE_INFINITY, taux: 0.029 },
  ],
  majorationParDemiPartRfr: 3_422,
} as const

export interface RepereRetraiteCandidat {
  readonly ageLegalLabel: string
  readonly ageLegalMedian: number | null
  readonly deltaAnneesVs64: number | null
  readonly resume: string
  readonly noteTroisEnfants?: string
  readonly sourceId: SourceId
}

export const REPERES_RETRAITE_CANDIDATS: Readonly<Record<CandidatId, RepereRetraiteCandidat>> = {
  glucksmann: {
    ageLegalLabel: '62 ans',
    ageLegalMedian: 62,
    deltaAnneesVs64: -2,
    resume: 'Abrogation de la réforme à 64 ans et retour à l’âge légal de 62 ans.',
    sourceId: 'GLUCK_DEBAT_RETRAITES',
  },
  lepen: {
    ageLegalLabel: '60 à 62 ans',
    ageLegalMedian: 61,
    deltaAnneesVs64: -3,
    resume: 'Départ dès 60 ans pour les carrières longues (40 annuités) et 62 ans pour les autres parcours.',
    noteTroisEnfants:
      'Pour les mères ayant eu 3 enfants ou plus, le programme prévoit de porter la majoration de pension de 10 % à 12 %.',
    sourceId: 'RN_RETRAITES_2027',
  },
  lisnard: {
    ageLegalLabel: '65 ans',
    ageLegalMedian: 65,
    deltaAnneesVs64: 1,
    resume: 'Report progressif de l’âge légal à 65 ans avec introduction d’une part de capitalisation.',
    sourceId: 'LISN_RETRAITES',
  },
  melenchon: {
    ageLegalLabel: '60 ans',
    ageLegalMedian: 60,
    deltaAnneesVs64: -4,
    resume: 'Retour de l’âge légal de départ à 60 ans à taux plein (40 annuités).',
    sourceId: 'LFI_AEC_2027',
  },
  philippe: {
    ageLegalLabel: '65 ans',
    ageLegalMedian: 65,
    deltaAnneesVs64: 1,
    resume: 'Relèvement progressif vers 65 ans à moyen terme pour équilibrer le régime par répartition.',
    sourceId: 'PHIL_RETRAITES',
  },
  polony: {
    ageLegalLabel: 'Points (sans âge pivot)',
    ageLegalMedian: null,
    deltaAnneesVs64: null,
    resume: 'Système universel par points piloté par la durée cotisée et la pénibilité, sans âge couperet unique.',
    sourceId: 'POLONY_MESURES',
  },
  retailleau: {
    ageLegalLabel: '63 à 65 ans',
    ageLegalMedian: 64,
    deltaAnneesVs64: 0,
    resume: 'Maintien de la trajectoire vers 64 ans puis allongement progressif selon la démographie (63–65 ans).',
    sourceId: 'RET_PROG',
  },
}

export interface ParametresMesuresMicro {
  readonly garantieAutonomieMensuelle: number
  readonly plafondGainGlucksmannNetMensuel: number
  readonly plafondRevenuGlucksmannNetMensuel: number
  readonly gainGlucksmannPlancherMensuel: number
  readonly ageExonerationIrLePen: number
  readonly plafondExonerationIrPhilippe: number
  readonly ratioAnnualisationPhilippe: number
  readonly revenuFamilialMensuelRetailleau: number
  readonly revenuFamilialMensuel3eEnfantRetailleau: number
  readonly gainCotisationsMedianRetailleau: number
  readonly impotResidentielUniverselLisnard: number
  readonly seuilDesindexationPensionLisnardMensuel: number
  readonly tauxDesindexationPensionLisnard: number
  readonly baisseCsgActiviteLisnard: number
  readonly gainSalaireMensuelPolony: number
  readonly plafondSalaireBrutMensuelPolony: number
  readonly tauxRetourIrPolony: number
  readonly margePrudenceBorneBassePolony: number
  readonly ratioBrutSurNetSalarie: number
  readonly tauxRemplacementRetraiteIndicatif: number
  /** Part résiduelle estimée de l'enveloppe lfi-transf-an1 hors garantie d'autonomie jeunes 18–25 ans (allocations/APL/zéro sans-abri/chômage). */
  readonly partResiduelleHorsJeunesLfiTransfAn1: number
}

export const PARAMETRES_MESURES_MICRO: ParametresMesuresMicro = {
  garantieAutonomieMensuelle: 1_337,
  plafondGainGlucksmannNetMensuel: 150,
  plafondRevenuGlucksmannNetMensuel: 4_000,
  gainGlucksmannPlancherMensuel: 85,
  ageExonerationIrLePen: 30,
  plafondExonerationIrPhilippe: 3_000,
  ratioAnnualisationPhilippe: 3 / 5,
  revenuFamilialMensuelRetailleau: 240,
  revenuFamilialMensuel3eEnfantRetailleau: 480,
  gainCotisationsMedianRetailleau: 500,
  impotResidentielUniverselLisnard: 230,
  seuilDesindexationPensionLisnardMensuel: 2_200,
  tauxDesindexationPensionLisnard: 0.025,
  baisseCsgActiviteLisnard: 0.03,
  gainSalaireMensuelPolony: 250,
  plafondSalaireBrutMensuelPolony: 4_500,
  tauxRetourIrPolony: 0.1,
  margePrudenceBorneBassePolony: 0.3,
  ratioBrutSurNetSalarie: 1 / 0.78,
  tauxRemplacementRetraiteIndicatif: 0.72,
  partResiduelleHorsJeunesLfiTransfAn1: 0.55,
}

export const MESURES_MICRO_REFERENCE = [
  { candidatId: 'melenchon', mesureId: 'lfi-ap-ir-gains', nature: 'bareme_ir_14_tranches' },
  { candidatId: 'melenchon', mesureId: 'lfi-ap-ir-csg', nature: 'bareme_ir_14_tranches' },
  { candidatId: 'melenchon', mesureId: 'lfi-transf-an1', nature: 'garantie_autonomie_18_25' },
  { candidatId: 'glucksmann', mesureId: 'gluck-csg', nature: 'csg_progressive' },
  { candidatId: 'lepen', mesureId: 'rn-ir-menages', nature: 'ir_jeunes_et_familles' },
  { candidatId: 'philippe', mesureId: 'phil-ir-parents', nature: 'exoneration_ir_naissance' },
  { candidatId: 'retailleau', mesureId: 'ret-menages', nature: 'cotisations_et_revenu_familial' },
  { candidatId: 'lisnard', mesureId: 'lisn-ir-menages', nature: 'baisse_csg_et_qf' },
  { candidatId: 'lisnard', mesureId: 'lisn-contrib-locale', nature: 'impot_residentiel_universel' },
  { candidatId: 'lisnard', mesureId: 'lisn-retraites', nature: 'desindexation_pensions' },
  { candidatId: 'polony', mesureId: 'polony-salaires-250', nature: 'hausse_salaire_net_250' },
] as const

export interface ProfilTypeReference {
  readonly id: string
  readonly label: string
  readonly labelCourt: string
  readonly revenuNetImposable: number
  readonly situationFamiliale: 'celibataire' | 'couple' | 'parent_isole' | 'veuf'
  readonly nbEnfants: number
  readonly nbEnfants14Plus: number
  readonly aEnfantMoins3Ans: boolean
  readonly age: number
  readonly statutPro:
    | 'salarie_prive'
    | 'fonctionnaire'
    | 'independant'
    | 'retraite'
    | 'etudiant_jeune'
    | 'sans_emploi'
  readonly logement: 'non_precise' | 'locataire_prive' | 'locataire_hlm' | 'proprietaire'
  readonly forteDepenseEnergie: boolean
  readonly priorites: readonly CategorieProgrammeId[]
}

export const PROFILS_TYPES: readonly ProfilTypeReference[] = [
  {
    id: 'jeune-actif',
    label: 'Jeune actif (25 ans)',
    labelCourt: 'Jeune actif 25a',
    revenuNetImposable: 22_000,
    situationFamiliale: 'celibataire',
    nbEnfants: 0,
    nbEnfants14Plus: 0,
    aEnfantMoins3Ans: false,
    age: 25,
    statutPro: 'salarie_prive',
    logement: 'locataire_prive',
    forteDepenseEnergie: false,
    priorites: [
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
    labelCourt: 'Parent isolé 32a',
    revenuNetImposable: 20_000,
    situationFamiliale: 'parent_isole',
    nbEnfants: 1,
    nbEnfants14Plus: 0,
    aEnfantMoins3Ans: true,
    age: 32,
    statutPro: 'salarie_prive',
    logement: 'locataire_hlm',
    forteDepenseEnergie: false,
    priorites: [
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
    labelCourt: 'Famille 41a',
    revenuNetImposable: 56_000,
    situationFamiliale: 'couple',
    nbEnfants: 2,
    nbEnfants14Plus: 0,
    aEnfantMoins3Ans: false,
    age: 41,
    statutPro: 'salarie_prive',
    logement: 'proprietaire',
    forteDepenseEnergie: true,
    priorites: [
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
    labelCourt: 'Cadre 57a',
    revenuNetImposable: 115_000,
    situationFamiliale: 'couple',
    nbEnfants: 2,
    nbEnfants14Plus: 2,
    aEnfantMoins3Ans: false,
    age: 57,
    statutPro: 'salarie_prive',
    logement: 'proprietaire',
    forteDepenseEnergie: false,
    priorites: [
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
    labelCourt: 'Retraité(e) 69a',
    revenuNetImposable: 28_000,
    situationFamiliale: 'veuf',
    nbEnfants: 0,
    nbEnfants14Plus: 0,
    aEnfantMoins3Ans: false,
    age: 69,
    statutPro: 'retraite',
    logement: 'proprietaire',
    forteDepenseEnergie: false,
    priorites: [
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
