import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Éducation, 15 axes ; les preuves sur la lecture ne sont pas étendues à toutes les méthodes. */
export const MESURES_POLONY_EDUCATION: readonly MesureThematique[] = [
  {
    axeId: 'edu-1',
    titre: 'Rémunération des professeurs augmentée d’au moins 20 %',
    resume:
      'Le projet annonce au moins 20 % de hausse de la rémunération des professeurs, avec une attention aux débuts de carrière et aux territoires en difficulté. Le calendrier précis et le financement net ne sont pas publiés ; le moteur retient une estimation externe de coût employeur.',
    badgeChiffre: '+20 % minimum',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'DOLTON_MARCENARO_2011'],
    impactsFond: [
      {
        dimensionId: 'edu-d2',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une revalorisation importante peut améliorer l’attractivité et la rétention des enseignants, sous réserve de recrutements et d’affectations dans les territoires où les besoins sont les plus forts.',
        refs: ['DOLTON_MARCENARO_2011', 'DEPP_RERS', 'POLONY_MESURES'],
      },
    ],
  },
  {
    axeId: 'edu-2',
    titre: 'Écoles normales 2.0 et 100 heures de formation par an',
    resume:
      'Des écoles normales 2.0 doivent renforcer la formation initiale et continue, avec 100 heures de formation annuelle pour les professeurs et une place accrue donnée aux pairs experts. Les modalités de certification et le coût ne sont pas détaillés.',
    badgeChiffre: '100 h de formation/an',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'HATTIE_2009'],
    impactsFond: [
      {
        dimensionId: 'edu-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La formation continue et le travail entre pairs peuvent améliorer les pratiques, mais les 100 heures ne produisent un effet que si elles sont articulées aux besoins des élèves et au temps de classe.',
        refs: ['HATTIE_2009', 'DOLTON_MARCENARO_2011'],
      },
    ],
  },
  {
    axeId: 'edu-3',
    titre: 'Lecture syllabique systématique et certifications des savoirs',
    resume:
      'Le projet met en avant l’enseignement explicite, la méthode syllabique et des certifications de français et de mathématiques. L’effet fort documenté concerne spécifiquement le phonics systématique en lecture ; il ne valide pas automatiquement toutes les autres modalités d’enseignement explicite.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_ECOLIERS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'EHRI_NRP_2001', 'CASTLES_RASTLE_NATION_2018'],
    impactsFond: [
      {
        dimensionId: 'edu-d1',
        amplitude: 1,
        horizon: 'court-terme',
        niveauPreuve: 'consensus-empirique',
        justification:
          'Les synthèses et essais sur le phonics systématique montrent des gains en lecture, notamment pour les élèves en difficulté ; cette conclusion ne couvre pas l’ensemble des certifications ou des pratiques pédagogiques citées.',
        refs: ['EHRI_NRP_2001', 'CASTLES_RASTLE_NATION_2018'],
      },
    ],
  },
  {
    axeId: 'edu-4',
    titre: 'Groupes de compétence et tutorat, sans plafond de classe',
    resume:
      'Des groupes de besoin et du tutorat doivent permettre de traiter les difficultés sans annoncer de plafond général du nombre d’élèves par classe. L’organisation, les moyens et les critères de constitution des groupes ne sont pas détaillés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'PROJECT_STAR'],
    impactsFond: [
      {
        dimensionId: 'edu-d1',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le tutorat ciblé peut produire des gains importants, tandis que les effets des groupes de compétence et de la taille des classes varient selon la mise en œuvre et les moyens.',
        theses: {
          theseFavorable:
            'Un tutorat intensif et des groupes temporaires ciblés peuvent corriger rapidement les lacunes sans attendre une réduction générale des effectifs.',
          risqueOuCritique:
            'Des groupes figés peuvent stigmatiser les élèves et réduire les interactions ; les gains de taille de classe ne sont pas garantis sans moyens supplémentaires.',
        },
        refs: ['PROJECT_STAR', 'PIKETTY_VALDENAIRE_2006', 'HATTIE_2009'],
      },
    ],
  },
  {
    axeId: 'edu-5',
    titre: 'Encadrement pédagogique et professeurs pairs-experts',
    resume:
      'La vidéo valorise l’encadrement pédagogique, l’expertise des pairs et la transmission des gestes professionnels. Aucune autonomie budgétaire ou de recrutement des établissements n’est déduite de ces orientations.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_MESURES', 'HATTIE_2009'],
  },
  {
    axeId: 'edu-6',
    titre: 'Moratoire sur les fermetures d’écoles rurales',
    resume:
      'Les fermetures d’écoles rurales doivent être suspendues et les écoles maintenues comme services de proximité. Le sort des écoles privées sous contrat et les critères de réouverture ne sont pas documentés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_ECOLIERS', 'POLONY_VIDEO_REVENU', 'STEENBERGEN_HU_2016'],
    impactsFond: [
      {
        dimensionId: 'edu-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le maintien d’une école de proximité peut réduire les inégalités territoriales et les temps de trajet, sous réserve de démographie et de qualité pédagogique.',
        refs: ['STEENBERGEN_HU_2016', 'POLONY_ECOLIERS'],
      },
    ],
  },
  {
    axeId: 'edu-7',
    titre: 'Gestion de classe et principes républicains',
    resume:
      'La vidéo insiste sur l’autorité enseignante, la gestion de classe, le respect et les principes républicains. Aucun port de l’uniforme ou dispositif national spécifique n’est annoncé dans les sources disponibles.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'OCDE_PISA_2025'],
    impactsFond: [
      {
        dimensionId: 'edu-d1',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Un climat de classe structuré favorise le temps d’apprentissage, mais l’effet dépend de la formation et des pratiques effectives plutôt que d’une règle affichée seule.',
        refs: ['OCDE_PISA_2025', 'HATTIE_2009'],
      },
    ],
  },
  {
    axeId: 'edu-8',
    titre: 'AESH fonctionnaires, ULIS, IME et école nationale de formation',
    resume:
      'Le plan handicap prévoit la titularisation des AESH, le renforcement des ULIS et des IME ainsi qu’une école nationale de formation aux métiers de l’accompagnement. Les effectifs, les délais et le financement ne sont pas consolidés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'OCDE_PISA_2025'],
    impactsFond: [
      {
        dimensionId: 'edu-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La stabilisation des accompagnants et le renforcement des dispositifs spécialisés répondent à des besoins documentés d’inclusion et de continuité des parcours.',
        refs: ['POLONY_HANDICAP', 'OCDE_PISA_2025'],
      },
    ],
  },
  {
    axeId: 'edu-9',
    titre: 'Écoles prioritaires dans le plan canicules et la maintenance',
    resume:
      'Les écoles sont identifiées comme bâtiments prioritaires pour les vitrages à contrôle solaire, les protections extérieures, la végétalisation, les pompes à chaleur réversibles et la maintenance. Le calendrier et les enveloppes par académie ne sont pas publiés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'POLONY_OUTRE_MER', 'HCC_SNBC3'],
    impactsFond: [
      {
        dimensionId: 'edu-d4',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Des locaux sûrs, tempérés et entretenus améliorent les conditions d’apprentissage et réduisent les interruptions liées aux risques climatiques.',
        refs: ['HCC_SNBC3', 'COUR_COMPTES', 'POLONY_CANICULES'],
      },
    ],
  },
  {
    axeId: 'edu-10',
    titre: 'Certifications anonymes de la sixième à la terminale',
    resume:
      'Des certifications anonymes doivent régulièrement mesurer les acquis en français et en mathématiques de la sixième à la terminale. Leur usage pour l’orientation et les risques d’enseignement aux tests font débat ; le calendrier précis n’est pas publié.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_ECOLIERS', 'POLONY_MAIN', 'HATTIE_2009'],
    impactsFond: [
      {
        dimensionId: 'edu-d1',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Des évaluations régulières peuvent rendre les acquis visibles et cibler le soutien, mais leur effet dépend de leur usage et peut encourager un enseignement restreint aux tests.',
        theses: {
          theseFavorable:
            'Des repères anonymes et réguliers permettent de détecter les difficultés et de vérifier que chaque élève maîtrise les savoirs fondamentaux.',
          risqueOuCritique:
            'La multiplication des certifications peut déplacer l’enseignement vers la préparation aux épreuves et accroître les inégalités si les remédiations ne suivent pas.',
        },
        refs: ['HATTIE_2009', 'OCDE_PISA_2025'],
      },
    ],
  },
  {
    axeId: 'edu-11',
    titre: 'Filières professionnelles, voies technologiques du bac et apprentissage scolaire',
    resume:
      'Les filières professionnelles doivent être pilotées par l’insertion et les besoins productifs, avec développement de l’apprentissage sous statut scolaire. Les voies technologiques du bac doivent être supprimées au profit de l’accès de tous à leurs disciplines, et une loi de programmation de 15 ans doit adapter les places du supérieur aux métiers nécessaires. Les financements par filière ne sont pas détaillés.',
    badgeChiffre: 'Loi formation 15 ans',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_MAIN', 'POLONY_ECOLIERS', 'DEPP_RERS'],
    impactsFond: [
      {
        dimensionId: 'edu-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'L’adaptation aux débouchés et l’alternance peuvent améliorer l’insertion, à condition de préserver une formation générale et des passerelles vers le supérieur.',
        refs: ['DEPP_RERS', 'POLONY_MESURES'],
      },
    ],
  },
  {
    axeId: 'edu-12',
    titre: 'Certifications comme repères pour l’accès au supérieur',
    resume:
      'Les certifications doivent servir de repères objectifs pour l’accès aux formations supérieures. Le sort de Parcoursup, les coefficients et les modalités de sélection ne sont pas détaillés dans les sources disponibles.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'sans-objet',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'STEENBERGEN_HU_2016'],
    impactsFond: [
      {
        dimensionId: 'edu-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Des critères explicites peuvent améliorer la lisibilité de l’orientation, mais leur effet sur l’équité dépend des écarts de préparation et des moyens de remédiation.',
        theses: {
          theseFavorable:
            'Des certifications communes peuvent rendre les attendus plus transparents et limiter une partie des inégalités d’information entre familles.',
          risqueOuCritique:
            'Utiliser ces résultats pour sélectionner peut renforcer les écarts sociaux si les élèves défavorisés ne bénéficient pas des mêmes préparations.',
        },
        refs: ['STEENBERGEN_HU_2016', 'OCDE_PISA_2025'],
      },
    ],
  },
  {
    axeId: 'edu-13',
    titre: 'Bourses et logement prioritaires pour les formations essentielles',
    resume:
      'Les formations essentielles doivent bénéficier de bourses et d’un accès prioritaire au logement étudiant, avec des dispositifs renforcés outre-mer. Aucune allocation universelle ou refonte générale des bourses n’est publiée.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MESURES', 'POLONY_OUTRE_MER', 'STEENBERGEN_HU_2016'],
    impactsFond: [
      {
        dimensionId: 'edu-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le soutien financier et le logement peuvent réduire l’abandon pour raisons matérielles, sans montant ni nombre de bénéficiaires publiés.',
        refs: ['STEENBERGEN_HU_2016', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'edu-14',
    titre: 'Recherche orientée vers les filières productives et CIR industriel',
    resume:
      'La recherche doit être davantage reliée aux filières industrielles et le crédit d’impôt recherche réservé aux activités reliant R&D et production. L’effort public en pourcentage du PIB et les critères précis ne sont pas publiés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_MESURES', 'JUHASZ_LANE_RODRIK_2024'],
    impactsFond: [
      {
        dimensionId: 'edu-d4',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Le rapprochement recherche-production peut diffuser l’innovation, mais un ciblage trop étroit peut négliger la recherche fondamentale et les externalités non industrielles.',
        theses: {
          theseFavorable:
            'Des liens plus forts entre laboratoires et filières peuvent accélérer le transfert de technologies et la montée en compétence productive.',
          risqueOuCritique:
            'Conditionner le soutien à des débouchés industriels immédiats peut réduire la recherche exploratoire et favoriser des dépenses de R&D déjà prévues.',
        },
        refs: ['JUHASZ_LANE_RODRIK_2024', 'SENAT_AIDES_2025'],
      },
    ],
  },
  nonPublie(
    'edu-15',
    'Aucune position publiée ne précise l’usage des smartphones, des écrans ou des outils d’IA à l’école ; le programme Alexandrie sur la conservation numérique ne suffit pas à documenter cette politique éducative.',
    ['POLONY_PROJET', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU'],
  ),
]

export const REFERENTIEL_POLONY_EDUCATION: EvaluationReferentielCandidat = {
  criteres: [
    critere('edu-c1', 0.75, 'La hausse d’au moins 20 % et les écoles normales 2.0 donnent une cible claire, mais le calendrier et le financement net restent partiels.', ['POLONY_MESURES', 'POLONY_ECOLIERS', 'DEPP_RERS']),
    critere('edu-c2', 0.75, 'La lecture syllabique et les savoirs fondamentaux sont prioritairement ciblés, avec des preuves fortes limitées au phonics systématique.', ['POLONY_ECOLIERS', 'EHRI_NRP_2001', 'CASTLES_RASTLE_NATION_2018']),
    critere('edu-c3', 0.75, 'AESH, ULIS, IME et écoles rurales traitent les inégalités de parcours et les territoires, sans chiffrage consolidé.', ['POLONY_HANDICAP', 'POLONY_ECOLIERS']),
    critere('edu-c4', 0.5, 'Groupes de besoin et tutorat sont proposés sans plafond de classe ni moyens détaillés pour généraliser les dispositifs.', ['POLONY_MESURES', 'PROJECT_STAR']),
    critere('edu-c5', 0.75, 'Filières professionnelles, certifications, orientation et recherche sont articulées, mais Parcoursup et les financements par filière restent à préciser.', ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'DEPP_RERS']),
    critere('edu-c6', 0.5, 'Le bâti scolaire est prioritaire dans le plan canicules et la maintenance, sans enveloppe pluriannuelle chiffrée.', ['POLONY_CANICULES', 'POLONY_ENTRETIEN', 'COUR_COMPTES']),
  ],
}
