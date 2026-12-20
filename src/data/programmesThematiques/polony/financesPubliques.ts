import type { MesureThematique } from '../../../model/programmesTypes'
import { nonPublie } from './shared'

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
    refs: ['POLONY_MESURES', 'HCFP'],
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
    titre: '30 Md€ de niches et 5 Md€ de patrimoines, sans bouclage net',
    resume:
      'Les montants de 30 Md€ d’économies sur les niches fiscales et 5 Md€ de recettes sur les très hauts patrimoines et méga-héritages sont officiellement affichés. Leur périodicité, leur conversion en flux annuel et leurs interactions ne sont pas publiées.',
    badgeChiffre: '30 Md€ + 5 Md€ affichés',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'CPO_2026'],
  },
  {
    axeId: 'fin-4',
    titre: 'Déplacer les prélèvements du travail vers la richesse',
    resume:
      'La refonte doit réduire les prélèvements sur le travail et la production tout en faisant davantage contribuer les revenus du capital et les très hauts patrimoines. Les taux et l’assiette de la CSG ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'KLEVEN_2020', 'CAE', 'IPP_FISCALITE'],
    impactsFond: [
      {
        dimensionId: 'fin-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le déplacement vers la richesse peut rendre le système plus progressif, mais la mobilité des assiettes et l’incidence de la CSG rendent le bouclage incertain.',
        theses: {
          theseFavorable:
            'Mieux taxer les revenus du capital et alléger le travail peut améliorer à la fois l’équité et le coût du travail.',
          risqueOuCritique:
            'Les revenus mobiles peuvent être déplacés ou optimisés, et une CSG mal calibrée peut peser sur l’épargne ou l’activité.',
        },
        refs: ['KLEVEN_2020', 'CAE', 'IPP_FISCALITE'],
      },
    ],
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
    impactsFond: [
      {
        dimensionId: 'fin-d4',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le gain de net est identifiable pour les salariés concernés, mais la qualité fiscale dépend de la progressivité et du financement de la CSG non publiés.',
        refs: ['IPP_FISCALITE', 'INSEE_SALAIRES_PRIVE_2024', 'DOLLS_FUEST_PEICHL_2012'],
      },
    ],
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
          theseFavorable:
            'Amortir les hausses de carburant peut éviter un choc brutal sur les ménages contraints d’utiliser leur véhicule.',
          risqueOuCritique:
            'Une fiscalité trop basse ou durablement gelée réduit les recettes et retarde les investissements de sobriété et de report modal.',
        },
        refs: ['TAXE_CARBONE_SUEDE_GJ', 'BENZARTI_CARLONI_2019'],
      },
    ],
  },
  nonPublie(
    'fin-9',
    'Le renforcement de la DGCCRF et de la concurrence outre-mer ne documente pas un plan national chiffré de lutte contre la fraude fiscale et sociale.',
    ['POLONY_OUTRE_MER', 'POLONY_MESURES', 'COUR_COMPTES_FRAUDE_2025', 'DGFIP_CONTROLE_2025'],
  ),
  {
    axeId: 'fin-10',
    titre: '30 Md€ d’économies sur les niches fiscales',
    resume:
      'Les dispositifs inefficaces doivent être supprimés et les autres recentrés sur leur utilité économique et sociale, pour un montant affiché de 30 Md€. La liste des niches, le calendrier et les effets redistributifs ne sont pas publiés.',
    badgeChiffre: '30 Md€ de niches',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'CPO_2026', 'COUR_COMPTES'],
    impactsFond: [
      {
        dimensionId: 'fin-d4',
        amplitude: 1,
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
    resume:
      'Les collectivités doivent disposer de davantage d’autonomie fiscale et les Outre-mer de compensations adaptées à leurs contraintes. Les dotations, les taux et les mécanismes de péréquation ne sont pas chiffrés.',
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
    titre: 'Déficit sous 3 % et négociation européenne, sans emprunt commun publié',
    resume:
      'L’objectif de déficit sous 3 % en 2032 s’accompagne d’une volonté de négocier les règles et politiques européennes. Aucun emprunt commun, budget fédéral ou mutualisation nouvelle n’est publié dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_MONNAIE', 'POLONY_VIDEO_REVENU', 'HCFP', 'CE_DSM_2025'],
    impactsFond: [
      {
        dimensionId: 'fin-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une négociation européenne peut améliorer la coordination, mais l’absence de mécanisme commun chiffré limite la portée budgétaire de l’orientation.',
        refs: ['HCFP', 'CE_DSM_2025', 'EYRAUD_WEBER_2013'],
      },
    ],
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
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'POLONY_HANDICAP', 'POLONY_ENTRETIEN'],
    impactsFond: [
      {
        dimensionId: 'fin-d4',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La programmation pluriannuelle peut protéger l’investissement et rendre les priorités lisibles, sans garantie d’exécution sans enveloppes annuelles.',
        refs: ['EYRAUD_WEBER_2013', 'BLANCHARD_LEIGH_2013', 'SCHULDENBREMSE_2025'],
      },
    ],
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
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_MESURES', 'RTE_2050'],
  },
]
