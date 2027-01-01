/** Types partagés du modèle économique et des données sourcées. Zéro dépendance DOM/React. */

export type Year = 2026 | 2027 | 2028 | 2029 | 2030 | 2031 | 2032 | 2033 | 2034 | 2035

export type ExecutionScenario = 'median' | 'rupture' | '100'

/**
 * Grille juridique uniforme à 4 paliers appliquée aux 7 programmes :
 * - A : droit national interne (loi ordinaire / PLF / LFSS)
 * - B : droit UE existant dépendant d'une institution indépendante (BCE marché secondaire) ou de règles prudentielles (art. 63 TFUE, Bâle III)
 * - C : négociation européenne à majorité qualifiée / cofinancement UE (emprunt BEI/NGEU 2, dérogations négociables)
 * - D : révision des traités UE à l'unanimité des 27 ou rupture unilatérale (art. 123 TFUE, gel BCE, planchers obligatoires, coupe budget UE, sortie unilatérale marché élec)
 */
export type LegalTier = 'A' | 'B' | 'C' | 'D'

export type InstrumentCategory =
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

export type MeasureSubType =
  | 'standard'
  | 'fraude'
  | 'economies_immigration'
  | 'ttf'
  | 'tva_baisse'
  | 'multinationales'
  | 'niches_fiscales'
  | 'mutuelles'
  | 'holdings_successions'
  | 'exonerations_hautes'
  | 'capitalisation'
  | 'regularisation'
  | 'contribution_ue'

export type InstrumentDirection = 'depense' | 'recette'

export type ReliabilityStatus =
  | 'officiel-programme'
  | 'evaluation-externe'
  | 'hypothese-modelisation'

export type SourceCategory =
  | 'programme'
  | 'institution'
  | 'institution-sectorielle'
  | 'academique-salaire-emploi'
  | 'academique-retraites'
  | 'academique-fiscalite-patrimoine'
  | 'academique-prix-marches'
  | 'academique-macro-dette'
  | 'academique-distribution'
  | 'academique-sectoriel'

