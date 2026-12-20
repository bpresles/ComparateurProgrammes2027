import type { DonneesCategorieProgramme } from '../../model/programmesTypes'
import {
  MESURES_POLONY_CULTURE,
  REFERENTIEL_POLONY_CULTURE,
} from './polony/culture'

/** Données sourcées des 7 candidats pour la catégorie Culture (15 axes + 6 critères DEPS/Cour des comptes/ARCOM). */
export const DONNEES_CULTURE: DonneesCategorieProgramme = {
  categorieId: 'culture',
  mesuresParCandidat: {
    glucksmann: [
      {
        axeId: 'cul-1',
        titre: 'Loi de programmation pluriannuelle pour la culture',
        resume:
          'Défense d’une trajectoire budgétaire pluriannuelle sécurisant les crédits culturels dans le cadre du renforcement des services publics.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La loi de programmation pluriannuelle sécurise la visibilité des opérateurs, bien que l’absence d’enveloppe patrimoniale laisse ouvert le mur d’investissement (Cour des comptes, 2026).',
            refs: ['COUR_COMPTES_PATRIMOINE_2026', 'DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-2',
        titre: 'Maintien d’un ministère de la Culture de plein exercice',
        resume:
          'Préservation de l’autonomie administrative et politique du ministère de la Culture au service de l’exception culturelle.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'cul-3',
        titre: 'Soutien à la création indépendante et à l’exception culturelle',
        resume:
          'Défense des mécanismes publics de soutien à la création face aux logiques strictement marchandes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Maintien du soutien public à la création indépendante, sans mesure chiffrée sur les annexes 8/10.',
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme chiffrée du statut des intermittents ou des artistes-auteurs.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'cul-5',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré spécifique face au mur d’investissement patrimonial.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'cul-6',
        titre: 'Garantie d’un audiovisuel public fort et indépendant',
        resume:
          'Défense du service public audiovisuel comme pilier du pluralisme et de la démocratie face à la concentration des médias privés.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-1'],
            justification:
              'Sécurise le premier financeur de la création audiovisuelle indépendante et garantit le pluralisme face à la concentration des médias privés (ARCOM ; Cour des comptes, 2025).',
            refs: ['COUR_COMPTES_AUDIOVISUEL_2025', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-7',
        titre: 'Protection du pluralisme de la presse et lutte contre la concentration',
        resume:
          'Encadrement de la concentration capitalistique de la presse et soutien à l’indépendance éditoriale des journaux.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Protège l’indépendance éditoriale des rédactions et prévient la concentration capitalistique documentée par Julia Cagé.',
            refs: ['CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-8',
        titre: 'Défense du modèle français de financement du cinéma',
        resume:
          'Préservation des obligations de contribution des diffuseurs et des plateformes au financement de la création cinématographique européenne.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-3'],
            justification:
              'Préserve le modèle sectoriel autofinancé du CNC (Benhamou ; ARCOM).',
            refs: ['LOI_LANG_EVAL', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-9',
        titre: 'Accès à la culture pour toutes les jeunesses dès l’école',
        resume:
          'Développement de l’éducation artistique et culturelle en lien avec la refondation de l’école publique.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-2'],
            justification:
              'Privilégie la part collective scolaire (EAC), identifiée par la Cour des comptes (déc. 2024) comme le levier le plus efficace de démocratisation sociale.',
            refs: ['COUR_COMPTES_PASS_CULTURE_2024'],
          },
        ],
      },
      {
        axeId: 'cul-10',
        titre: 'Équité d’accès culturel sur l’ensemble des territoires',
        resume:
          'Soutien aux lieux culturels de proximité dans les zones rurales et les quartiers populaires.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Vise la réduction des inégalités territoriales d’accès culturel documentées par le DEPS.',
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-11',
        titre: 'Protection des droits d’auteur européens face à l’IA générative',
        resume:
          'Application stricte du droit d’auteur et transparence sur les données d’entraînement des modèles d’IA (AI Act européen).',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Application européenne des obligations de transparence et de respect du droit d’auteur sur les données d’entraînement des IA génératives (AI Act / Sénat 2026).',
            refs: ['IA_DROITS_AUTEUR_2026'],
          },
        ],
      },
      {
        axeId: 'cul-12',
        titre: 'Régulation stricte des plateformes numériques et quotas',
        resume:
          'Soumission des géants du numérique et du streaming à des règles européennes de souveraineté culturelle et de lutte contre la désinformation.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-3'],
            justification:
              'Consolidation des obligations d’investissement SVOD (20 % du CA) contrôlées par l’ARCOM et le CNC (directive SMA).',
            refs: ['ARCOM_CULTURE', 'LOI_LANG_EVAL'],
          },
        ],
      },
      {
        axeId: 'cul-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan chiffré nouveau pour la francophonie.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'cul-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas de mesure nouvelle de gratuité des musées ou bibliothèques.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'cul-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré dédié au sport et à la vie associative.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
    ],
    lepen: [
      {
        axeId: 'cul-1',
        titre: 'Réorientation budgétaire vers le patrimoine et baisse des subventions',
        resume:
          'Priorité donnée à la sauvegarde du patrimoine historique, compensée par la privatisation de l’audiovisuel public et la réduction de subventions associatives.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La contraction globale des subventions hors patrimoine accentue l’effet de ciseaux budgétaire signalé par la Cour des comptes (2026).',
            attenuePar: 'plan de sauvegarde du patrimoine',
            refs: ['COUR_COMPTES_PATRIMOINE_2026'],
          },
        ],
      },
      {
        axeId: 'cul-2',
        titre: 'Maintien d’un ministère recentré sur le patrimoine et la francophonie',
        resume:
          'Conservation d’un portefeuille dédié à la culture avec recentrage sur le patrimoine national et la transmission historique.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'cul-3',
        titre: 'Révision des aides à la création et baisse des subventions locales',
        resume:
          'Contrôle accru des subventions publiques culturelles et réduction des aides jugées éloignées du patrimoine ou des publics populaires.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_CONTRE_BUDGET'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La baisse des subventions locales et centrales fragilise l’économie de projets du spectacle vivant et des festivals (DEPS ; Menger).',
            refs: ['DEPS_CULTURE', 'MENGER_2005_INTERMITTENTS'],
          },
        ],
      },
      {
        axeId: 'cul-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme chiffrée du statut des intermittents du spectacle ni des artistes-auteurs.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'cul-5',
        titre: 'Plan de sauvegarde des « joyaux de l’histoire » et service du patrimoine',
        resume:
          'Lancement d’un plan dédié au patrimoine architectural rural et urbain complété par la création d’un service national du patrimoine.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'DEPS_CULTURE'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse directe au mur d’investissement patrimonial rural et monumental identifié par la Cour des comptes (juin 2026).',
            refs: ['COUR_COMPTES_PATRIMOINE_2026', 'DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-6',
        titre: 'Privatisation de l’audiovisuel public et suppression définitive de la redevance',
        resume:
          'Cession progressive des chaînes et radios publiques (hors audiovisuel extérieur) pour réaliser près de 3,8 Md€/an d’économies budgétaires.',
        badgeChiffre: 'Privatisation (~3,8 Md€)',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026', 'ARCOM_CULTURE'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: -2,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-1'],
            justification:
              'La privatisation de l’audiovisuel public (~3,8 Md€) supprime le premier financeur de la création documentaire/fiction indépendante et accroît la concentration oligopolistique (Cagé, ARCOM, Cour des comptes 2025).',
            attenuePar: 'maintien du modèle du CNC, qui cofinance la création',
            refs: ['COUR_COMPTES_AUDIOVISUEL_2025', 'CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-7',
        titre: 'Réduction des aides directes à la presse nationale',
        resume:
          'Remise en cause d’une partie des subventions publiques à la presse jugées redondantes dans le cadre du plan d’économies.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_CONTRE_BUDGET'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Fragilise la diversité des titres de presse d’information générale et politique (Cagé, 2020).',
            refs: ['CAGE_MEDIAS_2020'],
          },
        ],
      },
      {
        axeId: 'cul-8',
        titre: 'Défense du cinéma français et maintien du modèle du CNC',
        resume:
          'Attachement affirmé au soutien du cinéma français et de l’exception culturelle face aux géants américains, sans réforme chiffrée.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-3'],
            justification:
              'Préserve le modèle sectoriel autofinancé du CNC, bien que l’absence de service public audiovisuel réduirait le cofinancement des œuvres.',
            refs: ['LOI_LANG_EVAL', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-9',
        titre: 'Recentrage du Pass Culture et transmission culturelle dès l’école',
        resume:
          'Réévaluation du Pass Culture jugé coûteux au profit de la transmission de l’histoire, du patrimoine et des grands classiques à l’école.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-CUL-2'],
            justification:
              'La remise en cause de la part individuelle du Pass Culture rejoint le diagnostic de la Cour des comptes (2024), sans plan EAC chiffré de remplacement.',
            theses: {
              theseFavorable:
                'Met fin aux effets d’aubaine documentés du crédit individuel pour recentrer la transmission sur le temps scolaire (Cour des comptes, déc. 2024).',
              risqueOuCritique:
                'Sans réaffectation budgétaire garantie vers la part collective (EAC), la coupe du Pass Culture risque de réduire les sorties culturelles des élèves défavorisés.',
            },
            refs: ['COUR_COMPTES_PASS_CULTURE_2024', 'DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-10',
        titre: 'Mise en valeur du patrimoine des communes rurales et villes moyennes',
        resume:
          'Soutien ciblé aux édifices historiques et à la vie culturelle des territoires ruraux et des petites et moyennes villes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'cul-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée spécifique sur les droits d’auteur face à l’IA générative.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'cul-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas d’évolution spécifique des quotas de diffusion sur les plateformes de streaming.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'cul-13',
        titre: 'Défense stricte de la langue française (loi Toubon) et francophonie',
        resume:
          'Application rigoureuse de la loi Toubon contre les anglicismes institutionnels et promotion de la francophonie.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'cul-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas de nouvelle grille tarifaire pour les musées nationaux ou les bibliothèques.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'cul-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne présente pas de plan d’investissement chiffré dédié aux équipements sportifs.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
    ],
    lisnard: [
      {
        axeId: 'cul-1',
        titre: 'Rationalisation des subventions culturelles centrales',
        resume:
          'Réduction des dépenses culturelles jugées bureaucratiques au niveau central dans le cadre du plan global d’économies publiques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La contraction des crédits centraux sans plan patrimonial dédié laisse ouvert le financement des grands chantiers nationaux (Cour des comptes, 2026).',
            attenuePar: 'priorité à la restauration du patrimoine par les communes et le mécénat, sans enveloppe nationale chiffrée',
            refs: ['COUR_COMPTES_PATRIMOINE_2026'],
          },
        ],
      },
      {
        axeId: 'cul-2',
        titre: 'Allègement des opérateurs culturels centraux',
        resume:
          'Suppression ou fusion d’opérateurs et agences culturels nationaux redondants au profit d’une gestion de proximité.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'cul-3',
        titre: 'Liberté de création et mécénat privé plutôt que dirigisme d’État',
        resume:
          'Défense de la liberté artistique contre les critères idéologiques et encouragement du mécénat et de l’initiative privée.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Privilégie le mécénat privé et la liberté artistique, mais n’apporte pas de réponse aux fragilités structurelles du travail intermittent ou de l’IA.',
            theses: {
              theseFavorable:
                'Diversifie les sources de financement culturel via le mécénat d’entreprise et libère la programmation de critères administratifs.',
              risqueOuCritique:
                'Le mécénat se concentre sur les grandes institutions et le patrimoine prestigieux, laissant la création expérimentale et les arts vivants vulnérables (DEPS ; Menger).',
            },
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme chiffrée du régime des intermittents.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-5',
        titre: 'Priorité à la défense et à la restauration du patrimoine français',
        resume:
          'Valorisation du patrimoine historique matériel et architectural avec implication directe des communes et du mécénat.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Mobilisation locale et mécénat en faveur de l’entretien patrimonial, sans enveloppe nationale chiffrée face au mur de la Cour des comptes (2026).',
            refs: ['COUR_COMPTES_PATRIMOINE_2026'],
          },
        ],
      },
      {
        axeId: 'cul-6',
        titre: 'Privatisation de chaînes de l’audiovisuel public (ex. France 2)',
        resume:
          'Privatisation partielle du service public audiovisuel pour réduire la dépense publique et recentrer le périmètre de l’État.',
        badgeChiffre: 'Privatisation France 2',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-1'],
            justification:
              'La cession de France 2 fragilise le pluralisme médiatique face aux groupes privés et réduit l’obligation de financement de la création audiovisuelle française (Cagé ; ARCOM ; Cour des comptes 2025).',
            refs: ['COUR_COMPTES_AUDIOVISUEL_2025', 'CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de disposition nouvelle chiffrée sur les aides à la presse ou le livre.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme spécifique du CNC ou de la chronologie des médias.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas de maintien ou de réforme du Pass Culture.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-10',
        titre: 'Décentralisation des politiques culturelles vers les collectivités',
        resume:
          'Confiance faite aux maires et élus locaux pour animer les équipements et la vie culturelle au plus près des habitants.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'La décentralisation culturelle sans péréquation nationale ni réforme EAC risque d’accroître les écarts entre communes fiscalement aisées et communes rurales pauvres (DEPS).',
            theses: {
              theseFavorable:
                'Adapte l’offre culturelle aux réalités locales grâce à la liberté d’action des maires.',
              risqueOuCritique:
                'Sans péréquation ni action scolaire nationale (P-CUL-2), les communes disposant de moindres ressources fiscales risquent un retrait de l’offre culturelle (DEPS).',
            },
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition spécifique sur les droits d’auteur et l’IA.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de mesure nouvelle sur les quotas des plateformes de streaming.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-13',
        titre: 'Défense de l’universalisme républicain et de la langue française',
        resume:
          'Promotion de la maîtrise du français dès l’école et du rayonnement culturel et linguistique de la France.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'cul-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée sur la tarification des musées.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'cul-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de programme budgétaire spécifique pour le sport ou les associations.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
    ],
    melenchon: [
      {
        axeId: 'cul-1',
        titre: 'Objectif de 1 % du PIB consacré aux budgets culturels et création',
        resume:
          'Augmentation programmée des crédits publics de la culture (part des services publics du cadrage) en visant 1 % du PIB pour la culture et l’éducation populaire.',
        badgeChiffre: 'Cible 1 % PIB',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Répond à l’érosion des crédits culturels et au mur d’investissement (Cour des comptes, 2026), mais l’objectif de 1 % du PIB (~30 Md€) manque d’un calendrier de montée en charge.',
            theses: {
              theseFavorable:
                'Lève durablement l’effet de ciseaux budgétaire entre entretien patrimonial et soutien à la création vivante (Cour des comptes, 2026).',
              risqueOuCritique:
                'Tripler le budget ministériel vers 1 % du PIB représente un saut budgétaire très élevé dont le calendrier d’exécution reste peu détaillé.',
            },
            refs: ['COUR_COMPTES_PATRIMOINE_2026', 'DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-2',
        titre: 'Ministère de plein exercice incluant l’éducation populaire',
        resume:
          'Maintien d’un ministère de la Culture dédié avec un secrétariat fort à l’éducation populaire et aux droits culturels.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'cul-3',
        titre: 'Liberté de création, diffusion et soutien au spectacle vivant',
        resume:
          'Garantie de la liberté de création, de diffusion et de programmation artistique, et revalorisation des subventions aux compagnies, festivals, tiers-lieux et scènes locales via des conventions pluriannuelles.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Conventions pluriannuelles stabilisant les marges des compagnies, festivals et lieux indépendants (DEPS).',
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-4',
        titre: 'Sécurisation de l’intermittence et droits sociaux des artistes-auteurs',
        resume:
          'Protection des annexes 8 et 10 de l’assurance chômage pour les intermittents du spectacle et alignement de la protection sociale des auteurs.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'accord-social-ou-lo',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            justification:
              'Préserve les annexes 8 et 10, mécanisme indispensable de mutualisation d’une économie de projets intermittents (Menger, 2005–2011).',
            refs: ['MENGER_2005_INTERMITTENTS'],
          },
        ],
      },
      {
        axeId: 'cul-5',
        titre: 'Plan public d’entretien du patrimoine et abrogation du mécénat fiscal abusif',
        resume:
          'Financement budgétaire direct de la restauration des monuments historiques plutôt que les niches fiscales de mécénat d’entreprise.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Plan public d’entretien patrimonial face au mur de la Cour des comptes, mais l’abrogation du mécénat fiscal d’entreprise prive les grands monuments d’un cofinancement privé.',
            theses: {
              theseFavorable:
                'Oriente directement la dépense vers le patrimoine rural et les urgences de restauration plutôt que vers les niches fiscales peu pilotées.',
              risqueOuCritique:
                'Supprimer les incitations au mécénat exige de compenser intégralement sur le budget de l’État les apports privés aux musées et monuments.',
            },
            refs: ['COUR_COMPTES_PATRIMOINE_2026', 'DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-6',
        titre: 'Contribution audiovisuelle progressive et gouvernance citoyenne',
        resume:
          'Rétablissement d’un financement pérenne, universel et progressif de l’audiovisuel public et entrée des salariés et usagers dans les conseils d’administration.',
        badgeChiffre: 'Redevance progressive',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-1'],
            justification:
              'Rétablit une ressource affectée et pluriannuelle pour sortir de l’impasse financière post-2022 et renforcer l’indépendance éditoriale (Cour des comptes, 2025 ; ARCOM).',
            refs: ['COUR_COMPTES_AUDIOVISUEL_2025', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-7',
        titre: 'Déconcentration médias et industries culturelles, presse et prix du livre',
        resume:
          'Loi de déconcentration de la propriété des médias et des industries culturelles, réorientation des aides presse vers les titres indépendants, défense de la loi Lang sur le prix unique du livre et soutien aux librairies.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-3'],
            justification:
              'Défense explicite de la loi Lang (prix unique du livre) préservant le maillage des librairies indépendantes et conditionnement des aides presse au pluralisme (Cagé, Benhamou).',
            refs: ['LOI_LANG_EVAL', 'CAGE_MEDIAS_2020'],
          },
        ],
      },
      {
        axeId: 'cul-8',
        titre: 'Préservation du CNC et consolidation de l’exception culturelle',
        resume:
          'Défense des ressources affectées du CNC et maintien de la chronologie des médias protégeant les salles de cinéma.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-3'],
            justification:
              'Sécurise les taxes affectées du CNC finançant la diversité cinématographique sans peser sur le budget général (Benhamou ; ARCOM).',
            refs: ['LOI_LANG_EVAL', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-9',
        titre: 'Réorientation du Pass Culture vers des projets collectifs à l’école',
        resume:
          'Suppression du crédit individuel du Pass Culture pour transférer ses moyens vers l’éducation artistique collective à l’école et l’éducation populaire.',
        badgeChiffre: 'Pass Culture → collectif',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 2,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-2'],
            justification:
              'Directement aligné sur la recommandation centrale de la Cour des comptes (déc. 2024) : supprimer les effets d’aubaine du crédit individuel au profit de l’EAC collective à l’école.',
            refs: ['COUR_COMPTES_PASS_CULTURE_2024', 'DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-10',
        titre: 'Démocratisation culturelle et maillage territorial d’éducation populaire',
        resume:
          'Déploiement de budgets culturels dédiés aux zones rurales et quartiers populaires en lien avec les associations et collectivités.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Soutien aux acteurs d’éducation populaire et équipements ruraux réduisant les écarts territoriaux d’accès (DEPS).',
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-11',
        titre: 'Protection droits d’auteur et exception culturelle face à l’IA et géants du numérique',
        resume:
          'Protection des droits d’auteur et de l’exception culturelle face aux multinationales du numérique et à l’intelligence artificielle : consentement et rémunération des créateurs dont les œuvres entraînent des modèles d’IA.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d2',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Converge avec la proposition de loi sénatoriale d’avril 2026 instaurant transparence et rémunération des créateurs face à l’entraînement des IA.',
            refs: ['IA_DROITS_AUTEUR_2026'],
          },
        ],
      },
      {
        axeId: 'cul-12',
        titre: 'Contribution obligatoire des plateformes de streaming et quotas',
        resume:
          'Renforcement des quotas d’œuvres francophones et européennes et contribution fiscale des géants du streaming à la création locale.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'accord-ue-ou-traite',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-CUL-3'],
            justification:
              'Consolidation des obligations d’investissement et quotas de diffusion des plateformes SVOD (directive SMA / ARCOM).',
            refs: ['ARCOM_CULTURE', 'LOI_LANG_EVAL'],
          },
        ],
      },
      {
        axeId: 'cul-13',
        titre: 'Académie francophone, francophonie des peuples et langues régionales',
        resume:
          'Création d’une académie francophone pour une francophonie des peuples, associée à l’enseignement et à la promotion culturelle des langues régionales et minoritaires.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
      {
        axeId: 'cul-14',
        titre: 'Gratuité d’accès aux musées nationaux et réseau des bibliothèques',
        resume:
          'Extension de la gratuité des collections permanentes des musées nationaux et financement de l’ouverture élargie des bibliothèques publiques.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'L’élargissement des horaires de bibliothèques démocratise l’accès, mais la gratuité totale des musées nationaux supprime des recettes touristiques internationales.',
            theses: {
              theseFavorable:
                'Supprime la barrière financière d’entrée et élargit les horaires d’ouverture des bibliothèques de proximité (DEPS).',
              risqueOuCritique:
                'Une majorité des visiteurs payants des grands musées nationaux étant des touristes étrangers, la gratuité universelle réduit des recettes propres sans ciblage social.',
            },
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-15',
        titre: 'Plan national contre la solitude, vie associative et éducation populaire',
        resume:
          'Plan national de lutte contre la solitude préservant les lieux de sociabilité (dont les cafés) et les espaces conviviaux publics, réaffirmation du soutien au secteur associatif, à l’éducation populaire et au sport populaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
    ],
    philippe: [
      {
        axeId: 'cul-1',
        titre: 'Maîtrise budgétaire et efficacité des opérateurs culturels',
        resume:
          'Participation du ministère et des opérateurs culturels à l’effort d’économies publiques et de rationalisation des structures.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026', 'PHIL_PROG'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'La participation à la maîtrise budgétaire sans programmation pluriannuelle d’investissement patrimonial laisse s’accumuler le mur d’entretien documenté par la Cour des comptes (2026).',
            refs: ['COUR_COMPTES_PATRIMOINE_2026'],
          },
        ],
      },
      {
        axeId: 'cul-2',
        titre: 'Rationalisation des opérateurs sous tutelle',
        resume:
          'Réduction des doublons administratifs entre agences et opérateurs culturels dans le cadre de la réforme de l’État.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'cul-3',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de dispositif chiffré nouveau sur les aides à la création.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition nouvelle sur les intermittents ou les artistes-auteurs.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-5',
        titre: 'Défense du patrimoine français et transmission historique',
        resume:
          'Priorité donnée à la préservation du patrimoine monumental et à l’accès aux grands savoirs patrimoniaux.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'cul-6',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne tranche pas sur le mode de financement futur ou une réforme de l’audiovisuel public.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure chiffrée nouvelle sur la presse ou les librairies.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas d’évolution du CNC ou de la chronologie des médias.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne précise pas d’évolution chiffrée du Pass Culture.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-10',
        titre: 'Soutien à l’action culturelle via la décentralisation aux élus',
        resume:
          'Association des collectivités locales à l’animation culturelle territoriale dans le cadre de la décentralisation de rupture.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Renvoi territorial sans réforme du Pass Culture ni dotation de péréquation pour corriger les inégalités sociales et géographiques d’accès (DEPS).',
            theses: {
              theseFavorable:
                'Clarifie le pilotage de proximité entre communes et intercommunalités pour les équipements culturels.',
              risqueOuCritique:
                'En l’absence de stratégie nationale sur l’EAC et la péréquation territoriale, la décentralisation peut creuser les disparités entre territoires (DEPS).',
            },
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure nouvelle sur les droits d’auteur et l’IA.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de régulation nouvelle des plateformes de streaming.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-13',
        titre: 'Rayonnement de l’identité culturelle française et francophonie',
        resume:
          'Valorisation de la langue française et du rayonnement culturel français à l’international.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'cul-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition tarifaire nouvelle pour les musées et bibliothèques.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'cul-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré spécifique pour le sport ou les associations.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
    ],
    polony: MESURES_POLONY_CULTURE,
    retailleau: [
      {
        axeId: 'cul-1',
        titre: 'Contribution de la culture et des opérateurs à la maîtrise des dépenses',
        resume:
          'Recherche d’économies budgétaires sur les subventions et opérateurs publics culturels dans le cadre du plan de redressement.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'cul-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Les économies budgétaires sur les opérateurs culturels sans programmation dédiée au patrimoine aggravent l’effet de ciseaux entre chantiers immobiliers et création (Cour des comptes, 2026).',
            refs: ['COUR_COMPTES_PATRIMOINE_2026'],
          },
        ],
      },
      {
        axeId: 'cul-2',
        titre: 'Rationalisation des agences et structures sous tutelle',
        resume:
          'Réduction du nombre d’agences et d’opérateurs culturels jugés redondants.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_LCP_SENAT'],
      },
      {
        axeId: 'cul-3',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de dispositif nouveau d’aides publiques à la création.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée du statut des intermittents.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-5',
        titre: 'Défense prioritaire du patrimoine et des monuments historiques',
        resume:
          'Accent mis sur la transmission de l’identité française et la sauvegarde du patrimoine historique local et national.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'cul-6',
        titre: 'Réorganisation / holding et baisse du budget de l’audiovisuel public',
        resume:
          'Réforme structurelle et réduction des moyens budgétaires de l’audiovisuel public pour dégager des économies durables.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026', 'RET_LCP_SENAT'],
        impactsFond: [
          {
            dimensionId: 'cul-d4',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-CUL-1'],
            justification:
              'Préserve l’existence d’un secteur public en holding mais la baisse de ses moyens accentue les contraintes financières post-suppression de la redevance (Cour des comptes, 2025 ; ARCOM).',
            refs: ['COUR_COMPTES_AUDIOVISUEL_2025', 'ARCOM_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-7',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée nouvelle des aides à la presse ou au livre.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de modification de la chronologie des médias ou du CNC.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-9',
        titre: 'Recentrer l’éducation culturelle sur les humanités à l’école',
        resume:
          'Priorité à la transmission des grands textes et de l’histoire nationale dans les programmes scolaires plutôt qu’aux dépenses périphériques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'cul-d3',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Renforce la transmission culturelle universelle dans le temps scolaire, sans réforme chiffrée du Pass Culture.',
            refs: ['DEPS_CULTURE'],
          },
        ],
      },
      {
        axeId: 'cul-10',
        titre: 'Soutien au patrimoine rural et aux initiatives locales',
        resume:
          'Valorisation des monuments et traditions culturelles dans les communes rurales.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'cul-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de disposition nouvelle sur les droits d’auteur face à l’IA.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de proposition chiffrée sur les plateformes de streaming.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-13',
        titre: 'Défense ferme de la langue française et du patrimoine immatériel',
        resume:
          'Priorité à la maîtrise et au rayonnement de la langue française contre l’anglicisation administrative et commerciale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'cul-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de mesure nouvelle sur les musées ou bibliothèques.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'cul-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré dédié au sport et aux associations.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
    ],
  },
  referentielParCandidat: {
    glucksmann: {
      criteres: [
        { critereId: 'cul-c1', score: 0.5, justification: 'Principe d’une loi de programmation culturelle affirmé, sans montant budgétaire dédié chiffré.', refs: ['GLUCK_LIVRETS', 'DEPS_CULTURE'] },
        { critereId: 'cul-c2', score: 0.5, justification: 'Protection des droits d’auteur face à l’IA et soutien à la création, mais statut des intermittents non précisé.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'cul-c3', score: 0.0, justification: 'Aucune réponse chiffrée face au mur d’investissement patrimonial signalé par la Cour des comptes.', refs: ['GLUCK_PROG', 'DEPS_CULTURE'] },
        { critereId: 'cul-c4', score: 0.5, justification: 'Orientations sur l’accès des jeunesses et des territoires sans instrument chiffré dédié.', refs: ['GLUCK_LIVRETS', 'DEPS_CULTURE'] },
        { critereId: 'cul-c5', score: 0.75, justification: 'Défense précise de l’audiovisuel public, lutte contre la concentration des médias et pluralisme éditorial.', refs: ['GLUCK_LIVRETS', 'ARCOM_CULTURE'] },
        { critereId: 'cul-c6', score: 0.75, justification: 'Soutien clair à l’exception culturelle, aux quotas de diffusion et à la régulation européenne des plateformes.', refs: ['GLUCK_LIVRETS', 'ARCOM_CULTURE'] },
      ],
    },
    lepen: {
      criteres: [
        { critereId: 'cul-c1', score: 0.25, justification: 'Réorientation budgétaire vers le patrimoine sans loi de programmation pluriannuelle chiffrée (Cour des comptes).', refs: ['RN_THEME_2026', 'DEPS_CULTURE'] },
        { critereId: 'cul-c2', score: 0.0, justification: 'Aucune proposition chiffrée sur le statut des intermittents, des artistes-auteurs ou la rémunération face à l’IA.', refs: ['RN_PROG'] },
        { critereId: 'cul-c3', score: 0.75, justification: 'Plan « joyaux de l’histoire », service national du patrimoine et défense de la langue française, mais sans montant chiffré.', refs: ['RN_THEME_2026', 'DEPS_CULTURE'] },
        { critereId: 'cul-c4', score: 0.25, justification: 'Mise en valeur du patrimoine rural et révision du Pass Culture sans dispositif territorial ou scolaire chiffré.', refs: ['RN_THEME_2026'] },
        { critereId: 'cul-c5', score: 0.25, justification: 'Privatisation de l’audiovisuel public et baisse des aides à la presse, sans mécanisme garantissant le pluralisme selon l’ARCOM.', refs: ['RN_THEME_2026', 'ARCOM_CULTURE'] },
        { critereId: 'cul-c6', score: 0.25, justification: 'Soutien de principe au cinéma français et au CNC, mais absence de mesures sur les plateformes de streaming.', refs: ['RN_THEME_2026'] },
      ],
    },
    lisnard: {
      criteres: [
        { critereId: 'cul-c1', score: 0.25, justification: 'Objectif de baisse des dépenses culturelles centrales sans programmation pluriannuelle d’investissement.', refs: ['LISN_PROG', 'DEPS_CULTURE'] },
        { critereId: 'cul-c2', score: 0.25, justification: 'Défense générale de la liberté de création et du mécénat sans mesure sur les artistes-auteurs, intermittents ou IA.', refs: ['LISN_PROG'] },
        { critereId: 'cul-c3', score: 0.5, justification: 'Priorité affichée au patrimoine matériel et à la langue française via les communes, sans chiffrage.', refs: ['LISN_PROG', 'DEPS_CULTURE'] },
        { critereId: 'cul-c4', score: 0.25, justification: 'Orientation décentralisatrice vers les communes sans dispositif territorial ou éducatif chiffré.', refs: ['LISN_PROG'] },
        { critereId: 'cul-c5', score: 0.25, justification: 'Privatisation annoncée de chaînes publiques (France 2) sans modèle garantissant le pluralisme selon les critères ARCOM.', refs: ['LISN_PROG', 'ARCOM_CULTURE'] },
        { critereId: 'cul-c6', score: 0.0, justification: 'Aucune proposition documentée sur l’exception culturelle ou la régulation des plateformes de streaming.', refs: ['LISN_PROG'] },
      ],
    },
    melenchon: {
      criteres: [
        { critereId: 'cul-c1', score: 0.75, justification: 'Cible affichée de 1 % du PIB pour la culture et l’éducation populaire, avec calendrier d’atteinte à préciser.', refs: ['LFI_AEC_2027', 'DEPS_CULTURE'] },
        { critereId: 'cul-c2', score: 0.75, justification: 'Liberté de création/programmation, intermittence (annexes 8/10), droits sociaux des auteurs et protection des droits face aux multinationales du numérique et à l’IA.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'] },
        { critereId: 'cul-c3', score: 0.5, justification: 'Réinvestissement patrimonial direct, académie francophone des peuples et langues régionales/minoritaires, sans enveloppe chiffrée face au mur de 5 Md€.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'DEPS_CULTURE'] },
        { critereId: 'cul-c4', score: 0.75, justification: 'Réorientation chiffrée du Pass Culture vers l’école, gratuité des musées nationaux, bibliothèques et plan national contre la solitude (associations, éducation populaire).', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'DEPS_CULTURE'] },
        { critereId: 'cul-c5', score: 0.75, justification: 'Redevance audiovisuelle progressive, gouvernance élargie et loi de déconcentration des médias et des industries culturelles.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'ARCOM_CULTURE'] },
        { critereId: 'cul-c6', score: 0.75, justification: 'Consolidation du CNC, exception culturelle protégée face aux géants du numérique et à l’IA, chronologie des médias et quotas/contributions streaming.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'ARCOM_CULTURE'] },
      ],
    },
    philippe: {
      criteres: [
        { critereId: 'cul-c1', score: 0.25, justification: 'Objectif de rationalisation budgétaire des opérateurs culturels sans trajectoire dédiée chiffrée.', refs: ['PHIL_THEME_2026', 'DEPS_CULTURE'] },
        { critereId: 'cul-c2', score: 0.0, justification: 'Aucune proposition documentée sur l’intermittence, les aides à la création ou les droits d’auteur face à l’IA.', refs: ['PHIL_PROG'] },
        { critereId: 'cul-c3', score: 0.5, justification: 'Orientation favorable au patrimoine monumental et à la francophonie, sans chiffrage.', refs: ['PHIL_THEME_2026', 'DEPS_CULTURE'] },
        { critereId: 'cul-c4', score: 0.25, justification: 'Renvoi général à la décentralisation territoriale sans mesure sur l’EAC, les musées ou le Pass Culture.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'cul-c5', score: 0.0, justification: 'Aucune position documentée à fin novembre 2026 sur la gouvernance ou le financement de l’audiovisuel public.', refs: ['PHIL_PROG', 'ARCOM_CULTURE'] },
        { critereId: 'cul-c6', score: 0.0, justification: 'Aucune mesure publiée à fin novembre 2026 sur l’exception culturelle ou les plateformes de streaming.', refs: ['PHIL_PROG'] },
      ],
    },
    polony: REFERENTIEL_POLONY_CULTURE,
    retailleau: {
      criteres: [
        { critereId: 'cul-c1', score: 0.25, justification: 'Recherche d’économies sur les opérateurs culturels sans programmation pluriannuelle d’investissement.', refs: ['RET_LCP_SENAT', 'DEPS_CULTURE'] },
        { critereId: 'cul-c2', score: 0.0, justification: 'Aucune mesure documentée sur le statut des artistes, l’intermittence ou l’IA générative.', refs: ['RET_PROG'] },
        { critereId: 'cul-c3', score: 0.5, justification: 'Défense affirmée du patrimoine monumental et de la langue française, sans chiffrage dédié.', refs: ['RET_THEME_2026', 'DEPS_CULTURE'] },
        { critereId: 'cul-c4', score: 0.25, justification: 'Priorité aux humanités à l’école et au patrimoine rural, sans dispositif d’accès ou Pass Culture chiffré.', refs: ['RET_THEME_2026'] },
        { critereId: 'cul-c5', score: 0.5, justification: 'Projet de réorganisation/holding et baisse budgétaire de l’audiovisuel public, mais financement détaillé à préciser.', refs: ['RET_THEME_2026', 'ARCOM_CULTURE'] },
        { critereId: 'cul-c6', score: 0.0, justification: 'Aucune proposition documentée sur le cinéma, la chronologie des médias ou la régulation des plateformes.', refs: ['RET_PROG'] },
      ],
    },
  },
}
