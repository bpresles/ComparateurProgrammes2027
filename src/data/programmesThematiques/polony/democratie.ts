import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Démocratie, 15 axes ; les références sur le RIC et les peines sont bornées à leur objet réel. */
export const MESURES_POLONY_DEMOCRATIE: readonly MesureThematique[] = [
  {
    axeId: 'dem-1',
    titre: 'Souveraineté populaire et RIC, sans VIe République annoncée',
    resume:
      'La candidate présente sa candidature comme une restitution du pouvoir au peuple et propose des référendums d’initiative citoyenne. Aucune Assemblée constituante ni VIe République n’est annoncée dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'revision-constitution',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'VENISE_CC'],
  },
  nonPublie(
    'dem-2',
    'Aucun mode de scrutin législatif, dose de proportionnelle ou réforme du découpage électoral n’est publié dans les sources disponibles.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'LIJPHART_2012'],
  ),
  nonPublie(
    'dem-3',
    'Aucune position précise sur l’article 49.3, les droits de l’opposition ou le contrôle parlementaire n’est publiée ; le discours sur la souveraineté ne suffit pas à les documenter.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'VENISE_CC'],
  ),
  {
    axeId: 'dem-4',
    titre: 'Référendum d’initiative citoyenne constitutionnel, législatif et abrogatif',
    resume:
      'Le RIC permet une révision constitutionnelle avec 1 million de signatures en 18 mois, une proposition de loi avec 500 000 signatures en un an et l’abrogation d’une loi nouvellement votée avec 500 000 signatures en 100 jours. Les lois budgétaires sont exclues.',
    badgeChiffre: '1 M signatures / 18 mois',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'revision-constitution',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'FELD_MATSUSAKA_2003', 'LIJPHART_2012', 'VENISE_CC'],
    impactsFond: [
      {
        dimensionId: 'dem-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le RIC peut renforcer la participation, mais Feld et Matsusaka portent sur des référendums budgétaires cantonaux et Lijphart n’étudie pas ce RIC ; les effets du dispositif national proposé restent donc débattus.',
        theses: {
          theseFavorable:
            'Des seuils et délais explicites peuvent donner aux citoyens une voie directe pour proposer ou abroger des textes, hors lois budgétaires.',
          risqueOuCritique:
            'Une initiative permanente peut simplifier des questions complexes, affaiblir la délibération parlementaire ou produire des votes mal informés ; les preuves suisses et cantonales ne se transposent pas automatiquement.',
        },
        refs: ['FELD_MATSUSAKA_2003', 'LIJPHART_2012', 'VENISE_CC'],
      },
    ],
  },
  {
    axeId: 'dem-5',
    titre: 'Autonomie fiscale et décision au niveau des communes et départements',
    resume:
      'La vidéo et les livrets territoriaux demandent davantage de décision et d’autonomie fiscale pour les collectivités, avec des adaptations pour la Corse et les Outre-mer. La carte finale des compétences et les compensations financières ne sont pas arrêtées.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_CORSE', 'RAPPORT_WOERTH_2024'],
    impactsFond: [
      {
        dimensionId: 'dem-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une subsidiarité plus claire peut rapprocher la décision des territoires, mais les transferts sans compensation ni clarification des responsabilités peuvent accroître les inégalités.',
        refs: ['RAPPORT_WOERTH_2024', 'POLONY_CORSE', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'dem-6',
    titre: 'Réforme de l’État, agences et guichet unique',
    resume:
      'Le projet annonce une rationalisation des dépenses de fonctionnement, une simplification administrative et un guichet unique, avec une revue des agences et des normes. Aucune économie nette chiffrée ni liste d’agences supprimées n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PAYSANS', 'COUR_COMPTES'],
    impactsFond: [
      {
        dimensionId: 'dem-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La simplification et la coordination des guichets peuvent réduire les délais et doublons, mais les gains dépendent d’une revue précise des processus et des moyens conservés.',
        refs: ['COUR_COMPTES', 'RAPPORT_WOERTH_2024'],
      },
    ],
  },
  {
    axeId: 'dem-7',
    titre: 'Refus d’une règle d’or constitutionnelle et objectif de déficit sous 3 % en 2032',
    resume:
      'La candidate refuse d’inscrire une règle d’or budgétaire dans la Constitution et privilégie des lois de programmation avec un objectif de déficit public sous 3 % du PIB d’ici 2032. Ce refus ne vaut pas absence de contrainte budgétaire.',
    badgeChiffre: 'Déficit < 3 % en 2032',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'HCFP', 'VENISE_CC'],
    impactsFond: [
      {
        dimensionId: 'dem-d2',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Un objectif législatif peut préserver la flexibilité démocratique, mais la littérature sur les règles budgétaires ne permet pas de conclure sans trajectoire annuelle et mécanismes de correction.',
        theses: {
          theseFavorable:
            'Éviter un verrou constitutionnel laisse au législateur la possibilité d’arbitrer entre investissement, crise et équilibre des comptes.',
          risqueOuCritique:
            'Sans règle crédible ni trajectoire contraignante, l’objectif de déficit peut rester déclaratif et laisser dériver la dette.',
        },
        refs: ['VENISE_CC', 'HCFP', 'EYRAUD_WEBER_2013'],
      },
    ],
  },
  nonPublie(
    'dem-8',
    'Le RIC abrogatif ne documente pas une révocation des élus ; aucune règle sur le cumul des mandats, le nombre de parlementaires ou le statut des élus n’est publiée.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU'],
  ),
  nonPublie(
    'dem-9',
    'Aucune règle publiée ne précise les moyens de la HATVP, l’encadrement du lobbying, les cabinets de conseil ou les conflits d’intérêts ; le discours anti-lobbies ne suffit pas.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU'],
  ),
  {
    axeId: 'dem-10',
    titre: 'Justice : peines planchers, parquet spécialisé et bloc de constitutionnalité',
    resume:
      'Le projet instaure des peines de prison fermes, courtes, immédiates et incompressibles dès la première condamnation pour violences physiques volontaires, infraction avec arme ou narcotrafic. La vidéo demande aussi de réexaminer le bloc de constitutionnalité et de spécialiser le parquet ; elle associe prison, formation obligatoire et travail.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'revision-constitution',
    capaciteExecution: 'contrainte-majeure',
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
    impactsFond: [
      {
        dimensionId: 'dem-d2',
        amplitude: -0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Les peines planchers peuvent rendre la sanction plus certaine, mais les évaluations sur leur effet dissuasif sont mitigées et ne valident pas une peine incompressible générale ; la réinsertion et les moyens judiciaires restent déterminants.',
        attenuePar:
          'La vidéo prévoit des peines courtes dès la première infraction, une formation obligatoire et un travail d’utilité sociale pour réinsérer plutôt que laisser les détenus dans leur milieu.',
        theses: {
          theseFavorable:
            'Une sanction rapide et certaine peut renforcer la crédibilité de la réponse pénale et interrompre plus tôt certaines trajectoires délinquantes.',
          risqueOuCritique:
            'Les peines planchers peuvent surtout allonger l’incarcération sans effet dissuasif additionnel, aggraver la surpopulation et réduire la marge d’individualisation des juges.',
        },
        refs: ['NAGIN_2013', 'NAGIN_NIJ_2013', 'PETRICH_ET_AL_2021', 'VENISE_CC', 'CEPEJ_JUSTICE_2024'],
      },
    ],
  },
  nonPublie(
    'dem-11',
    'Aucune position publiée ne concerne le vote à 16 ans, le vote blanc, le vote des étrangers aux élections locales ou le vote obligatoire.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU'],
  ),
  nonPublie(
    'dem-12',
    'La biographie de journaliste ne documente ni seuils anti-concentration, ni statut des rédactions, ni gouvernance de l’audiovisuel public.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'CAGE_MEDIAS_2020', 'ARCOM_CULTURE'],
  ),
  {
    axeId: 'dem-13',
    titre: 'Formation anti-désinformation, PME et surveillance outre-mer',
    resume:
      'La vidéo demande d’informer et de former la population sans propagande, d’aider les PME à la sécurité économique et de renforcer la surveillance dans les Outre-mer. Les moyens et la doctrine de riposte ne sont pas chiffrés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'VENISE_CC', 'SIPRI_IISS_2025'],
    impactsFond: [
      {
        dimensionId: 'dem-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La formation et la protection des PME peuvent réduire la vulnérabilité aux ingérences, sans dispositif de mesure d’effet ni moyens détaillés.',
        refs: ['VENISE_CC', 'SIPRI_IISS_2025', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axeId: 'dem-14',
    titre: 'Pacte production-salaires avec les syndicats',
    resume:
      'L’État, les entreprises et les syndicats doivent négocier un pacte reliant allègements, simplification et politique industrielle à des hausses de salaires et à l’organisation du travail. Le rôle du CESE et les conventions citoyennes ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'LIJPHART_2012'],
    impactsFond: [
      {
        dimensionId: 'dem-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une négociation tripartite peut donner une assise collective aux réformes, mais son issue dépend de la représentation des partenaires et des contreparties réellement acceptées.',
        refs: ['LIJPHART_2012', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axeId: 'dem-15',
    titre: 'Négociations avec l’UE et la CEDH dans le respect affiché des traités',
    resume:
      'La candidate veut associer la France aux réflexions européennes sur l’interprétation de la CEDH et renégocier certains accords, tout en maintenant l’euro et sans annoncer de sortie immédiate de la Convention. Le rapport de force et les issues juridiques ne sont pas garantis.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MONNAIE', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'VENISE_CC'],
    impactsFond: [
      {
        dimensionId: 'dem-d2',
        amplitude: -0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une remise en cause de juridictions européennes peut réduire la sécurité juridique, même si le maintien affiché dans l’euro et les traités limite le scénario de rupture.',
        attenuePar:
          'Le projet affiche le maintien dans l’euro et une démarche de négociation avec les autres États plutôt qu’une sortie immédiate des traités.',
        theses: {
          theseFavorable:
            'Une coordination entre États peut faire évoluer l’interprétation de règles jugées inadaptées sans rupture unilatérale.',
          risqueOuCritique:
            'La contestation répétée des juridictions peut affaiblir la prévisibilité du droit, la protection des droits fondamentaux et la confiance des partenaires.',
        },
        refs: ['VENISE_CC', 'POLONY_MONNAIE', 'CEDH_HIRSI_JAMAA_2012'],
      },
    ],
  },
]

export const REFERENTIEL_POLONY_DEMOCRATIE: EvaluationReferentielCandidat = {
  criteres: [
    critere('dem-c1', 0.5, 'Le RIC précise seuils, délais et exclusion budgétaire, mais la voie de révision et les autres réformes institutionnelles ne sont pas entièrement sécurisées.', ['POLONY_MESURES', 'VENISE_CC']),
    critere('dem-c2', 0.25, 'Aucune position publiée ne précise le 49.3, les droits du Parlement ou le mode de scrutin.', ['POLONY_PROJET', 'POLONY_VIDEO_REVENU']),
    critere('dem-c3', 0.75, 'Les trois volets du RIC sont chiffrés et datés, avec exclusion expresse des lois budgétaires.', ['POLONY_MESURES']),
    critere('dem-c4', 0.75, 'Autonomie locale, Corse et Outre-mer sont explicitement traités, sans carte définitive des compétences.', ['POLONY_CORSE', 'POLONY_OUTRE_MER', 'RAPPORT_WOERTH_2024']),
    critere('dem-c5', 0.25, 'Les règles de probité, de lobbying et de statut des élus ne sont pas publiées, malgré des orientations sur la justice.', ['POLONY_PROJET', 'POLONY_VIDEO_REVENU']),
    critere('dem-c6', 0.25, 'Les bras de fer avec les juridictions européennes et les peines incompressibles créent un risque pour l’État de droit, atténué par le maintien affiché des traités.', ['POLONY_VIDEO_REVENU', 'VENISE_CC', 'NAGIN_2013']),
  ],
}