export type SourceId =
  | 'LFI_REVOLUTION_FISCALE'
  | 'LFI_SIMU_NFP_2024'
  | 'LFI_AMDT_IR14_141_2026'
  | 'LFI_AMDT_IR14_1648_2025'
  | 'GLUCK_PROG'
  | 'GLUCK_ACTE1'
  | 'GLUCK_PLAN_ECO'
  | 'GLUCK_CEPIC'
  | 'GLUCK_WIKI'
  | 'GLUCK_SIMULATEUR'
  | 'GLUCK_SAUVONS_EUROPE'
  | 'GLUCK_LCP_IA'
  | 'GLUCK_LCP_INSTITUTIONS'
  | 'GLUCK_LCP_PRESSE'
  | 'GLUCK_FINFO_HERITAGES'
  | 'GLUCK_FINFO_ENSEIGNANTS'
  | 'GLUCK_FINFO_ECOLE'
  | 'GLUCK_FINFO_SERVICE'
  | 'GLUCK_CNEWS_STAGES'
  | 'GLUCK_DEBAT_RETRAITES'
  | 'CNAV_DUREE_2026'
  | 'RN_IS_TRANCHES_LEGIFISCAL'
  | 'RN_IS_TRANCHES_PRESSE'
  | 'GLUCK_PP_FRANCHISES'
  | 'GLUCK_PP_CULTURE'
  | 'GLUCK_PP_RECHERCHE'
  | 'GLUCK_LCP_LCI'
  | 'GLUCK_GRANDCONTINENT'
  | 'GLUCK_COUT_RETRAITE'
  | 'RN_PROG'
  | 'RN_CONTRE_BUDGET'
  | 'RN_PPE3_2026'
  | 'RN_PPL_DUPLOMB_2025'
  | 'RN_SANOFI_2025'
  | 'RN_NUMERUS_2026'
  | 'RN_PRESSE_JEUNES_2026'
  | 'RN_PRESSE_ARS_2026'
  | 'RN_PRESSE_CULTURE_2026'
  | 'RN_PRESSE_ZFE_2026'
  | 'RN_TRAJECTOIRE_2027'
  | 'RN_PLAN_BUDGET_2027'
  | 'RN_RETRAITES_2027'
  | 'RN_LOGEMENT_2027'
  | 'RN_HENIN_2026'
  | 'RN_ORLEANS_2026'
  | 'RN_BARDELLA_ORLEANS_2026'
  | 'RN_OUTREMER_2027'
  | 'RN_POMPIERS_2026'
  | 'RN_MAIRES_2026'
  | 'RN_TRACT_ENERGIE_2027'
  | 'RN_BOUENI_2026'
  | 'RN_ROME_2026'
  | 'RN_COMMUNIQUE_SECURITE_2026'
  | 'RN_LIVRET_IA_2025'
  | 'RN_EVAL_IDEP_2026'
  | 'RN_PRESSE_LYCEE_2026'
  | 'RN_PRESSE_LCI_2026'
  | 'RN_PRESSE_RETRAITES_2027'
  | 'RN_PRESSE_OTAN_2026'
  | 'LISN_PROG'
  | 'LISN_AMBITION'
  | 'LISN_DESTIN'
  | 'LISN_CIVIQUE'
  | 'LISN_EDUC'
  | 'LISN_IMMIG'
  | 'LISN_AGRI'
  | 'LISN_SANTE'
  | 'LISN_LIVRE_NOIR'
  | 'LISN_BAYEUX'
  | 'LISN_LYON'
  | 'LISN_RTL'
  | 'LISN_VALEURS'
  | 'LISN_EXPRESS'
  | 'LISN_HEURE_VERITE'
  | 'LISN_LEGEND'
  | 'LISN_INDUSTRIE'
  | 'LISN_TOURISME'
  | 'LISN_ETAT_FORT'
  | 'LISN_FIGMAG_SECU'
  | 'LISN_BFM'
  | 'LISN_RETRAITES'
  | 'LISN_PODCAST'
  | 'LISN_IA'
  | 'LISN_CNEWS'
  | 'LISN_ENERGIE'
  | 'LISN_FIGMAG_OCT'
  | 'LISN_JDNEWS'
  | 'LISN_AFER'
  | 'LISN_CHALONS'
  | 'LISN_MAIRIES'
  | 'LISN_MODELE'
  | 'LISN_Q_ECONOMIES'
  | 'LISN_Q_AIDES'
  | 'LISN_Q_AIDES_SOCIALES'
  | 'LISN_Q_SUCCESSIONS'
  | 'LISN_Q_CARBURANT'
  | 'LISN_Q_PRIVATISATION'
  | 'LFI_S1'
  | 'LFI_S2'
  | 'LFI_S3'
  | 'LFI_S4'
  | 'LFI_S5'
  | 'LFI_S6'
  | 'LFI_PLAN_TEXTILE'
  | 'LFI_PLAN_NATURE'
  | 'LFI_PLAN_RURALITE'
  | 'LFI_PLAN_ESR'
  | 'LFI_PLAN_PAUVRETE'
  | 'LFI_PLAN_ENFANCE'
  | 'LFI_PLAN_FEMINISME'
  | 'LFI_PLAN_MER'
  | 'LFI_PLAN_EAU'
  | 'LFI_PLAN_HANDICAP'
  | 'LFI_PLAN_LAICITE'
  | 'LFI_PLAN_ANIMAUX'
  | 'LFI_PLAN_OUTREMER'
  | 'LFI_PLAN_SPORT'
  | 'LFI_AEC_2027'
  | 'LFI_ECOLO_2026'
  | 'LFI_GENERATIONS_2026'
  | 'PHIL_PROG'
  | 'PHIL_LIVRET_V1'
  | 'PHIL_ENTREPRISES'
  | 'PHIL_COMPTES'
  | 'PHIL_RETRAITES'
  | 'PHIL_TRAVAIL'
  | 'PHIL_SECURITE'
  | 'PHIL_JUSTICE'
  | 'PHIL_IMMIGRATION'
  | 'PHIL_DEFENSE'
  | 'PHIL_ECOLE'
  | 'PHIL_FAMILLE'
  | 'PHIL_ENFANCE'
  | 'PHIL_SANTE'
  | 'PHIL_LOGEMENT'
  | 'PHIL_HANDICAP'
  | 'PHIL_IA'
  | 'PHIL_ENERGIE'
  | 'PHIL_CLIMAT'
  | 'PHIL_OUTREMER'
  | 'PHIL_QR_ECOLE'
  | 'PHIL_QR_SANTE'
  | 'PHIL_ACTU_AFER'
  | 'PHIL_ACTU_HEURE_VERITE'
  | 'PHIL_ACTU_INDUSTRIE'
  | 'PHIL_ACTU_BFM'
  | 'PHIL_ACTU_BERLIN'
  | 'PHIL_ACTU_CAVOUS'
  | 'PHIL_ACTU_MAIRES'
  | 'PHIL_ACTU_ANNEMASSE'
  | 'PHIL_ACTU_EURONAVAL'
  | 'PHIL_ACTU_MAYOTTE'
  | 'PHIL_ACTU_TF1'
  | 'PHIL_ACTU_BARCELONE'
  | 'PHIL_ACTU_FRANCEINFO'
  | 'PHIL_ACTU_CLIMAT'
  | 'PHIL_DISCOURS_ADIDAS'
  | 'RET_PROG'
  | 'RET_LCP_SENAT'
  | 'RET_THEME_2026'
  | 'RET_FAQ'
  | 'RET_L_ECOLE'
  | 'RET_L_UNIV'
  | 'SENAT_SOLIDARITE_PLF2027'
  | 'MPH_MONTANT_AAH'
  | 'DREES_AAH_FICHE26'
  | 'CDC_PLAN_PRISONS'
  | 'INSEE_FAMILLES_2023'
  | 'INSEE_PORTRAIT_SOCIAL_2020'
  | 'RET_L_FAMILLE'
  | 'RET_L_IMMIG'
  | 'RET_L_ENFANTS'
  | 'RET_L_ELEC'
  | 'RET_L_IA'
  | 'RET_L_INDUSTRIE'
  | 'RET_L_AGRI'
  | 'RET_L_LOGEMENT'
  | 'RET_L_TRAVAIL'
  | 'RET_MANIFESTE'
  | 'RET_DEFENSE'
  | 'RET_DISSUASION'
  | 'RET_CONSTIT'
  | 'RET_MAGISTRATURE'
  | 'RET_SUCCESSION'
  | 'RET_PROPORTIONNELLE_LR'
  | 'RET_ADAPT_LR'
  | 'RET_ZFE_LR'
  | 'RET_M_100_REGLES'
  | 'INSEE_COMPTES'
  | 'INSEE_EMPLOI'
  | 'INSEE_SUCCESSIONS'
  | 'INSEE_MARGES'
  | 'BDF_DETENTION'
  | 'BDF_PREV'
  | 'BDF_BDP_2025'
  | 'AN_RAPP_3189_2026'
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
  | 'SENAT_LPM_2026'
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
  | 'INSEE_RECESSION_NOV2026'
  | 'CE_AUTOMNE_2026'
  | 'EYRAUD_WEBER_2013'
  | 'DELONG_SUMMERS_2012'
  | 'DG_TRESOR_2025'
  | 'INSEE_TES_IMPORT'
  | 'FUNCAS_NGEU'
  | 'RAMEY_2019'
  | 'GUAJARDO_2014'
  | 'EGGERTSSON_2014'
  | 'CARBONNIER_2022'
  | 'FMI_WEO_2023'
  | 'DUSTMANN_2014'
  | 'MARTIN_TRANNOY_2019'
  | 'SENAT_AIDES_2025'
  | 'KHOLODILIN_2024'
  | 'JUHASZ_LANE_RODRIK_2024'
  | 'SCHULDENBREMSE_2025'
  | 'COUR_COMPTES_FRAUDE_2025'
  | 'CAHUC_CARCILLO_2014'
  | 'SCHMIEDER_2016'
  | 'CREPON_2005_35H'
  | 'ASKENAZY_2013'
  | 'DARES_RSA_2025'
  | 'DREES_EVSI_2025'
  | 'IPP_RETRAITES_2023'
  | 'OCDE_PENSIONS_2025'
  | 'BARR_DIAMOND_2009'
  | 'HCAAM_2022_GRANDE_SECU'
  | 'EVIN_STEFANINI_2023'
  | 'IRDES_AME'
  | 'LAURANT_COCHRANE_2018'
  | 'OR_2014_T2A'
  | 'POLLAK_2017_CARENCE'
  | 'BEDARFSPLANUNG_DE'
  | 'OCDE_PISA_2025'
  | 'DEPP_RERS'
  | 'PIKETTY_VALDENAIRE_2006'
  | 'PROJECT_STAR'
  | 'STEENBERGEN_HU_2016'
  | 'HATTIE_2009'
  | 'DOLTON_MARCENARO_2011'
  | 'WOESSMANN_OCDE_AUTONOMIE'
  | 'ANSARI_UNIFORM_2022'
  | 'BELAND_MURPHY_2016'
  | 'MURPHY_TUITION_2019'
  | 'PISANI_FERRY_MAHFOUZ_2023'
  | 'JARVIS_2022_NUKE'
  | 'COUR_COMPTES_EPR2_2025'
  | 'CAE_I4CE_RENOVATION'
  | 'TAXE_CARBONE_SUEDE_GJ'
  | 'SENAT_DEFENSE_2026'
  | 'COUR_COMPTES_SNU_2024'
  | 'KELLER_2009_DRAFT'
  | 'SUEDE_CONSCRIPTION_2017'
  | 'OTAN_1966_2009_IRSEM'
  | 'SIPRI_IISS_2025'
  | 'LIJPHART_2012'
  | 'FELD_MATSUSAKA_2003'
  | 'CAGE_MEDIAS_2020'
  | 'RAPPORT_WOERTH_2024'
  | 'CEPEJ_JUSTICE_2024'
  | 'COUR_COMPTES_PATRIMOINE_2026'
  | 'COUR_COMPTES_PASS_CULTURE_2024'
  | 'COUR_COMPTES_AUDIOVISUEL_2025'
  | 'MENGER_2005_INTERMITTENTS'
  | 'LOI_LANG_EVAL'
  | 'IA_DROITS_AUTEUR_2026'
  | 'PFL_2026'
  | 'CE_DSM_2025'
  | 'COUR_COMPTES_DUTREIL_2026'
  | 'HCFIPS_2024'
  | 'DGFIP_CONTROLE_2025'
  | 'IPP_PFU_2025'
  | 'IPP_RETRAITES_2026'
  | 'CAPELLE_BLANCARD_2024'
  | 'BENZARTI_CARLONI_2019'
  | 'BENZARTI_ASYMETRIE_2020'
  | 'INSEE_ANALYSES_43_2019'
  | 'FMI_TVA_2015'
  | 'DROLSBACH_CARBURANTS_2022'
  | 'LEUPHANA_CARBURANTS_2022'
  | 'COTTET_2024'
  | 'UNEDIC_DEGRESSIVITE_2025'
  | 'CEPII_CHOJNICKI_RAGOT_2022'
  | 'OCDE_MIGRATION_2021'
  | 'DALBIS_BOUBTANE_2018'
  | 'FMI_JAUMOTTE_2016'
  | 'ORTEGA_PERI_2014'
  | 'INSEE_COR_DEMO_2026'
  | 'EAST_HINES_2023'
  | 'CLEMENS_LEWIS_2018'
  | 'BREXIT_PORTES_OBR'
  | 'INSEE_ERFS_2024'
  | 'INSEE_DECILES_2024'
  | 'INSEE_NIVEAU_VIE_DECILES_2024'
  | 'INSEE_INEGALITES_2024'
  | 'INSEE_DECOMP_NIVEAU_VIE_2021'
  | 'INSEE_RDB_UC'
  | 'INSEE_INFLATION_2022'
  | 'INSEE_COVID_2020'
  | 'DARES_MINIMA_SOCIAUX_2025'
  | 'DUBE_DISTRIBUTION_2019'
  | 'DOLLS_FUEST_PEICHL_2012'
  | 'SINTOS_CHLETSOS_2023'
  | 'BALL_ET_AL_2013'
  | 'LERMAN_YITZHAKI_1985'
  | 'FGT_1984'
  | 'EUROMOD_DOC'
  | 'EROSA_VENTURA_2002'
  | 'AGNELLO_SOUSA_2012'
  | 'PAQUIER_SICSIC_2022'
  | 'CENGIZ_ET_AL_2019'
  | 'POLONY_PROJET'
  | 'POLONY_MESURES'
  | 'POLONY_VIDEO_REVENU'
  | 'POLONY_OUTRE_MER'
  | 'POLONY_EDF_2026'
  | 'POLONY_HANDICAP'
  | 'POLONY_ALEXANDRIE'
  | 'POLONY_TRAIN'
  | 'POLONY_EAU'
  | 'POLONY_MEDECIN'
  | 'POLONY_PAYSANS'
  | 'POLONY_FORETS'
  | 'POLONY_CANICULES'
  | 'POLONY_ENTRETIEN'
  | 'POLONY_MAIN'
  | 'POLONY_ENFANTS'
  | 'POLONY_ECOLIERS'
  | 'POLONY_PRODUIRE'
  | 'POLONY_CORSE'
  | 'POLONY_MONNAIE'
  | 'POLONY_CARBURANTS'
  | 'POLONY_ECOLE'
  | 'POLONY_DISCOURS'
  | 'POLONY_VISION'
  | 'INSEE_SALAIRES_PRIVE_2024'
  | 'COUR_COMPTES_RH_EDUCATION_2024'
  | 'COUR_COMPTES_PETITE_ENFANCE_2024'
  | 'COUR_COMPTES_MEDECINE_3E_2026'
  | 'CASTLES_RASTLE_NATION_2018'
  | 'EHRI_NRP_2001'
  | 'NAGIN_2013'
  | 'NAGIN_NIJ_2013'
  | 'PETRICH_ET_AL_2021'
  | 'BRUGAROLAS_2026'
  | 'FMI_SDN_2024_GENAI'
  | 'FMI_WP_2021_187_AUTOMATION'
  | 'UE_DIRECTIVE_2014_24_MARCHES'
  | 'UE_CHARTE_DF'
  | 'CEDH_HIRSI_JAMAA_2012'
  | 'ONU_CONVENTION_REFUGIES_1951'
  | 'UE_DIRECTIVE_RETOUR_2008_115'
  | 'CJUE_ACHUGHBABIAN_2011'
  | 'UE_CODE_VISAS_ART25A'
  | 'UE_DIRECTIVE_REGROUPEMENT_2003_86'
  | 'UE_SCHENGEN_2016_399'
  | 'CAE_FOCUS147_2026'
  | 'CAE_NOTE069_2021'
  | 'CAE_NOTE090_2026'
  | 'OFCE_WP2026_6'
  | 'IPP_NOTE46_2019'
  | 'EUTO_2021'
  | 'GUILLAUME_IGF_2011'
  | 'BERSINGECO_RN_2026'
  | 'MONTAIGNE_IR14_2022'
  | 'MONTAIGNE_PRESTATIONS_2022'
  | 'MONTAIGNE_CONSCRIPTION_2022'
  | 'SENAT_SNU_2023'
  | 'HCFIPS_FRAUDE_2026'
  | 'SENAT_AGENCES_2025'
  | 'CDC_MASSE_SALARIALE_2026'
  | 'CDC_RETRAITES_2025'
  | 'IGF_AIDES_2024'
  | 'SENAT_PSR_UE_2026'
  | 'SENAT_DETTE_PUBLIQUE_2019'
  | 'PUBLICSENAT_RN_RETRAITES_2026'
  | 'LFI_AMDT_1240_2026'
  | 'CDC_RALFSS_2025'
  | 'CCSS_OCT_2026'
  | 'DGAFP_REMU_2026'
  | 'BOSS_HEURES_SUP'
  | 'FIPECO_PATRIMOINE_2026'
  | 'CDC_SUCCESSIONS_2024'
