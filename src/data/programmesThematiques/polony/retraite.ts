import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Retraite, 15 axes ; le programme complet chiffré est annoncé pour janvier 2027. */
export const MESURES_POLONY_RETRAITE: readonly MesureThematique[] = [
  {
    axeId: 'ret-1',
    titre: 'Pas d’âge pivot, arbitrage individuel par points',
    resume:
      'La vidéo refuse un âge pivot unique et présente un arbitrage entre départ plus tôt avec une pension réduite et travail plus long avec une pension meilleure. Aucun âge légal cible ni paramètre de décote n’est publié.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'COR_RAPPORT', 'DREES_EVSI_2025'],
    impactsFond: [
      {
        dimensionId: 'ret-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La souplesse de départ peut mieux tenir compte des carrières et de la santé, mais son effet dépend des incitations financières et des possibilités réelles de maintien en emploi.',
        refs: ['COR_RAPPORT', 'DREES_EVSI_2025'],
      },
    ],
  },
  {
    axeId: 'ret-2',
    titre: 'Un euro cotisé ouvre les mêmes droits',
    resume:
      'Le principe d’un euro cotisé ouvrant les mêmes droits est affirmé dans la vidéo. Le nombre de trimestres ou d’annuités requis, la valeur du point et les règles de taux plein ne sont pas précisés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'COR_RAPPORT'],
  },
  {
    axeId: 'ret-3',
    titre: 'Répartition par points avec une part de capitalisation sur 15 à 20 ans',
    resume:
      'La vidéo envisage une retraite par répartition complétée par une capitalisation étalée sur 15 à 20 ans. Elle refuse une double cotisation immédiate, mais le taux, le financement de transition et le rendement cible ne sont pas chiffrés.',
    badgeChiffre: 'Transition 15–20 ans',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'BARR_DIAMOND_2009', 'OCDE_PENSIONS_2025'],
    impactsFond: [
      {
        dimensionId: 'ret-d2',
        amplitude: -0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une part capitalisée peut diversifier le financement, mais la transition peut créer un besoin de double financement et déplacer le risque vers les assurés.',
        attenuePar:
          'L’étalement sur 15 à 20 ans et le refus d’une double cotisation immédiate limitent le choc de transition, sans en publier le coût net.',
        theses: {
          theseFavorable:
            'Un pilier capitalisé progressif peut diversifier les sources de financement et constituer une épargne longue pour les générations futures.',
          risqueOuCritique:
            'Pendant la transition, les cotisations peuvent devoir financer à la fois les pensions actuelles et les nouveaux comptes, avec un risque de marché supporté par les assurés.',
        },
        refs: ['BARR_DIAMOND_2009', 'OCDE_PENSIONS_2025', 'COR_RAPPORT'],
      },
    ],
  },
  nonPublie(
    'ret-4',
    'Aucun minimum de pension, lien avec le SMIC ou seuil de pauvreté n’est publié dans les sources disponibles ; la protection des modestes est un principe général sans barème.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IPP_RETRAITES_2023'],
  ),
  {
    axeId: 'ret-5',
    titre: 'Désindexation des pensions supérieures à 2 500 € par mois',
    resume:
      'Le projet propose de ne pas indexer les pensions supérieures à 2 500 € par mois, tout en protégeant les pensions modestes. Le traitement exact du seuil, des pensions proches et de l’abattement fiscal n’est pas détaillé.',
    badgeChiffre: 'Seuil de 2 500 €/mois',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IPP_RETRAITES_2023'],
    impactsFond: [
      {
        dimensionId: 'ret-d3',
        amplitude: -0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La désindexation réduit la dépense mais fait perdre du pouvoir d’achat aux pensions concernées ; la protection des modestes limite sans supprimer ce risque.',
        attenuePar:
          'Le dispositif est limité aux pensions supérieures à 2 500 € et présenté comme préservant les retraités modestes.',
        theses: {
          theseFavorable:
            'Concentrer l’effort sur les pensions les plus élevées peut dégager des économies tout en protégeant les retraités les plus fragiles.',
          risqueOuCritique:
            'Une désindexation peut éroder durablement le niveau de vie des retraités concernés et créer des effets de seuil près du barème.',
        },
        refs: ['IPP_RETRAITES_2023', 'COR_RAPPORT'],
      },
    ],
  },
  {
    axeId: 'ret-6',
    titre: 'Travail sur la pénibilité dans la réforme par points',
    resume:
      'La réforme doit examiner la pénibilité et les départs anticipés dans le nouveau système par points. Les critères d’exposition, les métiers concernés et les droits associés ne sont pas arrêtés dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025', 'COR_RAPPORT'],
    impactsFond: [
      {
        dimensionId: 'ret-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Prendre en compte la pénibilité peut éviter des départs prématurés subis et des inégalités d’espérance de vie en bonne santé, sans critères opérationnels publiés.',
        refs: ['DREES_EVSI_2025', 'COR_RAPPORT'],
      },
    ],
  },
  {
    axeId: 'ret-7',
    titre: 'Carrières et maintien en emploi après 60 ans',
    resume:
      'La vidéo demande une politique des carrières et du maintien en emploi après 60 ans pour rendre l’arbitrage de départ réellement possible. Aucune cible chiffrée d’emploi des seniors ou de carrière longue n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025', 'OCDE_PENSIONS_2025'],
    impactsFond: [
      {
        dimensionId: 'ret-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le maintien en emploi est une condition essentielle de la souplesse de départ, mais les sorties par chômage, maladie ou pénibilité peuvent limiter son effet.',
        refs: ['DREES_EVSI_2025', 'OCDE_PENSIONS_2025'],
      },
    ],
  },
  {
    axeId: 'ret-8',
    titre: 'Système universel par points recherché',
    resume:
      'La candidate recherche un système universel par points, présenté comme plus lisible et équitable. Le sort des régimes spéciaux et de la fonction publique n’est pas détaillé dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'BARR_DIAMOND_2009', 'COR_RAPPORT'],
    impactsFond: [
      {
        dimensionId: 'ret-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'L’universalisation peut clarifier les droits et la portabilité, mais la convergence des régimes peut générer des coûts de transition et des conflits sociaux.',
        theses: {
          theseFavorable:
            'Des règles communes par points peuvent améliorer la lisibilité des droits et faciliter les mobilités entre statuts et carrières.',
          risqueOuCritique:
            'La convergence de régimes aux règles très différentes peut créer des perdants, des contentieux et un coût de transition non chiffré.',
        },
        refs: ['BARR_DIAMOND_2009', 'COR_RAPPORT'],
      },
    ],
  },
  {
    axeId: 'ret-9',
    titre: 'CSG élargie et contribution sur les gains d’automatisation',
    resume:
      'Le financement doit reposer sur une CSG à assiette élargie et une contribution sur les gains d’automatisation versés en dividendes. Les documents du FMI analysent plusieurs options fiscales sans recommander un taux précis ; aucun rendement n’est publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION'],
    impactsFond: [
      {
        dimensionId: 'ret-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Élargir l’assiette peut diversifier le financement des retraites, mais la base et l’incidence d’une contribution sur les dividendes d’automatisation restent indéterminées.',
        theses: {
          theseFavorable:
            'Faire participer les revenus du capital et les gains de productivité peut réduire la pression sur les seuls salaires.',
          risqueOuCritique:
            'Une assiette mal définie peut être contournée ou pénaliser l’investissement ; les analyses du FMI ne valident pas un rendement précis pour cette taxe.',
        },
        refs: ['FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION', 'COR_RAPPORT'],
      },
    ],
  },
  {
    axeId: 'ret-10',
    titre: 'Désindexation au-dessus de 2 500 € et abattement non documenté',
    resume:
      'La mesure de participation des retraités aisés reprend le seuil de 2 500 € par mois. Aucune suppression ou réforme de l’abattement fiscal de 10 % n’est publiée ; aucun impact supplémentaire n’est compté pour éviter un doublon avec la mesure de désindexation ci-dessus.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'IPP_RETRAITES_2023'],
  },
  nonPublie(
    'ret-11',
    'Aucun coût ou économie nette, ni coût de transition chiffré, n’est publié ; le programme intégral et son bouclage sont annoncés pour janvier 2027.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'COR_RAPPORT', 'BARR_DIAMOND_2009'],
  ),
  {
    axeId: 'ret-12',
    titre: 'Arbitrage entre départ plus tôt et travail plus long',
    resume:
      'Le système doit permettre de choisir entre une pension moindre en partant plus tôt et une pension meilleure en travaillant plus longtemps. Les règles de retraite progressive et de cumul emploi-retraite ne sont pas chiffrées.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'OCDE_PENSIONS_2025', 'DREES_EVSI_2025'],
    impactsFond: [
      {
        dimensionId: 'ret-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Des choix de transition plus souples peuvent améliorer l’adéquation entre santé, emploi et pension, sous réserve d’une information et d’incitations lisibles.',
        refs: ['OCDE_PENSIONS_2025', 'DREES_EVSI_2025'],
      },
    ],
  },
  nonPublie(
    'ret-13',
    'La politique familiale générale ne documente ni les conditions de ressources, ni le taux de réversion, ni les majorations pour enfants dans le futur système.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IPP_RETRAITES_2023'],
  ),
  nonPublie(
    'ret-14',
    'L’entrée plus précoce dans la vie active est souhaitée, mais aucun rachat, validation gratuite ou prise en compte des années d’études et d’apprentissage n’est publié.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'COR_RAPPORT'],
  ),
  {
    axeId: 'ret-15',
    titre: 'Valeur du point protégée par une loi organique',
    resume:
      'La vidéo propose de protéger la valeur du point par une loi organique afin d’éviter sa modification discrétionnaire. Aucune règle automatique d’équilibre financier ou de gouvernance paritaire n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'COR_RAPPORT', 'BARR_DIAMOND_2009'],
    impactsFond: [
      {
        dimensionId: 'ret-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une protection juridique de la valeur du point peut renforcer la confiance et la prévisibilité des droits, sans garantir à elle seule l’équilibre financier.',
        refs: ['COR_RAPPORT', 'BARR_DIAMOND_2009'],
      },
    ],
  },
]

export const REFERENTIEL_POLONY_RETRAITE: EvaluationReferentielCandidat = {
  criteres: [
    critere('ret-c1', 0.25, 'Les principes de financement sont affirmés, mais aucun solde des régimes à 2030–2040 ni trajectoire de cotisations n’est chiffré.', ['POLONY_VIDEO_REVENU', 'COR_RAPPORT']),
    critere('ret-c2', 0.5, 'La protection des pensions modestes est affichée et les plus hautes pensions sont ciblées, sans minimum de pension ni barème publié.', ['POLONY_MESURES', 'IPP_RETRAITES_2023']),
    critere('ret-c3', 0.5, 'Pénibilité, carrières et maintien après 60 ans sont explicitement à travailler, sans critères ni droits opérationnels arrêtés.', ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025']),
    critere('ret-c4', 0.25, 'La capitalisation est étalée sur 15 à 20 ans, mais le coût de transition et le besoin de double financement ne sont pas chiffrés.', ['POLONY_VIDEO_REVENU', 'BARR_DIAMOND_2009']),
  ],
}
