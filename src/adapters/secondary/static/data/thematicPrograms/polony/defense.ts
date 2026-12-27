import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere, unpublished } from './shared'

/** Natacha Polony — Défense, 15 axes ; maintien dans l’OTAN et absence de nouvelle LPM chiffrée explicitement distingués. */
export const POLONY_DEFENSE_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'def-1',
    title: 'Soutien à la hausse des budgets, sans nouvelle cible chiffrée',
    summary:
      'La candidate juge légitime la hausse des budgets engagée après 2017 et refuse une surenchère guerrière. Elle ne publie ni nouveau pourcentage du PIB, ni enveloppe pluriannuelle au-delà de la LPM existante.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'LPM_2030', 'SIPRI_IISS_2025'],
  },
  {
    axisId: 'def-2',
    title: 'Reconstituer les capacités sans nouvelle LPM chiffrée',
    summary:
      'La vidéo demande de reconstituer les capacités indépendantes, notamment le renseignement et certains missiles, avant toute remise en cause des alliances. Les volumes, les délais et le financement ne sont pas publiés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'LPM_2030', 'SENAT_DEFENSE_2026'],
  },
  {
    axisId: 'def-3',
    title: 'Préserver la dissuasion et l’autonomie décisionnelle',
    summary:
      'La dissuasion nucléaire et le siège au Conseil de sécurité sont présentés comme des attributs de la puissance française. La modernisation des composantes et la doctrine détaillée ne sont pas publiées.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'LPM_2030', 'OTAN_1966_2009_IRSEM'],
  },
  {
    axisId: 'def-4',
    title: 'Maintien dans le commandement intégré de l’OTAN',
    summary:
      'La candidate juge la réintégration antérieure erreur mais refuse d’en sortir maintenant, tant que les capacités autonomes ne sont pas reconstituées. Il ne s’agit donc pas d’une proposition de sortie de l’OTAN.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'sans-objet',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
  },
  {
    axisId: 'def-5',
    title: 'Partenariats européens choisis et refus du marché unique de la défense',
    summary:
      'La France doit coopérer avec l’Italie, la Suède, le Royaume-Uni et la Pologne, tout en refusant un marché unique européen qui menacerait la BITD et l’aéronautique. Aucun fonds commun ou emprunt européen n’est publié.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'SIPRI_IISS_2025', 'LPM_2030'],
  },
  {
    axisId: 'def-6',
    title: 'Armes européennes pour Kiev, levier des sanctions et architecture de sécurité',
    summary:
      'La candidate refuse l’envoi de troupes françaises et l’escalade militaire, conditionne tout soutien militaire à l’Ukraine à des armes européennes et d’abord françaises plutôt qu’américaines, propose d’utiliser la levée des sanctions et la réouverture des échanges comme leviers de négociation avec Moscou, et défend une nouvelle architecture de sécurité européenne associant nations européennes, Ukraine, Russie et États-Unis. Aucun volume financier ni calendrier de livraison n’est chiffré.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_UKRAINE_2026', 'POLONY_QUINCY_2026', 'LPM_2030', 'SIPRI_IISS_2025', 'MORGAN_SYROPOULOS_YOTOV_2023'],
  },
  {
    axisId: 'def-7',
    title: 'BITD autonome, commande publique et maintenance navale',
    summary:
      'La commande publique doit soutenner une base industrielle et technologique de défense autonome, avec maintenance navale et capacités de production dans les territoires. Les stocks de munitions et les cadences chiffrées ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'SENAT_DEFENSE_2026'],
    substanceImpacts: [
      {
        dimensionId: 'def-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La commande publique peut réduire des dépendances industrielles, mais aucun mécanisme propre à la défense, stock ou cadence n’est publié.',
        refs: ['SENAT_DEFENSE_2026', 'SIPRI_IISS_2025', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  unpublished(
    'def-8',
    'Aucune cible d’effectifs actifs, de réserves, de fidélisation ou de conditions de service n’est publiée dans les sources disponibles.',
    ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'COUR_COMPTES_SNU_2024', 'LPM_2030'],
  ),
  unpublished(
    'def-9',
    'Aucun service national, service civique ou service écologique n’est publié ; les références historiques sur la conscription ne documentent pas une proposition de la candidate.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'COUR_COMPTES_SNU_2024', 'KELLER_2009_DRAFT', 'SUEDE_CONSCRIPTION_2017'],
  ),
  {
    axisId: 'def-10',
    title: 'Loi de programmation maritime 2027–2037',
    summary: 'Loi de programmation 2027–2037 pour la souveraineté maritime, moyens navals et aériens dans chaque bassin, forces de souveraineté assumées, partenariats (Brésil) et aucune cession des îles Éparses. Financement annuel et équipements précis non publiés.',
    numericBadge: 'Loi de programmation 2027–2037',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'LPM_2030', 'SIPRI_IISS_2025'],
    substanceImpacts: [
      {
        dimensionId: 'def-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une programmation maritime décennale peut structurer la présence dans les espaces ultramarins, sous réserve de moyens navals et de crédits effectivement votés.',
        refs: ['POLONY_OUTRE_MER', 'LPM_2030', 'SIPRI_IISS_2025'],
      },
    ],
  },
  {
    axisId: 'def-11',
    title: 'Besoins français pour le SCAF et systèmes sol-air européens',
    summary:
      'La vidéo critique le SCAF franco-allemand et demande de partir des besoins français, notamment nucléaire et porte-avions, tout en privilégiant des systèmes européens comme le SAMP/T. Les calendriers et coûts de remplacement ne sont pas chiffrés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'SENAT_DEFENSE_2026', 'LPM_2030'],
  },
  {
    axisId: 'def-12',
    title: 'Sensibilisation à la cybersécurité des PME et de la population',
    summary:
      'La vidéo demande d’aider les PME à adopter de véritables pratiques de sécurité et de mieux informer la population sur les cyberattaques et la désinformation. Les moyens de COMCYBER et la doctrine offensive ne sont pas publiés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'LPM_2030'],
  },
  {
    axisId: 'def-13',
    title: 'Surveillance satellitaire des bassins ultramarins',
    summary:
      'Le livret outre-mer prévoit une surveillance satellitaire renforcée des bassins et zones économiques exclusives ultramarins. Les capacités spatiales, les partenaires et le calendrier ne sont pas chiffrés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_OUTRE_MER', 'LPM_2030'],
    substanceImpacts: [
      {
        dimensionId: 'def-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La surveillance satellitaire peut améliorer la connaissance des espaces maritimes ultramarins, sans précision sur les capteurs et les moyens d’intervention.',
        refs: ['POLONY_OUTRE_MER', 'LPM_2030'],
      },
    ],
  },
  {
    axisId: 'def-14',
    title: 'Renseignement autonome et numérique souverain',
    summary:
      'La candidate veut reconstituer les capacités de renseignement et réduire les dépendances numériques, y compris pour les données sensibles. La doctrine IA militaire et les moyens humains et techniques ne sont pas publiés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'LPM_2030', 'SIPRI_IISS_2025'],
  },
  {
    axisId: 'def-15',
    title: 'Partenariats de souveraineté non alignés',
    summary:
      'La France doit parler avec tous les partenaires selon ses intérêts et ceux de ses alliés, sans être le supplétif d’une autre puissance. Le contrôle des exportations et les conditions de ces partenariats ne sont pas publiés.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
  },
]

