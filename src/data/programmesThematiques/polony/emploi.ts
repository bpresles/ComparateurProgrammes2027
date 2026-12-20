import type { MesureThematique } from '../../../model/programmesTypes'
import { nonPublie } from './shared'

/** Natacha Polony — Emploi, 15 axes ; les cibles sectorielles ne sont pas additionnées en une cible nette d’emplois publics. */
export const MESURES_POLONY_EMPLOI: readonly MesureThematique[] = [
  {
    axeId: 'emp-1',
    titre: '+250 € net par mois pour les bas et moyens salaires',
    resume:
      'Le gain concerne les salaires jusqu’à 4 500 € brut et passe par une refonte des cotisations, sans hausse distincte du SMIC horaire annoncée. L’estimation externe de 45,3 Md€/an couvre uniquement le transfert net du secteur privé en EQTP.',
    badgeChiffre: '+250 € net/mois',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'INSEE_SALAIRES_PRIVE_2024'],
    impactsFond: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le revenu net des salariés concernés augmente mécaniquement, mais l’effet net sur emploi, heures et répartition dépend du financement et du coût du travail non publiés.',
        theses: {
          theseFavorable:
            'Une hausse du salaire net cible les actifs qui peinent à vivre de leur travail et peut réduire la pauvreté laborieuse.',
          risqueOuCritique:
            'Si le coût employeur ou les prélèvements compensateurs augmentent ailleurs, les effets sur embauches, heures et prix peuvent compenser une partie du gain.',
        },
        refs: ['INSEE_SALAIRES_PRIVE_2024', 'DUBE_2019', 'DUBE_DISTRIBUTION_2019'],
      },
    ],
  },
  {
    axeId: 'emp-2',
    titre: 'Bascule progressive des cotisations vers une CSG élargie',
    resume:
      'Une part des cotisations salariales et patronales doit financer la protection sociale par une CSG portant davantage sur l’ensemble des revenus, notamment du capital. Les taux, l’assiette et la répartition de l’allègement ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'BOZIO_WASMER_2024', 'COTTET_2024'],
    impactsFond: [
      {
        dimensionId: 'emp-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Réduire les cotisations sur le travail peut abaisser son coût, mais l’effet emploi dépend de la part patronale effectivement allégée et de l’incidence de la CSG de remplacement.',
        theses: {
          theseFavorable:
            'Un allègement ciblé des cotisations patronales peut réduire le coût du travail et soutenir l’embauche dans les secteurs exposés.',
          risqueOuCritique:
            'Si l’allègement porte surtout sur les cotisations salariales ou si la CSG pèse sur l’activité, le gain d’emploi peut être faible et le transfert seulement distributif.',
        },
        refs: ['BOZIO_WASMER_2024', 'COTTET_2024'],
      },
    ],
  },
  {
    axeId: 'emp-3',
    titre: 'Pacte production-salaires et travail tout au long de la vie',
    resume:
      'La vidéo critique les 35 heures et propose une négociation entre État, entreprises et syndicats : allègements et simplification contre hausses de salaires et éventuelle augmentation du travail. La priorité affichée est de travailler plus longtemps dans la vie et de faire entrer les jeunes plus tôt, sans durée hebdomadaire cible.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'CREPON_2005_35H', 'CAHUC_CARCILLO_2014'],
    impactsFond: [
      {
        dimensionId: 'emp-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Un pacte négocié peut augmenter l’offre de travail, mais les effets des 35 heures et des heures supplémentaires sont hétérogènes et aucun volume d’heures n’est chiffré.',
        theses: {
          theseFavorable:
            'Des contreparties salariales et une négociation collective peuvent augmenter la production et offrir davantage de choix de temps de travail.',
          risqueOuCritique:
            'Allonger le travail sans gains de productivité peut dégrader la santé et la conciliation entre vie familiale et professionnelle, avec des effets d’emploi ambigus selon les accords et les secteurs.',
        },
        refs: ['CREPON_2005_35H', 'CAHUC_CARCILLO_2014'],
      },
    ],
  },
  nonPublie(
    'emp-4',
    'Les sources disponibles ne fixent aucune règle nouvelle sur la durée d’indemnisation, les conditions d’affiliation, le montant ou la dégressivité de l’assurance chômage.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'UNEDIC'],
  ),
  {
    axeId: 'emp-5',
    titre: 'Renforts sectoriels sans cible nette consolidée',
    resume:
      'Les engagements prévoient 20 000 médecins en service territorial, 200 000 places de garde, des AESH fonctionnaires et des moyens pour l’ONF, la justice et les territoires. Ils ne sont pas additionnés en une cible nette d’emplois publics, et la réforme de l’État prévoit des redéploiements sans volume publié.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_HANDICAP', 'POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU'],
  },
  {
    axeId: 'emp-6',
    titre: 'Apprentissage sous statut scolaire et loi formation de 15 ans',
    resume:
      'Les places doivent être adaptées aux besoins de la Nation, avec développement de l’apprentissage sous statut scolaire, filières courtes et formations aux métiers de l’eau, de la santé, de l’industrie et du bâtiment. La loi de programmation court sur 15 ans, sans enveloppe publiée.',
    badgeChiffre: 'Loi formation 15 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'DEPP_RERS'],
    impactsFond: [
      {
        dimensionId: 'emp-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'L’alternance et l’adaptation des places aux besoins peuvent améliorer l’insertion, sous réserve de places d’accueil, de tuteurs et de débouchés réellement disponibles.',
        refs: ['DEPP_RERS', 'POLONY_MESURES'],
      },
    ],
  },
  {
    axeId: 'emp-7',
    titre: 'Entrée plus précoce par l’alternance et les filières courtes',
    resume:
      'La vidéo souhaite faire entrer les jeunes plus tôt sur le marché du travail par les formations professionnelles et l’alternance avant le bac. Les formations essentielles doivent bénéficier de bourses et d’un logement prioritaire ; une expérimentation de « premier CDI outre-mer » est proposée, sans rémunération nouvelle des stages.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'DEPP_RERS'],
    impactsFond: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une entrée plus précoce peut réduire la période sans emploi, mais elle ne doit pas se faire au détriment des qualifications ni sans encadrement des stages et de l’alternance.',
        refs: ['DEPP_RERS', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'emp-8',
    titre: 'Maintien en emploi après 60 ans et fins de carrière choisies',
    resume:
      'La réforme par points doit permettre d’arbitrer entre départ plus tôt avec une pension moindre et travail plus long avec une pension meilleure, accompagné d’une politique de maintien en emploi après 60 ans et d’un travail sur les carrières et la pénibilité. Aucune cible chiffrée d’emploi des seniors n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025', 'OCDE_PENSIONS_2025'],
    impactsFond: [
      {
        dimensionId: 'emp-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Des incitations et aménagements de fin de carrière peuvent allonger la vie active, à condition de traiter les sorties prématurées par chômage, maladie et pénibilité.',
        refs: ['DREES_EVSI_2025', 'OCDE_PENSIONS_2025'],
      },
    ],
  },
  {
    axeId: 'emp-9',
    titre: 'Cumul du salaire et d’une part de l’allocation handicap',
    resume:
      'L’AAH pourrait être conservée en partie lorsque son bénéficiaire travaille, selon une grille progressive tenant compte des dépenses liées au handicap, en milieu ordinaire comme en ESAT. Aucune réforme générale du RSA ou de la prime d’activité n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_HANDICAP', 'DARES_MINIMA_SOCIAUX_2025'],
    impactsFond: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Conserver une part de l’allocation réduit la perte de revenu à la reprise d’activité et compense des dépenses spécifiques, sans grille ni coût publiés.',
        refs: ['POLONY_HANDICAP', 'DARES_MINIMA_SOCIAUX_2025'],
      },
    ],
  },
  {
    axeId: 'emp-10',
    titre: 'Formation nationale et immigration adaptée aux besoins',
    resume:
      'L’immigration étudiante et les formations doivent être adaptées aux métiers stratégiques, avec priorité à la formation nationale des médecins, ingénieurs, techniciens et professeurs. Le Grand Plan immigration durcit aussi regroupement familial et asile ; aucun quota de titres de travail n’est publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: [
      'POLONY_MESURES',
      'POLONY_VIDEO_REVENU',
      'POLONY_OUTRE_MER',
      'EAST_HINES_2023',
      'CLEMENS_LEWIS_2018',
    ],
    impactsFond: [
      {
        dimensionId: 'emp-d4',
        amplitude: -0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La restriction des flux peut aggraver les pénuries dans les métiers peu substituables à court terme, tandis que la formation nationale et l’adaptation ciblée cherchent à réduire cette dépendance.',
        attenuePar:
          'Le plan associe ouverture de places de formation, apprentissage et adaptation sélective de l’immigration étudiante et de travail aux besoins identifiés.',
        theses: {
          theseFavorable:
            'Mieux sélectionner les entrées et former davantage de nationaux peut réduire certaines dépendances et améliorer l’adéquation entre compétences et besoins.',
          risqueOuCritique:
            'Les travailleurs immigrants complètent souvent les emplois des natifs ; leur réduction peut provoquer pénuries, hausse des prix de services et fermetures d’activités avant que les formations produisent leurs effets.',
        },
        refs: ['EAST_HINES_2023', 'CLEMENS_LEWIS_2018', 'OCDE_MIGRATION_2021'],
      },
    ],
  },
  {
    axeId: 'emp-11',
    titre: 'Pacte social pour la production et les salaires',
    resume:
      'L’État, les entreprises et les syndicats seraient réunis pour échanger allègements, simplification et politique industrielle contre des hausses de salaires et des aménagements du temps de travail. Les règles de hiérarchie des normes et de représentation du personnel ne sont pas détaillées.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU'],
  },
  {
    axeId: 'emp-12',
    titre: 'Protection des travailleurs et prise en compte de la pénibilité',
    resume:
      'La vidéo présente la protection des travailleurs comme indispensable et prévoit un travail sur la pénibilité dans la réforme des retraites. Elle exprime aussi des réserves sur certaines normes psychosociales, sans programme chiffré de prévention des accidents du travail.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025'],
  },
  {
    axeId: 'emp-13',
    titre: 'Droit à une garde dès 6 mois et 200 000 places',
    resume:
      'Un droit national opposable à une solution de garde dès six mois doit être rendu effectif par 200 000 places supplémentaires d’ici 2032, avec priorité aux familles monoparentales. Le plan handicap ajoute un congé rémunéré de 16 semaines ouvert aux deux parents et aux proches aidants.',
    badgeChiffre: '200 000 places d’ici 2032',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_HANDICAP', 'POLONY_VIDEO_REVENU', 'BRUGAROLAS_2026'],
    impactsFond: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'L’accueil peut lever une contrainte de garde pour les mères déjà attachées à l’emploi, mais les gains ne sont pas généralisables à toutes et la pénurie de professionnels limite le déploiement.',
        theses: {
          theseFavorable:
            'Les places supplémentaires produisent des gains d’emploi importants pour les parents déjà actifs qui ne peuvent travailler faute de solution de garde.',
          risqueOuCritique:
            'Les estimations descriptives sont gonflées par le biais de publication et certains designs ITT sont non significatifs ; sans recrutements suffisants, les places promises peuvent rester vides.',
        },
        refs: ['BRUGAROLAS_2026', 'COUR_COMPTES_PETITE_ENFANCE_2024'],
      },
    ],
  },
  nonPublie(
    'emp-14',
    'Aucune proposition publiée ne précise le statut social des indépendants, la requalification des travailleurs de plateformes ou leurs droits collectifs.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU'],
  ),
  nonPublie(
    'emp-15',
    'Le guichet unique général ne documente pas une réforme de France Travail : aucune organisation, moyen ou règle de contrôle et d’accompagnement des demandeurs d’emploi n’est publié.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'DARES_RSA_2025'],
  ),
]
