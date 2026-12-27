import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere, unpublished } from './shared'

/** Natacha Polony — Démocratie, 15 axes ; les références sur le RIC et les peines sont bornées à leur objet réel. */
export const POLONY_DEMOCRACY_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'dem-1',
    title: 'Souveraineté populaire et RIC, sans VIe République annoncée',
    summary:
      'La candidate présente sa candidature comme une restitution du pouvoir au peuple et propose des référendums d’initiative citoyenne. Aucune Assemblée constituante ni VIe République n’est annoncée dans les sources disponibles.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'revision-constitution',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'VENISE_CC'],
  },
  unpublished(
    'dem-2',
    'Aucun mode de scrutin législatif, dose de proportionnelle ou réforme du découpage électoral n’est publié dans les sources disponibles.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'LIJPHART_2012'],
  ),
  unpublished(
    'dem-3',
    'Aucune position précise sur l’article 49.3, les droits de l’opposition ou le contrôle parlementaire n’est publiée ; le discours sur la souveraineté ne suffit pas à les documenter.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'VENISE_CC'],
  ),
  {
    axisId: 'dem-4',
    title: 'Référendum d’initiative citoyenne constitutionnel, législatif et abrogatif',
    summary:
      'Le RIC permet une révision constitutionnelle avec 1 million de signatures en 18 mois, une proposition de loi avec 500 000 signatures en un an et l’abrogation d’une loi nouvellement votée avec 500 000 signatures en 100 jours. Les lois budgétaires sont exclues.',
    numericBadge: '1 M signatures / 18 mois',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'sans-objet',
    legalVector: 'revision-constitution',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'FELD_MATSUSAKA_2003', 'LIJPHART_2012', 'VENISE_CC'],
    substanceImpacts: [
      {
        dimensionId: 'dem-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification: 'Élargir l’initiative citoyenne ou le champ du référendum accroît la participation directe, avec des effets qui dépendent des seuils et du cadre.',
        theses: {
          favorableThesis: 'La participation directe peut renforcer la légitimité des décisions.',
          riskOrCritique: 'Sans seuils ni garde-fous, les consultations peuvent polariser ou court-circuiter le Parlement.',
        },
        refs: ['FELD_MATSUSAKA_2003', 'LIJPHART_2012', 'VENISE_CC'],
      },
      {
        dimensionId: 'dem-d2',
        amplitude: -0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        precedentIds: ['P-DEM-2'],
        justification: 'Un RIC pouvant réviser la Constitution passe hors de la procédure de l’article 89.',
        theses: {
          favorableThesis: 'Le peuple souverain doit pouvoir trancher en dernier ressort.',
          riskOrCritique: 'Réviser la Constitution hors de l’article 89, passer outre une censure ou voter sans contrôle préalable affaiblit les garanties.',
        },
        refs: ['VENISE_CC'],
      },
    ],
  },
  {
    axisId: 'dem-6',
    title: 'Simplification administrative et guichet unique',
    summary: 'Le projet annonce une rationalisation des dépenses de fonctionnement, une simplification de l’organisation administrative et un guichet unique. Aucune suppression d’agence ni économie nette chiffrée n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PAYSANS', 'COUR_COMPTES'],
    substanceImpacts: [
      {
        dimensionId: 'dem-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification: 'La simplification et le guichet unique, sans suppression de structures annoncée, peuvent réduire les délais ; les gains dépendent des moyens conservés.',
        refs: ['COUR_COMPTES', 'RAPPORT_WOERTH_2024'],
      },
    ],
  },
  {
    axisId: 'dem-7',
    title: 'Refus d’une règle d’or constitutionnelle',
    summary:
      'La candidate refuse d’inscrire une règle d’or budgétaire dans la Constitution et privilégie des lois de programmation. Ce refus ne vaut pas absence de contrainte budgétaire.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'HCFP', 'VENISE_CC'],
  },
  unpublished(
    'dem-8',
    'Le RIC abrogatif ne documente pas une révocation des élus ; aucune règle sur le cumul des mandats, le nombre de parlementaires ou le statut des élus n’est publiée.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU'],
  ),
  {
    axisId: 'dem-9',
    title: 'Pantouflage encadré et lanceurs d’alerte protégés',
    summary:
      'La candidate annonce la lutte contre la corruption et les conflits d’intérêts, un encadrement strict des passages entre fonctions publiques et intérêts privés et la protection des lanceurs d’alerte. Aucun dispositif précis sur la HATVP ou le lobbying.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_DISCOURS', 'POLONY_VISION'],
  },
  {
    axisId: 'dem-10',
    title: 'Justice : peines planchers, parquet spécialisé et bloc de constitutionnalité',
    summary:
      'Le projet instaure des peines de prison fermes, courtes, immédiates et incompressibles dès la première condamnation pour violences physiques volontaires, infraction avec arme ou narcotrafic. La vidéo demande aussi de réexaminer le bloc de constitutionnalité et de spécialiser le parquet ; elle associe prison, formation obligatoire et travail.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'revision-constitution',
    executionCapacity: 'contrainte-majeure',
    refs: [
      'POLONY_MESURES',
      'POLONY_VIDEO_REVENU',
      'POLONY_ENFANTS',
      'VENISE_CC',
      'CEPEJ_JUSTICE_2024',
      'NAGIN_2013',
      'NAGIN_NIJ_2013',
      'PETRICH_ET_AL_2021',
    ],
    substanceImpacts: [
      {
        dimensionId: 'dem-d2',
        amplitude: -0.5,
        horizon: 'court-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Les peines planchers peuvent rendre la sanction plus certaine, mais les évaluations sur leur effet dissuasif sont mitigées et ne valident pas une peine incompressible générale ; la réinsertion et les moyens judiciaires restent déterminants.',
        mitigatedBy:
          'La vidéo prévoit des peines courtes dès la première infraction, une formation obligatoire et un travail d’utilité sociale pour réinsérer plutôt que laisser les détenus dans leur milieu.',
        theses: {
          favorableThesis:
            'Une sanction rapide et certaine peut renforcer la crédibilité de la réponse pénale et interrompre plus tôt certaines trajectoires délinquantes.',
          riskOrCritique:
            'Les peines planchers peuvent surtout allonger l’incarcération sans effet dissuasif additionnel, aggraver la surpopulation et réduire la marge d’individualisation des juges.',
        },
        refs: ['NAGIN_2013', 'NAGIN_NIJ_2013', 'PETRICH_ET_AL_2021', 'VENISE_CC', 'CEPEJ_JUSTICE_2024'],
      },
    ],
  },
  unpublished(
    'dem-11',
    'Aucune position publiée ne concerne le vote à 16 ans, le vote blanc, le vote des étrangers aux élections locales ou le vote obligatoire.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU'],
  ),
  {
    axisId: 'dem-12',
    title: 'Critique de la concentration des médias, sans seuil publié',
    summary:
      'Dans La France, corps et âme (2026), la candidate critique la concentration des médias entre les mains de « quelques milliardaires ». Aucun seuil anti-concentration, statut juridique des rédactions ni dispositif législatif précis n’est publié à ce stade.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_CULTURE2027_2026', 'CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
  },
  {
    axisId: 'dem-13',
    title: 'Formation anti-désinformation, PME et surveillance outre-mer',
    summary:
      'La vidéo demande d’informer et de former la population sans propagande, d’aider les PME à la sécurité économique et de renforcer la surveillance dans les Outre-mer. Les moyens et la doctrine de riposte ne sont pas chiffrés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'VENISE_CC', 'SIPRI_IISS_2025'],
    substanceImpacts: [
      {
        dimensionId: 'dem-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La formation et la protection des PME peuvent réduire la vulnérabilité aux ingérences, sans dispositif de mesure d’effet ni moyens détaillés.',
        refs: ['VENISE_CC', 'SIPRI_IISS_2025', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axisId: 'dem-14',
    title: 'Pacte production-salaires et Participation',
    summary: 'L’État, les entreprises et les syndicats négocieraient un pacte reliant politique industrielle, salaires et organisation du travail, et un nouveau pacte de Participation associerait les salariés aux décisions. Rôle du CESE et conventions citoyennes non précisés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'sans-objet',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'LIJPHART_2012'],
    substanceImpacts: [
      {
        dimensionId: 'dem-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une négociation tripartite peut donner une assise collective aux réformes, mais son issue dépend de la représentation des partenaires et des contreparties réellement acceptées.',
        refs: ['LIJPHART_2012', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axisId: 'dem-15',
    title: 'Négociations avec l’UE et la CEDH dans le respect affiché des traités',
    summary:
      'La candidate veut associer la France aux réflexions européennes sur l’interprétation de la CEDH et renégocier certains accords, tout en maintenant l’euro et sans annoncer de sortie immédiate de la Convention. Le rapport de force et les issues juridiques ne sont pas garantis.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-ue-ou-traite',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_MONNAIE', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'VENISE_CC'],
    substanceImpacts: [
      {
        dimensionId: 'dem-d2',
        amplitude: -0.5,
        horizon: 'long-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Une remise en cause de juridictions européennes peut réduire la sécurité juridique, même si le maintien affiché dans l’euro et les traités limite le scénario de rupture.',
        mitigatedBy:
          'Le projet affiche le maintien dans l’euro et une démarche de négociation avec les autres États plutôt qu’une sortie immédiate des traités.',
        theses: {
          favorableThesis:
            'Une coordination entre États peut faire évoluer l’interprétation de règles jugées inadaptées sans rupture unilatérale.',
          riskOrCritique:
            'La contestation répétée des juridictions peut affaiblir la prévisibilité du droit, la protection des droits fondamentaux et la confiance des partenaires.',
        },
        refs: ['VENISE_CC', 'POLONY_MONNAIE', 'CEDH_HIRSI_JAMAA_2012'],
      },
    ],
  },
  {
    axisId: 'dem-16',
    title: 'Outils numériques et IA pour simplifier les démarches publiques',
    summary:
      'La candidate se dit favorable à l’utilisation par les administrations des outils numériques et de l’intelligence artificielle pour simplifier les procédures, limiter les démarches répétitives et faciliter les échanges entre services, ainsi qu’en appui à la correction des évaluations scolaires. Aucun budget ni calendrier de déploiement n’est publié.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_FESP_2026', 'POLONY_ECOLE'],
  },
  {
    axisId: 'dem-17',
    title: 'Gestion ciblée dans l’Éducation et titularisation des AESH',
    summary:
      'Dans l’Éducation nationale, le projet prévoit la fonctionnarisation des AESH (statut d’assistant pédagogique à temps complet), l’affectation des enseignants sur poste précis et la fin de la double mobilité des débutants. Aucune réforme générale du statut, du recrutement ou des effectifs de l’ensemble de la fonction publique n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_HANDICAP'],
  },
]

export const POLONY_DEMOCRACY_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('dem-c1', 0.5, 'Le RIC précise seuils, délais et exclusion budgétaire, mais la voie de révision et les autres réformes institutionnelles ne sont pas entièrement sécurisées.', ['POLONY_MESURES', 'VENISE_CC']),
    critere('dem-c2', 0.25, 'Aucune position publiée ne précise le 49.3, les droits du Parlement ou le mode de scrutin.', ['POLONY_PROJET', 'POLONY_VIDEO_REVENU']),
    critere('dem-c3', 0.75, 'Les trois volets du RIC sont chiffrés et datés, avec exclusion expresse des lois budgétaires.', ['POLONY_MESURES']),
    critere('dem-c4', 0.75, 'Autonomie locale, Corse et Outre-mer sont explicitement traités, sans carte définitive des compétences.', ['POLONY_CORSE', 'POLONY_OUTRE_MER', 'RAPPORT_WOERTH_2024']),
    critere('dem-c5', 0.5, 'La lutte contre la corruption, le pantouflage, la protection des lanceurs d’alerte et la critique de la concentration des médias sont annoncés, sans dispositif précis sur la HATVP, le lobbying ou des seuils médiatiques.', ['POLONY_DISCOURS', 'POLONY_VISION', 'POLONY_CULTURE2027_2026', 'POLONY_VIDEO_REVENU']),
    critere('dem-c6', 0.25, 'Les bras de fer avec les juridictions européennes et les peines incompressibles créent un risque pour l’État de droit, atténué par le maintien affiché des traités.', ['POLONY_VIDEO_REVENU', 'VENISE_CC', 'NAGIN_2013']),
  ],
}
