import type { ProgrammeCandidat } from '../../model/types'

/**
 * Programme Jean-Luc Mélenchon (La France insoumise).
 * Aligné sur les montants sourcés S1–S52 du simulateur de référence (euros 2026, 1 €2027 ≈ 1 / 1,015 €2026) :
 * - Cadrage An 1 (S1) : 81,7 Md€ de dépenses, 106,4 Md€ de recettes ;
 * - Année pleine (2030) : +85 Md€ dépenses sociales, +84 Md€ recettes sociales/fiscales, +19 Md€ CADES (S6) ;
 * - 10 filières productives (P50 = 119,7 Md€/an = 18,7 Md€ État dont 10 Md€ en An 1 + 101,0 Md€ Pôle public bancaire),
 *   montée en charge linéaire sur 10 ans à partir de 2028 (Funcas/Espagne) ;
 * - Leviers monétaires/Trésor (gel BCE 50 % / primaire 60 % / Trésor 100 % en Médian ; 100 % en Programme à 100 %) ;
 * - Rachat d'Engie (47,9 Md€ en dette en 2028, hors déficit SEC 2010), régularisation et dépenses nouveaux habitants.
 */
const INV_10_ANS = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8] as const
const AN1_VERS_AP = [1 / 3, 2 / 3, 1, 1, 1, 1, 1, 1, 1] as const
const ZERO_VERS_AP = [0, 1 / 3, 2 / 3, 1, 1, 1, 1, 1, 1] as const
const DEMI_VERS_AP = [0.5, 2 / 3, 5 / 6, 1, 1, 1, 1, 1, 1] as const
// Conversion euros 2027 -> euros 2026 constants (déflateur 1,5 %)
const E27 = 1 / 1.015