// <integre:sources>
  | 'ADLC_MARTINIQUE_2026'
  | 'AN_ACCESSION_2017'
  | 'AN_ASE_2025'
  | 'AN_CONTINUITE_2025'
  | 'ARENDT_2022'
  | 'AUBRY_2020'
  | 'BLOMHANSEN_2016'
  | 'BORDEAUX_PERMIS_2025'
  | 'BRAGA_2014'
  | 'CAVALCANTI_2025'
  | 'CCNE_RESEAUX_2026'
  | 'CDC_ARIPA_2025'
  | 'CDC_EAU_2025'
  | 'CDC_ENCADREMENT_2026'
  | 'CDC_FIBRE_2025'
  | 'CDC_FRANCE_SERVICES_2024'
  | 'CDC_IMMIG_2024'
  | 'CDC_OCTROI_2024'
  | 'CDC_SRU_2021'
  | 'CDC_SURPOP_2023'
  | 'CDC_TC_2025'
  | 'CDC_TRANSFER_2007'
  | 'CHALFIN_2018'
  | 'CHAPELLE_SRU_2025'
  | 'COLLINSON_2024'
  | 'DOUCOULIAGOS_2014'
  | 'DREES_MINIMA_F03_2024'
  | 'DREES_NRPA_2026'
  | 'ELIAS_2025'
  | 'ERZ_GPS_2012'
  | 'FACK_2005'
  | 'GILL_2014'
  | 'GLUCK_COMMENT_RAPHAEL_GLUCKSMANN_VEUT_PRESIDER'
  | 'GLUCK_PROGRAMME_RAPHAEL_GLUCKSMANN_2027_PDF'
  | 'GLUCK_QUEL_CANDIDAT_DEFEND_LA_LAICITE'
  | 'GLUCK_RAPHAEL_GLUCKSMANN_SA_LETTRE_AUX'
  | 'GYOURKO_2015'
  | 'HAINMUELLER_2016'
  | 'HENNEGUELLE_2016'
  | 'HOFFMAN_2022'
  | 'HRB_DEINST_2018'
  | 'IEB_AIRBNB_2019'
  | 'IGAS_IGF_MICROCRECHES_2024'
  | 'INSEE_AA53_2020'
  | 'INSEE_ZFU_2009'
  | 'INSERM_SCMR_2021'
  | 'IPP_105'
  | 'JPAL_CV_ANONYME'
  | 'LISN_NORMES_AGENCES'
  | 'LISN_QUEL_CANDIDAT_DEFEND_LA_LAICITE'
  | 'LISN_QUEL_CANDIDAT_PROPOSE_DE_CONSTRUIRE'
  | 'LISN_QUEL_CANDIDAT_PROPOSE_DE_RETABLIR'
  | 'LISN_QUESTION_NARCOTRAFIC'
  | 'LISN_QUESTION_QUEL_CANDIDAT_NARCOTRAFIC'
  | 'LISN_QUE_PROPOSE_DAVID_LISNARD_SUR'
  | 'LISN_SECURITE'
  | 'LOCHMANN_2019'
  | 'MARBACH_2018'
  | 'MASON_2007'
  | 'MEKASHA_TARP_2019'
  | 'OLIVETTI_PETRONGOLO_2017'
  | 'PAWAR_2024'
  | 'PETERSEN_2023'
  | 'PETRICH_2021'
  | 'PHIL_AU_SOMMET_DE_POLITICO_EDOUARD'
  | 'PHIL_A_ZUYDCOOTE_EDOUARD_PHILIPPE_VEUT'
  | 'PHIL_DANS_LE_POINT_EDOUARD_PHILIPPE'
  | 'PHIL_SOMMET_CHALLENGES'
  | 'PHIL_SUR_FRANCE_2_EDOUARD_PHILIPPE'
  | 'PIZA_2019'
  | 'RAO_COURTS'
  | 'RET_ACCELERER_LES_EXPULSIONS_POUR_SQUAT'
  | 'RET_ALLEGER_L_IMPOT_SUR_LES'
  | 'RET_ANCRER_LA_REPUBLIQUE_DANS_LES'
  | 'RET_ARRACHER_LES_MINEURS_PLACES_A'
  | 'RET_AUTOUR_DE_L_ECOLE_100'
  | 'RET_COMBATTRE_LES_FILIERES_DE_PASSEURS'
  | 'RET_CONDITIONNER_LES_PRESTATIONS_SOCIALES_A'
  | 'RET_CONDITIONNER_VISAS_AIDES_ET_ACCORDS'
  | 'RET_CONSTRUIRE_DES_LOGEMENTS_SOCIAUX_SELON'
  | 'RET_CONSTRUIRE_PLUS_VITE_AVEC_LES'
  | 'RET_CREER_MARIANNE_L_ASSISTANT_ADMINISTRATIF'
  | 'RET_CREER_PLUS_DE_PLACES_DE'
  | 'RET_DOUBLER_LE_REVENU_FAMILIAL_POUR'
  | 'RET_FACILITER_L_ACHAT_DE_SON'
  | 'RET_FAIRE_DE_L_ENTREPRISE_UN'
  | 'RET_FAIRE_DU_DEPART_FORCE_ET'
  | 'RET_FAIRE_FIXER_PAR_LA_LOI'
  | 'RET_FAIRE_PAYER_AUX_ETRANGERS_LES'
  | 'RET_FAIRE_REVENIR_LES_TALENTS_FRANCAIS'
  | 'RET_FAQ_Q6'
  | 'RET_FINANCER_LES_BAILLEURS_QUI_CONSTRUISENT'
  | 'RET_GELER_LES_NORMES_DE_CONSTRUCTION'
  | 'RET_INSCRIRE_LA_LAICITE_ET_NOS'
  | 'RET_INSCRIRE_LE_DROIT_A_LA'
  | 'RET_INTERDIRE_LES_REGULARISATIONS_AUTOMATIQUES'
  | 'RET_INTERVIEW_ALGERIE'
  | 'RET_INTRODUIRE_DANS_LA_CONSTITUTION_UNE'
  | 'RET_LA_FIN_DE_LA_LOI'
  | 'RET_LES_ALLOCATIONS_FAMILIALES_ET_L'
  | 'RET_LES_PRESSIONS_NE_MARCHENT_PAS'
  | 'RET_LIMITER_LE_COUT_DES_NOUVELLES'
  | 'RET_LIMITER_STRICTEMENT_L_IMMIGRATION_DE'
  | 'RET_LOGEMENT_SOCIAL_PRIORITE_AUX_ACTIFS'
  | 'RET_LR_REPRENDRE_20LE_20CONTRO_CC'
  | 'RET_METTRE_FIN_AU_DEVOIEMENT_DU'
  | 'RET_NE_LAISSER_AUCUN_JEUNE_HORS'
  | 'RET_N_ACCUEILLIR_QUE_LES_ETUDIANTS'
  | 'RET_OUVRIR_DES_CENTRES_DE_RETOUR'
  | 'RET_PROLONGER_LE_CONGE_JUSQU_AUX'
  | 'RET_RACCOURCIR_LES_RECOURS_ET_RENFORCER'
  | 'RET_REDUIRE_LES_AIDES_SOCIALES_ACCESSIBLES'
  | 'RET_REDUIRE_LE_COUT_DU_CREDIT'
  | 'RET_RENDRE_A_LA_FRANCE_LA'
  | 'RET_RENDRE_L_IMMIGRATION_FAMILIALE_EXCEPTIONNELL'
  | 'RET_REPONDRE_A_LA_GUERRE_INFORMATIONNELLE'
  | 'RET_REPRENDRE_LE_CONTROLE_DE_NOS'
  | 'RET_SIMPLIFIER_LES_DEMARCHES_ET_REDUIRE'
  | 'RET_SUPPRIMER_LA_TAXE_QUI_PENALISE'
  | 'RET_SUPPRIMER_LE_DROIT_DU_SOL'
  | 'RET_SUPPRIMER_L_ENCADREMENT_DES_LOYERS'
  | 'RET_SUR_LES_ECRANS_LA_SANCTION'
  | 'RET_TRANSFORMER_LES_BATIMENTS_VACANTS_EN'
  | 'RET_UNE_MAISON_DES_ENFANTS_PAR'
  | 'RET_VENDRE_LEUR_LOGEMENT_AUX_LOCATAIRES'
  | 'RET_VERSER_240_EUROS_PAR_MOIS'
  | 'RET_VERSER_9_000_EUROS_AUX'
  | 'RN_ACCES_A_LEAU_DANS_LES'
  | 'RN_AFFAIRE_LYHANNA_LCP'
  | 'RN_COMMENT_MARINE_LE_PEN_VEUT'
  | 'RN_DENONCER_LES_ACCORDS_DE_1968'
  | 'RN_DISCOURS_DE_COLMAR_BANQUET_DE'
  | 'RN_LE_PEN_SWINGS_TO_THE'
  | 'RN_PERMIS_GRATUIT_APL_CLIMATISATION_DES'
  | 'RN_PRESERVER_CRECHES_DE_NOEL_DANS'
  | 'RN_RETABLIR_LE_DELIT_DE_SEJOUR'
  | 'RN_SANCTIONNER_LE_PORT_DU_VOILE'
  | 'RN_TELECHARGER'
  | 'SEAM_2018'
  | 'SEGU_2020'
  | 'SENAT_ASILE_2026'
  | 'SENAT_HANDICAP_2025'
  | 'SENAT_NARCO_2024'
  | 'STRANG_2013'
  | 'TORRES_2026'
  | 'UKHO_VAWG_2025'
  | 'WALTER_2021'
  | 'WERB_2011'
  | 'WINOKUR_2014'
