/** Types partagés du modèle économique et des données sourcées. Zéro dépendance DOM/React. */

export type Annee = 2026 | 2027 | 2028 | 2029 | 2030 | 2031 | 2032 | 2033 | 2034 | 2035

export type ScenarioExecution = 'median' | '100'

export type CategorieInstrument =
  | 'inv_public'
  | 'conso_publique_hausse'
  | 'conso_publique_baisse'
  | 'transferts_menages'
  | 'retraites_pensions'
  | 'aides_entreprises'
  | 'fraude_efficience'
  | 'impots_menages_travail'
  | 'impots_capital_patrimoine'
  | 'impots_production_is'
  | 'cotisations_cout_travail'
  | 'recettes_conso_ecolo_fraude'

export type SousTypeMesure =
  | 'standard'
  | 'fraude'
  | 'multinationales'
  | 'niches_fiscales'
  | 'mutuelles'
  | 'holdings_successions'
  | 'exonerations_hautes'
  | 'capitalisation'
  | 'souverain_national'

export type SensInstrument = 'depense' | 'recette'

export type StatutFiabilite =
  | 'officiel-programme'
  | 'evaluation-externe'
  | 'hypothese-modelisation'

export type CategorieSource =
  | 'programme'
  | 'institution'
  | 'institution-sectorielle'
  | 'academique-salaire-emploi'
  | 'academique-retraites'
  | 'academique-fiscalite-patrimoine'
  | 'academique-prix-marches'
  | 'academique-macro-dette'

export type SourceId =
  | 'GLUCK_PROG'
  | 'GLUCK_PLAN_ECO'
  | 'GLUCK_CEPIC'
  | 'GLUCK_WIKI'
  | 'GLUCK_LIVRETS'
  | 'RN_PROG'
  | 'RN_CONTRE_BUDGET'
  | 'RN_THEME_2026'
  | 'LISN_PROG'
  | 'LISN_SIMUL'
  | 'LISN_ECOLE_BUREAUCRATIE'
  | 'LFI_S1'
  | 'LFI_S2'
  | 'LFI_S3'
  | 'LFI_S4'
  | 'LFI_S5'
  | 'LFI_S6'
  | 'LFI_PLANS'
  | 'LFI_AEC_2027'
  | 'PHIL_PROG'
  | 'PHIL_LCP_SENAT'
  | 'PHIL_THEME_2026'
  | 'RET_PROG'
  | 'RET_LCP_SENAT'
  | 'RET_THEME_2026'
  | 'INSEE_COMPTES'
  | 'INSEE_EMPLOI'
  | 'INSEE_SUCCESSIONS'
  | 'INSEE_MARGES'
  | 'BDF_DETENTION'
  | 'BDF_PREV'
  | 'BCE_PSPP'
  | 'BCE_PEPP'
  | 'COR_RAPPORT'
  | 'DREES_SENAT'
  | 'HCFP'
  | 'COUR_COMPTES'
  | 'CPO_2026'
  | 'AFT_2026'
  | 'BERCY_PROSPECTIF'
  | 'UNEDIC'
  | 'DGCCRF'
  | 'CODE_COMMERCE_L410_2'
  | 'CE_MECANISME_IBERIQUE'
  | 'OFCE'
  | 'IPP_FISCALITE'
  | 'FIPECO'
  | 'IFRAP'
  | 'MONTAIGNE'
  | 'REXECODE'
  | 'CAE'
  | 'FRANCE_STRATEGIE_2023'
  | 'OBR_UK'
  | 'HCC_SNBC3'
  | 'RTE_2050'
  | 'ADEME_TRANSITION'
  | 'OCDE_PISA'
  | 'HCAAM_DREES'
  | 'HAS_SANTE'
  | 'VENISE_CC'
  | 'DEPS_CULTURE'
  | 'ARCOM_CULTURE'
  | 'LPM_2030'
  | 'AIREF_2020'
  | 'BDE_2021'
  | 'CARD_KRUEGER_1994'
  | 'DUBE_2019'
  | 'BOZIO_WASMER_2024'
  | 'KLEVEN_2020'
  | 'DABLA_NORRIS_2015'
  | 'SSB_NORVEGE'
  | 'HAAVELMO_1945'
  | 'BLANCHARD_LEIGH_2013'
  | 'GECHERT_2015'
  | 'MESANGE_2017'
  | 'BDF_FR_BDF'
  | 'BORGY_SPREADS'
  | 'OFCE_EMOD'
  | 'LAUBACH_2009'
  | 'BOM_LIGTHART_2014'
  | 'GIRAUD_2026'
  | 'INSEE_RECESSION_NOV2026'
  | 'CE_AUTOMNE_2026'
  | 'EYRAUD_WEBER_2013'
  | 'DELONG_SUMMERS_2012'
  | 'RAMEY_2019'
  | 'GUAJARDO_2014'
  | 'EGGERTSSON_2014'
  | 'CARBONNIER_2022'
  | 'FMI_WEO_2023'
  | 'DUSTMANN_2014'

export interface SourceReference {
  id: SourceId
  categorie: CategorieSource
  auteur: string
  titre: string
  date: string
  url: string
  precision?: string
}