export const PROGRAMME_MELENCHON: ProgrammeCandidat = {
  id: 'melenchon',
  nom: 'Jean-Luc Mélenchon',
  nomCourt: 'J.-L. Mélenchon',
  nomFamille: 'Mélenchon',
  parti: 'La France insoumise',
  couleurVar: 'var(--color-cand-melenchon)',
  couleurClair: '#ff2800',
  couleurSombre: '#ff3b1f',
  resumePoints: [
    'Plan de relance des services publics, des prestations sociales et de la planification écologique (81,7 Md€ dès 2027, 166,7 Md€/an en 2030).',
    'Investissement dans 10 filières productives (119,7 Md€/an au P50 avec le pôle public bancaire), montant en charge sur 10 ans à partir de 2028.',
    'Financement par 106,4 Md€ de nouvelles recettes dès 2027 puis +84 Md€/an en 2030 (ISF climatique, taxe > 100 M€, héritage maximal, IR 14 tranches, niches, bascule mutuelles).',
    'Passage du SMIC net à 1 600–1 700 €, retour de la retraite à 60 ans, régularisation des travailleurs et encadrement ciblé des prix de l’énergie.',
    'Mobilisation de la CADES (+19 Md€/an), du circuit du Trésor et de leviers auprès de la BCE (partiels en scénario médian, complets à 100 %), plus rachat d’Engie en 2028.',
  ],
  refsPrincipales: ['LFI_S1', 'LFI_S2', 'LFI_S3', 'LFI_S4', 'LFI_S5', 'LFI_S6', 'BDF_DETENTION', 'BCE_PSPP', 'BCE_PEPP'],
  mesures: [
    // --- Dépenses cadrage An 1 (81,7 Md€2027 constants dès 2027) ---
    {
      id: 'lfi-inv-an1',
      libelle: 'Fonds d’adaptation au dérèglement climatique (inclus dans le cadrage An 1)',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 10.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1'],
    },
    {
      id: 'lfi-inv-filieres-etat',
      libelle: 'Dotation État additionnelle des 10 filières productives (montée sur 10 ans dès 2028)',
      categorie: 'inv_public',
      montantAnneePleine: 8.68 * E27,
      profil: INV_10_ANS,
      statut: 'officiel-programme',
      refs: ['LFI_S2', 'LFI_S3', 'LFI_PLANS'],
    },
    {
      id: 'lfi-conso-an1',
      libelle: 'Point d’indice +10 % (17 Md€) et services publics du cadrage An 1 (22,2 Md€)',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 39.2 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'LFI_S5'],
    },
    {
      id: 'lfi-conso-ap',
      libelle: '100 % Sécurité sociale et 100 000 soignants (montée 2028–2030)',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 16.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S5', 'LFI_S6'],
    },
    {
      id: 'lfi-transf-an1',
      libelle: 'Garantie jeunes, indexation allocations/APL, zéro sans-abri et chômage (An 1)',
      categorie: 'transferts_menages',
      montantAnneePleine: 23.5 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'LFI_S6'],
    },
    {
      id: 'lfi-transf-ap',
      libelle: 'RSA/ASPA au seuil de pauvreté (17 Md€) et part transferts 100 % Sécu (10 Md€)',
      categorie: 'transferts_menages',
      montantAnneePleine: 27.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S5', 'LFI_S6'],
    },
    {
      id: 'lfi-ret-an1',
      libelle: 'Abrogation de la réforme des retraites 2023 (64 → 62 ans dès 2027)',
      categorie: 'retraites_pensions',
      montantAnneePleine: 9.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'COR_RAPPORT'],
    },
    {
      id: 'lfi-ret-ap',
      libelle: 'Passage à la retraite à 60 ans et pension minimum au SMIC (montée 2028–2030)',
      categorie: 'retraites_pensions',
      montantAnneePleine: 42.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S6', 'COR_RAPPORT'],
    },
    {
      id: 'lfi-habitants',
      libelle: 'Dépenses publiques variables des nouveaux habitants (immigration de travail des filières)',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 10.5 * E27,
      profil: [0, 0, 0.01, 0.09, 0.23, 0.40, 0.60, 0.80, 1.0],
      statut: 'hypothese-modelisation',
      refs: ['INSEE_COMPTES', 'INSEE_EMPLOI'],
    },

    // --- Recettes cadrage An 1 (106,4 Md€2027 dès 2027) ---
    {
      id: 'lfi-an1-capital',
      libelle: 'ISF climatique (10 Md€) et suppression de la flat tax (9 Md€)',
      categorie: 'impots_capital_patrimoine',
      montantAnneePleine: 19.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'LFI_S6'],
    },
    {
      id: 'lfi-an1-holdings-succ',
      libelle: 'Successions / héritage maximal (20 Md€) et taxe > 100 M€ holdings incluses (15 Md€)',
      categorie: 'impots_capital_patrimoine',
      sousType: 'holdings_successions',
      montantAnneePleine: 35.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'IPP_FISCALITE', 'CPO_2026', 'SSB_NORVEGE'],
    },
    {
      id: 'lfi-an1-niches',
      libelle: 'Suppression de niches fiscales et sociales (cadrage An 1)',
      categorie: 'impots_production_is',
      sousType: 'niches_fiscales',
      montantAnneePleine: 22.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'CPO_2026'],
    },
    {
      id: 'lfi-an1-cvae-is',
      libelle: 'Rétablissement de la CVAE (3 Md€) et barème IS (3 Md€)',
      categorie: 'impots_production_is',
      montantAnneePleine: 6.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1'],
    },
    {
      id: 'lfi-an1-multinat',
      libelle: 'Multinationales (5 Md€), taxe GAFAM (3,9 Md€) et superprofits (5 Md€)',
      categorie: 'impots_production_is',
      sousType: 'multinationales',
      montantAnneePleine: 13.9 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'LFI_S6'],
    },
    {
      id: 'lfi-an1-fin',
      libelle: 'Taxe sur les transactions financières (5 Md€), rachats d’actions (2,5) et crypto (1)',
      categorie: 'recettes_conso_ecolo_fraude',
      montantAnneePleine: 8.5 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1'],
    },
    {
      id: 'lfi-an1-fraude',
      libelle: 'Lutte contre la fraude fiscale (cadrage An 1)',
      categorie: 'recettes_conso_ecolo_fraude',
      sousType: 'fraude',
      montantAnneePleine: 2.0 * E27,
      profil: [1, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['LFI_S1', 'COUR_COMPTES'],
    },

    // --- Recettes année pleine (84 Md€2027, montée 2028–2030) + régularisation + CADES ---
    {
      id: 'lfi-ap-dividendes',
      libelle: 'Cotisations sociales sur les dividendes (année pleine)',
      categorie: 'impots_capital_patrimoine',
      montantAnneePleine: 19.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S6'],
    },
    {
      id: 'lfi-ap-exo-hautes',
      libelle: 'Cotisations patronales et révision des exonérations au-delà de 1,6 SMIC',
      categorie: 'cotisations_cout_travail',
      sousType: 'exonerations_hautes',
      montantAnneePleine: 20.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S6', 'BOZIO_WASMER_2024'],
    },
    {
      id: 'lfi-ap-ir-csg',
      libelle: 'Impôt sur le revenu à 14 tranches et CSG progressive',
      categorie: 'impots_menages_travail',
      montantAnneePleine: 22.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S6'],
    },
    {
      id: 'lfi-ap-mutuelles',
      libelle: 'Bascule des cotisations de mutuelles privées vers la Sécurité sociale (100 % Sécu)',
      categorie: 'recettes_conso_ecolo_fraude',
      sousType: 'mutuelles',
      montantAnneePleine: 23.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'evaluation-externe',
      refs: ['LFI_S5', 'LFI_S6'],
    },
    {
      id: 'lfi-regul',
      libelle: 'Cotisations sociales issues de la régularisation de travailleurs (à partir de 2028)',
      categorie: 'recettes_conso_ecolo_fraude',
      sousType: 'souverain_national',
      montantAnneePleine: 2.15 * E27,
      profil: [0, 1, 1, 1, 1, 1, 1, 1, 1],
      statut: 'hypothese-modelisation',
      refs: ['INSEE_EMPLOI'],
    },
    {
      id: 'lfi-cades',
      libelle: 'Réaffectation du flux CRDS/CSG de la CADES vers la Sécurité sociale (19 Md€/an)',
      categorie: 'recettes_conso_ecolo_fraude',
      sousType: 'souverain_national',
      montantAnneePleine: 19.0 * E27,
      profil: ZERO_VERS_AP,
      statut: 'officiel-programme',
      refs: ['LFI_S6'],
      note: 'Flux comptabilisé côté recettes selon la convention du simulateur de référence (neutre en comptabilité consolidée stricte).',
    },
  ],
  leviers: {
    investissementHorsApu: {
      montantAnneePleine: 111.0 * E27,
      profil: INV_10_ANS,
      tauxMedianSpecifique: 1.0,
      description: 'Investissement des 10 filières productives (Pôle public bancaire + dotation filières, total P50 = 119,7 Md€/an sur 10 ans dès 2028)',
      refs: ['LFI_S2', 'LFI_S3', 'LFI_S4', 'LFI_PLANS'],
    },
    coutsEvitesBudgetaires: {
      montantAnneePleine: 4.525 * E27,
      profil: INV_10_ANS,
    },
    achatsTitresDetteMd: {
      2028: 47.926,
    },
    leviersMonetairesInterets: {
      montantMaxAnneePleine: 33.226 * E27,
      profil: DEMI_VERS_AP,
      lignes: [
        {
          id: 'gel-bce',
          libelle: 'Gel / conversion des titres détenus par la BCE (597 Md€) et fin des OATi',
          montantMaxAnneePleine: 18.226 * E27,
          profil: ZERO_VERS_AP,
          tauxMedian: 0.50,
          taux100: 1.0,
        },
        {
          id: 'primaire-bce',
          libelle: 'Financement primaire BCE à 0 % (corrigé du double-compte bonification)',
          montantMaxAnneePleine: 6.5 * E27,
          profil: DEMI_VERS_AP,
          tauxMedian: 0.60,
          taux100: 1.0,
        },
        {
          id: 'circuit-tresor',
          libelle: 'Rétablissement du circuit du Trésor (planchers bons du Trésor et assurance-vie)',
          montantMaxAnneePleine: 8.5 * E27,
          profil: DEMI_VERS_AP,
          tauxMedian: 1.0,
          taux100: 1.0,
          neutraliseSpreadMarche: true,
        },
      ],
      description: 'Gel BCE (50 % en médian / 100 % à 100 %), financement primaire (60 % / 100 %) et circuit du Trésor (100 %)',
      refs: ['BDF_DETENTION', 'BCE_PSPP', 'BCE_PEPP', 'LFI_S6'],
    },
    emploisFilieresInvest: {
      emploisChomeursAnneePleineM: 0.65,
      travailleursImmigresAnneePleineM: 0.36,
      profil: INV_10_ANS,
    },
    retraitesDeltaAge: {
      deltaAnsCible: -2.2,
      profil: AN1_VERS_AP,
    },
    smicChocReelPct: {
      pctCible: 12.0,
      profil: [0.60, 1, 1, 1, 1, 1, 1, 1, 1],
    },
    chomageNairuCible: {
      deltaPts: 0.2,
    },
    regulationPrixEnergie: {
      profilImpactInflationPts: [-0.4, -0.4, -0.15, 0, 0, 0, 0, 0, 0],
    },
    emploisPublicsDelta: {
      postesMillions: 0.15,
      profil: [0.30, 0.60, 0.85, 1, 1, 1, 1, 1, 1],
    },
    risqueConfrontationTraites: true,
  },
}
