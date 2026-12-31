import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere } from './shared'

/** Natacha Polony — Éducation, 15 axes ; les preuves sur la lecture ne sont pas étendues à toutes les méthodes. */
export const POLONY_EDUCATION_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'edu-1',
    title: 'Salaires des professeurs : +20 à 30 % sur le quinquennat',
    summary: 'Revalorisation de 20 à 30 % pendant le quinquennat (discours du 12/12/2026), au moins 20 % selon le livre École, surtout en milieu de carrière, vers la moyenne OCDE. Professeurs « pairs experts » mieux payés ou déchargés et concertation reconnue dans le service. Coût et financement non publiés.',
    numericBadge: '+20 à 30 % sur le quinquennat',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_DISCOURS', 'POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_ECOLIERS', 'DOLTON_MARCENARO_2011'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification: 'Une revalorisation salariale améliore la position relative des enseignants, facteur d’attractivité ; aucune source du registre ne fixe de seuil permettant de graduer.',
        refs: ['DOLTON_MARCENARO_2011', 'DEPP_RERS', 'POLONY_MESURES'],
      },
    ],
  },
  {
    axisId: 'edu-2',
    title: 'Écoles normales dès le bac et 100 heures de formation par an',
    summary: 'Écoles normales dès le bac avec études rémunérées et 100 heures de formation continue par an, intégrées au service et payées. Loi de programmation sur dix ans, affectation sur poste précis à la place du mouvement déconcentré et fin de la double mobilité des débutants. Volumes et coût non publiés.',
    numericBadge: '100 h de formation/an',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'HATTIE_2009'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La formation continue et le travail entre pairs peuvent améliorer les pratiques, mais les 100 heures ne produisent un effet que si elles sont articulées aux besoins des élèves et au temps de classe.',
        refs: ['HATTIE_2009', 'DOLTON_MARCENARO_2011'],
      },
    ],
  },
  {
    axisId: 'edu-3',
    title: 'Fondamentaux : méthodes probantes et lecture syllabique',
    summary: 'Programmes recentrés sur lire, écrire, compter, raisonner et une langue vivante ; méthodes probantes évaluées en partenariat avec la recherche, lecture syllabique, plus d’activités manuelles, artistiques et techniques, soutien intensif outre-mer.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_ECOLE', 'POLONY_ECOLIERS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'EHRI_NRP_2001', 'CASTLES_RASTLE_NATION_2018', 'POLONY_OUTRE_MER'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d1',
        amplitude: 1,
        horizon: 'court-terme',
        evidenceLevel: 'consensus-empirique',
        justification:
          'Les synthèses et essais sur l’enseignement phonique systématique montrent des gains en lecture, notamment pour les élèves en difficulté ; cette conclusion ne couvre pas l’ensemble des certifications ou des pratiques pédagogiques citées.',
        refs: ['EHRI_NRP_2001', 'CASTLES_RASTLE_NATION_2018'],
      },
    ],
  },
  {
    axisId: 'edu-4',
    title: 'Priorité au primaire, effectifs réduits et groupes de compétences',
    summary: 'Le livre École veut inverser les financements au profit du primaire, d’abord la maternelle, pour réduire le nombre d’élèves par classe, avec groupes de compétences jusqu’à la fin du lycée, tutorat et moyens renforcés pour les classes comptant beaucoup d’élèves allophones. Un moratoire suspendrait les fermetures d’écoles rurales, avec une carte scolaire pensée sur trois ans. Aucun seuil ni montant.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'POLONY_GRAND_JURY_2026', 'PROJECT_STAR'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d1',
        amplitude: 0.5,
        horizon: 'court-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Des effectifs réduits au primaire et un soutien ciblé peuvent aider les élèves fragiles, mais les effets varient selon l’ampleur de la réduction, non chiffrée, et l’organisation des groupes.',
        theses: {
          favorableThesis:
            'Un tutorat intensif et des groupes temporaires ciblés peuvent corriger rapidement les lacunes sans attendre une réduction générale des effectifs.',
          riskOrCritique:
            'Des groupes figés peuvent stigmatiser les élèves et réduire les interactions ; les gains de taille de classe ne sont pas garantis sans moyens supplémentaires.',
        },
        refs: ['PROJECT_STAR', 'PIKETTY_VALDENAIRE_2006', 'HATTIE_2009'],
      },
    ],
  },
  {
    axisId: 'edu-5',
    title: 'Autonomie des établissements, statut des directeurs et évaluation',
    summary:
      'Les établissements recevraient des marges d’heures et d’organisation pédagogique, les directeurs d’école un statut comparable à celui des chefs d’établissement, et un organisme indépendant publierait des évaluations. Moyens non chiffrés ; aucune autonomie de recrutement.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_ECOLE'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Un pilotage par objectifs avec marges locales et évaluation peut adapter l’organisation aux besoins, mais son effet sur les résultats et la mixité dépend de l’accompagnement.',
        theses: {
          favorableThesis:
            'Des marges d’organisation et des résultats évalués responsabilisent les équipes et facilitent des réponses locales.',
          riskOrCritique:
            'Sans moyens ni accompagnement, l’autonomie et la publication des évaluations peuvent accroître les écarts entre établissements.',
        },
        refs: ['OCDE_PISA_2025', 'POLONY_ECOLE'],
      },
    ],
  },
  {
    axisId: 'edu-6',
    title: 'Non précisé à ce stade',
    summary: 'Aucune mesure sur l’affectation des élèves, la mixité sociale ou le privé sous contrat trouvée au 23/12/2026 ; le livre École constate une ségrégation entre établissements sans proposer de dispositif.',
    precisionLevel: 'non-precise',
    absenceNature: 'non-publie',
    costingLevel: 'non-chiffre',
    legalVector: 'non-applicable',
    executionCapacity: 'non-applicable',
    refs: ['POLONY_ECOLE'],
  },
  {
    axisId: 'edu-7',
    title: 'Protection fonctionnelle amplifiée, formation laïcité et soutien hiérarchique',
    summary:
      'Poursuite et amplification de la formation de tous les enseignants à la laïcité, protection fonctionnelle élargie, dépôt de plainte systématique en cas d’atteinte ou de menace de parents d’élèves, sanctions contre la hiérarchie ayant failli à protéger les professeurs et compétences psychosociales pour les élèves. Aucun chiffrage ni tenue scolaire obligatoire publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_VIDEO_ISLAMISME_2026', 'POLONY_SUD_RADIO_2026', 'POLONY_DISCOURS', 'POLONY_ECOLE', 'POLONY_ECOLIERS'],
  },
  {
    axisId: 'edu-8',
    title: 'AESH fonctionnaires, ULIS, IME et école nationale de formation',
    summary: 'AESH fonctionnaires et accompagnants plus nombreux, plus de classes ULIS et de places en IME, établissements adaptés et école nationale de formation ; statut d’assistant pédagogique à temps complet réunissant AED et AESH. Effectifs, délais et coût non publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_HANDICAP', 'OCDE_PISA_2025'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'La stabilisation des accompagnants et le renforcement des dispositifs spécialisés répondent à des besoins documentés d’inclusion et de continuité des parcours.',
        refs: ['POLONY_HANDICAP', 'OCDE_PISA_2025'],
      },
    ],
  },
  {
    axisId: 'edu-9',
    title: 'Écoles prioritaires dans le plan canicules et la maintenance',
    summary: 'Les écoles sont prioritaires dans le plan canicules (protections solaires, végétalisation, pompes à chaleur) et la maintenance des infrastructures. Aucune enveloppe ni calendrier ; le livre École ne traite pas du bâti scolaire.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'POLONY_OUTRE_MER', 'HCC_SNBC3'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Des locaux tempérés et entretenus améliorent les conditions d’apprentissage, mais aucune enveloppe ni nombre d’écoles n’est publié.',
        refs: ['HCC_SNBC3', 'COUR_COMPTES', 'POLONY_CANICULES'],
      },
    ],
  },
  {
    axisId: 'edu-10',
    title: 'Certifications nationales à la place du brevet et du baccalauréat',
    summary: 'Brevet et bac remplacés par des certifications anonymes à niveaux gradués et repassables ; 100 à 200 heures de classe en moins par an dans le second degré, secondaire plus souple et une journée hebdomadaire au lycée pour l’engagement et les stages. Coût actuel du bac estimé à 1,5 Md€.',
    numericBadge: 'Fin du bac et du brevet',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_ECOLIERS'],
  },
  {
    axisId: 'edu-11',
    title: 'Filières professionnelles, voies technologiques du bac et apprentissage scolaire',
    summary: 'Lycées professionnels limités aux formations insérant réellement, liées aux métiers locaux, avec apprentissage sous statut scolaire et secondaire sans enfermement précoce ; voies technologiques du bac supprimées, leurs disciplines ouvertes à tous. Loi de 15 ans (planification à dix ans selon le discours).',
    numericBadge: 'Fin des voies technologiques',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_MAIN', 'POLONY_ECOLIERS', 'DEPP_RERS', 'POLONY_OUTRE_MER'],
  },
  {
    axisId: 'edu-12',
    title: 'Parcoursup réformé, niveaux certifiés et places selon les besoins',
    summary:
      'Les formations du supérieur pourraient exiger des niveaux certifiés, avec des places ouvertes en priorité dans les métiers dont le pays a besoin et un pilotage renforcé par l’État. Interrogée sur Parcoursup, la candidate exclut sa suppression et défend sa réforme pour davantage de transparence et de lisibilité, sans modalités techniques publiées.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_BFM_PARCOURSUP_2026', 'POLONY_VIDEO_REVENU', 'STEENBERGEN_HU_2016'],
  },
  {
    axisId: 'edu-13',
    title: 'Bourses et logement prioritaires pour les formations essentielles',
    summary:
      'Les formations essentielles doivent bénéficier de bourses et d’un accès prioritaire au logement étudiant, avec des dispositifs renforcés outre-mer. Aucune allocation universelle ou refonte générale des bourses n’est publiée.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'STEENBERGEN_HU_2016'],
    substanceImpacts: [
      {
        dimensionId: 'edu-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Le soutien financier et le logement peuvent réduire l’abandon pour raisons matérielles, sans montant ni nombre de bénéficiaires publiés.',
        refs: ['DEPP_RERS', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axisId: 'edu-14',
    title: 'Recherche et développement portés à 3 % du PIB au quinquennat',
    summary:
      'Le discours annonce un effort national de recherche et développement porté à 3 % du PIB au cours du quinquennat, et l’entretien vidéo un crédit d’impôt recherche réservé aux activités liant R&D et production. Financement et part publique non publiés.',
    numericBadge: 'R&D à 3 % du PIB',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE'],
  },
  {
    axisId: 'edu-15',
    title: 'IA pour concevoir et corriger les évaluations',
    summary:
      'Le livre École envisage l’usage de l’IA pour concevoir et corriger les certifications et pour aider à la correction des copies. Il ne dit rien sur les smartphones, le temps d’écran ou la formation des élèves à l’IA.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_ECOLE'],
  },
  {
    axisId: 'edu-16',
    title: 'Restauration et petits-déjeuners dans les zones prioritaires',
    summary: 'Renforcer la restauration scolaire et les petits-déjeuners dans les zones prioritaires, dans le programme pour l’outre-mer.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER'],
  },
]

