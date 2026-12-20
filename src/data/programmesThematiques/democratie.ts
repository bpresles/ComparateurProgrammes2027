import type { DonneesCategorieProgramme } from '../../model/programmesTypes'
import {
  MESURES_POLONY_DEMOCRATIE,
  REFERENTIEL_POLONY_DEMOCRATIE,
} from './polony/democratie'

/** Données sourcées des 7 candidats pour la catégorie Démocratie (15 axes + 6 critères Commission de Venise/CC). */
export const DONNEES_DEMOCRATIE: DonneesCategorieProgramme = {
  categorieId: 'democratie',
  mesuresParCandidat: {
    glucksmann: [
      {
        axeId: 'dem-1',
        titre: 'Rééquilibrage de la Ve République sans Constituante',
        resume:
          'Réforme institutionnelle réduisant la verticalité présidentielle et inscrivant la République écologique à l’article 1er sans convoquer de Constituante.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'dem-2',
        titre: 'Introduction de la proportionnelle aux élections législatives',
        resume:
          'Instauration d’un scrutin proportionnel afin de mieux représenter la diversité politique et favoriser la culture de coalition parlementaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEM-1'],
            justification:
              'Améliore la représentativité et la culture de coalition selon Lijphart (2012), bien que l’absence de mécanisme stabilisateur type motion de censure constructive soit à combler.',
            refs: ['LIJPHART_2012', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-3',
        titre: 'Renforcement des pouvoirs du Parlement et fin de la verticalité',
        resume:
          'Limitation stricte de l’usage de l’article 49.3 et restauration du rôle législatif et de contrôle de l’Assemblée nationale et du Sénat.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Encadrement direct du 49.3 et restauration des prérogatives législatives en cohérence avec les critères de la Commission de Venise.',
            refs: ['VENISE_CC', 'LIJPHART_2012'],
          },
        ],
      },
      {
        axeId: 'dem-4',
        titre: 'Participation citoyenne et conventions délibératives',
        resume:
          'Association régulière des citoyens et des territoires à l’élaboration des lois via des mécanismes délibératifs et référendaires assouplis.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'dem-5',
        titre: 'Renforcement du rôle des collectivités territoriales',
        resume:
          'Décentralisation de moyens pour la transition écologique et restauration de la confiance avec les élus locaux.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Va dans le sens d’un rééquilibrage État-collectivités recommandé par le rapport Woerth (2024), sans réforme fiscale locale chiffrée.',
            refs: ['RAPPORT_WOERTH_2024'],
          },
        ],
      },
      {
        axeId: 'dem-6',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré de fusion ou suppression d’agences de l’État.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'dem-7',
        titre: 'Inscription de la « République écologique » à l’article 1er',
        resume:
          'Révision constitutionnelle dès les 100 premiers jours pour faire de l’impératif écologique un principe constitutionnel fondamental.',
        badgeChiffre: 'Art. 1er Constitution',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS', 'GLUCK_WIKI'],
      },
      {
        axeId: 'dem-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de modification du non-cumul des mandats ou de révocabilité.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'dem-9',
        titre: 'Transparence accrue et encadrement du lobbying',
        resume:
          'Renforcement des moyens de contrôle des conflits d’intérêts et de transparence de la vie publique.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'dem-10',
        titre: 'Garantie absolue de l’indépendance de la justice et des contre-pouvoirs',
        resume:
          'Défense ferme de l’État de droit, de l’indépendance de la magistrature et des cours constitutionnelles contre les pressions politiques.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            justification:
              'Alignement plein sur la liste des critères de l’État de droit de la Commission de Venise (indépendance judiciaire et cours constitutionnelles) et réponse au déficit CEPEJ.',
            refs: ['VENISE_CC', 'CEPEJ_JUSTICE_2024'],
          },
        ],
      },
      {
        axeId: 'dem-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas d’abaissement de l’âge du droit de vote à 16 ans.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'dem-12',
        titre: 'Loi contre la concentration des médias et protection du pluralisme',
        resume:
          'Plafonnement renforcé de la concentration capitalistique des médias et protection juridique de l’indépendance des rédactions.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse directe aux risques liés à la concentration capitalistique des médias documentés par Julia Cagé (2020) et l’ARCOM.',
            refs: ['CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'dem-13',
        titre: 'Plan européen de lutte contre les ingérences étrangères',
        resume:
          'Régulation stricte des algorithmes des grandes plateformes (DSA) et sanctions contre les campagnes de désinformation et ingérences étrangères.',
        badgeChiffre: 'Bouclier anti-ingérences',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Mobilisation structurée du DSA et de la régulation algorithmique contre les ingérences informationnelles étrangères.',
            refs: ['CAGE_MEDIAS_2020', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-14',
        titre: 'Restauration du dialogue avec les syndicats et corps intermédiaires',
        resume:
          'Association systématique des partenaires sociaux, ONG et collectivités en amont des grandes réformes sociales et écologiques.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'dem-15',
        titre: 'Renforcement démocratique et capacité d’action de l’UE',
        resume:
          'Plaidoyer pour le vote à la majorité qualifiée en politique étrangère/fiscale et le renforcement des pouvoirs du Parlement européen.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Respect plein des traités européens et de la sécurité juridique UE, malgré la contrainte d’unanimité pour modifier les règles de vote.',
            refs: ['VENISE_CC'],
          },
        ],
      },
    ],
    lepen: [
      {
        axeId: 'dem-1',
        titre: 'Maintien de la Ve République avec primauté du référendum populaire',
        resume:
          'Attachement au présidentialisme gaullien et recours direct au peuple par référendum pour trancher les grandes réformes constitutionnelles.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'dem-2',
        titre: 'Proportionnelle intégrale (ou départementale) aux législatives',
        resume:
          'Instauration du scrutin proportionnel (avec prime majoritaire éventuelle) afin de refléter fidèlement le poids électoral de chaque courant.',
        badgeChiffre: 'Proportionnelle',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-1'],
            justification:
              'Corrige la distorsion majoritaire (Lijphart, 2012), avec une prime majoritaire éventuelle modérant la proportionnalité pure et sans suppression du 49.3.',
            theses: {
              theseFavorable:
                'Améliore la représentativité parlementaire des courants politiques et le sentiment de prise en compte des électeurs.',
              risqueOuCritique:
                'Sans culture de coalition ni réforme du 49.3, l’équilibre entre représentativité et gouvernabilité dépend du seuil de la prime majoritaire (P-DEM-1).',
            },
            refs: ['LIJPHART_2012'],
          },
        ],
      },
      {
        axeId: 'dem-3',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne prévoit pas la suppression formelle de l’article 49.3.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'dem-4',
        titre: 'Référendums fréquents (immigration, règle d’or) et RIC encadré',
        resume:
          'Élargissement du champ référendaire (article 11) pour soumettre l’immigration et la règle d’or au vote direct, et ouverture au RIC.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_THEME_2026', 'RN_CONTRE_BUDGET'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-2'],
            justification:
              'L’usage de l’article 11 pour réviser la Constitution contourne la procédure de l’article 89, fragilisant les garanties de contrôle constitutionnel.',
            theses: {
              theseFavorable:
                'La démocratie semi-directe rapproche les choix institutionnels et budgétaires des préférences de l’électeur médian (Feld & Matsusaka, 2003).',
              risqueOuCritique:
                'Selon la Commission de Venise (P-DEM-2), le référendum plébiscitaire exécutif contournant l’art. 89 et sans délibération pluraliste longue affaiblit les garde-fous de l’État de droit.',
            },
            refs: ['FELD_MATSUSAKA_2003', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-5',
        titre: 'Recentralisation régalienne et effort financier demandé aux collectivités',
        resume:
          'Préférence pour la commune et le département face aux grandes régions, assortie de 18,4 Md€ d’économies demandées au secteur local.',
        badgeChiffre: '−18,4 Md€ local',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_CONTRE_BUDGET'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEM-4'],
            justification:
              'Les −18,4 Md€ demandés aux collectivités sans restitution d’autonomie fiscale compriment directement l’investissement public local (~70 % de l’investissement civil) selon le rapport Woerth et la Cour des comptes.',
            refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-6',
        titre: 'Suppression des agences publiques redondantes et des ARS',
        resume:
          'Plan de suppression d’opérateurs d’État, d’autorités administratives et des Agences régionales de santé pour simplifier l’action publique.',
        badgeChiffre: '−22 Md€ État/agences',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_CONTRE_BUDGET', 'RN_THEME_2026'],
      },
      {
        axeId: 'dem-7',
        titre: 'Inscription par référendum d’une règle d’or et de la priorité nationale',
        resume:
          'Double révision constitutionnelle visant une règle d’or budgétaire contraignante et l’inscription de la priorité nationale dans la Constitution.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_CONTRE_BUDGET', 'RN_THEME_2026', 'VENISE_CC'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEM-3'],
            justification:
              'Entre en contradiction directe avec les engagements constitutionnels d’égalité et le droit européen/CEDH relevés par la Commission de Venise.',
            refs: ['VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-8',
        titre: 'Réduction du nombre de parlementaires et encadrement des élus',
        resume:
          'Orientation vers une baisse des effectifs parlementaires et des coûts de fonctionnement des assemblées.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'dem-9',
        titre: 'Encadrement strict des cabinets de conseil privés',
        resume:
          'Réduction drastique du recours de l’État aux cabinets de conseil privés au profit des corps d’inspection et services internes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_CONTRE_BUDGET'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Répond aux critiques de la Cour des comptes et du Sénat sur l’externalisation coûteuse des missions publiques de conseil.',
            refs: ['COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-10',
        titre: 'Hausse des moyens de la justice et primauté de la Constitution française',
        resume:
          'Renforcement des moyens judiciaires et pénitentiaires (dans les +11 Md€ régaliens) et affirmation de la supériorité de la Constitution sur les normes UE.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_PROG', 'VENISE_CC'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La hausse des moyens judiciaires répond au sous-dimensionnement mesuré par la CEPEJ (juges et délais), mais reste liée au conflit de normes avec l’UE.',
            refs: ['CEPEJ_JUSTICE_2024', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-11',
        titre: 'Maintien de la majorité électorale à 18 ans et refus du vote des étrangers',
        resume:
          'Conditionnement strict du droit de vote à la citoyenneté française pour tous les scrutins nationaux et locaux.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'dem-12',
        titre: 'Privatisation de l’audiovisuel public et suppression de la redevance',
        resume:
          'Cession des chaînes et radios publiques au secteur privé afin d’alléger la dépense publique et supprimer le financement public de l’audiovisuel.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'ARCOM_CULTURE'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-1'],
            justification:
              'La privatisation de l’audiovisuel public affaiblit les garanties de pluralisme face à la concentration des groupes privés et accentue la polarisation (Cagé, 2020 ; ARCOM).',
            refs: ['CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'dem-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan spécifique dédié à la lutte contre les ingérences informationnelles étrangères.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'dem-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne propose pas de réforme institutionnelle dédiée au CESE ou aux corps intermédiaires.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'dem-15',
        titre: 'Europe des nations souveraines et remise en cause de la primauté UE',
        resume:
          'Opposition à toute extension de la majorité qualifiée, renégociation de la contribution financière et primauté affirmée du droit national.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RN_CONTRE_BUDGET', 'RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEM-3'],
            justification:
              'La remise en cause unilatérale de la primauté du droit de l’UE expose à des procédures d’infraction et gels de fonds européens selon la Commission de Venise.',
            refs: ['VENISE_CC'],
          },
        ],
      },
    ],
    lisnard: [
      {
        axeId: 'dem-1',
        titre: 'Refondation de l’État dans le cadre de la Ve République',
        resume:
          'Recentrer l’État sur ses fonctions régaliennes et alléger massivement son périmètre administratif sans changement de régime.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'dem-2',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne propose pas de passage au scrutin proportionnel intégral.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'dem-3',
        titre: 'Évaluation contraignante des lois et limitation de l’inflation normative',
        resume:
          'Application de la règle « 1 norme créée, 2 supprimées » et études d’impact contraignantes avant tout vote parlementaire.',
        badgeChiffre: '1 créée / 2 supprimées',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Études d’impact contraignantes améliorant la qualité législative et la prévisibilité du droit (critères de la Commission de Venise).',
            refs: ['VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-4',
        titre: 'Pacte civique et recours au référendum sur les grandes réformes',
        resume:
          'Implication des citoyens dans la responsabilité publique via la consultation référendaire sur les sujets institutionnels et budgétaires.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'dem-5',
        titre: '« Décentralisation radicale » et autonomie fiscale des collectivités',
        resume:
          'Transfert massif de compétences et de ressources fiscales propres de l’État central vers les communes, départements et régions (subsidiarité réelle).',
        badgeChiffre: 'Décentralisation radicale',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG', 'LISN_SIMUL'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: 2,
            horizon: 'long-terme',
            niveauPreuve: 'consensus-empirique',
            justification:
              'Répond directement au diagnostic d’hyper-centralisation fiscale du rapport Woerth (2024) et de la Cour des comptes via autonomie fiscale et clarification des compétences.',
            refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-6',
        titre: 'Fusion/suppression d’agences publiques et −300 000 postes',
        resume:
          'Mise en œuvre du Livre noir de la bureaucratie : suppression des agences redondantes (dont ARS) et baisse de 300 000 postes administratifs (−73 Md€/an).',
        badgeChiffre: '−300 000 postes / −73 Md€',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_ECOLE_BUREAUCRATIE', 'LISN_SIMUL'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'La rationalisation des doublons administratifs rejoint le rapport Woerth, mais −300 000 postes et la suppression des agences de contrôle (ARS) comportent un risque de perte d’expertise technique.',
            theses: {
              theseFavorable:
                'Supprime les doublons État-collectivités et libère des ressources tout en clarifiant les responsabilités d’élus (rapport Woerth, 2024).',
              risqueOuCritique:
                'Des suppressions massives et rapides d’agences indépendantes (dont sanitaires) peuvent dégrader les capacités d’expertise, de contrôle et de veille (Cour des comptes).',
            },
            refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-7',
        titre: 'Règle d’or budgétaire et principe de responsabilité constitutionnels',
        resume:
          'Inscription dans la Constitution de l’interdiction du déficit public et remplacement du principe de précaution par le principe de responsabilité.',
        badgeChiffre: 'Règle d’or Constitution',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG', 'LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-4'],
            justification:
              'Constitutionnaliser l’interdiction stricte du déficit réduit les marges démocratiques face aux chocs, à l’instar du frein à la dette allemand révisé en 2025.',
            theses: {
              theseFavorable:
                'Ancre la soutenabilité intergénérationnelle des finances publiques et la responsabilité devant le Parlement.',
              risqueOuCritique:
                'L’expérience allemande (P-DEM-4) montre qu’une règle constitutionnelle rigide bride l’investissement public face aux crises et conduit à des contournements ou révisions d’urgence.',
            },
            refs: ['VENISE_CC', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure chiffrée de révocabilité ou de modification du cumul des mandats.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'dem-9',
        titre: 'Transparence de la dépense publique et fin des cabinets externes',
        resume:
          'Publication ouverte des coûts administratifs et réduction drastique du recours de l’État aux cabinets de conseil privés.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Améliore la transparence budgétaire et limite le recours aux prestataires privés de conseil (Cour des comptes).',
            refs: ['COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-10',
        titre: 'Renforcement des moyens de la justice (+12 Md€ régalien)',
        resume:
          'Hausse des budgets de la justice et de la sécurité incluse dans l’enveloppe régalienne de +12 Md€/an afin de raccourcir les délais judiciaires.',
        badgeChiffre: 'Part des +12 Md€ régalien',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Moyens budgétaires conséquents ciblant le déficit de magistrats et les délais de jugement pointés par la CEPEJ.',
            refs: ['CEPEJ_JUSTICE_2024', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne prévoit pas d’abaissement du droit de vote à 16 ans.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'dem-12',
        titre: 'Retrait de l’État des médias via privatisation de l’audiovisuel public',
        resume:
          'Privatisation de chaînes publiques (ex. France 2) pour garantir la concurrence privée et réduire la dépense publique.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-1'],
            justification:
              'La cession de chaînes publiques accentue le poids de groupes privés concentrés et fragilise le pluralisme informationnel (Cagé, 2020 ; ARCOM).',
            refs: ['CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'dem-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan législatif dédié aux ingérences numériques étrangères.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'dem-14',
        titre: 'Dialogue direct avec les élus locaux et entreprises',
        resume:
          'Suppression des commissions administratives consultatives jugées bloquantes au profit de décisions prises par les élus responsables.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'dem-15',
        titre: 'Verrous constitutionnels pour la primauté du droit national',
        resume:
          'Réaffirmation de la primauté de la Constitution et du droit national face aux normes supranationales lorsque l’intérêt fondamental est en jeu.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'contrainte-majeure',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEM-3'],
            justification:
              'La primauté unilatérale sur le droit de l’Union européenne expose à des contentieux juridictionnels et des sanctions financières UE (Commission de Venise).',
            refs: ['VENISE_CC'],
          },
        ],
      },
    ],
    melenchon: [
      {
        axeId: 'dem-1',
        titre: 'Convocation d’une Assemblée constituante pour une VIe République',
        resume:
          'Élection au scrutin proportionnel d’une Assemblée constituante chargée d’abroger le présidentialisme de la Ve République et de soumettre la nouvelle Constitution par référendum.',
        badgeChiffre: 'VIe République (Constituante)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-1'],
            justification:
              'Basculer vers un régime parlementaire corrigerait la verticalité présidentielle (Lijphart, 2012), au prix d’une période constituante politiquement incertaine.',
            theses: {
              theseFavorable:
                'Les démocraties parlementaires consensuelles produisent une meilleure représentation et davantage de satisfaction démocratique (Lijphart, 2012).',
              risqueOuCritique:
                'Une Assemblée constituante suivie d’une proportionnelle intégrale sans mécanisme de censure constructive peut générer une instabilité gouvernementale prolongée (P-DEM-1).',
            },
            refs: ['LIJPHART_2012', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-2',
        titre: 'Scrutin proportionnel intégral à toutes les élections',
        resume:
          'Généralisation de la représentation proportionnelle aux élections législatives, européennes et locales.',
        badgeChiffre: 'Proportionnelle intégrale',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEM-1'],
            justification:
              'Maximise la représentativité parlementaire (Lijphart, 2012), bien que l’absence de seuil explicite ou de motion constructive expose au morcellement.',
            refs: ['LIJPHART_2012'],
          },
        ],
      },
      {
        axeId: 'dem-3',
        titre: 'Suppression de l’article 49.3 et régime parlementaire renforcé',
        resume:
          'Abrogation immédiate du 49.3, des ordonnances de l’art. 38 et du vote bloqué au profit du contrôle et de la prééminence du Parlement sur l’exécutif.',
        badgeChiffre: 'Abrogation 49.3',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Répond directement aux réserves formulées par la Commission de Venise sur le contournement du Parlement par l’article 49.3 et les ordonnances.',
            refs: ['VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-4',
        titre: 'Instauration du Référendum d’initiative citoyenne (RIC)',
        resume:
          'Création du RIC en toutes matières (législative, abrogatoire, constituante et révocatoire) déclenchable par seuil de signatures citoyennes.',
        badgeChiffre: 'RIC 4 volets',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-2'],
            justification:
              'Élargit la participation citoyenne directe (Feld & Matsusaka, 2003), mais le volet révocatoire/constituant sans cadre fédéral ni garde-fous lents expose à la polarisation.',
            theses: {
              theseFavorable:
                'La démocratie semi-directe rapproche les décisions des préférences citoyennes et renforce la redevabilité entre deux élections (Feld & Matsusaka, 2003).',
              risqueOuCritique:
                'L’extension au RIC révocatoire et constituant sans les délais de délibération et contre-pouvoirs suisses (P-DEM-2) peut fragiliser les droits des minorités et la stabilité (Commission de Venise).',
            },
            refs: ['FELD_MATSUSAKA_2003', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-5',
        titre: 'Création d’écorégions à autonomie fiscale, péréquation et moyens des communes',
        resume:
          'Remplacement des régions actuelles par des écorégions (bassins versants, façades, massifs, histoire/langues) dotées de compétences renforcées, droit à réglementation (sous clause de non-régression), expérimentation et autonomie fiscale couplée à une péréquation solidaire ; moyens rétablis pour les communes, autonomie Corse, statuts Outre-mer et processus d’indépendance en Kanaky-Nouvelle-Calédonie.',
        badgeChiffre: 'Écorégions & autonomie fiscale',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'L’autonomie fiscale des écorégions couplée à une péréquation solidaire et au soutien communal répond directement au rapport Woerth (2024), malgré la complexité institutionnelle et constitutionnelle du redécoupage régional.',
            refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-6',
        titre: 'Services publics à moins de 15 min et création de 150 000 postes',
        resume:
          'Fin de la RGPP : dotation de chaque territoire d’un accueil physique des services publics à 15 minutes maximum (voiture ou transports en commun), réouverture des guichets ruraux et quartiers populaires et création de 150 000 postes.',
        badgeChiffre: '+150 000 postes / < 15 min',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_S1', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse chiffrée au sentiment d’éloignement des services publics en zones rurales et périurbaines (Cour des comptes).',
            refs: ['COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-7',
        titre: 'Règle verte et droits sociaux nouveaux dans la Constitution',
        resume:
          'Inscription constitutionnelle de la règle verte, de la gratuité des biens communs vitaux et du droit à l’interruption volontaire de grossesse consolidé.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'dem-8',
        titre: 'Référendum révocatoire et non-cumul strict des mandats',
        resume:
          'Possibilité de révoquer un élu en cours de mandat par pétition et vote citoyen, interdiction totale du cumul et limitation des mandats dans le temps.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'dem-9',
        titre: 'Interdiction des cabinets de conseil et renforcement HATVP',
        resume:
          'Fin du recours aux cabinets de conseil privés dans l’État, transparence patrimoniale totale des élus et création d’un pôle anticorruption renforcé.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Renforcement combiné du contrôle HATVP, des moyens anticorruption et arrêt de l’externalisation aux cabinets de conseil (Cour des comptes).',
            refs: ['COUR_COMPTES', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-10',
        titre: 'Indépendance du parquet, moyens justice et organisme indépendant IGPN/IGGN',
        resume:
          'Indépendance du parquet vis-à-vis de l’exécutif (CSM), fin des nominations politiques au Conseil constitutionnel, investissements massifs dans les tribunaux et l’accès au droit, remplacement de l’IGPN/IGGN par un organisme indépendant sous Défenseur des droits, police de proximité, dissolution de la BRAV-M et interdiction LBD/grenades de désencerclement.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'CEPEJ_JUSTICE_2024'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            justification:
              'Répond directement aux recommandations constantes de la Commission de Venise (indépendance du parquet, Conseil constitutionnel) et de la CEPEJ sur les moyens des tribunaux et le contrôle indépendant des forces de sécurité.',
            refs: ['VENISE_CC', 'CEPEJ_JUSTICE_2024'],
          },
        ],
      },
      {
        axeId: 'dem-11',
        titre: 'Droit de vote à 16 ans, reconnaissance du vote blanc et locaux étrangers',
        resume:
          'Abaissement de la majorité électorale à 16 ans, comptabilisation du vote blanc dans les suffrages exprimés et droit de vote des résidents étrangers aux élections locales.',
        badgeChiffre: 'Vote 16 ans + vote blanc',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
      {
        axeId: 'dem-12',
        titre: 'Loi anticoncentration des médias et industries culturelles',
        resume:
          'Loi de déconcentration de la propriété des médias et industries culturelles, interdiction de détention par des groupes dépendants de la commande publique et droit d’agrément des rédactions.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Loi structurelle contre les conflits d’intérêts entre commande publique et propriété médiatique, cohérente avec Julia Cagé (2020).',
            refs: ['CAGE_MEDIAS_2020'],
          },
        ],
      },
      {
        axeId: 'dem-13',
        titre: 'Régulation des plateformes Big Tech contre les ingérences et libertés numériques',
        resume:
          'Régulation des plateformes numériques américaines et chinoises contre les ingérences étrangères (notamment russes et israéliennes) et manipulations d’opinion, loi sur les libertés numériques, sortie des dépendances logicielles et moratoire sur les centres de données non-souverains.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Dispositif concret ciblant les ingérences informationnelles étrangères par la régulation des grandes plateformes numériques, l’encadrement strict des lobbies et la souveraineté numérique (Cagé, 2020 ; Commission de Venise).',
            refs: ['CAGE_MEDIAS_2020', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-14',
        titre: 'Conférence sociale annuelle et pouvoir accru des syndicats',
        resume:
          'Rétablissement du CESE citoyen et renforcement des droits syndicaux et comités d’entreprise dans les choix économiques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'dem-15',
        titre: 'Révision des traités UE, budget à 2 % du PIB et dérogations sous État de droit',
        resume:
          'Coalitions pour réviser les traités (Parlement européen renforcé, fin unanimité fiscale, budget UE à 2 % du PIB en 2035) ; refus du pacte budgétaire et de la concurrence sur les services publics via clauses de sauvegarde, négociations avec la Commission et décisions temporairement dérogatoires uniquement si nécessaire et dans le respect de l’État de droit.',
        badgeChiffre: 'Budget UE 2 % PIB (2035)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'contrainte-majeure',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-3'],
            justification:
              'L’accord atténue la désobéissance unilatérale (négociation des traités, clauses de sauvegarde, respect affiché de l’État de droit), mais maintient le recours à des dérogations temporaires source potentielle de contentieux UE.',
            theses: {
              theseFavorable:
                'Vise la démocratisation institutionnelle de l’UE (Parlement européen renforcé, fin de l’unanimité fiscale, budget à 2 % du PIB), privilégie les clauses de sauvegarde et négociations avec la Commission, et encadre toute dérogation temporaire par le respect de l’État de droit.',
              risqueOuCritique:
                'Le refus maintenu du pacte budgétaire et de règles de concurrence (monopole ferroviaire, énergie) avec recours possible à des dérogations temporaires expose toujours à des procédures d’infraction CJUE et gels de fonds européens (Commission de Venise).',
            },
            refs: ['VENISE_CC'],
          },
        ],
      },
    ],
    philippe: [
      {
        axeId: 'dem-1',
        titre: 'Stabilité de la Ve République et autorité de l’exécutif',
        resume:
          'Attachement aux institutions de la Ve République, à la continuité de l’État et rejet des bouleversements constitutionnels de type VIe République.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'dem-2',
        titre: 'Maintien du scrutin majoritaire pour dégager des majorités claires',
        resume:
          'Préférence pour le mode de scrutin majoritaire assurant la gouvernabilité, sans bascule vers la proportionnelle intégrale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-1'],
            justification:
              'Privilégie la clarté majoritaire mais ne répond pas à la sous-représentation ni au blocage tripartite documenté depuis 2022.',
            theses: {
              theseFavorable:
                'Le scrutin majoritaire limite la fragmentation partisane et facilite l’identification d’une responsabilité gouvernementale.',
              risqueOuCritique:
                'Selon Lijphart (2012), le scrutin majoritaire face à une société pluraliste amplifie les distorsions de sièges et la défiance démocratique.',
            },
            refs: ['LIJPHART_2012'],
          },
        ],
      },
      {
        axeId: 'dem-3',
        titre: 'Culture du compromis parlementaire et contrôle budgétaire',
        resume:
          'Conservation des outils de rationalisation parlementaire (49.3 inclus) en cas de blocage tout en renforçant le suivi pluriannuel des comptes publics.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Maintient le 49.3 pour assurer l’adoption budgétaire en cas de blocage, sans lever les critiques de la Commission de Venise sur le contournement parlementaire.',
            theses: {
              theseFavorable:
                'Garantit la continuité de l’État et le vote des budgets dans un Parlement sans majorité absolue.',
              risqueOuCritique:
                'La Commission de Venise relève que l’usage répété du 49.3 affaiblit le contrôle parlementaire et la légitimité de la loi.',
            },
            refs: ['VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-4',
        titre: 'Référendum sur la règle d’or et refus du RIC constituant',
        resume:
          'Recours au référendum présidentiel (art. 11 ou 89) sur la règle d’or budgétaire et maintien du cadre du RIP, en écartant le RIC.',
        badgeChiffre: 'Référendum règle d’or',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'dem-5',
        titre: '« Décentralisation de rupture » et clarification des compétences',
        resume:
          'Transfert effectif de responsabilités complètes et d’autonomie financière aux élus locaux, supprimant les doublons entre État et collectivités.',
        badgeChiffre: 'Décentralisation de rupture',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Clarification des compétences (chef de file unique) et autonomie financière locale directement alignées sur le rapport Woerth (2024).',
            refs: ['RAPPORT_WOERTH_2024'],
          },
        ],
      },
      {
        axeId: 'dem-6',
        titre: 'Non-remplacement d’1 fonctionnaire sur 3 (−250 000 postes)',
        resume:
          'Réduction de 250 000 postes administratifs d’ici 2032 (−15 Md€/an) et simplification des agences pour recentrer l’État sur l’essentiel.',
        badgeChiffre: '−250 000 postes / −15 Md€',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_PROG', 'PHIL_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Vise la maîtrise budgétaire et la baisse des doublons administratifs, mais expose les services territoriaux d’État à des tensions d’exécution sans numérisation complète préalable.',
            theses: {
              theseFavorable:
                'Dégage des marges budgétaires durables (15 Md€/an) en s’appuyant sur la réorganisation et les départs naturels à la retraite (Woerth, 2024).',
              risqueOuCritique:
                'Selon la Cour des comptes, les non-remplacements uniformes risquent d’accentuer les tensions d’accessibilité dans les services publics territoriaux.',
            },
            refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-7',
        titre: 'Règle d’or budgétaire constitutionnelle adoptée par référendum',
        resume:
          'Inscription dans la Constitution d’une règle contraignante d’équilibre des finances publiques.',
        badgeChiffre: 'Règle d’or Constitution',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-4'],
            justification:
              'La constitutionnalisation d’une règle budgétaire rigide présente un risque pro-cyclique sur l’investissement public documenté en Allemagne (2009–2025).',
            theses: {
              theseFavorable:
                'Protège l’équilibre intergénérationnel des comptes en plaçant la trajectoire budgétaire au-dessus des cycles électoraux.',
              risqueOuCritique:
                'Le frein à l’endettement allemand (P-DEM-4) a comprimé les investissements d’infrastructure et contraint à une révision constitutionnelle d’urgence en 2025.',
            },
            refs: ['COUR_COMPTES', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée sur le cumul des mandats ou le statut des élus.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'dem-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de nouvelle loi spécifique sur la HATVP ou le lobbying.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'dem-10',
        titre: 'Renforcement des moyens régaliens de la justice (+3 Md€ régalien)',
        resume:
          'Respect de l’État de droit et augmentation des moyens matériels de la justice, sécurité et défense (+3 Md€/an).',
        badgeChiffre: 'Part des +3 Md€ régalien',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Moyens budgétaires dédiés répondant au déficit de magistrats (CEPEJ) dans le plein respect de l’État de droit (Commission de Venise).',
            refs: ['CEPEJ_JUSTICE_2024', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne propose pas d’abaissement de l’âge du droit de vote.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'dem-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de projet législatif chiffré sur la concentration des médias.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'dem-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de dispositif nouveau spécifique contre la désinformation.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'dem-14',
        titre: 'Dialogue social orienté vers les accords d’entreprise et de branche',
        resume:
          'Concertation avec les partenaires sociaux sur l’emploi, l’assurance chômage et les retraites tout en assumant la décision législative.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'dem-15',
        titre: 'Engagement européen pro-traités et crédibilité budgétaire',
        resume:
          'Respect des règles de la zone euro et coopération stratégique renforcée au sein des institutions de l’Union européenne.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEM-3'],
            justification:
              'Respect plein de la primauté du droit de l’Union européenne et des engagements CEDH préservant la sécurité juridique (Commission de Venise).',
            refs: ['VENISE_CC'],
          },
        ],
      },
    ],
    polony: MESURES_POLONY_DEMOCRATIE,
    retailleau: [
      {
        axeId: 'dem-1',
        titre: 'Restauration de l’autorité présidentielle et régalienne sous Ve Rép.',
        resume:
          'Défense de l’architecture de la Ve République tout en libérant le recours au référendum pour trancher les blocages institutionnels.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'dem-2',
        titre: 'Maintien du scrutin majoritaire garant de la stabilité',
        resume:
          'Attachement au scrutin majoritaire législatif et opposition à la proportionnelle intégrale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-1'],
            justification:
              'Privilégie la stabilité majoritaire sans corriger les biais de représentativité ni la polarisation parlementaire.',
            theses: {
              theseFavorable:
                'Le scrutin majoritaire favorise l’émergence de majorités gouvernementales cohérentes et responsables devant l’électeur.',
              risqueOuCritique:
                'Dans un paysage fragmenté, le scrutin majoritaire accentue les disproportions en sièges et le déficit de représentation (Lijphart, 2012).',
            },
            refs: ['LIJPHART_2012'],
          },
        ],
      },
      {
        axeId: 'dem-3',
        titre: 'Rééquilibrage des lois face aux agences et normes réglementaires',
        resume:
          'Reprise en main politique par le gouvernement et le Parlement face au pouvoir normatif des agences indépendantes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'dem-4',
        titre: 'Élargissement du champ du référendum (art. 11) dès le début',
        resume:
          'Révision constitutionnelle étendant l’article 11 à toutes les grandes questions législatives, sociétales et migratoires.',
        badgeChiffre: 'Élargissement art. 11',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-DEM-2'],
            justification:
              'L’extension référendaire sur les questions migratoires/sociétales accroît la démocratie directe mais expose au risque de contournement des garanties de droits fondamentaux.',
            theses: {
              theseFavorable:
                'Permet de débloquer par le vote populaire les sujets sociétaux ou régaliens bloqués au Parlement (Feld & Matsusaka, 2003).',
              risqueOuCritique:
                'La Commission de Venise (P-DEM-2) souligne que des référendums majoritaires touchant aux libertés fondamentales sans contrôle juridictionnel préalable fragilisent l’État de droit.',
            },
            refs: ['FELD_MATSUSAKA_2003', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-5',
        titre: '« Remettre la mairie au milieu du village » et libertés locales',
        resume:
          'Restauration du pouvoir d’agir des maires face aux normes centrales, parallèlement à une contribution de 10 Md€/an des collectivités aux économies.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026', 'RET_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-DEM-4'],
            justification:
              'Tension directe entre le soutien affiché aux maires et la ponction de 10 Md€/an sur les collectivités, qui pèse sur l’investissement public local (Woerth, 2024 ; Cour des comptes).',
            refs: ['RAPPORT_WOERTH_2024', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'dem-6',
        titre: 'Plan −400 000 postes et suppression d’agences (96 Md€ État)',
        resume:
          'Réduction de 96 Md€/an sur l’État et ses agences via −400 000 fonctionnaires non remplacés et automatisation par l’intelligence artificielle.',
        badgeChiffre: '−400 000 postes / −96 Md€',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_PROG', 'RET_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'dem-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Une réduction de 400 000 postes et −96 Md€ en un quinquennat dépasse largement les gains d’efficience documentés par la Cour des comptes et fragilise les services territoriaux.',
            refs: ['COUR_COMPTES', 'RAPPORT_WOERTH_2024'],
          },
        ],
      },
      {
        axeId: 'dem-7',
        titre: 'Inscription constitutionnelle du « droit à la sécurité »',
        resume:
          'Élévation du droit à la sécurité au rang de droit fondamental constitutionnel à égalité avec les autres libertés publiques.',
        badgeChiffre: 'Droit à la sécurité (Const.)',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'dem-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure nouvelle chiffrée sur le cumul des mandats.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'dem-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée nouvelle de la HATVP ou du lobbying.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'dem-10',
        titre: 'Renforcement pénal et régalien (+8 Md€/an) face aux jurisprudences',
        resume:
          'Hausse de 8 Md€/an pour la sécurité, la justice et la défense et encadrement constitutionnel de la hiérarchie des normes en matière migratoire.',
        badgeChiffre: 'Part des +8 Md€ régalien',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_PROG', 'RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Hausse budgétaire pour la justice répondant au manque de moyens CEPEJ, partiellement contrebalancée par la mise en cause du contrôle juridictionnel.',
            refs: ['CEPEJ_JUSTICE_2024', 'VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne propose pas de modification de l’âge du droit de vote ou du vote blanc.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'dem-12',
        titre: 'Rationalisation de l’audiovisuel public et liberté de la presse privée',
        resume:
          'Réduction du périmètre budgétaire de l’audiovisuel public et défense de la liberté éditoriale des médias privés.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-1'],
            justification:
              'La contraction budgétaire de l’audiovisuel public sans dispositif contre la concentration des médias privés fragilise le pluralisme éditorial (Cagé, 2020 ; ARCOM).',
            refs: ['CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'dem-13',
        titre: 'Protection de la souveraineté numérique et sécurité intérieure',
        resume:
          'Renforcement des moyens de renseignement et de protection contre les menaces hybrides et ingérences.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d4',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Renforce la protection opérationnelle contre les menaces hybrides et ingérences étrangères numériques.',
            refs: ['VENISE_CC'],
          },
        ],
      },
      {
        axeId: 'dem-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme institutionnelle du dialogue avec les syndicats ou le CESE.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'dem-15',
        titre: 'Primauté de la Constitution française en matière migratoire et sécurité',
        resume:
          'Clause de sauvegarde constitutionnelle pour faire prévaloir le droit national et les résultats des référendums sur les normes européennes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'revision-constitution',
        capaciteExecution: 'contrainte-majeure',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'dem-d2',
            amplitude: -1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-DEM-3'],
            justification:
              'La clause de sauvegarde nationale face aux arrêts européens/CEDH et la reprise en main des autorités indépendantes créent un risque de contentieux UE/CEDH selon la Commission de Venise.',
            refs: ['VENISE_CC'],
          },
        ],
      },
    ],
  },
  referentielParCandidat: {
    glucksmann: {
      criteres: [
        { critereId: 'dem-c1', score: 0.75, justification: 'Voie de révision constitutionnelle (art. 89) clairement identifiée pour l’article 1er et le 49.3.', refs: ['GLUCK_LIVRETS', 'VENISE_CC'] },
        { critereId: 'dem-c2', score: 0.75, justification: 'Rééquilibrage vers le Parlement et limitation du 49.3, sans modalité chiffrée détaillée du nouveau scrutin.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'dem-c3', score: 0.75, justification: 'Introduction de la proportionnelle et conventions citoyennes, sans détail sur le RIC ou le vote blanc.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'dem-c4', score: 0.5, justification: 'Soutien aux collectivités pour la transition mais pas de réforme fiscale ou statutaire territoriale chiffrée.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'dem-c5', score: 0.75, justification: 'Loi anticoncentration des médias, indépendance de la justice et transparence publique documentées.', refs: ['GLUCK_LIVRETS', 'VENISE_CC'] },
        { critereId: 'dem-c6', score: 1.0, justification: 'Conformité totale à l’État de droit (Commission de Venise) et plan précis contre les ingérences étrangères et la désinformation.', refs: ['GLUCK_LIVRETS', 'VENISE_CC'] },
      ],
    },
    lepen: {
      criteres: [
        { critereId: 'dem-c1', score: 0.25, justification: 'Recours envisagé à l’article 11 pour réviser la Constitution (priorité nationale, règle d’or), contesté par le Conseil constitutionnel.', refs: ['RN_THEME_2026', 'VENISE_CC'] },
        { critereId: 'dem-c2', score: 0.5, justification: 'Proportionnelle législative précise, mais absence de position sur le 49.3 ou les droits de l’opposition.', refs: ['RN_THEME_2026'] },
        { critereId: 'dem-c3', score: 0.75, justification: 'Dispositif affirmé sur la proportionnelle, l’élargissement des référendums et l’ouverture au RIC.', refs: ['RN_THEME_2026'] },
        { critereId: 'dem-c4', score: 0.5, justification: 'Suppression d’agences/ARS et mise à contribution locale (−18,4 Md€), mais sans clarification fiscale autonome pour les communes.', refs: ['RN_CONTRE_BUDGET'] },
        { critereId: 'dem-c5', score: 0.5, justification: 'Encadrement des cabinets de conseil et hausse moyens justice, mais privatisation audiovisuelle sans garde-fou pluralisme ARCOM.', refs: ['RN_CONTRE_BUDGET', 'ARCOM_CULTURE'] },
        { critereId: 'dem-c6', score: 0.25, justification: 'Tensions juridiques majeures documentées (Commission de Venise / traités UE) sur la priorité nationale et la primauté unilatérale.', refs: ['RN_THEME_2026', 'VENISE_CC'] },
      ],
    },
    lisnard: {
      criteres: [
        { critereId: 'dem-c1', score: 0.75, justification: 'Distinction claire entre réformes législatives (bureaucratie, audiovisuel) et révision constitutionnelle (règle d’or, primauté).', refs: ['LISN_PROG', 'VENISE_CC'] },
        { critereId: 'dem-c2', score: 0.5, justification: 'Études d’impact contraignantes et règle 1/2 pour améliorer la qualité de la loi, sans réforme du 49.3.', refs: ['LISN_ECOLE_BUREAUCRATIE'] },
        { critereId: 'dem-c3', score: 0.25, justification: 'Recours au référendum évoqué de manière générale sans réforme du scrutin ni du RIP/RIC.', refs: ['LISN_PROG'] },
        { critereId: 'dem-c4', score: 0.75, justification: 'Projet central et cohérent de décentralisation radicale avec autonomie fiscale locale (+7 Md€).', refs: ['LISN_PROG', 'LISN_SIMUL'] },
        { critereId: 'dem-c5', score: 0.5, justification: 'Réduction de l’administration et +12 Md€ régaliens/justice, mais privatisation médias sans garde-fou pluralisme détaillé.', refs: ['LISN_PROG'] },
        { critereId: 'dem-c6', score: 0.5, justification: 'Sécurité juridique interne visée via la baisse des normes, mais tension potentielle avec les traités européens.', refs: ['LISN_PROG', 'VENISE_CC'] },
      ],
    },
    melenchon: {
      criteres: [
        { critereId: 'dem-c1', score: 0.75, justification: 'Procédure constituante explicitée (élection proportionnelle puis référendum), mais soumise à un blocage possible du Congrès sous la Ve.', refs: ['LFI_AEC_2027', 'VENISE_CC'] },
        { critereId: 'dem-c2', score: 0.75, justification: 'Suppression du 49.3 et des ordonnances et régime parlementaire fort, renvoyant les détails à la Constituante.', refs: ['LFI_AEC_2027'] },
        { critereId: 'dem-c3', score: 1.0, justification: 'Dispositif complet et précis réaffirmé par l’accord de coalition : proportionnelle, RIC révocatoire, vote à 16 ans et vote blanc.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'] },
        { critereId: 'dem-c4', score: 0.75, justification: 'Big bang des écorégions dotées de droit à réglementation, autonomie fiscale et péréquation solidaire, couplé au soutien aux communes et aux guichets à 15 min.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'RAPPORT_WOERTH_2024'] },
        { critereId: 'dem-c5', score: 0.75, justification: 'Indépendance du parquet au CSM, organisme indépendant remplaçant IGPN/IGGN sous Défenseur des droits, Conseil constitutionnel, HATVP, loi déconcentration médias et révocabilité.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'VENISE_CC'] },
        { critereId: 'dem-c6', score: 0.5, justification: 'Consolidation des droits fondamentaux et régulation des Big Tech anti-ingérences, mais risques juridiques résiduels liés aux dérogations temporaires UE même encadrées par l’État de droit.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'VENISE_CC'] },
      ],
    },
    philippe: {
      criteres: [
        { critereId: 'dem-c1', score: 0.75, justification: 'Recours cohérent aux procédures existantes (référendum pour la règle d’or, loi organique pour les collectivités).', refs: ['PHIL_THEME_2026', 'VENISE_CC'] },
        { critereId: 'dem-c2', score: 0.5, justification: 'Stabilité parlementaire et suivi pluriannuel des comptes, sans modification des instruments de rationalisation (49.3).', refs: ['PHIL_THEME_2026'] },
        { critereId: 'dem-c3', score: 0.5, justification: 'Maintien du scrutin majoritaire et du RIP existant avec référendum sur la règle d’or, mais refus du RIC.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'dem-c4', score: 0.75, justification: 'Décentralisation de rupture annoncée pour clarifier les compétences locales, à chiffrer fiscalement.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'dem-c5', score: 0.25, justification: 'Moyens régaliens (+3 Md€), mais absence de propositions sur la probité, HATVP ou pluralisme des médias.', refs: ['PHIL_PROG'] },
        { critereId: 'dem-c6', score: 0.75, justification: 'Respect complet de l’État de droit constitutionnel et européen (Commission de Venise), sans plan anti-ingérences détaillé.', refs: ['PHIL_THEME_2026', 'VENISE_CC'] },
      ],
    },
    polony: REFERENTIEL_POLONY_DEMOCRATIE,
    retailleau: {
      criteres: [
        { critereId: 'dem-c1', score: 0.5, justification: 'Révisions constitutionnelles annoncées (art. 11, droit à la sécurité), mais voie d’adoption par l’art. 11 contestée juridiquement.', refs: ['RET_THEME_2026', 'VENISE_CC'] },
        { critereId: 'dem-c2', score: 0.5, justification: 'Reprise du contrôle politique sur les agences publiques et stabilité de la Ve, sans réforme des prérogatives parlementaires.', refs: ['RET_THEME_2026'] },
        { critereId: 'dem-c3', score: 0.5, justification: 'Extension large du référendum (art. 11) mais maintien du scrutin majoritaire sans évolution du RIP ou du vote blanc.', refs: ['RET_THEME_2026'] },
        { critereId: 'dem-c4', score: 0.5, justification: 'Libertés d’action des maires face aux normes, en tension avec la baisse de 10 Md€/an des dotations et dépenses locales.', refs: ['RET_THEME_2026', 'RET_LCP_SENAT'] },
        { critereId: 'dem-c5', score: 0.25, justification: 'Rationalisation de l’audiovisuel public et +8 Md€ régaliens, mais pas de mesure nouvelle sur la HATVP ou l’anticorruption.', refs: ['RET_PROG'] },
        { critereId: 'dem-c6', score: 0.5, justification: 'Protection contre les menaces intérieures, mais tensions signalées vis-à-vis de la hiérarchie des normes européennes (CEDH/UE).', refs: ['RET_THEME_2026', 'VENISE_CC'] },
      ],
    },
  },
}