// </integre:sources>
  | 'GLUCK_RAPHAEL_GLUCKSMANN_FLORANGE_ARCELORMITTAL'
  | 'LISN_AGRICULTURE'
  | 'LISN_COMMENT_DAVID_LISNARD_COMPTE_T'
  | 'LISN_QUEL_CANDIDAT_DEFEND_LES_COMMERCANTS'
  | 'LISN_QUEL_CANDIDAT_DEFEND_LES_ENTREPRISES'
  | 'LISN_QUEL_CANDIDAT_VEUT_RENFORCER_L'
  | 'LISN_SANTE_B'
  | 'PHIL_OUTRE_MER_EDOUARD_PHILIPPE_REUNIT'
  | 'POLONY_COMMUNIQUES'
  | 'RET_ACHETER_EUROPEEN_POUR_LES_BESOINS'
  | 'RET_ALIGNER_LES_REGLES_AGRICOLES_SUR'
  | 'RET_CESSER_DE_SUBVENTIONNER_CE_QUI'
  | 'RET_CONCENTRER_LE_PRIMAIRE_ET_LE'
  | 'RET_CONFIER_LA_VOIE_PROFESSIONNELLE_AUX'
  | 'RET_CONSTRUIRE_NOS_DATA_CENTERS_SOUVERAINS'
  | 'RET_CONTROLER_DAVANTAGE_LES_IMPORTATIONS_ET'
  | 'RET_CREER_UNE_RESERVE_NATIONALE_DES'
  | 'RET_DONNER_A_CHAQUE_FRANCAIS_UN'
  | 'RET_DONNER_A_L_UNIVERSITE_LES'
  | 'RET_DONNER_PRIORITE_A_L_APPRENTISSAGE'
  | 'RET_ENCADRER_LES_NEGOCIATIONS_ET_CONTROLER'
  | 'RET_EQUIPER_LES_ENTREPRISES_FRANCAISES_EN'
  | 'RET_EVALUER_ET_CERTIFIER_CHAQUE_ETABLISSEMENT'
  | 'RET_EVITER_LES_ARRETS_NUCLEAIRES_DUS'
  | 'RET_FACILITER_LA_REPRISE_DES_EXPLOITATIONS'
  | 'RET_FAIRE_GAGNER_PLUS_A_CEUX'
  | 'RET_FAIRE_MOINS_PERIMETRE_REVU_POLITIQUES'
  | 'RET_FAQ_00_Q1'
  | 'RET_FAQ_Q10'
  | 'RET_FAQ_Q11'
  | 'RET_FAQ_Q12'
  | 'RET_FAQ_Q5'
  | 'RET_FINANCER_LA_CROISSANCE_DES_ENTREPRISES'
  | 'RET_FINANCER_LA_MODERNISATION_DES_FERMES'
  | 'RET_FINANCER_LES_ENTREPRISES_AVEC_L'
  | 'RET_FINANCER_L_APPRENTISSAGE_SUR_SES'
  | 'RET_FORMER_DES_MILLIONS_D_ACTIFS'
  | 'RET_GARANTIR_LE_BUDGET_AGRICOLE_EUROPEEN'
  | 'RET_GOUVERNER_L_UNIVERSITE_UN_PRESIDENT'
  | 'RET_INSTAURER_UNE_VERITABLE_GESTION_DES'
  | 'RET_INVESTIR_TOUTES_LES_AUTORITES_PUBLIQUES'
  | 'RET_LEVER_LES_FREINS_REGLEMENTAIRES_A'
  | 'RET_LIBERER_LES_ETABLISSEMENTS_ET_RENDRE'
  | 'RET_METTRE_L_INTELLIGENCE_ARTIFICIELLE_AU'
  | 'RET_NE_PLUS_FINANCER_UNE_RECHERCHE'
  | 'RET_ORIENTER_CHAQUE_JEUNE_VERS_LA'
  | 'RET_OUVRIR_LES_MARCHES_PUBLICS_AUX'
  | 'RET_PASSER_D_UN_ETAT_DE'
  | 'RET_PERMETTRE_AUX_AGRICULTEURS_DE_STOCKER'
  | 'RET_PRESERVER_ET_RENFORCER_L_EPARGNE'
  | 'RET_PRODUIRE_ET_STOCKER_PLUS_D'
  | 'RET_PROTEGER_LES_DONNEES_SENSIBLES_SOUS'
  | 'RET_PROTEGER_LES_SERVICES_PUBLICS_ET'
  | 'RET_PROTEGER_L_AGRICULTURE_DANS_LA'
  | 'RET_REBATIR_UNE_RECHERCHE_PUISSANTE_ET'
  | 'RET_RECONQUERIR_LES_FRICHES_INDUSTRIELLES'
  | 'RET_RECONSTRUIRE_LA_FORMATION_ET_LE'
  | 'RET_REDUIRE_DE_60_LE_HANDICAP'
  | 'RET_REDUIRE_LES_DUREES_ET_PLAFONNER'
  | 'RET_REEQUILIBRER_L_OFFRE_DE_FORMATION'
  | 'RET_REFAIRE_UN_LYCEE_DE_L'
  | 'RET_REFONDER_LE_CODE_DU_TRAVAIL'
  | 'RET_REFONDER_L_EDUCATION_PRIORITAIRE_ET'
  | 'RET_SANCTIONNER_LES_MARCHANDS_DE_DIPLOMES'
  | 'RET_SECURISER_L_URANIUM_LES_BATTERIES'
  | 'RET_STABILISER_ET_REDUIRE_LE_PRIX'
  | 'RET_SUPPRIMER_L_OFB_ET_ACCELERER'
  | 'RN_202603_DOSSIER_PRESSE_GRN_CRISE'
  | 'RN_DEMANDE_DUNE_COMMISSION_DENQUETE_SUR'
  | 'RN_DERAPAGE_BUDGETAIRE_INEDIT_LE_RASSEMBLEMENT'
  | 'RN_JULIEN_ODOUL_DEPOSE_UNE_PROPOSITION'
  | 'RN_LOI_ENERGIE_CLIMAT_LA_VICTOIRE'
  | 'RN_MARINE_LE_PEN_LCP_PUCES'
  | 'RN_PARTIE_RECETTE_DU_PLFSS_2026'
  | 'RN_RENDRE_GRATUIT_LES_PARKINGS_DHOPITAUX'
  | 'RN_RENDRE_SYSTEMATIQUE_LINFORMATION_DE_PROVENANC'
  | 'DGFIP_BAREME_IR_2026'
  | 'CAF_BAREMES_2026'
  | 'POLONY_FESP_2026'
  | 'POLONY_GRAND_JURY_2026'
  | 'POLONY_VIDEO_UKRAINE_2026'
  | 'POLONY_VIDEO_ISLAMISME_2026'
  | 'POLONY_VIDEO_13NOV_2026'
  | 'POLONY_VIDEO_ORDRE_2026'
  | 'POLONY_SUD_RADIO_2026'
  | 'POLONY_BFM_PARCOURSUP_2026'
  | 'POLONY_QUINCY_2026'
  | 'POLONY_CULTURE2027_2026'
  | 'COUR_COMPTES_SAP_2024'
  | 'CARBONNIER_SAP_2009'
  | 'COUR_COMPTES_CEF_2023'
  | 'MORGAN_SYROPOULOS_YOTOV_2023'

