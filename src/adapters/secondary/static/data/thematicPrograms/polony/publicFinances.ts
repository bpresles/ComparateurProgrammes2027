import type { ThematicMeasure } from '../../../../../../domain/programs/types'

/** Natacha Polony — Finances publiques, 15 axes ; les montants officiels ne sont pas convertis en bouclage net. */
export const POLONY_PUBLIC_FINANCES_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'fin-1',
    title: 'Déficit public sous 3 % du PIB d’ici 2032',
    summary:
      'Le document officiel fixe un retour du déficit public sous 3 % du PIB d’ici 2032, sans trajectoire annuelle ni détail des mesures permettant de l’atteindre. Le programme intégralement chiffré est annoncé pour janvier 2027.',
    numericBadge: 'Déficit < 3 % en 2032',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'HCFP'],
  },
  {
    axisId: 'fin-2',
    title: 'Réduction du déficit sans ratio de dette cible publié',
    summary:
      'La vidéo critique la gestion de la dette et le regret de ne pas avoir allongé les OAT lorsque les taux étaient proches de zéro. Aucun ratio dette/PIB cible ni calendrier de désendettement n’est publié.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MESURES', 'BDF_DETENTION', 'AFT_2026'],
  },
  {
    axisId: 'fin-3',
    modelMeasures: ['polony-niches'],
    title: '30 Md€ de niches et 5 Md€ de patrimoines, sans bouclage net',
    summary: '30 Md€ d’économies sur les niches fiscales et 5 Md€ de recettes sur les très hauts patrimoines et méga-héritages sont affichés, avec environ 495 M€ par an de mesures nouvelles outre-mer. Périodicité, conversion en flux annuel et interactions ne sont pas publiées.',
    numericBadge: '30 Md€ + 5 Md€ affichés',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'CPO_2026', 'POLONY_OUTRE_MER'],
  },
  {
    axisId: 'fin-4',
    title: 'Plus de progressivité et prélèvements déplacés vers la richesse',
    summary: 'La refonte doit alléger travail et production, faire davantage contribuer capital et très hauts patrimoines, ajouter des tranches d’impôt sur le revenu, taxer les superprofits (évoqué le 1er novembre 2026) et, à terme, financer toute la protection sociale par la CSG. Taux, seuils et assiette ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_GRAND_JURY_2026', 'KLEVEN_2020', 'CAE', 'IPP_FISCALITE'],
  },
  {
    axisId: 'fin-5',
    title: '+250 € net et CSG à assiette élargie',
    summary:
      'La hausse de 250 € net mensuels jusqu’à 4 500 € brut est financée par une bascule progressive de cotisations vers une CSG élargie. L’estimation externe du transfert privé ne vaut pas chiffrage officiel du coût total ni de la recette CSG.',
    numericBadge: '+250 € net/mois',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'INSEE_SALAIRES_PRIVE_2024', 'IPP_FISCALITE'],
  },
  {
    axisId: 'fin-6',
    title: 'Fiscalité des très hauts patrimoines',
    summary:
      'Une réforme des très hauts patrimoines doit rapporter une part des 5 Md€ affichés, en préservant les actifs industriels et productifs. Les seuils, taux, exonérations et mécanismes anti-abus ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'CPO_2026', 'INSEE_SUCCESSIONS', 'KLEVEN_2020'],
    substanceImpacts: [
      {
        dimensionId: 'fin-d3',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La recette peut être érodée par la mobilité du capital et l’optimisation, même si le ciblage des très hauts patrimoines et la préservation des actifs productifs en limitent les effets.',
        mitigatedBy:
          'La préservation explicite des actifs industriels et productifs vise à éviter que la taxation détruise les capacités de production.',
        theses: {
          favorableThesis:
            'Une contribution concentrée au sommet de la distribution peut financer des dépenses collectives avec une incidence progressive.',
          riskOrCritique:
            'Les réponses de localisation, de donation et de structure juridique peuvent réduire fortement l’assiette et le rendement net.',
        },
        refs: ['KLEVEN_2020', 'FRANCE_STRATEGIE_2023', 'CPO_2026'],
      },
    ],
  },
  {
    axisId: 'fin-7',
    title: 'Héritages de plusieurs millions d’euros',
    summary:
      'Les héritages de plusieurs millions d’euros doivent contribuer aux 5 Md€ de recettes affichées, avec préservation des actifs industriels et productifs. Le barème, les abattements et le traitement des donations ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'INSEE_SUCCESSIONS', 'COUR_COMPTES_DUTREIL_2026'],
  },
  {
    axisId: 'fin-8',
    title: 'TICPE flottante, sans réforme de TVA publiée',
    summary:
      'La fiscalité indirecte est abordée par une TICPE flottante et temporaire sur les carburants, sans réforme générale de la TVA publiée. Le niveau de taxe, sa durée et les compensations pour les ménages ne sont pas chiffrés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_CARBURANTS', 'POLONY_VIDEO_REVENU', 'TAXE_CARBONE_SUEDE_GJ'],
    substanceImpacts: [
      {
        dimensionId: 'fin-d4',
        amplitude: -0.5,
        horizon: 'court-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Une baisse ou un gel de la fiscalité peut protéger le pouvoir d’achat mais réduire les recettes et le signal environnemental ; le caractère temporaire limite sans supprimer ce risque.',
        mitigatedBy:
          'Le dispositif est présenté comme flottant et temporaire, avec réaugmentation possible et accompagnement par les alternatives de transport.',
        theses: {
              favorableThesis: 'La TICPE flottante protège temporairement le pouvoir d’achat.',
              riskOrCritique: 'Elle réduit les recettes et le signal environnemental.',
            },
        refs: ['TAXE_CARBONE_SUEDE_GJ', 'BENZARTI_CARLONI_2019'],
      },
    ],
  },
  {
    axisId: 'fin-9',
    title: 'Lutte contre la fraude et l’optimisation abusive',
    summary:
      'Le discours place la lutte contre la fraude et les abus de l’optimisation fiscale parmi les conditions de la justice fiscale. Aucun objectif de recettes, moyen de contrôle ou mécanisme n’est publié.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS'],
  },
  {
    axisId: 'fin-10',
    modelMeasures: ['polony-niches'],
    title: '30 Md€ d’économies sur les niches et modulation du crédit services à la personne',
    summary:
      'Les dispositifs inefficaces doivent être supprimés et les autres recentrés sur leur utilité économique et sociale, pour un montant affiché de 30 Md€. Le crédit d’impôt services à la personne serait modulé à 70 % pour les services essentiels (autonomie, petite enfance, soutien scolaire) et ramené à 30 % pour le jardinage d’agrément ou le bricolage. La liste complète des niches, le calendrier et le solde net ne sont pas publiés.',
    numericBadge: '30 Md€ de niches ; SAP 70 % / 30 %',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-finance',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_FESP_2026', 'CPO_2026', 'COUR_COMPTES', 'COUR_COMPTES_SAP_2024', 'CARBONNIER_SAP_2009'],
    substanceImpacts: [
      {
        dimensionId: 'fin-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La revue des niches inefficientes et la modulation du crédit d’impôt services à la personne rejoignent les constats de la Cour des comptes sur l’anti-redistributivité des services de confort, mais le rendement global dépend de la liste complète non publiée.',
        refs: ['CPO_2026', 'COUR_COMPTES', 'COUR_COMPTES_SAP_2024', 'CARBONNIER_SAP_2009', 'EYRAUD_WEBER_2013'],
      },
    ],
  },
  {
    axisId: 'fin-11',
    title: 'Autonomie fiscale locale et compensation outre-mer',
    summary: 'Davantage d’autonomie fiscale locale et compensations outre-mer : octroi de mer protecteur maintenu mais supprimé sur les produits sans équivalent local, communes compensées, conversion en dotation de la dette sociale calédonienne à l’étude. Dotations, taux et péréquation ne sont pas chiffrés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_CORSE', 'RAPPORT_WOERTH_2024'],
    substanceImpacts: [
      {
        dimensionId: 'fin-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une autonomie accompagnée de compensations peut améliorer la responsabilité locale, mais des ressources inégales peuvent creuser les écarts entre territoires.',
        refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axisId: 'fin-12',
    title: 'Dette détenue à l’étranger et dialogue avec la BCE',
    summary:
      'La vidéo dénonce la part étrangère de la dette et demande à la Banque de France de porter une vision française à la BCE, dans le respect des traités. Aucun financement monétaire direct ni sortie de l’euro n’est proposé.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MONNAIE', 'BDF_DETENTION', 'AFT_2026', 'BCE_PSPP'],
    substanceImpacts: [
      {
        dimensionId: 'fin-d3',
        amplitude: -0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Une pression politique sur la BCE ou une gestion nationale de la dette peut accroître le risque de spreads, même si le respect affiché des traités exclut un financement monétaire direct.',
        mitigatedBy:
          'La candidate revendique le maintien dans l’euro et le respect des traités, sans proposer de sortie ni de financement direct par la BCE.',
        theses: {
          favorableThesis:
            'Une meilleure anticipation de la détention et de la durée de la dette peut réduire certaines vulnérabilités de refinancement.',
          riskOrCritique:
            'Des inflexions perçues comme une remise en cause de l’indépendance monétaire peuvent augmenter les primes de risque et le coût de la dette.',
        },
        refs: ['BCE_PSPP', 'LAUBACH_2009', 'BORGY_SPREADS'],
      },
    ],
  },
  {
    axisId: 'fin-13',
    title: 'Non précisé à ce stade',
    summary: 'Aucune position sur le Pacte de stabilité ou un emprunt commun européen trouvée au 23/12/2026 ; la demande sur les droits de douane est traitée dans la catégorie Économie.',
    precisionLevel: 'non-precise',
    absenceNature: 'non-publie',
    costingLevel: 'non-chiffre',
    legalVector: 'non-applicable',
    executionCapacity: 'non-applicable',
    refs: ['POLONY_MESURES'],
  },
  {
    axisId: 'fin-14',
    title: 'Lois de programmation et refus du verrou constitutionnel',
    summary:
      'Les lois de programmation doivent structurer l’industrie, la formation, l’école et le handicap, tandis que la règle d’or constitutionnelle est refusée. Les trajectoires annuelles et les clauses de révision ne sont pas publiées.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'POLONY_HANDICAP', 'POLONY_ENTRETIEN'],
  },
  {
    axisId: 'fin-15',
    title: 'EDF public, participations et nationalisations ciblées',
    summary:
      'La vidéo demande de faire d’EDF un véritable monopole d’État et envisage des participations, nationalisations temporaires ou préemptions d’actifs stratégiques. Le coût, le financement et le calendrier de ces opérations ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_MESURES', 'RTE_2050'],
  },
]
