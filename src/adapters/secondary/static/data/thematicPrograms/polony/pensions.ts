import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere, unpublished } from './shared'

/** Natacha Polony — Retraite, 15 axes ; le programme complet chiffré est annoncé pour janvier 2027. */
export const POLONY_PENSIONS_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'ret-1',
    title: 'Pas d’âge pivot, arbitrage individuel par points',
    summary:
      'La vidéo refuse un âge pivot unique et présente un arbitrage entre départ plus tôt avec une pension réduite et travail plus long avec une pension meilleure. Aucun âge légal cible ni paramètre de décote n’est publié.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'COR_RAPPORT', 'DREES_EVSI_2025'],
  },
  {
    axisId: 'ret-2',
    title: 'Un euro cotisé ouvre les mêmes droits',
    summary:
      'Le principe d’un euro cotisé ouvrant les mêmes droits est affirmé dans la vidéo. Le nombre de trimestres ou d’annuités requis, la valeur du point et les règles de taux plein ne sont pas précisés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'COR_RAPPORT'],
  },
  {
    axisId: 'ret-3',
    title: 'Répartition par points avec une part de capitalisation sur 15 à 20 ans',
    summary:
      'La vidéo envisage une retraite par répartition complétée par une capitalisation étalée sur 15 à 20 ans. Elle refuse une double cotisation immédiate, mais le taux, le financement de transition et le rendement cible ne sont pas chiffrés.',
    numericBadge: 'Transition 15–20 ans',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'BARR_DIAMOND_2009', 'OCDE_PENSIONS_2025'],
    substanceImpacts: [
      {
        dimensionId: 'ret-d2',
        amplitude: -0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Une part capitalisée peut diversifier le financement, mais la transition peut créer un besoin de double financement et déplacer le risque vers les assurés.',
        mitigatedBy:
          'L’étalement sur 15 à 20 ans et le refus d’une double cotisation immédiate limitent le choc de transition, sans en publier le coût net.',
        theses: {
          favorableThesis:
            'Un pilier capitalisé progressif peut diversifier les sources de financement et constituer une épargne longue pour les générations futures.',
          riskOrCritique:
            'Pendant la transition, les cotisations peuvent devoir financer à la fois les pensions actuelles et les nouveaux comptes, avec un risque de marché supporté par les assurés.',
        },
        refs: ['BARR_DIAMOND_2009', 'OCDE_PENSIONS_2025', 'COR_RAPPORT'],
      },
    ],
  },
  unpublished(
    'ret-4',
    'Aucun minimum de pension, lien avec le SMIC ou seuil de pauvreté n’est publié dans les sources disponibles ; la protection des modestes est un principe général sans barème.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IPP_RETRAITES_2023'],
  ),
  {
    axisId: 'ret-5',
    title: 'Désindexation des pensions supérieures à 2 500 € par mois',
    summary:
      'Le projet propose de ne pas indexer les pensions supérieures à 2 500 € par mois, tout en protégeant les pensions modestes. Le traitement exact du seuil, des pensions proches et de l’abattement fiscal n’est pas détaillé.',
    numericBadge: 'Seuil de 2 500 €/mois',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IPP_RETRAITES_2023'],
    substanceImpacts: [
      {
        dimensionId: 'ret-d3',
        amplitude: -0.5,
        horizon: 'court-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'La désindexation réduit la dépense mais fait perdre du pouvoir d’achat aux pensions concernées ; la protection des modestes limite sans supprimer ce risque.',
        mitigatedBy:
          'Le dispositif est limité aux pensions supérieures à 2 500 € et présenté comme préservant les retraités modestes.',
        theses: {
          favorableThesis:
            'Concentrer l’effort sur les pensions les plus élevées peut dégager des économies tout en protégeant les retraités les plus fragiles.',
          riskOrCritique:
            'Une désindexation peut éroder durablement le niveau de vie des retraités concernés et créer des effets de seuil près du barème.',
        },
        refs: ['IPP_RETRAITES_2023', 'COR_RAPPORT'],
      },
    ],
  },
  {
    axisId: 'ret-6',
    title: 'Travail sur la pénibilité dans la réforme par points',
    summary:
      'La réforme doit examiner la pénibilité et les départs anticipés dans le nouveau système par points. Les critères d’exposition, les métiers concernés et les droits associés ne sont pas arrêtés dans les sources disponibles.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025', 'COR_RAPPORT'],
  },
  {
    axisId: 'ret-7',
    title: 'Carrières longues prises en compte dans le système par points',
    summary:
      'Au Grand Jury du 1er novembre 2026, la candidate indique que la réforme par points devra tenir compte des carrières longues et de la pénibilité. Aucun barème de durée cotisée, d’âge de départ anticipé ni de traitement des interruptions de carrière n’est publié ; le maintien en emploi après 60 ans est traité dans la catégorie Emploi.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_GRAND_JURY_2026', 'POLONY_VIDEO_REVENU', 'DREES_EVSI_2025', 'COR_RAPPORT'],
  },
  {
    axisId: 'ret-8',
    title: 'Système universel par points recherché',
    summary:
      'La candidate recherche un système universel par points, présenté comme plus lisible et équitable. Le sort des régimes spéciaux et de la fonction publique n’est pas détaillé dans les sources disponibles.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'BARR_DIAMOND_2009', 'COR_RAPPORT'],
  },
  {
    axisId: 'ret-9',
    title: 'CSG élargie et contribution sur les gains d’automatisation',
    summary:
      'Le financement doit reposer sur une CSG à assiette élargie et une contribution sur les gains d’automatisation versés en dividendes. Les documents du FMI analysent plusieurs options fiscales sans recommander un taux précis ; aucun rendement n’est publié.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION'],
    substanceImpacts: [
      {
        dimensionId: 'ret-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Élargir l’assiette peut diversifier le financement des retraites, mais la base et l’incidence d’une contribution sur les dividendes d’automatisation restent indéterminées.',
        theses: {
          favorableThesis:
            'Faire participer les revenus du capital et les gains de productivité peut réduire la pression sur les seuls salaires.',
          riskOrCritique:
            'Une assiette mal définie peut être contournée ou pénaliser l’investissement ; les analyses du FMI ne valident pas un rendement précis pour cette taxe.',
        },
        refs: ['FMI_SDN_2024_GENAI', 'FMI_WP_2021_187_AUTOMATION', 'COR_RAPPORT'],
      },
    ],
  },
  {
    axisId: 'ret-10',
    title: 'Désindexation au-dessus de 2 500 € et abattement de 10 % évoqué',
    summary:
      'Le document écrit de décembre 2026 retient la désindexation des pensions supérieures à 2 500 € par mois. Au Grand Jury du 1er novembre 2026, la candidate évoque également la suppression de l’abattement fiscal de 10 %, sans reprise ni chiffrage dans les mesures écrites ; aucun impact supplémentaire n’est compté pour éviter un doublon avec la désindexation.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_GRAND_JURY_2026', 'IPP_RETRAITES_2023'],
  },
  unpublished(
    'ret-11',
    'Aucun coût ou économie nette, ni coût de transition chiffré, n’est publié ; le programme intégral et son bouclage sont annoncés pour janvier 2027.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'COR_RAPPORT', 'BARR_DIAMOND_2009'],
  ),
  {
    axisId: 'ret-12',
    title: 'Arbitrage entre départ plus tôt et travail plus long',
    summary:
      'Le système doit permettre de choisir entre une pension moindre en partant plus tôt et une pension meilleure en travaillant plus longtemps. Les règles de retraite progressive et de cumul emploi-retraite ne sont pas chiffrées.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'OCDE_PENSIONS_2025', 'DREES_EVSI_2025'],
  },
  unpublished(
    'ret-13',
    'La politique familiale générale ne documente ni les conditions de ressources, ni le taux de réversion, ni les majorations pour enfants dans le futur système.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IPP_RETRAITES_2023'],
  ),
  unpublished(
    'ret-14',
    'L’entrée plus précoce dans la vie active est souhaitée, mais aucun rachat, validation gratuite ou prise en compte des années d’études et d’apprentissage n’est publié.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'COR_RAPPORT'],
  ),
  {
    axisId: 'ret-15',
    title: 'Valeur du point protégée par une loi organique',
    summary:
      'La vidéo propose de protéger la valeur du point par une loi organique afin d’éviter sa modification discrétionnaire. Aucune règle automatique d’équilibre financier ou de gouvernance paritaire n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'sans-objet',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'COR_RAPPORT', 'BARR_DIAMOND_2009'],
  },
]

export const POLONY_PENSIONS_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('ret-c1', 0.25, 'Les principes de financement sont affirmés, mais aucun solde des régimes à 2030–2040 ni trajectoire de cotisations n’est chiffré.', ['POLONY_VIDEO_REVENU', 'COR_RAPPORT']),
    critere('ret-c2', 0.5, 'La protection des pensions modestes est affichée et les plus hautes pensions sont ciblées, sans minimum de pension ni barème publié.', ['POLONY_MESURES', 'IPP_RETRAITES_2023']),
    critere('ret-c3', 0.25, 'Pénibilité, carrières longues et maintien après 60 ans sont explicitement mentionnés comme objectifs du système par points, sans critères ni droits opérationnels arrêtés.', ['POLONY_GRAND_JURY_2026', 'POLONY_VIDEO_REVENU', 'DREES_EVSI_2025']),
    critere('ret-c4', 0.25, 'La capitalisation est étalée sur 15 à 20 ans, mais le coût de transition et le besoin de double financement ne sont pas chiffrés.', ['POLONY_VIDEO_REVENU', 'BARR_DIAMOND_2009']),
  ],
}