export interface SourceReference {
  id: SourceId
  category: SourceCategory
  author: string
  title: string
  date: string
  url: string
  precision?: string
}

/** Vue allégée d’une source pour les écrans qui n’affichent que le lien bibliographique. */
export type SourceSummary = Pick<SourceReference, 'id' | 'author' | 'title' | 'date' | 'url'>

/** Composantes observées du niveau de vie utilisées pour répartir une mesure entre les quantiles. */
export type DistributionComponent =
  | 'salaires'
  | 'pensions'
  | 'allocations_chomage'
  | 'minima_sociaux'
  | 'prestations_logement'
  | 'prestations_familiales'
  | 'prime_activite'
  | 'prestations_sociales'
  | 'minima_sociaux_chomage'
  | 'prestations_familiales_prime_activite'
  | 'revenus_patrimoine'
  | 'revenus_independants'
  | 'prelevements_menages'
  | 'ir_patrimoine'
  | 'uniforme'

export interface DistributionTargeting {
  component: DistributionComponent
  /** Bornes de la population concernée, en proportions (0 = bas, 1 = haut). */
  minPercentile?: number
  maxPercentile?: number
  /** Part du montant traité comme revenu monétaire (le solde est en nature ou hors champ). */
  disposableIncomeShare?: number
}

