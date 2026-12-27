import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere, unpublished } from './shared'

/** Natacha Polony — Culture, 15 axes ; le livre Culture est encore en rédaction dans les sources consultées. */
export const POLONY_CULTURE_MEASURES: readonly ThematicMeasure[] = [
  unpublished(
    'cul-1',
    'Le livre Culture est indiqué comme « En rédaction » : aucun budget du ministère, part du PIB ou loi de programmation pluriannuelle n’est publié.',
    ['POLONY_PROJET', 'DEPS_CULTURE', 'COUR_COMPTES_PATRIMOINE_2026'],
  ),
  unpublished(
    'cul-2',
    'L’organisation d’un ministère de la Culture, son rattachement ou la fusion de ses opérateurs ne sont pas publiés dans les sources disponibles.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU'],
  ),
  unpublished(
    'cul-3',
    'Le programme Alexandrie traite la conservation numérique, pas les aides au spectacle vivant, aux arts visuels, aux festivals ou aux lieux indépendants.',
    ['POLONY_PROJET', 'POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
  ),
  unpublished(
    'cul-4',
    'Aucun statut des artistes-auteurs, des intermittents du spectacle ou des annexes d’assurance chômage n’est publié.',
    ['POLONY_PROJET', 'MENGER_2005_INTERMITTENTS'],
  ),
  {
    axisId: 'cul-5',
    title: 'Programme Alexandrie, BnF, dépôt sécurisé et patrimoine numérique',
    summary:
      'Le programme Alexandrie crée un stockage public et un dépôt technique sécurisé à la BnF pour préserver œuvres numériques, jeux vidéo, prototypes et archives même après la disparition d’un éditeur, et défend au niveau européen l’interdiction de rendre inutilisables les œuvres vendues sans alternative raisonnable. Aucun budget de restauration des monuments historiques n’est publié.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ALEXANDRIE', 'POLONY_CORSE', 'COUR_COMPTES_PATRIMOINE_2026'],
  },
  {
    axisId: 'cul-6',
    title: 'Critique de l’audiovisuel public et de la sous-traitance, sans réforme publiée',
    summary:
      'Dans La France, corps et âme (2026), la candidate estime que l’audiovisuel public a « trop souvent oublié sa vocation à parler à l’ensemble des citoyens » et critique une production sous-traitée où « l’argent est public, le profit… privé ». Le livre Culture restant en rédaction, aucune réforme de gouvernance, de financement ou d’indépendance éditoriale n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_CULTURE2027_2026', 'POLONY_PROJET', 'COUR_COMPTES_AUDIOVISUEL_2025', 'ARCOM_CULTURE'],
  },
  unpublished(
    'cul-7',
    'Aucune aide à la presse, aux librairies indépendantes ou position sur le prix unique du livre n’est publiée ; la biographie de la candidate ne suffit pas à les déduire.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'LOI_LANG_EVAL'],
  ),
  unpublished(
    'cul-8',
    'Aucune position sur le CNC, le financement du cinéma ou la chronologie des médias n’est publiée ; Alexandrie ne documente pas à lui seul ce volet.',
    ['POLONY_ALEXANDRIE', 'POLONY_PROJET', 'ARCOM_CULTURE'],
  ),
  {
    axisId: 'cul-9',
    title: 'Culture commune à l’école et découverte des arts',
    summary: 'Le livre École veut transmettre un patrimoine culturel commun et donner à tous les élèves des enseignements artistiques au volume conséquent. Le Pass Culture et son éventuelle réorientation ne sont pas documentés.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_ECOLE', 'POLONY_VIDEO_REVENU', 'POLONY_MAIN', 'POLONY_ECOLIERS', 'POLONY_CORSE', 'DEPS_CULTURE'],
    substanceImpacts: [
      {
        dimensionId: 'cul-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une éducation artistique collective peut réduire les inégalités d’accès, mais les horaires, les partenaires et les moyens ne sont pas précisés.',
        refs: ['DEPS_CULTURE', 'COUR_COMPTES_PASS_CULTURE_2024'],
      },
    ],
  },
  {
    axisId: 'cul-10',
    title: 'Attachements locaux et égalité territoriale d’accès',
    summary: 'Les livrets Corse et Outre-mer mettent l’accent sur les cultures locales et l’accès à la culture dans les territoires. Aucun réseau de bibliothèques, de tiers-lieux ou de spectacles hors métropoles n’est chiffré.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'accord-social-ou-lo',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_CORSE', 'POLONY_OUTRE_MER', 'POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
  },
  {
    axisId: 'cul-11',
    title: 'Non précisé à ce stade',
    summary:
      'Aucune position sur les droits d’auteur face à l’IA générative (données d’entraînement, rémunération, consentement) trouvée au 23/12/2026.',
    precisionLevel: 'non-precise',
    absenceNature: 'non-publie',
    costingLevel: 'non-chiffre',
    legalVector: 'non-applicable',
    executionCapacity: 'non-applicable',
    refs: ['POLONY_ALEXANDRIE'],
  },
  {
    axisId: 'cul-12',
    title: 'Non précisé à ce stade',
    summary:
      'Aucune obligation d’investissement ni quota pour les plateformes de streaming trouvés au 23/12/2026.',
    precisionLevel: 'non-precise',
    absenceNature: 'non-publie',
    costingLevel: 'non-chiffre',
    legalVector: 'non-applicable',
    executionCapacity: 'non-applicable',
    refs: ['POLONY_ALEXANDRIE'],
  },
  {
    axisId: 'cul-13',
    title: 'Maîtrise du français et valorisation des langues locales',
    summary: 'La maîtrise du français est un socle commun et les langues et cultures locales sont valorisées, avec des professeurs formés au contexte créolophone. La francophonie internationale n’est pas détaillée.',
    precisionLevel: 'orientation',
    costingLevel: 'sans-objet',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_CORSE', 'POLONY_ECOLIERS', 'DEPS_CULTURE'],
  },
  {
    axisId: 'cul-14',
    title: 'Renforcement de la BnF et des institutions patrimoniales',
    summary:
      'Alexandrie prévoit de renforcer la BnF et les institutions chargées de la conservation et de la transmission. La gratuité des musées, les horaires des bibliothèques et les enveloppes de fonctionnement ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
  },
  {
    axisId: 'cul-15',
    title: 'Sport adapté et héritage des JOP dans le plan handicap',
    summary: 'Le plan handicap prévoit le sport adapté, avec des écoles équipées, des professeurs d’EPS formés et des partenariats handisport, et l’héritage des Jeux. Une politique sportive générale et des financements ne sont pas publiés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'DEPS_CULTURE'],
  },
]

