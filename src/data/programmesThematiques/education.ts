import type { DonneesCategorieProgramme } from '../../model/programmesTypes'
import {
  MESURES_POLONY_EDUCATION,
  REFERENTIEL_POLONY_EDUCATION,
} from './polony/education'

/** Données sourcées des 7 candidats pour la catégorie Éducation (15 axes + 6 critères OCDE PISA / Cour des comptes). */
export const DONNEES_EDUCATION: DonneesCategorieProgramme = {
  categorieId: 'education',
  mesuresParCandidat: {
    glucksmann: [
      {
        axeId: 'edu-1',
        titre: 'Revalorisation des métiers de l’éducation',
        resume:
          'Hausse de la rémunération des enseignants intégrée dans les 11 Md€/an consacrés au renforcement des services publics.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_PROG', 'GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Revalorisation salariale intégrée à l’enveloppe globale des services publics (11 Md€/an), améliorant l’attractivité enseignante sans barème dédié précisé (Dolton & Marcenaro-Gutierrez, 2011).',
            refs: ['DOLTON_MARCENARO_2011', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-2',
        titre: 'Recrutements enseignants dans les 40 000 postes publics',
        resume:
          'Création de postes d’enseignants et d’encadrement éducatif afin de remédier aux vacances de postes et d’améliorer l’accompagnement.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_PROG', 'GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Création nette de postes devant élèves pour réduire les postes vacants, sous contrainte du vivier de recrutement aux concours (DEPP, OCDE).',
            refs: ['DEPP_RERS', 'OCDE_PISA_2025'],
          },
        ],
      },
      {
        axeId: 'edu-3',
        titre: 'Priorité à l’ascenseur social et aux savoirs communs',
        resume:
          'Refondation pédagogique misant sur la maîtrise des fondamentaux et l’émancipation citoyenne sans tri précoce des élèves.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'edu-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas de plafond chiffré d’élèves par classe au primaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'edu-5',
        titre: 'Acte III de la vie lycéenne et démocratie scolaire',
        resume:
          'Refonte de la gouvernance des collèges et lycées pour associer élèves, enseignants et parents aux décisions collectives de l’établissement.',
        badgeChiffre: 'Acte III Vie lycéenne',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'edu-6',
        titre: 'Renforcement de la mixité sociale et de l’école publique',
        resume:
          'Soutien prioritaire aux établissements des territoires fragiles et régulation de la mixité sociale dans les collèges et lycées.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS'],
        impactsFond: [
          {
            dimensionId: 'edu-d3',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse directe au fort déterminisme socio-économique mesuré en France par l’OCDE (PISA 2025), bien que dépourvue de mécanisme d’affectation chiffré.',
            refs: ['OCDE_PISA_2025', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-7',
        titre: 'Défense de la laïcité républicaine et prévention par le débat',
        resume:
          'Application ferme du principe de laïcité conjuguée à l’apprentissage du débat démocratique au sein des établissements.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'edu-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée spécifique du statut des AESH.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'edu-9',
        titre: 'Plan École-Climat-Solidarité : rénovation et végétalisation',
        resume:
          'Engagement pluriannuel de rénovation thermique, de désimperméabilisation et d’adaptation climatique des bâtiments scolaires.',
        badgeChiffre: 'École-Climat-Solidarité',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['GLUCK_LIVRETS', 'GLUCK_PLAN_ECO'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Investissement structurant sur la rénovation thermique et la résilience canicule du bâti scolaire, identifié comme un retard majeur par la Cour des comptes.',
            refs: ['COUR_COMPTES', 'GLUCK_PLAN_ECO'],
          },
        ],
      },
      {
        axeId: 'edu-10',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme chiffrée du baccalauréat ou du brevet.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'edu-11',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan sectoriel chiffré spécifique pour les lycées professionnels.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'edu-12',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de réforme spécifique de Parcoursup.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['GLUCK_PROG'],
      },
      {
        axeId: 'edu-13',
        titre: 'Revalorisation de l’accompagnement social des étudiants',
        resume:
          'Renforcement des aides contre la précarité étudiante dans le cadre du programme jeunesse et éducation.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'edu-14',
        titre: 'Loi de programmation pour l’éducation, l’université et la recherche',
        resume:
          'Soutien à une trajectoire budgétaire pluriannuelle pour sécuriser les moyens de l’enseignement supérieur et de la recherche publique.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
      {
        axeId: 'edu-15',
        titre: 'Éducation critique aux écrans et lutte contre la désinformation',
        resume:
          'Renforcement de l’éducation aux médias et à l’esprit critique face aux réseaux sociaux et aux algorithmes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['GLUCK_LIVRETS'],
      },
    ],
    lepen: [
      {
        axeId: 'edu-1',
        titre: 'Revalorisation salariale des enseignants financée par moins de bureaucratie',
        resume:
          'Augmentation progressive de la rémunération des professeurs financée par des économies de structure au sein de l’administration centrale et des rectorats.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'L’objectif de revalorisation est cohérent avec la crise d’attractivité (Dolton & Marcenaro-Gutierrez), mais l’adossement exclusif aux coupes rectorales est jugé insuffisant par la Cour des comptes.',
            refs: ['COUR_COMPTES', 'DOLTON_MARCENARO_2011'],
          },
        ],
      },
      {
        axeId: 'edu-2',
        titre: 'Refonte de la formation initiale sans embauches administratives massives',
        resume:
          'Réforme de la formation pédagogique des professeurs et redéploiement de personnels administratifs vers l’enseignement devant élèves.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'edu-3',
        titre: 'Recentrage strict sur les fondamentaux (français, maths, histoire)',
        resume:
          'Priorité absolue à la lecture, l’écriture, le calcul et l’histoire chronologique dès l’école primaire, avec méthodes pédagogiques structurées.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Priorité aux savoirs fondamentaux cohérente avec le recul observé en mathématiques et en lecture dans PISA 2025.',
            refs: ['OCDE_PISA_2025', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas de plafond numérique d’élèves par classe au niveau national.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'edu-5',
        titre: 'Allègement de la bureaucratie éducative et renforcement des chefs d’établissement',
        resume:
          'Réduction de la lourdeur administrative des rectorats et autorité accrue des directeurs et chefs d’établissement sur la discipline.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'edu-6',
        titre: 'Défense de la liberté scolaire et maintien de l’enseignement privé sous contrat',
        resume:
          'Préservation du contrat d’association avec les établissements privés et lutte contre la dégradation du climat scolaire dans le public.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'edu-7',
        titre: 'Uniforme obligatoire (primaire et collège) et sanctions contre l’absentéisme',
        resume:
          'Généralisation d’une tenue scolaire obligatoire, tolérance zéro face aux violences scolaires et suspension d’allocations en cas d’absentéisme répété.',
        badgeChiffre: 'Uniforme obligatoire',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-4'],
            justification:
              'Coût budgétaire et logistique certain pour un effet pédagogique ou disciplinaire non démontré dans les données longitudinales.',
            theses: {
              theseFavorable:
                'Vise à renforcer la discipline et atténuer les marqueurs socio-économiques visibles entre élèves.',
              risqueOuCritique:
                'Ansari et al. (2022) n’observent aucun gain probant de l’uniforme sur les résultats scolaires, l’assiduité ou le comportement, et relèvent un léger recul du sentiment d’appartenance.',
            },
            refs: ['ANSARI_UNIFORM_2022'],
          },
        ],
      },
      {
        axeId: 'edu-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan chiffré spécifique sur le statut ou le recrutement des AESH.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'edu-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan pluriannuel dédié à la rénovation thermique du bâti scolaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'edu-10',
        titre: 'Exigence renforcée au brevet et au baccalauréat, orientation précoce',
        resume:
          'Rétablissement du niveau d’exigence des examens nationaux et remise à plat de l’orientation au collège vers les filières d’excellence ou techniques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'edu-11',
        titre: 'Valorisation des lycées professionnels et de l’alternance',
        resume:
          'Développement de l’apprentissage et rapprochement de la voie professionnelle avec les besoins de l’artisanat et de l’industrie locale.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
      },
      {
        axeId: 'edu-12',
        titre: 'Hausse des frais pour étudiants étrangers hors accords et sélection ciblée',
        resume:
          'Révision de l’accès à l’université avec augmentation des droits d’inscription pour les étudiants extra-européens hors conventions bilatérales.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            precedentIds: ['P-EDU-3'],
            justification:
              'Risque d’érosion de l’attractivité universitaire et du vivier doctoral en l’absence de mécanisme compensatoire de bourses ou de prêts contingents.',
            refs: ['MURPHY_TUITION_2019', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-13',
        titre: 'Construction de 100 000 logements étudiants en 5 ans',
        resume:
          'Plan de construction de logements dédiés aux étudiants afin de réduire le coût de la vie étudiante, financé sur l’enveloppe d’investissement public.',
        badgeChiffre: '100 000 logements',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d3',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse directe en volume à la tension sur le logement étudiant, premier poste de précarité dans l’enseignement supérieur.',
            refs: ['DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-14',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas de trajectoire budgétaire chiffrée dédiée à la recherche publique.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RN_PROG'],
      },
      {
        axeId: 'edu-15',
        titre: 'Interdiction stricte du téléphone portable à l’école et au collège',
        resume:
          'Application rigoureuse de l’interdiction des smartphones en classe et encadrement de l’exposition des mineurs aux écrans.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RN_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-EDU-4'],
            justification:
              'L’interdiction effective des téléphones portables améliore mesurablement les résultats aux examens, notamment pour les élèves les plus fragiles (Beland & Murphy, 2016).',
            refs: ['BELAND_MURPHY_2016'],
          },
        ],
      },
    ],
    lisnard: [
      {
        axeId: 'edu-1',
        titre: 'Revalorisation salariale des enseignants liée aux missions et à l’évaluation',
        resume:
          'Augmentation des rémunérations financée par la réduction de la bureaucratie rectorale, liée à des contreparties de travail, de formation et à l’évaluation locale.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Vise à stimuler l’attractivité et l’incitation professionnelle (Dolton & Marcenaro-Gutierrez, 2011), mais sans enveloppe chiffrée et avec un financement incertain sur les seules coupes rectorales.',
            theses: {
              theseFavorable:
                'Lier une hausse salariale à des missions et à l’évaluation permet de cibler les besoins des établissements sans gonfler uniformément la masse salariale.',
              risqueOuCritique:
                'Selon la Cour des comptes, les économies sur l’administration centrale/rectorale ne suffisent pas à financer une revalorisation massive du corps enseignant.',
            },
            refs: ['DOLTON_MARCENARO_2011', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'edu-2',
        titre: 'Recrutement direct par les chefs d’établissement et mobilité libre',
        resume:
          'Fin des affectations centralisées : les chefs d’établissement du 1er et 2nd degré recrutent leurs équipes et les enseignants choisissent librement leur école.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-2'],
            justification:
              'Risque d’accentuation des pénuries d’enseignants expérimentés dans les établissements les moins attractifs faute de mécanisme de péréquation.',
            theses: {
              theseFavorable:
                'Assure une meilleure adéquation entre projets d’équipe et profils enseignants tout en responsabilisant la direction.',
              risqueOuCritique:
                'L’expérience des quasi-marchés dérégulés (Suède 1992–2015, OCDE) montre une polarisation rapide entre établissements favorisés et quartiers populaires.',
            },
            refs: ['WOESSMANN_OCDE_AUTONOMIE', 'OCDE_PISA_2025'],
          },
        ],
      },
      {
        axeId: 'edu-3',
        titre: 'Recentrage strict sur lire, écrire, compter et respecter',
        resume:
          'Priorité absolue donnée à l’acquisition des savoirs fondamentaux et à la maîtrise de la langue française dès le primaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Orientation ciblant le recul des compétences de base documenté en France par PISA 2025.',
            refs: ['OCDE_PISA_2025', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-4',
        titre: 'Réallocation des postes administratifs vers les classes',
        resume:
          'Réduction des échelons administratifs académiques pour redéployer l’effort vers l’enseignement devant élèves.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'edu-5',
        titre: 'Autonomie complète des établissements scolaires (Révolution de l’école)',
        resume:
          'Autonomie pédagogique, budgétaire et RH des écoles, collèges et lycées sous la responsabilité du chef d’établissement.',
        badgeChiffre: 'Révolution de l’école',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-2'],
            justification:
              'L’autonomie complète n’améliore les résultats qu’associée à des évaluations standardisées et à une péréquation sociale forte, absente à ce stade.',
            theses: {
              theseFavorable:
                'Woessmann (2016) montre que l’autonomie de gestion et pédagogique accroît la performance lorsqu’elle s’accompagne d’examens nationaux externes.',
              risqueOuCritique:
                'Le précédent suédois des friskolor (P-EDU-2, OCDE) démontre qu’une autonomie dérégulée sans contrôle de mixité dégrade l’équité et la moyenne PISA.',
            },
            refs: ['WOESSMANN_OCDE_AUTONOMIE', 'OCDE_PISA_2025'],
          },
        ],
      },
      {
        axeId: 'edu-6',
        titre: 'Développement d’internats d’excellence et liberté de choix',
        resume:
          'Création d’internats d’excellence pour les élèves volontaires de milieux modestes et assouplissement de la sectorisation.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LISN_PROG', 'LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'edu-d3',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-2'],
            justification:
              'L’assouplissement de la carte scolaire sans péréquation sociale tend à renforcer la ségrégation entre établissements.',
            theses: {
              theseFavorable:
                'Les internats d’excellence offrent une voie d’ascension ciblée pour des élèves volontaires de milieux défavorisés.',
              risqueOuCritique:
                'L’OCDE relève que le relâchement de la sectorisation accentue l’évitement scolaire des classes favorisées et le déterminisme social.',
            },
            refs: ['OCDE_PISA_2025', 'WOESSMANN_OCDE_AUTONOMIE'],
          },
        ],
      },
      {
        axeId: 'edu-7',
        titre: 'Restauration de l’autorité disciplinaire des professeurs',
        resume:
          'Sanctuarisation de l’autorité pédagogique et disciplinaire des enseignants et fermeté contre les atteintes à la laïcité.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'edu-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée spécifique pour les AESH.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'edu-9',
        titre: 'Transfert de la gestion immobilière et de la souplesse aux maires',
        resume:
          'Décentralisation accrue de l’entretien et de l’adaptation des bâtiments scolaires au profit des communes et intercommunalités.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'edu-10',
        titre: 'Rétablissement d’examens exigeants et culture du mérite',
        resume:
          'Valorisation du mérite scolaire par le renforcement des épreuves terminales nationales.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'edu-11',
        titre: 'Valorisation de l’apprentissage et des filières professionnelles',
        resume:
          'Rapprochement direct des lycées professionnels avec les entreprises et chambres consulaires des bassins d’emploi.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'edu-12',
        titre: 'Suppression de Parcoursup pour les filières de santé et autonomie',
        resume:
          'Fin de Parcoursup notamment pour les études de santé et liberté accrue des universités dans l’admission et la sélection.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Supprimer l’algorithme national d’affectation en santé sans mécanisme alternatif transparent crée un risque d’engorgement et d’opacité des admissions.',
            refs: ['DEPP_RERS', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'edu-13',
        titre: 'Bourses au mérite et soutien ciblé sur l’effort scolaire',
        resume:
          'Réorientation des aides étudiantes et scolaires vers un système de bourses ciblées récompensant l’assiduité et le mérite.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_PROG'],
      },
      {
        axeId: 'edu-14',
        titre: 'Simplification administrative de la recherche publique',
        resume:
          'Allègement des procédures bureaucratiques des appels à projets pour les laboratoires et autonomie des universités.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LISN_ECOLE_BUREAUCRATIE'],
      },
      {
        axeId: 'edu-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de plan spécifique sur le numérique ou l’IA à l’école.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['LISN_PROG'],
      },
    ],
    melenchon: [
      {
        axeId: 'edu-1',
        titre: 'Revalorisation immédiate du point d’indice de 10 %',
        resume:
          'Hausse de 10 % du point d’indice des fonctionnaires dès le cadrage An 1 (17 Md€/an tous corps confondus) bénéficiant directement aux enseignants.',
        badgeChiffre: '+10 % point d’indice',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_S1', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            justification:
              'Revalorisation générale chiffrée améliorant directement la position salariale relative des enseignants, facteur clé de recrutement et de qualité scolaire (Dolton & Marcenaro-Gutierrez, 2011).',
            refs: ['DOLTON_MARCENARO_2011', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-2',
        titre: 'Recrutements massifs d’enseignants et pré-recrutement rémunéré',
        resume:
          'Création de postes dans l’Éducation nationale (part des 150 000 postes publics) et rétablissement de pré-recrutements rémunérés sous statut.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027', 'LFI_S1'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Les pré-recrutements rémunérés combinés aux créations de postes élargissent directement le vivier de candidats aux concours.',
            refs: ['DEPP_RERS', 'OCDE_PISA_2025'],
          },
        ],
      },
      {
        axeId: 'edu-3',
        titre: 'Scolarité obligatoire jusqu’à 18 ans et cantine gratuite 100 % bio',
        resume:
          'Extension de l’obligation de formation jusqu’à 18 ans et gratuité intégrale de l’école (fournitures, cantine scolaire gratuite, locale et 100 % bio, transports scolaires).',
        badgeChiffre: 'Obligatoire 18 ans / Cantine bio',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
      {
        axeId: 'edu-4',
        titre: 'Service public petite enfance, moratoire crèches privées et effectifs',
        resume:
          'Développement d’un véritable service public de la petite enfance accompagné d’un moratoire sur les crèches privées lucratives, et baisse des effectifs par classe notamment en éducation prioritaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 1,
            horizon: 'long-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-EDU-1'],
            justification:
              'La réduction de la taille des classes au primaire améliore durablement les acquis et réduit les inégalités sociales (Piketty & Valdenaire, 2006 ; Project STAR).',
            refs: ['PIKETTY_VALDENAIRE_2006', 'PROJECT_STAR'],
          },
        ],
      },
      {
        axeId: 'edu-5',
        titre: 'Pilotage national égalitaire et conseils d’école démocratiques',
        resume:
          'Refus de l’autonomie concurrentielle entre établissements au profit de moyens nationaux garantis et du rôle accru des conseils pédagogiques.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'edu-6',
        titre: 'Réorientation des fonds publics vers l’école publique et mixité',
        resume:
          'Suppression des financements publics aux établissements privés ne respectant pas des obligations contraignantes de mixité sociale et scolaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
      },
      {
        axeId: 'edu-7',
        titre: 'Laïcité, lutte contre les discriminations et éducation affective/sexuelle',
        resume:
          'Application de la loi de 1905, recrutement de CPE, psychologues et infirmiers scolaires, prévention des violences sexistes et sexuelles via l’éducation à la vie affective, relationnelle et sexuelle et lutte contre toutes discriminations.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
      {
        axeId: 'edu-8',
        titre: 'Création d’un véritable statut de fonctionnaire pour les AESH',
        resume:
          'Titularisation des accompagnants d’élèves en situation de handicap (AESH) avec temps plein, formation et grille indiciaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'edu-d3',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Comble un angle mort majeur de l’école inclusive en mettant fin au temps partiel subi et à la rotation élevée des accompagnants (DEPP, Cour des comptes).',
            refs: ['DEPP_RERS', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'edu-9',
        titre: 'Écoles « refuges climatiques » : rénovation, rafraîchissement et végétalisation',
        resume:
          'Transformation des écoles, crèches et établissements éducatifs en refuges climatiques (rénovation thermique dans le plan BTP, rafraîchissement et végétalisation financés via le PNACC et le fonds de 10 Md€/an).',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_S2', 'LFI_S1'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse financée au vieillissement et à la vulnérabilité thermique du bâti scolaire, intégrée au fonds général d’adaptation.',
            refs: ['COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'edu-10',
        titre: 'Refonte du baccalauréat et suppression des groupes de niveau',
        resume:
          'Abrogation des réformes du lycée et du brevet jugées sélectives et rétablissement d’épreuves nationales anonymes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'Les méta-analyses montrent l’inefficacité moyenne du regroupement rigide par niveau entre classes et l’intérêt de l’hétérogénéité encadrée.',
            theses: {
              theseFavorable:
                'Steenbergen-Hu et al. (2016) et Hattie (2009) établissent que les groupes de niveau rigides entre classes n’améliorent pas la moyenne et pénalisent les élèves fragiles.',
              risqueOuCritique:
                'La suppression des groupes de niveau suppose des effectifs réduits ou du co-enseignement intra-classe pour gérer l’hétérogénéité pédagogique.',
            },
            refs: ['STEENBERGEN_HU_2016', 'HATTIE_2009'],
          },
        ],
      },
      {
        axeId: 'edu-11',
        titre: 'Lycées professionnels publics et garantie 1 337 €/mois dès 16 ans',
        resume:
          'Priorité à l’enseignement professionnel sous statut scolaire public pour les métiers de la conversion écologique, et versement de la garantie d’autonomie à 1 337 €/mois dès 16 ans pour les élèves de lycées professionnels.',
        badgeChiffre: 'Garantie 1 337 € dès 16 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
      {
        axeId: 'edu-12',
        titre: 'Abrogation de Parcoursup et Mon Master, création de places',
        resume:
          'Suppression de Parcoursup et de Mon Master, création de places financées à l’université et dans l’enseignement supérieur et gratuité universitaire.',
        badgeChiffre: 'Fin Parcoursup & Mon Master',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: -0.5,
            horizon: 'court-terme',
            niveauPreuve: 'debat-academique',
            justification:
              'L’abrogation simultanée de Parcoursup et de Mon Master sans régulation expose les filières en tension (STAPS, droit, psychologie, santé, masters) à une saturation et à un échec élevé en L1 tant que les créations de places suivent avec retard.',
            theses: {
              theseFavorable:
                'Lève les biais socio-territoriaux d’orientation et élargit l’accès démocratique à l’enseignement supérieur.',
              risqueOuCritique:
                'Sans calibrage rapide des capacités d’accueil et d’encadrement, la fin des critères de régulation risque d’accroître les taux d’abandon en première année et l’engorgement en master.',
            },
            refs: ['DEPP_RERS', 'COUR_COMPTES'],
          },
        ],
      },
      {
        axeId: 'edu-13',
        titre: 'Garantie d’autonomie à 1 337 €/mois (dès 18 ans) et repas CROUS à 1 €',
        resume:
          'Garantie d’autonomie fixée au seuil de pauvreté (1 337 €/mois) dès 18 ans pour tous les jeunes (et dès 16 ans en lycée professionnel, incluse dans le cadrage An 1) et généralisation du repas CROUS à 1 €.',
        badgeChiffre: '1 337 €/mois + Repas 1 €',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-finance',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_ECOLO_2026', 'LFI_S1', 'LFI_AEC_2027'],
        impactsFond: [
          {
            dimensionId: 'edu-d3',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Transfert social chiffré ciblant directement la précarité alimentaire et matérielle des étudiants, réduisant la nécessité du travail salarié concurrent des études.',
            refs: ['DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-14',
        titre: 'Recherche publique, liberté académique et statut jeunes chercheurs',
        resume:
          'Investissements dans la recherche publique (objectif 3 % PIB R&D), dotations récurrentes, défense de la liberté académique, statut protecteur pour les jeunes chercheurs et écosystème d’innovation.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'],
      },
      {
        axeId: 'edu-15',
        titre: 'Logiciels libres souverains et encadrement des outils numériques',
        resume:
          'Remplacement des suites logicielles privées par des logiciels libres dans l’éducation nationale et régulation des écrans chez les plus jeunes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['LFI_AEC_2027'],
      },
    ],
    philippe: [
      {
        axeId: 'edu-1',
        titre: 'Hausse de +20 % du salaire moyen des enseignants sur 5 ans',
        resume:
          'Revalorisation moyenne de 20 % des salaires des professeurs d’ici 2032, financée en contrepartie de la réorganisation liée à la baisse démographique.',
        badgeChiffre: '+20 % sur 5 ans',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026', 'PHIL_PROG'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: 2,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            justification:
              'Revalorisation salariale chiffrée de grande ampleur (+20 % sur 5 ans) appuyée sur le dividende démographique, répondant frontalement au décrochage salarial OCDE (Dolton & Marcenaro-Gutierrez, 2011).',
            refs: ['DOLTON_MARCENARO_2011', 'OCDE_PISA_2025'],
          },
        ],
      },
      {
        axeId: 'edu-2',
        titre: 'Adaptation des effectifs à la baisse démographique des élèves',
        resume:
          'Ajustement des recrutements face à la chute du nombre d’élèves pour dégager les marges nécessaires à la revalorisation de 20 % des professeurs.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: -0.5,
            horizon: 'long-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-1'],
            justification:
              'Réduire les postes au prorata de la baisse démographique finance la hausse salariale mais renonce à une baisse plus large de la taille des classes au primaire.',
            theses: {
              theseFavorable:
                'Permet de financer durablement la revalorisation enseignante (+20 %) sans creuser le déficit structurel.',
              risqueOuCritique:
                'Selon Piketty & Valdenaire (2006), la baisse démographique offre une occasion rare de réduire les effectifs par classe au primaire, levier avéré de réduction des inégalités.',
            },
            refs: ['PIKETTY_VALDENAIRE_2006', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-3',
        titre: '« École des savoirs fondamentaux » dès le primaire',
        resume:
          'Concentration des programmes et du temps scolaire sur le français, les mathématiques et l’évaluation régulière des acquis.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Priorité explicite au français, aux mathématiques et à l’évaluation des acquis, cohérente avec le diagnostic PISA 2025.',
            refs: ['OCDE_PISA_2025', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-4',
        titre: 'Maintien des dédoublements et réorganisation du temps scolaire',
        resume:
          'Adaptation des moyens par classe aux besoins des territoires tout en tirant parti de la baisse démographique scolaire.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'edu-5',
        titre: 'Autonomie accrue des établissements et des chefs d’établissement',
        resume:
          'Renforcement des pouvoirs d’organisation pédagogique et de pilotage des équipes au niveau de chaque école, collège et lycée.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-2'],
            justification:
              'Articulation de l’autonomie pédagogique avec les évaluations nationales de fondamentaux, conforme au schéma de redevabilité de Woessmann (2016).',
            theses: {
              theseFavorable:
                'L’autonomie combinée au maintien de la sectorisation et aux évaluations nationales améliore l’efficacité locale sans dérégulation marchande (Woessmann, 2016).',
              risqueOuCritique:
                'Exige une formation managériale et un accompagnement des équipes de direction pour éviter des écarts de qualité entre établissements.',
            },
            refs: ['WOESSMANN_OCDE_AUTONOMIE', 'OCDE_PISA_2025'],
          },
        ],
      },
      {
        axeId: 'edu-6',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de modification annoncée de la carte scolaire ou du statut du privé sous contrat.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'edu-7',
        titre: 'Restauration de l’autorité des enseignants et respect des règles',
        resume:
          'Soutien systématique de l’institution aux professeurs et aux chefs d’établissement pour faire respecter la discipline et la laïcité.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'edu-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne détaille pas de mesure nouvelle chiffrée sur l’école inclusive ou les AESH.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'edu-9',
        titre: 'Rénovation et climatisation des écoles via le fonds d’adaptation',
        resume:
          'Éligibilité des bâtiments scolaires aux 2 Md€/an du fonds d’adaptation climatique pour faire face aux épisodes de fortes chaleurs.',
        badgeChiffre: 'Part fonds 2 Md€/an',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: 1,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Mécanisme budgétaire concret (part du fonds d’adaptation de 2 Md€/an) ciblant l’adaptation thermique et canicule des écoles.',
            refs: ['COUR_COMPTES', 'HCC_SNBC3'],
          },
        ],
      },
      {
        axeId: 'edu-10',
        titre: 'Exigence renforcée au brevet et au baccalauréat',
        resume:
          'Maintien du contrôle continu encadré et valorisation des épreuves nationales pour garantir la valeur des diplômes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'edu-11',
        titre: 'Adéquation de la voie professionnelle aux besoins industriels',
        resume:
          'Orientation renforcée vers les filières techniques et industrielles en tension pour répondre aux besoins de réindustrialisation.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'edu-12',
        titre: 'Massification des filières d’ingénieurs et techniciens supérieurs',
        resume:
          'Augmentation des places en écoles d’ingénieurs et filières scientifiques et technologiques dans le supérieur.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['PHIL_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: 0.5,
            horizon: 'long-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Réponse aux besoins en compétences scientifiques et industrielles, bien que sans chiffrage détaillé du coût par place.',
            refs: ['DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-13',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de réforme chiffrée des bourses étudiantes.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
      {
        axeId: 'edu-14',
        titre: 'Soutien ciblé à la recherche technologique et de défense',
        resume:
          'Priorité donnée aux projets de R&D industrielle, énergétique et de défense dans un cadre budgétaire globalement maîtrisé.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['PHIL_THEME_2026'],
      },
      {
        axeId: 'edu-15',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de disposition spécifique nouvelle sur les écrans ou l’IA à l’école.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['PHIL_PROG'],
      },
    ],
    polony: MESURES_POLONY_EDUCATION,
    retailleau: [
      {
        axeId: 'edu-1',
        titre: 'Suppression des INSPÉ, Écoles du professorat et revalorisation au mérite',
        resume:
          'Concours disciplinaire dès la licence, deux années de master rémunérées en Écoles du professorat avec engagement décennal, et revalorisation liée aux économies administratives.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_PROG', 'RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d2',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Revalorisation non chiffrée et dépendante des coupes administratives, peu à même d’inverser le déficit d’attractivité salariale (Cour des comptes ; Dolton & Marcenaro-Gutierrez, 2011).',
            refs: ['COUR_COMPTES', 'DOLTON_MARCENARO_2011'],
          },
        ],
      },
      {
        axeId: 'edu-2',
        titre: 'Réduction des postes administratifs hors enseignement',
        resume:
          'Contribution de l’administration centrale et rectorale au plan de non-remplacement de 400 000 fonctionnaires tout en préservant les professeurs devant élèves.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_LCP_SENAT'],
      },
      {
        axeId: 'edu-3',
        titre: 'Refondation sur les savoirs fondamentaux (lire, écrire, compter)',
        resume:
          'Priorité absolue au français, aux mathématiques et à l’histoire chronologique dès l’école primaire.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'evaluation-institutionnelle',
            justification:
              'Recentrage disciplinaire répondant à la baisse des performances en mathématiques et lecture mesurée par PISA 2025.',
            refs: ['OCDE_PISA_2025', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-4',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne fixe pas d’objectif chiffré d’effectifs par classe.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'edu-5',
        titre: 'Simplification bureaucratique et autorité du chef d’établissement',
        resume:
          'Allègement des circulaires ministérielles et renforcement des prérogatives des directeurs et proviseurs.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'edu-6',
        titre: 'Liberté de choix des familles et défense de l’enseignement privé',
        resume:
          'Soutien au maintien du contrat d’association avec l’enseignement privé et refus des contraintes sur la carte scolaire.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'edu-7',
        titre: '« Droit d’étudier, pas de bloquer » et fermeté disciplinaire',
        resume:
          'Sanctions immédiates contre les blocages universitaires et scolaires, respect strict de la laïcité et restauration de l’autorité.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'edu-8',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de disposition nouvelle chiffrée sur les AESH.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'edu-9',
        titre: 'Non précisé à ce stade',
        resume:
          'Le programme public disponible à fin novembre 2026 ne comporte pas de plan d’investissement chiffré dédié au bâti scolaire.',
        niveauPrecision: 'non-precise',
        natureAbsence: 'non-publie',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'non-applicable',
        capaciteExecution: 'non-applicable',
        refs: ['RET_PROG'],
      },
      {
        axeId: 'edu-10',
        titre: 'Rehaussement de l’exigence du brevet et du baccalauréat',
        resume:
          'Fin de la notation jugée indulgente et rétablissement de seuils exigeants pour le passage au lycée et l’obtention des diplômes.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'edu-11',
        titre: 'Développement de l’apprentissage dès le collège / lycée pro',
        resume:
          'Valorisation des filières manuelles et techniques et rapprochement des lycées professionnels avec le tissu entrepreneurial local.',
        niveauPrecision: 'orientation',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'edu-12',
        titre: 'Fin de Parcoursup, gouvernance présidentielle et frais universitaires',
        resume:
          'Sélection universitaire directe, frais d’inscription (~1 000 € licence / ~2 500 € master), président seul chef de l’exécutif (35 % d’extérieurs au CA), encadrement du privé et quota de 200 000 étudiants étrangers.',
        badgeChiffre: '1 000 € / 2 500 €',
        niveauPrecision: 'chiffre-calendrier',
        niveauChiffrage: 'chiffre-partiel',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: -1,
            horizon: 'moyen-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-EDU-3'],
            justification:
              'Hausse directe des frais sans prêts contingents au revenu (frein à l’accès selon Murphy et al., 2019) combinée à une division par 2,5 des étudiants étrangers affaiblissant le vivier doctoral et la recherche.',
            attenuePar: 'refonte du barème des bourses vers les classes moyennes, en contrepartie de l’instauration des frais, non chiffrée',
            refs: ['MURPHY_TUITION_2019', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-13',
        titre: 'Refonte du barème des bourses vers les classes moyennes',
        resume:
          'Révision des bourses universitaires en contrepartie de l’instauration des frais d’inscription afin d’aider davantage les classes moyennes.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d4',
            amplitude: 0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            justification: 'La refonte du barème des bourses est présentée en contrepartie de l’instauration des frais d’inscription, pour aider davantage les classes moyennes.',
            theses: {
              theseFavorable: 'Une refonte des bourses accompagnant l’instauration des frais limite le frein à l’accès des étudiants des classes moyennes.',
              risqueOuCritique: 'Le barème n’est pas chiffré, aucun prêt contingent au revenu n’est prévu (Murphy et al., 2019) et l’attractivité auprès des étudiants étrangers n’est pas traitée.',
            },
            refs: ['RET_THEME_2026', 'MURPHY_TUITION_2019'],
          },
          {
            dimensionId: 'edu-d3',
            amplitude: -0.5,
            horizon: 'moyen-terme',
            niveauPreuve: 'debat-academique',
            precedentIds: ['P-EDU-3'],
            justification:
              'La compensation par bourses reste non chiffrée face au renchérissement immédiat du coût des études.',
            theses: {
              theseFavorable:
                'Élève le soutien aux étudiants des classes moyennes aujourd’hui exclus des échelons de bourses sur critères sociaux.',
              risqueOuCritique:
                'Sans barème détaillé ni prêts remboursables sous condition de revenus futurs (Murphy et al., 2019), la hausse des droits d’inscription pèse sur l’accès des ménages modestes et intermédiaires.',
            },
            refs: ['MURPHY_TUITION_2019', 'DEPP_RERS'],
          },
        ],
      },
      {
        axeId: 'edu-14',
        titre: 'Suppression de l’INSHS du CNRS et priorité à l’ANR / recherche appliquée',
        resume:
          'Suppression de l’institut des sciences humaines du CNRS avec transfert des chercheurs vers les universités, et pilotage renforcé par l’ANR vers les filières industrielles (IA, nucléaire, défense).',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'non-chiffre',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'tensions-capacite',
        refs: ['RET_THEME_2026'],
      },
      {
        axeId: 'edu-15',
        titre: 'Interdiction stricte des téléphones portables et régulation des écrans',
        resume:
          'Application effective de l’interdiction des smartphones à l’école et au collège et encadrement des écrans chez les mineurs.',
        niveauPrecision: 'mesure-concrete',
        niveauChiffrage: 'sans-objet',
        vecteurJuridique: 'loi-ordinaire-decret',
        capaciteExecution: 'directe',
        refs: ['RET_THEME_2026'],
        impactsFond: [
          {
            dimensionId: 'edu-d1',
            amplitude: 1,
            horizon: 'court-terme',
            niveauPreuve: 'consensus-empirique',
            precedentIds: ['P-EDU-4'],
            justification:
              'L’interdiction effective des téléphones portables améliore les résultats aux examens, avec des gains concentrés sur les élèves fragiles (Beland & Murphy, 2016).',
            refs: ['BELAND_MURPHY_2016'],
          },
        ],
      },
    ],
  },
  referentielParCandidat: {
    glucksmann: {
      criteres: [
        { critereId: 'edu-c1', score: 0.5, justification: 'Revalorisation et créations de postes prévues dans les 11 Md€ de services publics, sans barème salarial chiffré.', refs: ['GLUCK_PROG', 'OCDE_PISA'] },
        { critereId: 'edu-c2', score: 0.5, justification: 'Engagement sur l’ascenseur social mais peu d’instruments pédagogiques détaillés face à la baisse PISA.', refs: ['GLUCK_LIVRETS', 'OCDE_PISA'] },
        { critereId: 'edu-c3', score: 0.5, justification: 'Mixité sociale affichée comme priorité, sans mesure chiffrée sur le handicap (AESH).', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'edu-c4', score: 0.5, justification: 'Acte III de la démocratie scolaire précis, sans cible d’effectifs par classe.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'edu-c5', score: 0.25, justification: 'Loi de programmation supérieure évoquée, mais absence de propositions sur le lycée pro et Parcoursup.', refs: ['GLUCK_LIVRETS'] },
        { critereId: 'edu-c6', score: 0.75, justification: 'Plan École-Climat-Solidarité pour le bâti scolaire adossé au plan de 200 Md€ sur 5 ans.', refs: ['GLUCK_LIVRETS', 'GLUCK_PLAN_ECO'] },
      ],
    },
    lepen: {
      criteres: [
        { critereId: 'edu-c1', score: 0.5, justification: 'Revalorisation salariale affichée via économies administratives, sans barème ni taux chiffré.', refs: ['RN_THEME_2026', 'OCDE_PISA'] },
        { critereId: 'edu-c2', score: 0.75, justification: 'Recentrage explicite sur les savoirs fondamentaux (français, maths, histoire) et exigence aux examens.', refs: ['RN_THEME_2026', 'OCDE_PISA'] },
        { critereId: 'edu-c3', score: 0.25, justification: 'Uniforme scolaire pour l’égalité apparente, mais absence de mesure chiffrée sur les AESH ou les inégalités territoriales.', refs: ['RN_THEME_2026'] },
        { critereId: 'edu-c4', score: 0.5, justification: 'Renforcement de l’autorité et réduction administrative, sans cible chiffrée d’effectifs par classe.', refs: ['RN_THEME_2026'] },
        { critereId: 'edu-c5', score: 0.5, justification: 'Plan chiffré de 100 000 logements étudiants et valorisation de l’alternance, mais absence de trajectoire recherche.', refs: ['RN_THEME_2026'] },
        { critereId: 'edu-c6', score: 0.25, justification: 'Logements étudiants chiffrés en volume mais absence de plan d’investissement dédié au bâti scolaire.', refs: ['RN_THEME_2026', 'COUR_COMPTES'] },
      ],
    },
    lisnard: {
      criteres: [
        { critereId: 'edu-c1', score: 0.5, justification: 'Revalorisation liée au recrutement local et à l’évaluation, sans pourcentage chiffré garanti.', refs: ['LISN_ECOLE_BUREAUCRATIE', 'OCDE_PISA'] },
        { critereId: 'edu-c2', score: 0.75, justification: 'Recentrage explicite sur les savoirs fondamentaux (lire, écrire, compter) et l’évaluation régulière.', refs: ['LISN_ECOLE_BUREAUCRATIE'] },
        { critereId: 'edu-c3', score: 0.5, justification: 'Internats d’excellence et bourses au mérite ciblés, mais absence de mesure AESH et risque sur la mixité territoriale.', refs: ['LISN_PROG'] },
        { critereId: 'edu-c4', score: 0.75, justification: 'Architecture d’autonomie des établissements très précise (recrutement, budget, direction), mais mise en œuvre socialement sensible.', refs: ['LISN_ECOLE_BUREAUCRATIE'] },
        { critereId: 'edu-c5', score: 0.5, justification: 'Apprentissage et suppression de Parcoursup en santé, mais financement universitaire non chiffré.', refs: ['LISN_ECOLE_BUREAUCRATIE'] },
        { critereId: 'edu-c6', score: 0.25, justification: 'Décentralisation immobilière aux communes sans enveloppe d’investissement pluriannuelle identifiée.', refs: ['LISN_ECOLE_BUREAUCRATIE'] },
      ],
    },
    melenchon: {
      criteres: [
        { critereId: 'edu-c1', score: 0.75, justification: 'Point d’indice +10 % (17 Md€) et pré-recrutements rémunérés chiffrés, sous tension de recrutement rapide.', refs: ['LFI_S1', 'LFI_AEC_2027', 'OCDE_PISA'] },
        { critereId: 'edu-c2', score: 0.5, justification: 'Scolarité jusqu’à 18 ans et baisse des effectifs par classe, sans méthode détaillée sur le rattrapage des savoirs PISA.', refs: ['LFI_AEC_2027', 'OCDE_PISA'] },
        { critereId: 'edu-c3', score: 0.75, justification: 'Titularisation des AESH, gratuité complète (cantines 100 % bio gratuites, fournitures), service public petite enfance et mixité contraignante pour le privé.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027'] },
        { critereId: 'edu-c4', score: 0.5, justification: 'Renforcement des effectifs et des équipes médico-sociales, mais peu d’autonomie de pilotage local.', refs: ['LFI_AEC_2027'] },
        { critereId: 'edu-c5', score: 0.75, justification: 'Fin de Parcoursup et Mon Master, garantie d’autonomie à 1 337 €/mois (18 ans, 16 ans lycée pro) et statut jeunes chercheurs, sous contrainte de capacités d’accueil.', refs: ['LFI_ECOLO_2026', 'LFI_AEC_2027', 'LFI_S1'] },
        { critereId: 'edu-c6', score: 0.75, justification: 'Écoles « refuges climatiques » intégrées au plan BTP, au PNACC et au fonds d’adaptation climatique de 10 Md€/an.', refs: ['LFI_ECOLO_2026', 'LFI_S2', 'LFI_S1'] },
      ],
    },
    philippe: {
      criteres: [
        { critereId: 'edu-c1', score: 0.75, justification: 'Cible claire de +20 % du salaire moyen des professeurs sur 5 ans, financée en partie par la démographie scolaire.', refs: ['PHIL_THEME_2026', 'OCDE_PISA'] },
        { critereId: 'edu-c2', score: 0.75, justification: 'Priorité aux savoirs fondamentaux (français, maths) dès le primaire et évaluations nationales.', refs: ['PHIL_THEME_2026', 'OCDE_PISA'] },
        { critereId: 'edu-c3', score: 0.25, justification: 'Absence de mesure nouvelle chiffrée sur les AESH, la mixité sociale ou les bourses.', refs: ['PHIL_PROG'] },
        { critereId: 'edu-c4', score: 0.75, justification: 'Autonomie accrue des établissements et ajustement démographique documenté, mais portée financière globale à préciser.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'edu-c5', score: 0.5, justification: 'Priorité chiffrée sur les filières d’ingénieurs et techniciens, sans réforme globale de l’université ou des bourses.', refs: ['PHIL_THEME_2026'] },
        { critereId: 'edu-c6', score: 0.5, justification: 'Climatisation/rénovation des écoles éligible au fonds de 2 Md€/an, mais sans enveloppe dédiée au bâti scolaire seul.', refs: ['PHIL_THEME_2026'] },
      ],
    },
    polony: REFERENTIEL_POLONY_EDUCATION,
    retailleau: {
      criteres: [
        { critereId: 'edu-c1', score: 0.25, justification: 'Suppression des INSPÉ / Écoles du professorat avec engagement décennal, mais revalorisation au mérite non chiffrée.', refs: ['RET_PROG', 'RET_THEME_2026', 'OCDE_PISA'] },
        { critereId: 'edu-c2', score: 0.75, justification: 'Refondation claire sur lire, écrire, compter et relèvement de l’exigence des examens nationaux.', refs: ['RET_THEME_2026'] },
        { critereId: 'edu-c3', score: 0.25, justification: 'Refonte des bourses pour les classes moyennes mais aucune mesure sur les AESH ni sur la mixité.', refs: ['RET_THEME_2026'] },
        { critereId: 'edu-c4', score: 0.5, justification: 'Renforcement de l’autorité des chefs d’établissement et baisse de l’administratif, sans cible d’effectifs en classe.', refs: ['RET_THEME_2026', 'RET_LCP_SENAT'] },
        { critereId: 'edu-c5', score: 0.75, justification: 'Volet supérieur très détaillé (fin de Parcoursup, frais 1 000 €/2 500 €, gouvernance présidentielle, suppression INSHS CNRS, quota 200 000 étudiants étrangers).', refs: ['RET_THEME_2026'] },
        { critereId: 'edu-c6', score: 0.0, justification: 'Aucun plan pluriannuel chiffré d’investissement pour le bâti scolaire publié à fin novembre 2026.', refs: ['RET_PROG'] },
      ],
    },
  },
}
