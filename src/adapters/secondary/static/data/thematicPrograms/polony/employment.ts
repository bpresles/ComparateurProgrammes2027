import type { ThematicMeasure } from '../../../../../../domain/programs/types'
import { unpublished } from './shared'

/** Natacha Polony — Emploi, 15 axes ; les cibles sectorielles ne sont pas additionnées en une cible nette d’emplois publics. */
export const POLONY_EMPLOYMENT_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'emp-1',
    title: '+250 € net par mois pour les bas et moyens salaires',
    summary: 'Le gain concerne les salaires jusqu’à 4 500 € brut, financé selon le discours par les niches fiscales, les aides non conditionnées aux entreprises et une refonte du financement social. L’estimation du comparateur, secteur public inclus, est de 52 Md€/an.',
    numericBadge: '+250 € net/mois',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'INSEE_SALAIRES_PRIVE_2024', 'DGAFP_REMU_2026'],
    substanceImpacts: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Le revenu net des salariés concernés augmente mécaniquement, mais l’effet net sur emploi, heures et répartition dépend du financement et du coût du travail non publiés.',
        theses: {
          favorableThesis:
            'Une hausse du salaire net cible les actifs qui peinent à vivre de leur travail et peut réduire la pauvreté laborieuse.',
          riskOrCritique:
            'Si le coût employeur ou les prélèvements compensateurs augmentent ailleurs, les effets sur embauches, heures et prix peuvent compenser une partie du gain.',
        },
        refs: ['INSEE_SALAIRES_PRIVE_2024', 'DUBE_2019', 'DUBE_DISTRIBUTION_2019'],
      },
    ],
  },
  {
    axisId: 'emp-2',
    title: 'Bascule progressive des cotisations vers une CSG élargie',
    summary: 'Une part des cotisations salariales et patronales doit financer la protection sociale par une CSG portant davantage sur l’ensemble des revenus, notamment du capital ; taux, assiette et répartition ne sont pas publiés. Les allègements outre-mer (LODEOM) seraient maintenus et clarifiés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'BOZIO_WASMER_2024', 'COTTET_2024', 'POLONY_OUTRE_MER'],
    substanceImpacts: [
      {
        dimensionId: 'emp-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Réduire les cotisations sur le travail peut abaisser son coût, mais l’effet emploi dépend de la part patronale effectivement allégée et de l’incidence de la CSG de remplacement.',
        theses: {
          favorableThesis:
            'Un allègement ciblé des cotisations patronales peut réduire le coût du travail et soutenir l’embauche dans les secteurs exposés.',
          riskOrCritique:
            'Si l’allègement porte surtout sur les cotisations salariales ou si la CSG pèse sur l’activité, le gain d’emploi peut être faible et le transfert seulement distributif.',
        },
        refs: ['BOZIO_WASMER_2024', 'COTTET_2024'],
      },
    ],
  },
  {
    axisId: 'emp-3',
    title: 'Pacte production-salaires et travail tout au long de la vie',
    summary: 'La vidéo critique les 35 heures et propose une négociation État, entreprises, syndicats : allègements et simplification contre hausses de salaires et éventuel travail accru. Priorité : travailler plus longtemps dans la vie, sans durée hebdomadaire cible. Outre-mer, heures supplémentaires au-delà d’un quota exonérées avec compensation.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'CREPON_2005_35H', 'CAHUC_CARCILLO_2014', 'POLONY_OUTRE_MER'],
  },
  unpublished(
    'emp-4',
    'Les sources disponibles ne fixent aucune règle nouvelle sur la durée d’indemnisation, les conditions d’affiliation, le montant ou la dégressivité de l’assurance chômage.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'UNEDIC'],
  ),
  {
    axisId: 'emp-5',
    title: 'Renforts sectoriels sans cible nette consolidée',
    summary:
      'Les engagements prévoient 20 000 médecins en service territorial, 200 000 places de garde, des AESH fonctionnaires et des moyens pour l’ONF, la justice et les territoires. Ils ne sont pas additionnés en une cible nette d’emplois publics, et la réforme de l’État prévoit des redéploiements sans volume publié.',
    precisionLevel: 'orientation',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_HANDICAP', 'POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU'],
  },
  {
    axisId: 'emp-6',
    title: 'Apprentissage sous statut scolaire et loi formation de 15 ans',
    summary: 'Places adaptées aux besoins de la Nation, apprentissage sous statut scolaire, enseignement professionnel reconstruit et financement de la reconversion des salariés touchés par l’automatisation. Loi de programmation de 15 ans (le discours évoque dix ans) ; aucune enveloppe.',
    numericBadge: 'Loi formation 15 ans',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_DISCOURS', 'POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'DEPP_RERS'],
  },
  {
    axisId: 'emp-7',
    title: 'Entrée plus précoce par l’alternance et les filières courtes',
    summary:
      'La vidéo souhaite faire entrer les jeunes plus tôt sur le marché du travail par les formations professionnelles et l’alternance avant le bac. Les formations essentielles doivent bénéficier de bourses et d’un logement prioritaire ; une expérimentation de « premier CDI outre-mer » est proposée, sans rémunération nouvelle des stages.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'DEPP_RERS'],
  },
  {
    axisId: 'emp-8',
    title: 'Maintien en emploi après 60 ans et fins de carrière choisies',
    summary:
      'La réforme par points doit permettre d’arbitrer entre départ plus tôt avec une pension moindre et travail plus long avec une pension meilleure, accompagné d’une politique de maintien en emploi après 60 ans et d’un travail sur les carrières et la pénibilité. Aucune cible chiffrée d’emploi des seniors n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'DREES_EVSI_2025', 'OCDE_PENSIONS_2025'],
  },
  {
    axisId: 'emp-9',
    title: 'Cumul du salaire et d’une part de l’allocation handicap',
    summary:
      'L’AAH pourrait être conservée en partie lorsque son bénéficiaire travaille, selon une grille progressive tenant compte des dépenses liées au handicap, en milieu ordinaire comme en ESAT. Aucune réforme générale du RSA ou de la prime d’activité n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_HANDICAP', 'DARES_MINIMA_SOCIAUX_2025'],
    substanceImpacts: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Conserver une part de l’allocation réduit la perte de revenu à la reprise d’activité et compense des dépenses spécifiques, sans grille ni coût publiés.',
        refs: ['POLONY_HANDICAP', 'DARES_MINIMA_SOCIAUX_2025'],
      },
    ],
  },
  {
    axisId: 'emp-11',
    title: 'Pacte production-salaires et nouveau pacte de Participation',
    summary: 'L’État, les entreprises et les syndicats négocieraient allègements et politique industrielle contre hausses de salaires ; un « pacte gaullien de Participation » (résultats, capital, responsabilités) serait mis en chantier. Règles et seuils non détaillés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU'],
  },
  {
    axisId: 'emp-12',
    title: 'Sous-traitance encadrée et revalorisation des métiers de l’aide à domicile',
    summary:
      'Les salariés de la sous-traitance auraient les mêmes droits que ceux des donneurs d’ordres, les contrats devraient couvrir les coûts réels et les donneurs d’ordres répondre des pertes imposées. Pour l’aide à domicile, la candidate propose un tarif horaire de référence relevé de 25 à 30 € et la réduction du temps partiel subi par mutualisation ; pénibilité et accidents du travail restent sans programme chiffré.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_FESP_2026', 'DREES_EVSI_2025'],
  },
  {
    axisId: 'emp-13',
    title: 'Droit à une garde dès 6 mois et 200 000 places',
    summary: 'Un droit national opposable à une solution de garde dès six mois doit être rendu effectif par 200 000 places supplémentaires d’ici 2032, avec priorité aux familles monoparentales. Le plan handicap ajoute un congé handicap rémunéré de 16 semaines pour les parents et proches aidants.',
    numericBadge: '200 000 places d’ici 2032',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_HANDICAP', 'POLONY_VIDEO_REVENU', 'BRUGAROLAS_2026'],
    substanceImpacts: [
      {
        dimensionId: 'emp-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'L’accueil peut lever une contrainte de garde pour les mères déjà attachées à l’emploi, mais les gains ne sont pas généralisables à toutes et la pénurie de professionnels limite le déploiement.',
        theses: {
          favorableThesis:
            'Les places supplémentaires produisent des gains d’emploi importants pour les parents déjà actifs qui ne peuvent travailler faute de solution de garde.',
          riskOrCritique:
            'Les estimations descriptives sont gonflées par le biais de publication et certains designs ITT sont non significatifs ; sans recrutements suffisants, les places promises peuvent rester vides.',
        },
        refs: ['BRUGAROLAS_2026', 'COUR_COMPTES_PETITE_ENFANCE_2024'],
      },
    ],
  },
  {
    axisId: 'emp-14',
    title: 'Présomption de salariat pour les travailleurs des plateformes',
    summary:
      'La présomption de salariat protégerait les travailleurs des plateformes lorsqu’existe un lien de subordination. Les autres volets du statut des indépendants ne sont pas précisés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS'],
  },
  unpublished(
    'emp-15',
    'Le guichet unique général ne documente pas une réforme de France Travail : aucune organisation, moyen ou règle de contrôle et d’accompagnement des demandeurs d’emploi n’est publié.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'DARES_RSA_2025'],
  ),
]