export const POLONY_CULTURE_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('cul-c1', 0, 'Aucun budget ni loi de programmation culturelle n’est publié ; le livre Culture est encore en rédaction.', ['POLONY_PROJET', 'DEPS_CULTURE']),
    critere('cul-c2', 0.25, 'Le respect des créateurs est affirmé, mais les aides à la création, l’intermittence et les droits face à l’IA ne sont pas précisés.', ['POLONY_ALEXANDRIE', 'IA_DROITS_AUTEUR_2026']),
    critere('cul-c3', 0.5, 'Alexandrie, la BnF, les langues et la conservation numérique structurent un volet patrimonial identifiable, sans enveloppe monuments.', ['POLONY_ALEXANDRIE', 'POLONY_CORSE', 'DEPS_CULTURE']),
    critere('cul-c4', 0.5, 'École, cultures locales et territoires sont valorisés, sans Pass Culture, bibliothèques ou maillage chiffré.', ['POLONY_ECOLIERS', 'POLONY_OUTRE_MER', 'DEPS_CULTURE']),
    critere('cul-c5', 0, 'Un diagnostic critique sur la vocation et la sous-traitance de l’audiovisuel public est posé, mais aucune réforme de gouvernance, de financement ou d’indépendance éditoriale n’est publiée.', ['POLONY_CULTURE2027_2026', 'POLONY_PROJET', 'ARCOM_CULTURE']),
    critere('cul-c6', 0.25, 'Licences, continuité d’usage et souveraineté numérique sont abordés, sans quotas de streaming ni régulation complète des plateformes.', ['POLONY_ALEXANDRIE', 'IA_DROITS_AUTEUR_2026']),
  ],
}