export interface DistributionFlow {
  component: DistributionComponent
  minPercentile: number
  maxPercentile: number
  /** Effet signé sur le revenu disponible des ménages, en Md€ constants 2026. */
  incomeAmountBnConst: number
}

export interface DistributionParameters {
  /** Croissance annuelle du nombre d'UC (0,006 = 0,6 %). */
  cuGrowth: number
  /** Part d'un choc de chômage absorbée par les impôts et prestations automatiques. */
  unemploymentShockAbsorption: number
  /** Rapport d'exposition à un choc de prix énergie entre le bas et le haut de distribution. */
  energyInflationLowHighRatio: number
  /** Transmission du PIB potentiel au revenu primaire médian. */
  potentialPassThrough: number
  /** Facteur appliqué à la courbe d'incidence du SMIC (0,66 = définition élargie de Dube). */
  minWageIncidenceScale: number
  /** Part des écarts d'inflation par rapport à la baseline indexée sur les revenus (0 = aucune). */
  priceDeviationIndexation: number
}

export type AuditConfidence = 'haute' | 'moyenne' | 'basse'

/**
 * Résultat de l'audit de crédibilité d'un montant (docs/audit-chiffrages.md). Le montant annoncé
 * (`montantAnneePleine`) reste affiché et sert au « Programme à 100 % ».
 */
