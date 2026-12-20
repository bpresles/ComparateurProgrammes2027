import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Défense, 15 axes ; maintien dans l’OTAN et absence de nouvelle LPM chiffrée explicitement distingués. */
export const MESURES_POLONY_DEFENSE: readonly MesureThematique[] = [
  {
    axeId: 'def-1',
    titre: 'Soutien à la hausse des budgets, sans nouvelle cible chiffrée',
    resume:
      'La candidate juge légitime la hausse des budgets engagée après 2017 et refuse une surenchère guerrière. Elle ne publie ni nouveau pourcentage du PIB, ni enveloppe pluriannuelle au-delà de la LPM existante.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'LPM_2030', 'SIPRI_IISS_2025'],
    impactsFond: [
      {
        dimensionId: 'def-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le soutien à des moyens accrus peut entretenir les capacités, mais l’absence de nouvelle trajectoire chiffrée empêche d’en mesurer l’adéquation à la haute intensité.',
        refs: ['LPM_2030', 'SIPRI_IISS_2025'],
      },
    ],
  },
  {
    axeId: 'def-2',
    titre: 'Reconstituer les capacités sans nouvelle LPM chiffrée',
    resume:
      'La vidéo demande de reconstituer les capacités indépendantes, notamment le renseignement et certains missiles, avant toute remise en cause des alliances. Les volumes, les délais et le financement ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'LPM_2030', 'SENAT_DEFENSE_2026'],
    impactsFond: [
      {
        dimensionId: 'def-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La reconstitution de capacités autonomes répond à des dépendances documentées, sans calendrier capacitaire ni financement détaillé.',
        refs: ['LPM_2030', 'SENAT_DEFENSE_2026'],
      },
    ],
  },
  {
    axeId: 'def-3',
    titre: 'Préserver la dissuasion et l’autonomie décisionnelle',
    resume:
      'La dissuasion nucléaire et le siège au Conseil de sécurité sont présentés comme des attributs de la puissance française. La modernisation des composantes et la doctrine détaillée ne sont pas publiées.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'LPM_2030', 'OTAN_1966_2009_IRSEM'],
    impactsFond: [
      {
        dimensionId: 'def-d2',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le maintien explicite de la dissuasion et de la liberté de décision préserve un socle stratégique reconnu, sans programme de modernisation chiffré.',
        refs: ['LPM_2030', 'OTAN_1966_2009_IRSEM'],
      },
    ],
  },
  {
    axeId: 'def-4',
    titre: 'Maintien dans le commandement intégré de l’OTAN',
    resume:
      'La candidate juge la réintégration antérieure erreur mais refuse d’en sortir maintenant, tant que les capacités autonomes ne sont pas reconstituées. Il ne s’agit donc pas d’une proposition de sortie de l’OTAN.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
    impactsFond: [
      {
        dimensionId: 'def-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le maintien dans le commandement intégré préserve l’interopérabilité et les garanties collectives, tout en laissant une dépendance capacitaire à réduire.',
        refs: ['OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
      },
    ],
  },
  {
    axeId: 'def-5',
    titre: 'Partenariats européens choisis et refus du marché unique de la défense',
    resume:
      'La France doit coopérer avec l’Italie, la Suède, le Royaume-Uni et la Pologne, tout en refusant un marché unique européen qui menacerait la BITD et l’aéronautique. Aucun fonds commun ou emprunt européen n’est publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'SIPRI_IISS_2025', 'LPM_2030'],
    impactsFond: [
      {
        dimensionId: 'def-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Des partenariats ciblés peuvent mutualiser des capacités sans diluer l’autonomie, mais le refus d’un marché plus intégré peut limiter les économies d’échelle européennes.',
        theses: {
          theseFavorable:
            'Des coopérations choisies selon les besoins français peuvent préserver les savoir-faire critiques tout en partageant des programmes.',
          risqueOuCritique:
            'La multiplication de programmes nationaux ou bilatéraux peut coûter plus cher et réduire l’interopérabilité par rapport à un marché européen intégré.',
        },
        refs: ['SIPRI_IISS_2025', 'LPM_2030'],
      },
    ],
  },
  nonPublie(
    'def-6',
    'Aucun niveau d’aide militaire ou financière à l’Ukraine, calendrier de livraison ou garantie de sécurité n’est publié dans les sources disponibles.',
    ['POLONY_VIDEO_REVENU', 'LPM_2030', 'SIPRI_IISS_2025'],
  ),
  {
    axeId: 'def-7',
    titre: 'BITD autonome, commande publique et maintenance navale',
    resume:
      'La commande publique doit soutenner une base industrielle et technologique de défense autonome, avec maintenance navale et capacités de production dans les territoires. Les stocks de munitions et les cadences chiffrées ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'SENAT_DEFENSE_2026'],
    impactsFond: [
      {
        dimensionId: 'def-d1',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une BITD autonome et des commandes de long terme peuvent réduire les dépendances et soutenir la montée en cadence, sous réserve de compétences et de financements.',
        refs: ['SENAT_DEFENSE_2026', 'SIPRI_IISS_2025', 'JUHASZ_LANE_RODRIK_2024'],
      },
    ],
  },
  nonPublie(
    'def-8',
    'Aucune cible d’effectifs actifs, de réserves, de fidélisation ou de conditions de service n’est publiée dans les sources disponibles.',
    ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'COUR_COMPTES_SNU_2024', 'LPM_2030'],
  ),
  nonPublie(
    'def-9',
    'Aucun service national, service civique ou service écologique n’est publié ; les références historiques sur la conscription ne documentent pas une proposition de la candidate.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'COUR_COMPTES_SNU_2024', 'KELLER_2009_DRAFT', 'SUEDE_CONSCRIPTION_2017'],
  ),
  {
    axeId: 'def-10',
    titre: 'Loi de programmation maritime 2027–2037',
    resume:
      'Le livret outre-mer annonce une loi de programmation 2027–2037 pour la souveraineté maritime, avec des moyens navals et aériens présents dans chaque bassin. Le financement annuel et les équipements précis ne sont pas publiés.',
    badgeChiffre: 'Loi de programmation 2027–2037',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'LPM_2030', 'SIPRI_IISS_2025'],
    impactsFond: [
      {
        dimensionId: 'def-d4',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une programmation maritime décennale peut structurer la présence dans les espaces ultramarins, sous réserve de moyens navals et de crédits effectivement votés.',
        refs: ['POLONY_OUTRE_MER', 'LPM_2030', 'SIPRI_IISS_2025'],
      },
    ],
  },
  {
    axeId: 'def-11',
    titre: 'Besoins français pour le SCAF et systèmes sol-air européens',
    resume:
      'La vidéo critique le SCAF franco-allemand et demande de partir des besoins français, notamment nucléaire et porte-avions, tout en privilégiant des systèmes européens comme le SAMP/T. Les calendriers et coûts de remplacement ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'SENAT_DEFENSE_2026', 'LPM_2030'],
    impactsFond: [
      {
        dimensionId: 'def-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Partir des besoins opérationnels français peut éviter des compromis capacitaires, mais les délais et surcoûts des programmes coopératifs restent un risque documenté.',
        refs: ['SENAT_DEFENSE_2026', 'LPM_2030', 'SIPRI_IISS_2025'],
      },
    ],
  },
  {
    axeId: 'def-12',
    titre: 'Sensibilisation cyber des PME et surveillance outre-mer',
    resume:
      'La vidéo demande d’aider les PME à adopter de véritables pratiques de sécurité et de mieux informer la population sur les cyberattaques et la désinformation. Les moyens de COMCYBER et la doctrine offensive ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'LPM_2030'],
    impactsFond: [
      {
        dimensionId: 'def-d4',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La sensibilisation des PME et des territoires peut réduire des vulnérabilités fréquentes, sans moyen technique ni doctrine de riposte détaillée.',
        refs: ['LPM_2030', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axeId: 'def-13',
    titre: 'Surveillance satellitaire des bassins ultramarins',
    resume:
      'Le livret outre-mer prévoit une surveillance satellitaire renforcée des bassins et zones économiques exclusives ultramarins. Les capacités spatiales, les partenaires et le calendrier ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_OUTRE_MER', 'LPM_2030'],
    impactsFond: [
      {
        dimensionId: 'def-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La surveillance satellitaire peut améliorer la connaissance des espaces maritimes ultramarins, sans précision sur les capteurs et les moyens d’intervention.',
        refs: ['POLONY_OUTRE_MER', 'LPM_2030'],
      },
    ],
  },
  {
    axeId: 'def-14',
    titre: 'Renseignement autonome et numérique souverain',
    resume:
      'La candidate veut reconstituer les capacités de renseignement et réduire les dépendances numériques, y compris pour les données sensibles. La doctrine IA militaire et les moyens humains et techniques ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'LPM_2030', 'SIPRI_IISS_2025'],
    impactsFond: [
      {
        dimensionId: 'def-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'L’autonomie du renseignement et des infrastructures numériques peut réduire des dépendances critiques, sans trajectoire capacitaire publiée.',
        refs: ['LPM_2030', 'SIPRI_IISS_2025'],
      },
    ],
  },
  {
    axeId: 'def-15',
    titre: 'Partenariats de souveraineté non alignés',
    resume:
      'La France doit parler avec tous les partenaires selon ses intérêts et ceux de ses alliés, sans être le supplétif d’une autre puissance. Le contrôle des exportations et les conditions de ces partenariats ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'OTAN_1966_2009_IRSEM', 'SIPRI_IISS_2025'],
    impactsFond: [
      {
        dimensionId: 'def-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une diplomatie de partenariats diversifiés peut préserver des marges de manœuvre, mais elle peut aussi compliquer la cohérence des alliances et des approvisionnements.',
        theses: {
          theseFavorable:
            'Parler avec plusieurs puissances permet de défendre les intérêts français sans alignement automatique sur une seule puissance.',
          risqueOuCritique:
            'Des partenariats non alignés peuvent brouiller les engagements collectifs et exposer la France à des pressions commerciales ou sécuritaires contradictoires.',
        },
        refs: ['SIPRI_IISS_2025', 'OTAN_1966_2009_IRSEM'],
      },
    ],
  },
]

export const REFERENTIEL_POLONY_DEFENSE: EvaluationReferentielCandidat = {
  criteres: [
    critere('def-c1', 0.25, 'La hausse des budgets est soutenue mais aucune nouvelle cible de PIB ou trajectoire LPM chiffrée n’est publiée.', ['POLONY_VIDEO_REVENU', 'LPM_2030']),
    critere('def-c2', 0.75, 'Dissuasion et autonomie décisionnelle sont explicitement préservées, sans programme de modernisation détaillé.', ['POLONY_VIDEO_REVENU', 'LPM_2030']),
    critere('def-c3', 0.75, 'BITD, commande publique et maintenance navale sont prioritaires, sans stocks de munitions ni cadences chiffrées.', ['POLONY_PRODUIRE', 'SENAT_DEFENSE_2026']),
    critere('def-c4', 0, 'Aucun objectif d’effectifs, de réserves ou de service national n’est publié.', ['POLONY_VIDEO_REVENU', 'COUR_COMPTES_SNU_2024']),
    critere('def-c5', 0.5, 'Maintien dans l’OTAN et partenariats européens choisis sont clairs, mais le refus du marché unique limite la mutualisation.', ['POLONY_VIDEO_REVENU', 'OTAN_1966_2009_IRSEM']),
    critere('def-c6', 0.5, 'Cyber, satellite, renseignement et numérique souverain sont abordés, sans doctrine IA militaire ni moyens détaillés.', ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'LPM_2030']),
  ],
}
