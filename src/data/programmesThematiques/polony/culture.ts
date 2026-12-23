import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Culture, 15 axes ; le livre Culture est encore en rédaction dans les sources consultées. */
export const MESURES_POLONY_CULTURE: readonly MesureThematique[] = [
  nonPublie(
    'cul-1',
    'Le livre Culture est indiqué comme « En rédaction » : aucun budget du ministère, part du PIB ou loi de programmation pluriannuelle n’est publié.',
    ['POLONY_PROJET', 'DEPS_CULTURE', 'COUR_COMPTES_PATRIMOINE_2026'],
  ),
  nonPublie(
    'cul-2',
    'L’organisation d’un ministère de la Culture, son rattachement ou la fusion de ses opérateurs ne sont pas publiés dans les sources disponibles.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU'],
  ),
  nonPublie(
    'cul-3',
    'Le programme Alexandrie traite la conservation numérique, pas les aides au spectacle vivant, aux arts visuels, aux festivals ou aux lieux indépendants.',
    ['POLONY_PROJET', 'POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
  ),
  nonPublie(
    'cul-4',
    'Aucun statut des artistes-auteurs, des intermittents du spectacle ou des annexes d’assurance chômage n’est publié.',
    ['POLONY_PROJET', 'MENGER_2005_INTERMITTENTS'],
  ),
  {
    axeId: 'cul-5',
    titre: 'Programme Alexandrie, BnF et patrimoine numérique',
    resume: 'Le programme Alexandrie vise à conserver et rendre accessibles le patrimoine numérique et documentaire, avec un droit adapté et un renforcement de la BnF et des institutions patrimoniales. Aucun budget de restauration des monuments historiques n’est publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_ALEXANDRIE', 'POLONY_CORSE', 'COUR_COMPTES_PATRIMOINE_2026'],
  },
  nonPublie(
    'cul-6',
    'La gouvernance, le financement et l’indépendance éditoriale de l’audiovisuel public ne sont pas publiés dans les sources disponibles.',
    ['POLONY_PROJET', 'COUR_COMPTES_AUDIOVISUEL_2025', 'ARCOM_CULTURE'],
  ),
  nonPublie(
    'cul-7',
    'Aucune aide à la presse, aux librairies indépendantes ou position sur le prix unique du livre n’est publiée ; la biographie de la candidate ne suffit pas à les déduire.',
    ['POLONY_PROJET', 'POLONY_VIDEO_REVENU', 'LOI_LANG_EVAL'],
  ),
  nonPublie(
    'cul-8',
    'Aucune position sur le CNC, le financement du cinéma ou la chronologie des médias n’est publiée ; Alexandrie ne documente pas à lui seul ce volet.',
    ['POLONY_ALEXANDRIE', 'POLONY_PROJET', 'ARCOM_CULTURE'],
  ),
  {
    axeId: 'cul-9',
    titre: 'Culture commune à l’école et découverte des arts',
    resume: 'Le livre École veut transmettre un patrimoine culturel commun et donner à tous les élèves des enseignements artistiques au volume conséquent. Le Pass Culture et son éventuelle réorientation ne sont pas documentés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_ECOLE', 'POLONY_VIDEO_REVENU', 'POLONY_MAIN', 'POLONY_ECOLIERS', 'POLONY_CORSE', 'DEPS_CULTURE'],
    impactsFond: [
      {
        dimensionId: 'cul-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une éducation artistique collective peut réduire les inégalités d’accès, mais les horaires, les partenaires et les moyens ne sont pas précisés.',
        refs: ['DEPS_CULTURE', 'COUR_COMPTES_PASS_CULTURE_2024'],
      },
    ],
  },
  {
    axeId: 'cul-10',
    titre: 'Attachements locaux et égalité territoriale d’accès',
    resume: 'Les livrets Corse et Outre-mer mettent l’accent sur les cultures locales et l’accès à la culture dans les territoires. Aucun réseau de bibliothèques, de tiers-lieux ou de spectacles hors métropoles n’est chiffré.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_CORSE', 'POLONY_OUTRE_MER', 'POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
  },
  {
    axeId: 'cul-11',
    titre: 'Non précisé à ce stade',
    resume:
      'Aucune position sur les droits d’auteur face à l’IA générative (données d’entraînement, rémunération, consentement) trouvée au 23/12/2026.',
    niveauPrecision: 'non-precise',
    natureAbsence: 'non-publie',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'non-applicable',
    capaciteExecution: 'non-applicable',
    refs: ['POLONY_ALEXANDRIE'],
  },
  {
    axeId: 'cul-12',
    titre: 'Non précisé à ce stade',
    resume:
      'Aucune obligation d’investissement ni quota pour les plateformes de streaming trouvés au 23/12/2026.',
    niveauPrecision: 'non-precise',
    natureAbsence: 'non-publie',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'non-applicable',
    capaciteExecution: 'non-applicable',
    refs: ['POLONY_ALEXANDRIE'],
  },
  {
    axeId: 'cul-13',
    titre: 'Maîtrise du français et valorisation des langues locales',
    resume: 'La maîtrise du français est un socle commun et les langues et cultures locales sont valorisées, avec des professeurs formés au contexte créolophone. La francophonie internationale n’est pas détaillée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_CORSE', 'POLONY_ECOLIERS', 'DEPS_CULTURE'],
  },
  {
    axeId: 'cul-14',
    titre: 'Renforcement de la BnF et des institutions patrimoniales',
    resume:
      'Alexandrie prévoit de renforcer la BnF et les institutions chargées de la conservation et de la transmission. La gratuité des musées, les horaires des bibliothèques et les enveloppes de fonctionnement ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
  },
  {
    axeId: 'cul-15',
    titre: 'Sport adapté et héritage des JOP dans le plan handicap',
    resume: 'Le plan handicap prévoit le sport adapté, avec des écoles équipées, des professeurs d’EPS formés et des partenariats handisport, et l’héritage des Jeux. Une politique sportive générale et des financements ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'DEPS_CULTURE'],
  },
]

export const REFERENTIEL_POLONY_CULTURE: EvaluationReferentielCandidat = {
  criteres: [
    critere('cul-c1', 0, 'Aucun budget ni loi de programmation culturelle n’est publié ; le livre Culture est encore en rédaction.', ['POLONY_PROJET', 'DEPS_CULTURE']),
    critere('cul-c2', 0.25, 'Le respect des créateurs est affirmé, mais les aides à la création, l’intermittence et les droits face à l’IA ne sont pas précisés.', ['POLONY_ALEXANDRIE', 'IA_DROITS_AUTEUR_2026']),
    critere('cul-c3', 0.5, 'Alexandrie, la BnF, les langues et la conservation numérique structurent un volet patrimonial identifiable, sans enveloppe monuments.', ['POLONY_ALEXANDRIE', 'POLONY_CORSE', 'DEPS_CULTURE']),
    critere('cul-c4', 0.5, 'École, cultures locales et territoires sont valorisés, sans Pass Culture, bibliothèques ou maillage chiffré.', ['POLONY_ECOLIERS', 'POLONY_OUTRE_MER', 'DEPS_CULTURE']),
    critere('cul-c5', 0, 'Aucune gouvernance, aucun financement et aucune règle d’indépendance de l’audiovisuel public ne sont publiés.', ['POLONY_PROJET', 'ARCOM_CULTURE']),
    critere('cul-c6', 0.25, 'Licences, continuité d’usage et souveraineté numérique sont abordés, sans quotas de streaming ni régulation complète des plateformes.', ['POLONY_ALEXANDRIE', 'IA_DROITS_AUTEUR_2026']),
  ],
}