export interface AmountDispute {
  /**
   * `hors-fourchette` : le montant que le modèle retiendrait après la décote habituelle sort de la fourchette ;
   * `conteste` : il y reste, mais l'annonce s'écarte de plus de 25 % et de 1 Md€ de l'estimation centrale ;
   * `annonce-confirmee` : l'évaluation confirme l'annonce et la décote habituelle n'est pas appliquée.
   */
  verdict: 'hors-fourchette' | 'conteste' | 'annonce-confirmee'
  /** Fourchette plausible en régime permanent (Md€ constants 2026, en valeur absolue). */
  low: number
  central: number
  high: number
  confidence: AuditConfidence
  explanation: string
  refs: readonly SourceId[]
  /**
   * Montant effectif en régime permanent retenu en Médian et Rupture, avec le signe de `montantAnneePleine`.
   * Il REMPLACE le taux d'exécution générique (jamais de double décote) ; le palier juridique s'applique toujours.
   */
  credibleAmount?: number
  /** Profil propre au montant crédible (recette ponctuelle), à défaut celui de la mesure. */
  credibleProfile?: readonly number[]
}

/** Précision affichée sous une mesure, avec ses sources, sans effet sur la simulation. */
export interface MeasureNotice {
  text: string
  refs: readonly SourceId[]
}

export interface ProgramMeasure {
  id: string
  dispute?: AmountDispute
  notice?: MeasureNotice
  label: string
  category: InstrumentCategory
  subType?: MeasureSubType
  /** Palier juridique (A = droit interne par défaut, B = droit UE/institution indépendante, C = négociation UE, D = révision traités/rupture). */
  legalTier?: LegalTier
  /**
   * Transfert interne entre administrations publiques (SEC 2010, ex. CADES -> Sécurité sociale) :
   * impact consolidé APU et dette Maastricht strictement nul (0 Md€) dans tous les scénarios.
   */
  internalGovTransfer?: boolean
  /** Périmètre interne bénéficiaire lorsque transfertInterneApu vaut true (ex. « Sécurité sociale / Retraites »). */
  internalScope?: string
  /**
   * Part d'ajout net de capacité productive (entre 0 et 1, règle Pisani-Ferry & Mahfouz 2023 / DG Trésor 2025)
   * pour les dépenses d'investissement public (0 = pure substitution d'actifs, 1 = ajout capacitaire net pur).
   */
  productiveCapacityShare?: number
  /** Montant en Md€ constants 2026 en année pleine (positif = hausse de dépense ou de recette). */
  fullYearAmount: number
  /** Profil de montée en charge sur les 9 années 2027–2035 (valeurs entre 0 et 1). */
  profile: readonly number[]
  status: ReliabilityStatus
  refs: readonly SourceId[]
  /** Incidence distributive optionnelle ; les règles communes par catégorie s'appliquent sinon. */
  distributionTargeting?: DistributionTargeting
  /** Part du montant répercutée sur les prix à la consommation (0 à 1). */
  cpiPricePassthrough?: number
  /** Distingue un choc de prix énergie d'un choc de prix commun pour son incidence distributive. */
  energyPriceShock?: boolean
  /** Taxe portant sur l’énergie : répercussion sur les prix propre à ce produit. */
  energyTax?: boolean
  note?: string
}

export interface MonetaryLeverLine {
  id: string
  label: string
  legalTier: LegalTier
  /** Pour les lignes de Palier B, distingue le soutien BCE marché secondaire du fléchage incitatif d'épargne. */
  tierBSubType?: 'bce_secondaire' | 'flechage_epargne'
  maxFullYearAmount: number
  profile: readonly number[]
  /**
   * Si vrai, l'économie d'intérêts suit l'amortissement naturel du stock PSPP/PEPP détenu par
   * l'Eurosystème (597 Md€ fin oct. 2026, tombées ~60 Md€/an) en euros nominaux.
   */
  ecbStockAmortization?: boolean
  /**
   * Si vrai, lorsqu'activé (Rupture / 100 % uniquement), réduit la part de la dette refinancée
   * sur les marchés privés internationaux tout en laissant la fraction non-résidente (~60 %) exposée aux spreads.
   */
  mitigatesDomesticShareSpread?: boolean
}

