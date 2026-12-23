import type { ProgrammeCandidat } from '../../model/types'
import { CONTESTATIONS } from '../contestations'

/**
 * Programme Natacha Polony (Nous sommes la France). Montants en Md€ constants 2026.
 *
 * PÉRIMÈTRE PARTIEL — le programme intégralement chiffré et sa trajectoire budgétaire sont annoncés pour janvier 2027.
 * La simulation n’est donc pas le bouclage officiel du programme. Elle code :
 * - les montants affichés de 30 Md€ (niches) et 5 Md€ (patrimoines/héritages), convertis en flux annuels par hypothèse ;
 * - le fonds souverain de 27 Md€/an pendant 15 ans hors APU, sans transformer sa capacité de 400 Md€ en dépense publique ;
 * - des estimations externes reproductibles : +250 € net, secteur public inclus (52 Md€/an), enseignants (12,2 Md€/an
 *   en coût employeur), crèches (3,36 Md€/an de fonctionnement + 8 Md€ d’investissement étalé), internes (≈0,234 Md€/an)
 *   et rail (2 Md€ au total, étalement hypothétique).
 *
 * Sont exclus faute d’assiette, de taux ou de coût publié : recettes CSG et contribution IA, part patronale du +250 €,
 * désindexation des pensions, réforme de l’État, service médical obligatoire, prisons, asile/immigration, logement, eau,
 * défense, AESH/congé handicap, 4 000 places de médecine/an et fonds outre-mer/handicap non fermes. Les 5 Md€ d’économies
 * d’administration évoqués dans la vidéo ne sont pas repris comme engagement ferme dans le document officiel de décembre.
 * Le déficit simulé est ainsi un périmètre documentaire incomplet, à ne pas lire comme une prévision du programme complet.
 */
const PLEIN = [1, 1, 1, 1, 1, 1, 1, 1, 1] as const
const PROGRESSIF = [0.25, 0.5, 0.75, 1, 1, 1, 1, 1, 1] as const
const GARDE_FONCTIONNEMENT = [1 / 6, 2 / 6, 3 / 6, 4 / 6, 5 / 6, 1, 1, 1, 1] as const
const GARDE_INVESTISSEMENT = [1, 1, 1, 1, 1, 1, 0, 0, 0] as const
const RAIL_ETALE = [1, 1, 0, 0, 0, 0, 0, 0, 0] as const