export interface MesureProgramme {
  id: string
  libelle: string
  categorie: CategorieInstrument
  sousType?: SousTypeMesure
  /** Montant en Md€ constants 2026 en année pleine (positif = hausse de dépense ou de recette). */
  montantAnneePleine: number
  /** Profil de montée en charge sur les 9 années 2027–2035 (valeurs entre 0 et 1). */
  profil: readonly number[]
  statut: StatutFiabilite
  refs: readonly SourceId[]
  note?: string
}

export interface LevierMonetaireLigne {
  id: string
  libelle: string
  montantMaxAnneePleine: number
  profil: readonly number[]
  tauxMedian: number
  taux100: number
  /** Si vrai, son activation à 100 % neutralise la surprime de confrontation sur le marché obligataire. */
  neutraliseSpreadMarche?: boolean
}

export interface LeviersStructurels {
  investissementHorsApu?: {
    montantAnneePleine: number
    profil: readonly number[]
    estInstitutionnelUE?: boolean
    /** Taux d'exécution spécifique en médian (par défaut : 1,0 pour pôle bancaire/financement domestique, 0,60 si accord UE). */
    tauxMedianSpecifique?: number
    description: string
    refs: readonly SourceId[]
  }
  /** Coûts publics évités budgétaires (part budgétaire des investissements écologiques/filières, Md€ constants 2026). */
  coutsEvitesBudgetaires?: {
    montantAnneePleine: number
    profil: readonly number[]
  }
  /** Achats de titres / nationalisations (ex. Engie) : ajoutés à la dette de l'année sans entrer dans le déficit (SEC 2010). */
  achatsTitresDetteMd?: Readonly<Record<number, number>>
  /** Économies d'intérêts via leviers monétaires / Trésor (détail par ligne ou agrégé). */
  leviersMonetairesInterets?: {
    montantMaxAnneePleine: number
    profil: readonly number[]
    lignes?: readonly LevierMonetaireLigne[]
    description: string
    refs: readonly SourceId[]
  }
  /** Emplois directs créés par les plans d'investissement productifs (millions de personnes en année pleine). */
  emploisFilieresInvest?: {
    emploisChomeursAnneePleineM: number
    travailleursImmigresAnneePleineM: number
    profil: readonly number[]
  }
  retraitesDeltaAge?: {
    deltaAnsCible: number
    profil: readonly number[]
  }
  smicChocReelPct?: {
    pctCible: number
    profil: readonly number[]
  }
  chomageNairuCible?: {
    deltaPts: number
  }
  offreHeuresPct?: {
    pctCible: number
  }
  emploisPublicsDelta?: {
    postesMillions: number
    profil: readonly number[]
  }
  regulationPrixEnergie?: {
    /** Impact désinflationniste annuel (pts d'inflation, <= 0) sur 2027–2035. */
    profilImpactInflationPts: readonly number[]
  }
  regleOrOuCredibilite?: boolean
  risqueConfrontationTraites?: boolean
}

export type CandidatId =
  | 'glucksmann'
  | 'lepen'
  | 'lisnard'
  | 'melenchon'
  | 'philippe'
  | 'retailleau'
export type SerieId = CandidatId | 'baseline'

export interface MetadataSerie {
  id: SerieId
  nom: string
  nomCourt: string
  parti: string
  couleurVar: string
  couleurClair: string
  couleurSombre: string
  pointille?: boolean
}

export interface ProgrammeCandidat extends MetadataSerie {
  id: CandidatId
  nomFamille: string
  resumePoints: readonly string[]
  mesures: readonly MesureProgramme[]
  leviers: LeviersStructurels
  refsPrincipales: readonly SourceId[]
}

export interface PointAnnuel {
  annee: number
  pibNominal: number
  pibReel: number
  pibPotentiel: number
  deflateur: number
  outputGap: number
  croissanceReelle: number
  croissancePotentielle: number
  inflation: number
  chomageBit: number
  nairu: number
  recettesMd: number
  depensesPrimairesMd: number
  chargeInteretsMd: number
  depensesTotalesMd: number
  deficitMd: number
  /** Achats de titres financiers de l'année (Md€ courants, SEC 2010 : dette hors déficit). */
  achatsTitresMd: number
  detteMd: number
  recettesPct: number
  depensesPct: number
  deficitPct: number
  dettePct: number
  spreadSouverain: number
  tauxMarche: number
  tauxApparent: number
  /** Montant direct des recettes discrétionnaires nouvelles (Md€ courants). */
  recettesNouvellesDirectesMd: number
  /** Indique si la fuite extérieure sur surchauffe a été activée cette année. */
  fuiteExterieureActive: boolean
  /** Écart de production d'origine budgétaire avant écrêtement de surchauffe. */
  ogFiscalBrut: number
}

export interface ResultatSimulation {
  id: string
  nom: string
  scenario: ScenarioExecution
  points: readonly PointAnnuel[]
}

export type IndicateurCle =
  | 'croissanceReelle'
  | 'chomageBit'
  | 'recettesPct'
  | 'depensesPct'
  | 'deficitPct'
  | 'dettePct'

export interface OptionsMoteur {
  /** Permet aux tests historiques H5 de simuler un écart de production initial différent. */
  ogBaseOverride?: readonly number[]
}

export interface PrecedentHistorique {
  id: string
  titre: string
  periode: string
  choc: string
  mecanisme: string
  enseignement: string
  refs: readonly SourceId[]
}