export const POLONY_DEFENSE_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('def-c1', 0.25, 'La hausse des budgets est soutenue mais aucune nouvelle cible de PIB ou trajectoire LPM chiffrée n’est publiée.', ['POLONY_VIDEO_REVENU', 'LPM_2030']),
    critere('def-c2', 0.5, 'Dissuasion et autonomie de décision sont affirmées, sans position sur la modernisation des composantes ni la doctrine.', ['POLONY_VIDEO_REVENU', 'LPM_2030']),
    critere('def-c3', 0.5, 'Une industrie de défense autonome et la maintenance navale sont visées, sans stocks de munitions, cadences ni mécanisme propre.', ['POLONY_PRODUIRE', 'SENAT_DEFENSE_2026']),
    critere('def-c4', 0, 'Aucun objectif d’effectifs, de réserves ou de service national n’est publié.', ['POLONY_VIDEO_REVENU', 'COUR_COMPTES_SNU_2024']),
    critere('def-c5', 0.5, 'Maintien dans l’OTAN, partenariats européens choisis et posture négociée sur l’Ukraine sont précisés, mais le refus du marché unique limite la mutualisation.', ['POLONY_VIDEO_REVENU', 'POLONY_VIDEO_UKRAINE_2026', 'OTAN_1966_2009_IRSEM']),
    critere('def-c6', 0.5, 'Cyber, satellite, renseignement et numérique souverain sont abordés, sans doctrine IA militaire ni moyens détaillés.', ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'LPM_2030']),
  ],
}