export const PROGRAMME_POLONY: ProgrammeCandidat = {
  id: 'polony',
  nom: 'Natacha Polony',
  nomCourt: 'N. Polony',
  nomFamille: 'Polony',
  parti: 'Nous sommes la France',
  couleurVar: 'var(--color-cand-polony)',
  couleurClair: '#0f766e',
  couleurSombre: '#2dd4bf',
  resumePoints: [
    '+250 € net/mois jusqu’à 4 500 € brut et bascule progressive de cotisations vers une CSG élargie ; estimation du comparateur, secteur public inclus : 52 Md€/an, financement non chiffré exclu.',
    'Fonds souverain d’au moins 400 Md€, 27 Md€/an pendant 15 ans, sept filières et priorité à la production française puis européenne dans la commande publique.',
    'École : +20 à 30 % de rémunération des professeurs sur le quinquennat, 100 h de formation/an et certifications remplaçant brevet et bac ; 200 000 places de garde d’ici 2032 et 20 000 médecins par un service territorial de 3 ans.',
    'RIC à seuils précis, peines de prison immédiates dès la première condamnation pour violences ou narcotrafic, Grand Plan immigration et retraite par points sans âge pivot avec capitalisation progressive sur 15–20 ans dans la vidéo.',
    'Objectif de déficit sous 3 % du PIB en 2032. Simulation partielle non bouclée : recettes CSG/IA/État et coûts non documentés exclus ; programme complet attendu en janvier 2027.',
  ],
  refsPrincipales: [
    'POLONY_MESURES',
    'POLONY_PROJET',
    'POLONY_ECOLE',
    'POLONY_DISCOURS',
    'POLONY_VIDEO_REVENU',
    'POLONY_OUTRE_MER',
    'POLONY_HANDICAP',
    'INSEE_SALAIRES_PRIVE_2024',
    'COUR_COMPTES_RH_EDUCATION_2024',
    'COUR_COMPTES_PETITE_ENFANCE_2024',
    'COR_RAPPORT',
  ],
  mesures: [
    {
      id: 'polony-niches',
      libelle: 'Suppression et recentrage de niches fiscales inefficaces',
      categorie: 'impots_production_is',
      sousType: 'niches_fiscales',
      montantAnneePleine: 30.0,
      profil: PLEIN,
      statut: 'hypothese-modelisation',
      refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'CPO_2026', 'COUR_COMPTES'],
      note: 'Montant officiel de 30 Md€ d’économies. Sa conversion en recette annuelle à plein régime est une hypothèse de modélisation en attendant la trajectoire de janvier 2027 ; liste des niches et calendrier non publiés. Les nouvelles tranches d’impôt sur le revenu et les économies sur les aides aux entreprises évoquées dans le discours du 12/12/2026 ne sont pas chiffrées et ne sont pas simulées.',
      contestation: CONTESTATIONS['polony-niches'],
    },
    {
      id: 'polony-patrimoine',
      libelle: 'Réforme de la fiscalité des très hauts patrimoines et des héritages de plusieurs millions',
      categorie: 'impots_capital_patrimoine',
      sousType: 'holdings_successions',
      montantAnneePleine: 5.0,
      profil: PLEIN,
      statut: 'hypothese-modelisation',
      refs: ['POLONY_MESURES', 'INSEE_SUCCESSIONS', 'CPO_2026', 'COUR_COMPTES_DUTREIL_2026', 'KLEVEN_2020'],
      ciblageDistribution: { composante: 'ir_patrimoine', centileMin: 0.95 },
      note: 'Montant officiel de 5 Md€ de recettes, avec préservation des actifs industriels et productifs. Flux annuel et ciblage indicatif du top 5 % = hypothèses de modélisation ; seuils, barème et périodicité non publiés.',
    },
    {
      id: 'polony-salaires-250',
      libelle: '+250 € net/mois jusqu’à 4 500 € brut — estimation du comparateur, secteur public inclus',
      categorie: 'impots_menages_travail',
      montantAnneePleine: -52.0,
      profil: PROGRESSIF,
      statut: 'evaluation-externe',
      refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'INSEE_SALAIRES_PRIVE_2024', 'DGAFP_REMU_2026', 'DOLLS_FUEST_PEICHL_2012'],
      ciblageDistribution: { composante: 'salaires', centileMax: 0.82 },
      note: 'Estimation du comparateur, confiance basse. Privé : 250 € × 12 × 15,094 M EQTP = 45,3 Md€ (Insee). Public : 85 % des agents sous 4 500 € bruts (déciles DGAFP) × 5 M EQTP (hypothèse) × 3 000 € = 12,7 Md€. Total brut 58 Md€, moins environ 10 % de retour d’impôt sur le revenu (hypothèse) : 52 Md€. Le centileMax 0,82 est une approximation ménage. Hors coût employeur, effets de seuil et comportements. Profil progressif hypothétique.',
      signalement: {
        texte: 'La recette de CSG élargie qui doit financer la mesure n’est pas chiffrée : elle n’est pas comptée. Le programme chiffré est annoncé pour janvier 2027.',
        refs: ['POLONY_MESURES'],
      },
    },
    {
      id: 'polony-enseignants',
      libelle: 'Augmentation d’au moins 20 % de la rémunération des enseignants — estimation en coût employeur',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 12.2,
      profil: PROGRESSIF,
      statut: 'evaluation-externe',
      refs: ['POLONY_MESURES', 'POLONY_ECOLE', 'POLONY_DISCOURS', 'COUR_COMPTES_RH_EDUCATION_2024', 'DEPP_RERS', 'DOLTON_MARCENARO_2011'],
      note: '20 % × 61 Md€ de salaires enseignants avec remplaçants (Cour des comptes, LFI 2024, titre 2 charges incluses) = 12,2 Md€/an ; fourchette 11,5–12,3. Variante bottom-up DEPP : +7,9 Md€ de brut hors charges patronales ou +6,4 Md€ net. Hors supérieur, non-enseignants et privé hors contrat ; proportionnalité des charges et profil de montée en charge hypothétiques ; remplacement des 100 h de formation non chiffré. Le discours du 12/12/2026 annonce 20 à 30 % sur le quinquennat : seul le plancher de 20 %, repris par le livre École, est retenu.',
    },
    {
      id: 'polony-creches-fonctionnement',
      libelle: '200 000 places de crèche d’ici 2032 — fonctionnement public estimé',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 3.36,
      profil: GARDE_FONCTIONNEMENT,
      statut: 'evaluation-externe',
      refs: ['POLONY_MESURES', 'COUR_COMPTES_PETITE_ENFANCE_2024', 'BRUGAROLAS_2026'],
      note: 'Central : 200 000 × 16 800 € de coût public moyen d’une crèche PSU = 3,36 Md€/an ; fourchette 2,60–3,97 selon les repères de la Cour des comptes. Montée linéaire hypothétique 2027–2032 puis maintien. Service en nature non monétisé dans la distribution ; pénurie de professionnels et substitution avec l’existant non modélisées.',
    },
    {
      id: 'polony-creches-investissement',
      libelle: 'Investissement initial des 200 000 places de crèche — milieu de fourchette étalé',
      categorie: 'inv_public',
      partAjoutCapaciteProductive: 0,
      montantAnneePleine: 4 / 3,
      profil: GARDE_INVESTISSEMENT,
      statut: 'evaluation-externe',
      refs: ['POLONY_MESURES', 'COUR_COMPTES_PETITE_ENFANCE_2024'],
      note: 'Fourchette primaire de 30 000–50 000 € par place = 6–10 Md€ one-off. Le milieu de 8 Md€ est étalé linéairement sur 2027–2032 par hypothèse (4/3 Md€/an pendant 6 ans). Part productive directe mise à 0 : le gain d’offre de travail n’est pas converti en capital productif de marché.',
    },
    {
      id: 'polony-internes',
      libelle: 'Revalorisation des internes de 2 500 à 3 000 € net/mois',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 0.234,
      profil: PLEIN,
      statut: 'evaluation-externe',
      refs: ['POLONY_MESURES', 'COUR_COMPTES_MEDECINE_3E_2026'],
      note: 'Estimation externe : un peu plus de 39 000 internes (p. 18 de la Cour des comptes) × 500 € × 12 ≈ 234 M€/an de net versé. Le tableau 12 élargit le périmètre aux docteurs juniors (39 100) et n’est pas utilisé ici. Hors charges employeur et effet des 4 000 places supplémentaires annuelles, dont le coût marginal par cohorte n’est pas publié.',
    },
    {
      id: 'polony-outre-mer',
      libelle: 'Outre-mer — mesures nouvelles annuelles (repère du programme dédié)',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 0.495,
      profil: PLEIN,
      statut: 'officiel-programme',
      refs: ['POLONY_OUTRE_MER'],
      note: 'Environ 495 M€ par an. Les dépenses ponctuelles (dette calédonienne, indemnisations nucléaires) et le fonds de 5 Md€ à expertiser ne sont pas comptés.',
    },
    {
      id: 'polony-rail',
      libelle: 'Infrastructures et terminaux du fret ferroviaire — enveloppe totale étalée',
      categorie: 'inv_public',
      partAjoutCapaciteProductive: 0.45,
      montantAnneePleine: 1.0,
      profil: RAIL_ETALE,
      statut: 'evaluation-externe',
      refs: ['POLONY_TRAIN', 'PISANI_FERRY_MAHFOUZ_2023', 'DG_TRESOR_2025', 'ADEME_TRANSITION'],
      note: 'Au moins 2 Md€ supplémentaires sont annoncés sans périodicité : ils sont traités comme une enveloppe totale et non comme 2 Md€/an. Étalement hypothétique à 1 Md€/an en 2027–2028, soit 2 Md€ au total ; part d’ajout capacitaire net de 45 % = hypothèse de modélisation.',
    },
  ],
  leviers: {
    investissementHorsApu: {
      montantAnneePleine: 27.0,
      profil: PLEIN,
      palierJuridique: 'A',
      typeEnveloppe: 'pole_bancaire_national',
      partAjoutCapaciteProductive: 0.45,
      description:
        'Fonds souverain industriel alimenté par l’épargne avec incitations fiscales et à gestion publique : 27 Md€/an pendant 15 ans, hors APU. Capacité de fonds ≥400 Md€ non comptée comme dépense. Exécution médiane de 60 % du pôle bancaire national et 45 % d’ajout capacitaire net ; objectif d’1 million d’emplois en 2040 non converti en embauches annuelles. Le discours du 12/12/2026 évoque 40 Md€/an pendant dix ans et 2037 : la version écrite des 15 mesures est conservée.',
      refs: [
        'POLONY_MESURES',
        'POLONY_DISCOURS',
        'PISANI_FERRY_MAHFOUZ_2023',
        'DG_TRESOR_2025',
        'FUNCAS_NGEU',
        'JUHASZ_LANE_RODRIK_2024',
      ],
    },
    // Préférence française dans les achats publics, externalisation de l’asile, Schengen et marché de l’électricité :
    // plusieurs bras de fer européens sont explicitement revendiqués. En médian, le conflit non résolu reste actif ;
    // il est levé par hypothèse en Rupture/100 %, sans effacer les fondamentaux budgétaires.
    risqueConfrontationTraites: true,
  },
}