export interface StructuralLevers {
  offGovernmentInvestment?: {
    fullYearAmount: number
    profile: readonly number[]
    /** Palier juridique de l'enveloppe hors APU ('B' pôle bancaire, 'C' emprunt UE, 'A' privé/national). */
    legalTier?: LegalTier
    /** Type d'enveloppe hors APU déterminant le taux d'emprunt / tirage réaliste en Médian et Rupture. */
    envelopeType?: 'co_financement_ue' | 'pole_bancaire_national' | 'prive_standard'
    /** Part d'ajout net de capacité productive (Pisani-Ferry & Mahfouz 2023 / DG Trésor 2025). */
    productiveCapacityShare?: number
    description: string
    refs: readonly SourceId[]
  }
  /** Coûts publics évités budgétaires (part budgétaire des investissements écologiques/filières, Md€ constants 2026). */
  budgetaryAvoidedCosts?: {
    fullYearAmount: number
    profile: readonly number[]
  }
  /** Achats de titres / nationalisations (ex. Engie) : ajoutés à la dette de l'année sans entrer dans le déficit (SEC 2010). */
  equityPurchasesDebtBn?: Readonly<Record<number, number>>
  /** Économies d'intérêts via leviers monétaires / Trésor (détail par ligne et palier juridique). */
  monetaryInterestLevers?: {
    maxFullYearAmount: number
    profile: readonly number[]
    rows?: readonly MonetaryLeverLine[]
    description: string
    refs: readonly SourceId[]
  }
  /** Emplois directs créés par les plans d'investissement productifs (millions de personnes en année pleine). */
  investSectorJobs?: {
    fullYearUnemployedJobsM: number
    fullYearImmigrantWorkersM: number
    profile: readonly number[]
  }
  /**
   * Choc cumulé sur la population active issu de la politique migratoire hors filières d'investissement
   * (millions d'actifs par rapport à la tendance démographique INSEE/COR ; négatif en cas de restriction forte des flux).
   */
  migrationActivePopulationM?: {
    targetActiveMillions: number
    profile: readonly number[]
    legalTier?: LegalTier
    /** Pour une politique mixte (droit national + révision constitutionnelle/traités), part relevant du Palier A (0..1). */
    tierAShare?: number
    description: string
    refs: readonly SourceId[]
  }
  pensionsAgeDelta?: {
    targetYearsDelta: number
    profile: readonly number[]
  }
  minWageRealShockPct?: {
    targetPct: number
    profile: readonly number[]
  }
  targetNairuUnemployment?: {
    deltaPts: number
  }
  hoursSupplyPct?: {
    targetPct: number
  }
  publicJobsDelta?: {
    positionsMillions: number
    profile: readonly number[]
  }
  energyPriceRegulation?: {
    /** Impact désinflationniste annuel (pts d'inflation, <= 0) sur 2027–2035. */
    inflationImpactProfilePts: readonly number[]
    /** Palier juridique du volet européen/réglementaire (par défaut 'A'). */
    legalTier?: LegalTier
    /** Pour un dispositif mixte (ex. L.410-2 national + sortie marché électrique UE), part relevant du Palier A (0..1). */
    tierAShare?: number
  }
  goldenRuleOrCredibility?: boolean
  treatyConfrontationRisk?: boolean
}

export type CandidateId =
  | 'glucksmann'
  | 'lepen'
  | 'lisnard'
  | 'melenchon'
  | 'philippe'
  | 'polony'
  | 'retailleau'
export type SeriesId = CandidateId | 'baseline'

export interface SeriesMetadata {
  id: SeriesId
  name: string
  shortName: string
  party: string
  colorVar: string
  lightColor: string
  darkColor: string
  dashed?: boolean
}

export interface CandidateProgram extends SeriesMetadata {
  id: CandidateId
  lastName: string
  summaryPoints: readonly string[]
  measures: readonly ProgramMeasure[]
  levers: StructuralLevers
  primaryRefs: readonly SourceId[]
}

export interface AnnualPoint {
  year: number
  nominalGdp: number
  realGdp: number
  potentialGdp: number
  deflator: number
  outputGap: number
  realGrowth: number
  potentialGrowth: number
  /** Déflateur du PIB (%/an), distinct de l'inflation des prix à la consommation. */
  inflation: number
  /** Inflation IPC (%/an) utilisée pour le niveau de vie réel. */
  cpiInflation: number
  /** Indice IPC cumulé, base 1 en 2026. */
  cpiIndex: number
  iloUnemployment: number
  nairu: number
  revenueBn: number
  primarySpendingBn: number
  interestExpenseBn: number
  totalSpendingBn: number
  deficitBn: number
  /** Achats de titres financiers de l'année (Md€ courants, SEC 2010 : dette hors déficit). */
  equityPurchasesBn: number
  debtBn: number
  revenuePct: number
  spendingPct: number
  deficitPct: number
  debtPct: number
  sovereignSpread: number
  marketRate: number
  implicitRate: number
  /** Montant direct des recettes discrétionnaires nouvelles (Md€ courants). */
  directNewRevenueBn: number
  /** Indique si la fuite extérieure sur surchauffe a été activée cette année. */
  externalLeakageActive: boolean
  /** Écart de production d'origine budgétaire avant écrêtement de surchauffe. */
  rawFiscalOg: number
  /** Coefficient de Gini du niveau de vie (revenu disponible par UC), entre 0 et 1. */
  livingStandardGini: number
  /** Part de la population sous 60 % du niveau de vie médian contemporain (%). */
  povertyRate: number
  /**
   * Niveau de vie médian réel par UC, en euros constants 2026. Les revenus nominaux suivent
   * la baseline (indexationDeviationPrix = 0) ; l'écart d'IPC candidat/baseline est appliqué
   * comme déflation relative, ce qui explique le caractère conditionnel de ce champ.
   */
  realMedianLivingStandard: number
  /** Indice du niveau de vie médian réel par UC, base 100 en 2026. */
  medianPurchasingPower: number
}

export interface SimulationResult {
  id: string
  name: string
  scenario: ExecutionScenario
  points: readonly AnnualPoint[]
}

export type KeyIndicator =
  | 'realGrowth'
  | 'iloUnemployment'
  | 'revenuePct'
  | 'spendingPct'
  | 'deficitPct'
  | 'debtPct'
  | 'livingStandardGini'
  | 'povertyRate'
  | 'medianPurchasingPower'

export interface EngineOptions {
  /** Permet aux tests historiques H5 de simuler un écart de production initial différent. */
  ogBaseOverride?: readonly number[]
  /** Sensibilités du module distributionnel ; les valeurs centrales documentées s'appliquent sinon. */
  distribution?: Partial<DistributionParameters>
}

export interface HistoricalPrecedent {
  id: string
  title: string
  period: string
  shock: string
  mechanism: string
  lesson: string
  refs: readonly SourceId[]
}