export const POLONY_EDUCATION_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('edu-c1', 0.75, 'La hausse de 20 à 30 % sur le quinquennat, les Écoles normales et 100 heures de formation sont annoncées ; le financement n’est pas publié.', ['POLONY_DISCOURS', 'POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_ECOLIERS', 'DEPP_RERS']),
    critere('edu-c2', 0.75, 'La lecture syllabique et les savoirs fondamentaux sont prioritairement ciblés, avec des preuves fortes limitées au phonics systématique.', ['POLONY_ECOLIERS', 'EHRI_NRP_2001', 'CASTLES_RASTLE_NATION_2018']),
    critere('edu-c3', 0.75, 'AESH, ULIS, IME et moratoire rural visent les publics fragiles et les territoires ; aucune mesure de mixité sociale ni chiffrage.', ['POLONY_ECOLE', 'POLONY_HANDICAP', 'POLONY_ECOLIERS']),
    critere('edu-c4', 0.75, 'Autonomie des établissements, statut des directeurs, évaluation indépendante et priorité au primaire sont précisés, sans seuil d’effectifs ni moyens chiffrés.', ['POLONY_ECOLE', 'POLONY_MESURES', 'PROJECT_STAR']),
    critere('edu-c5', 0.75, 'Filières professionnelles, certifications, réforme de Parcoursup, places dans le supérieur et recherche sont articulées, mais les modalités techniques et financements restent à préciser.', ['POLONY_ECOLE', 'POLONY_MESURES', 'POLONY_BFM_PARCOURSUP_2026', 'POLONY_VIDEO_REVENU', 'DEPP_RERS']),
    critere('edu-c6', 0.5, 'Une loi de programmation de l’école sur 10 ans est annoncée et le bâti scolaire figure dans le plan canicules, sans enveloppe chiffrée.', ['POLONY_ECOLE', 'POLONY_CANICULES', 'POLONY_ENTRETIEN', 'COUR_COMPTES']),
  ],
}
