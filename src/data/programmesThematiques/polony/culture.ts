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
    resume:
      'Le programme Alexandrie vise à conserver et rendre accessibles le patrimoine numérique et documentaire, avec un renforcement de la BnF et des institutions patrimoniales. Aucun budget de restauration des monuments historiques n’est publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_ALEXANDRIE', 'POLONY_CORSE', 'COUR_COMPTES_PATRIMOINE_2026'],
    impactsFond: [
      {
        dimensionId: 'cul-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La conservation numérique et le renforcement des institutions patrimoniales répondent à une partie du mur d’entretien, sans financement du patrimoine matériel chiffré.',
        refs: ['COUR_COMPTES_PATRIMOINE_2026', 'DEPS_CULTURE', 'POLONY_ALEXANDRIE'],
      },
    ],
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
    resume:
      'La vidéo et les livrets École et Enfance défendent une culture commune, la maîtrise de la langue et la découverte des arts à l’école. Le Pass Culture et son éventuelle réorientation ne sont pas documentés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MAIN', 'POLONY_ECOLIERS', 'POLONY_CORSE', 'DEPS_CULTURE'],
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
    resume:
      'Les livrets Corse, Outre-mer et École mettent l’accent sur les cultures locales et l’accès à la culture dans les territoires. Aucun réseau de bibliothèques, de tiers-lieux ou de spectacles hors métropoles n’est chiffré.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'accord-social-ou-lo',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_CORSE', 'POLONY_OUTRE_MER', 'POLONY_ECOLIERS', 'POLONY_ALEXANDRIE', 'DEPS_CULTURE'],
    impactsFond: [
      {
        dimensionId: 'cul-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La valorisation des cultures locales et des territoires peut améliorer l’accès culturel, sans maillage opérationnel ni moyens publiés.',
        refs: ['DEPS_CULTURE', 'POLONY_CORSE', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'cul-11',
    titre: 'Conservation numérique dans le respect des créateurs',
    resume:
      'Alexandrie défend la conservation et la transmission des contenus tout en affirmant le respect des créateurs. La transparence des données d’entraînement des IA et leur rémunération ne sont pas précisées dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_ALEXANDRIE', 'POLONY_MESURES', 'IA_DROITS_AUTEUR_2026'],
    impactsFond: [
      {
        dimensionId: 'cul-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'La conservation peut préserver l’accès aux œuvres, mais son articulation avec le consentement, la transparence des données et la rémunération des créateurs reste à définir.',
        theses: {
          theseFavorable:
            'Une conservation publique et documentée peut garantir la pérennité des œuvres et leur accès pour les générations futures.',
          risqueOuCritique:
            'Sans règles de consentement et de rémunération, la numérisation et l’usage par des systèmes d’IA peuvent déplacer la valeur au détriment des créateurs.',
        },
        refs: ['IA_DROITS_AUTEUR_2026', 'POLONY_ALEXANDRIE'],
      },
    ],
  },
  {
    axeId: 'cul-12',
    titre: 'Continuité d’usage et information sur les licences',
    resume:
      'Le programme Alexandrie promeut la continuité d’usage, la conservation et une information claire sur les licences et les droits. Aucun quota d’investissement des plateformes de streaming n’est publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'accord-ue-ou-traite',
    capaciteExecution: 'directe',
    refs: ['POLONY_ALEXANDRIE', 'ARCOM_CULTURE', 'IA_DROITS_AUTEUR_2026'],
    impactsFond: [
      {
        dimensionId: 'cul-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La clarté des licences et la continuité d’usage peuvent sécuriser la circulation des œuvres, sans obligations de financement des plateformes documentées.',
        refs: ['ARCOM_CULTURE', 'IA_DROITS_AUTEUR_2026', 'POLONY_ALEXANDRIE'],
      },
    ],
  },
  {
    axeId: 'cul-13',
    titre: 'Maîtrise du français et valorisation des langues locales',
    resume:
      'La vidéo fait de la maîtrise du français un socle commun et les livrets territoriaux valorisent les langues et cultures locales. La francophonie internationale et les moyens d’enseignement associés ne sont pas détaillés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_OUTRE_MER', 'POLONY_CORSE', 'POLONY_ECOLIERS', 'DEPS_CULTURE'],
    impactsFond: [
      {
        dimensionId: 'cul-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La maîtrise du français facilite l’accès à la culture et à la vie civique, tandis que la valorisation des langues locales reconnaît la diversité des territoires.',
        refs: ['DEPS_CULTURE', 'POLONY_ECOLIERS', 'POLONY_OUTRE_MER'],
      },
    ],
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
    impactsFond: [
      {
        dimensionId: 'cul-d3',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Des institutions patrimoniales renforcées peuvent améliorer la conservation et l’accès documentaire, sans politique tarifaire ou de maillage précisée.',
        refs: ['DEPS_CULTURE', 'POLONY_ALEXANDRIE'],
      },
    ],
  },
  {
    axeId: 'cul-15',
    titre: 'Sport adapté et héritage des JOP dans le plan handicap',
    resume:
      'Le plan handicap prévoit le sport adapté et la prise en compte de l’héritage des Jeux olympiques et paralympiques. Une politique sportive générale, des équipements et des financements ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'DEPS_CULTURE'],
    impactsFond: [
      {
        dimensionId: 'cul-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le sport adapté peut élargir la participation des personnes handicapées, mais les équipements, les clubs et les moyens d’accompagnement ne sont pas chiffrés.',
        refs: ['POLONY_HANDICAP', 'DEPS_CULTURE'],
      },
    ],
  },
]

export const REFERENTIEL_POLONY_CULTURE: EvaluationReferentielCandidat = {
  criteres: [
    critere('cul-c1', 0, 'Aucun budget ni loi de programmation culturelle n’est publié ; le livre Culture est encore en rédaction.', ['POLONY_PROJET', 'DEPS_CULTURE']),
    critere('cul-c2', 0.25, 'Le respect des créateurs est affirmé, mais les aides à la création, l’intermittence et les droits face à l’IA ne sont pas précisés.', ['POLONY_ALEXANDRIE', 'IA_DROITS_AUTEUR_2026']),
    critere('cul-c3', 0.75, 'Alexandrie, la BnF, les langues et la conservation numérique structurent un volet patrimonial identifiable, sans enveloppe monuments.', ['POLONY_ALEXANDRIE', 'POLONY_CORSE', 'DEPS_CULTURE']),
    critere('cul-c4', 0.5, 'École, cultures locales et territoires sont valorisés, sans Pass Culture, bibliothèques ou maillage chiffré.', ['POLONY_ECOLIERS', 'POLONY_OUTRE_MER', 'DEPS_CULTURE']),
    critere('cul-c5', 0, 'Aucune gouvernance, aucun financement et aucune règle d’indépendance de l’audiovisuel public ne sont publiés.', ['POLONY_PROJET', 'ARCOM_CULTURE']),
    critere('cul-c6', 0.5, 'Licences, continuité d’usage et souveraineté numérique sont abordés, sans quotas de streaming ni régulation complète des plateformes.', ['POLONY_ALEXANDRIE', 'IA_DROITS_AUTEUR_2026']),
  ],
}
