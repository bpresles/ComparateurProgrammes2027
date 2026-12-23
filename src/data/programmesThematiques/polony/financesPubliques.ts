import type { MesureThematique } from '../../../model/programmesTypes'

/** Natacha Polony — Finances publiques, 15 axes ; les montants officiels ne sont pas convertis en bouclage net. */
export const MESURES_POLONY_FINANCES_PUBLIQUES: readonly MesureThematique[] = [
  {
    axeId: 'fin-1',
    titre: 'Déficit public sous 3 % du PIB d’ici 2032',
    resume:
      'Le document officiel fixe un retour du déficit public sous 3 % du PIB d’ici 2032, sans trajectoire annuelle ni détail des mesures permettant de l’atteindre. Le programme intégralement chiffré est annoncé pour janvier 2027.',
    badgeChiffre: 'Déficit < 3 % en 2032',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'HCFP'],
  },
  {
    axeId: 'fin-2',
    titre: 'Réduction du déficit sans ratio de dette cible publié',
    resume:
      'La vidéo critique la gestion de la dette et le regret de ne pas avoir allongé les OAT lorsque les taux étaient proches de zéro. Aucun ratio dette/PIB cible ni calendrier de désendettement n’est publié.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MESURES', 'BDF_DETENTION', 'AFT_2026'],
  },
  {
    axeId: 'fin-3',
    mesuresModele: ['polony-niches'],
    titre: '30 Md€ de niches et 5 Md€ de patrimoines, sans bouclage net',
    resume: '30 Md€ d’économies sur les niches fiscales et 5 Md€ de recettes sur les très hauts patrimoines et méga-héritages sont affichés, avec environ 495 M€ par an de mesures nouvelles outre-mer. Périodicité, conversion en flux annuel et interactions ne sont pas publiées.',
    badgeChiffre: '30 Md€ + 5 Md€ affichés',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'CPO_2026', 'POLONY_OUTRE_MER'],
  },
  {
    axeId: 'fin-4',
    titre: 'Plus de progressivité et prélèvements déplacés vers la richesse',
    resume: 'La refonte doit alléger travail et production, faire davantage contribuer capital et très hauts patrimoines, ajouter des tranches d’impôt sur le revenu et, à terme, financer toute la protection sociale par la CSG. Taux, seuils et assiette ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'KLEVEN_2020', 'CAE', 'IPP_FISCALITE'],
  },
  {
    axeId: 'fin-5',
    titre: '+250 € net et CSG à assiette élargie',
    resume:
      'La hausse de 250 € net mensuels jusqu’à 4 500 € brut est financée par une bascule progressive de cotisations vers une CSG élargie. L’estimation externe du transfert privé ne vaut pas chiffrage officiel du coût total ni de la recette CSG.',
    badgeChiffre: '+250 € net/mois',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'INSEE_SALAIRES_PRIVE_2024', 'IPP_FISCALITE'],
  },
  {
    axeId: 'fin-6',
    titre: 'Fiscalité des très hauts patrimoines',
    resume:
      'Une réforme des très hauts patrimoines doit rapporter une part des 5 Md€ affichés, en préservant les actifs industriels et productifs. Les seuils, taux, exonérations et mécanismes anti-abus ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'CPO_2026', 'INSEE_SUCCESSIONS', 'KLEVEN_2020'],
    impactsFond: [
      {
        dimensionId: 'fin-d3',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La recette peut être érodée par la mobilité du capital et l’optimisation, même si le ciblage des très hauts patrimoines et la préservation des actifs productifs en limitent les effets.',
        attenuePar:
          'La préservation explicite des actifs industriels et productifs vise à éviter que la taxation détruise les capacités de production.',
        theses: {
          theseFavorable:
            'Une contribution concentrée au sommet de la distribution peut financer des dépenses collectives avec une incidence progressive.',
          risqueOuCritique:
            'Les réponses de localisation, de donation et de structure juridique peuvent réduire fortement l’assiette et le rendement net.',
        },
        refs: ['KLEVEN_2020', 'FRANCE_STRATEGIE_2023', 'CPO_2026'],
      },
    ],
  },
  {
    axeId: 'fin-7',
    titre: 'Héritages de plusieurs millions d’euros',
    resume:
      'Les héritages de plusieurs millions d’euros doivent contribuer aux 5 Md€ de recettes affichées, avec préservation des actifs industriels et productifs. Le barème, les abattements et le traitement des donations ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'INSEE_SUCCESSIONS', 'COUR_COMPTES_DUTREIL_2026'],
  },
  {
    axeId: 'fin-8',
    titre: 'TICPE flottante, sans réforme de TVA publiée',
    resume:
      'La fiscalité indirecte est abordée par une TICPE flottante et temporaire sur les carburants, sans réforme générale de la TVA publiée. Le niveau de taxe, sa durée et les compensations pour les ménages ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_CARBURANTS', 'POLONY_VIDEO_REVENU', 'TAXE_CARBONE_SUEDE_GJ'],
    impactsFond: [
      {
        dimensionId: 'fin-d4',
        amplitude: -0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une baisse ou un gel de la fiscalité peut protéger le pouvoir d’achat mais réduire les recettes et le signal environnemental ; le caractère temporaire limite sans supprimer ce risque.',
        attenuePar:
          'Le dispositif est présenté comme flottant et temporaire, avec réaugmentation possible et accompagnement par les alternatives de transport.',
        theses: {
              theseFavorable: 'La TICPE flottante protège temporairement le pouvoir d’achat.',
              risqueOuCritique: 'Elle réduit les recettes et le signal environnemental.',
            },
        refs: ['TAXE_CARBONE_SUEDE_GJ', 'BENZARTI_CARLONI_2019'],
      },
    ],
  },
  {
    axeId: 'fin-9',
    titre: 'Lutte contre la fraude et l’optimisation abusive',
    resume:
      'Le discours place la lutte contre la fraude et les abus de l’optimisation fiscale parmi les conditions de la justice fiscale. Aucun objectif de recettes, moyen de contrôle ou mécanisme n’est publié.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_DISCOURS'],
  },
  {
    axeId: 'fin-10',
    mesuresModele: ['polony-niches'],
    titre: '30 Md€ d’économies sur les niches fiscales',
    resume:
      'Les dispositifs inefficaces doivent être supprimés et les autres recentrés sur leur utilité économique et sociale, pour un montant affiché de 30 Md€. La liste des niches, le calendrier et les effets redistributifs ne sont pas publiés.',
    badgeChiffre: '30 Md€ de niches',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-finance',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'CPO_2026', 'COUR_COMPTES'],
    impactsFond: [
      {
        dimensionId: 'fin-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La revue des niches inefficientes peut améliorer la qualité de la dépense fiscale, mais le montant et les gagnants ou perdants dépendent de la liste effectivement arrêtée.',
        refs: ['CPO_2026', 'COUR_COMPTES', 'EYRAUD_WEBER_2013'],
      },
    ],
  },
  {
    axeId: 'fin-11',
    titre: 'Autonomie fiscale locale et compensation outre-mer',
    resume: 'Davantage d’autonomie fiscale locale et compensations outre-mer : octroi de mer protecteur maintenu mais supprimé sur les produits sans équivalent local, communes compensées, conversion en dotation de la dette sociale calédonienne à l’étude. Dotations, taux et péréquation ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_CORSE', 'RAPPORT_WOERTH_2024'],
    impactsFond: [
      {
        dimensionId: 'fin-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une autonomie accompagnée de compensations peut améliorer la responsabilité locale, mais des ressources inégales peuvent creuser les écarts entre territoires.',
        refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'fin-12',
    titre: 'Dette détenue à l’étranger et dialogue avec la BCE',
    resume:
      'La vidéo dénonce la part étrangère de la dette et demande à la Banque de France de porter une vision française à la BCE, dans le respect des traités. Aucun financement monétaire direct ni sortie de l’euro n’est proposé.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MONNAIE', 'BDF_DETENTION', 'AFT_2026', 'BCE_PSPP'],
    impactsFond: [
      {
        dimensionId: 'fin-d3',
        amplitude: -0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une pression politique sur la BCE ou une gestion nationale de la dette peut accroître le risque de spreads, même si le respect affiché des traités exclut un financement monétaire direct.',
        attenuePar:
          'La candidate revendique le maintien dans l’euro et le respect des traités, sans proposer de sortie ni de financement direct par la BCE.',
        theses: {
          theseFavorable:
            'Une meilleure anticipation de la détention et de la durée de la dette peut réduire certaines vulnérabilités de refinancement.',
          risqueOuCritique:
            'Des inflexions perçues comme une remise en cause de l’indépendance monétaire peuvent augmenter les primes de risque et le coût de la dette.',
        },
        refs: ['BCE_PSPP', 'LAUBACH_2009', 'BORGY_SPREADS'],
      },
    ],
  },
  {
    axeId: 'fin-13',
    titre: 'Non précisé à ce stade',
    resume: 'Aucune position sur le Pacte de stabilité ou un emprunt commun européen trouvée au 23/12/2026 ; la demande sur les droits de douane est traitée dans la catégorie Économie.',
    niveauPrecision: 'non-precise',
    natureAbsence: 'non-publie',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'non-applicable',
    capaciteExecution: 'non-applicable',
    refs: ['POLONY_MESURES'],
  },
  {
    axeId: 'fin-14',
    titre: 'Lois de programmation et refus du verrou constitutionnel',
    resume:
      'Les lois de programmation doivent structurer l’industrie, la formation, l’école et le handicap, tandis que la règle d’or constitutionnelle est refusée. Les trajectoires annuelles et les clauses de révision ne sont pas publiées.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'POLONY_HANDICAP', 'POLONY_ENTRETIEN'],
  },
  {
    axeId: 'fin-15',
    titre: 'EDF public, participations et nationalisations ciblées',
    resume:
      'La vidéo demande de faire d’EDF un véritable monopole d’État et envisage des participations, nationalisations temporaires ou préemptions d’actifs stratégiques. Le coût, le financement et le calendrier de ces opérations ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_MESURES', 'RTE_2050'],
  },
]
