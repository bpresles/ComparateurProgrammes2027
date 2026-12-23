import type {
  EvaluationReferentielCandidat,
  MesureThematique,
} from '../../../model/programmesTypes'
import { critere, nonPublie } from './shared'

/** Natacha Polony — Santé, 15 axes ; les cibles de formation ne sont pas confondues avec des effets immédiats. */
export const MESURES_POLONY_SANTE: readonly MesureThematique[] = [
  {
    axeId: 'san-1',
    titre: '20 000 médecins par un service territorial obligatoire de trois ans',
    resume: 'Le projet annonce 20 000 médecins supplémentaires en zones sous-dotées par un service territorial obligatoire de trois ans (10 000 généralistes, 10 000 spécialistes), et des centres publics de santé à exercice salarié ; 500 maisons de santé seraient aussi créées ou labellisées. L’effet durable d’une telle obligation reste incertain.',
    badgeChiffre: '20 000 médecins / 3 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_MEDECIN', 'POLONY_HANDICAP', 'LAURANT_COCHRANE_2018'],
    impactsFond: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Une obligation peut envoyer temporairement des médecins dans les territoires, mais les évaluations disponibles portent surtout sur des incitations et des mécanismes différents ; l’effet durable d’un service strict est incertain.',
        theses: {
          theseFavorable:
            'Un service territorial peut réduire rapidement les déserts et garantir une présence médicale dans les zones aujourd’hui sous-dotées.',
          risqueOuCritique:
            'Sans adhésion des professionnels ni offres d’installation après le service, la mesure peut provoquer des départs, des contournements et peu de rétention durable.',
        },
        refs: ['LAURANT_COCHRANE_2018', 'BEDARFSPLANUNG_DE', 'HCAAM_DREES'],
      },
    ],
  },
  {
    axeId: 'san-2',
    titre: '4 000 places de médecine supplémentaires par an',
    resume:
      'Le plan prévoit 4 000 places supplémentaires chaque année et porte la rémunération nette des internes de 2 500 à 3 000 €. Les capacités d’encadrement, les stages et le coût complet de cette montée en charge ne sont pas chiffrés.',
    badgeChiffre: '4 000 places/an',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'POLONY_MEDECIN', 'HCAAM_DREES'],
    impactsFond: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Davantage de places peut accroître le nombre de médecins à long terme, mais le délai de formation et les capacités de tutorat rendent l’effet progressif et conditionnel.',
        refs: ['HCAAM_DREES', 'COUR_COMPTES_MEDECINE_3E_2026'],
      },
    ],
  },
  {
    axeId: 'san-3',
    titre: 'Équipe traitante sous six mois et pratique avancée infirmière',
    resume: 'Les patients les plus fragiles auraient un médecin ou une équipe traitante sous six mois ; infirmières en pratique avancée déployées partout, infirmiers et pharmaciens davantage associés au parcours de soins. Aucune cible chiffrée d’IPA ou d’assistants médicaux.',
    badgeChiffre: 'Sous 6 mois',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_DISCOURS', 'POLONY_MEDECIN', 'POLONY_VIDEO_REVENU', 'LAURANT_COCHRANE_2018'],
    impactsFond: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le partage des tâches peut améliorer l’accès et le temps disponible pour les patients, sous réserve de formations, de responsabilités et de rémunérations adaptées.',
        refs: ['LAURANT_COCHRANE_2018', 'HCAAM_DREES'],
      },
    ],
  },
  {
    axeId: 'san-4',
    titre: 'Hôpital public : reconstruire les capacités',
    resume: 'Reconstruction annoncée des capacités hospitalières et du temps rendu aux soignants, fidélisation des personnels et construction d’un CHU en Corse. Aucune cible nationale de lits, de postes, de salaires ou de financement n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MEDECIN', 'POLONY_ENFANTS', 'POLONY_CORSE', 'POLONY_OUTRE_MER', 'COUR_COMPTES'],
  },
  nonPublie(
    'san-5',
    'Aucune position publiée ne précise la tarification à l’activité, la dotation, le rôle des ARS ou la gouvernance hospitalière ; le seul constat de sous-financement ne documente pas une réforme de financement.',
    ['POLONY_VIDEO_REVENU', 'POLONY_MEDECIN', 'COUR_COMPTES'],
  ),
  {
    axeId: 'san-6',
    titre: 'Soins non programmés et orientation des non-urgences',
    resume:
      'Le livret médecin propose de mieux organiser les soins non programmés et d’orienter les patients sans urgence vers la ville. Les moyens de régulation, les horaires et les cibles chiffrées ne sont pas détaillés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MEDECIN', 'POLONY_MESURES', 'HAS_SANTE'],
    impactsFond: [
      {
        dimensionId: 'san-d2',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification: 'Une orientation vers les soins de ville peut désengorger les urgences si l’offre de proximité et l’information des patients suivent.',
        refs: ['HCAAM_DREES', 'HAS_SANTE'],
      },
    ],
  },
  {
    axeId: 'san-7',
    titre: 'Bilans de dépistage remboursés à 100 % dès suspicion',
    resume:
      'Le plan handicap demande la prise en charge intégrale des bilans de dépistage dès suspicion, pour réduire les retards de diagnostic. Il ne s’agit pas d’une généralisation documentée du remboursement à 100 % de tous les soins.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'HAS_SANTE'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Lever le reste à charge des bilans peut réduire les renoncements et les retards de diagnostic, sans évaluation chiffrée du volume supplémentaire.',
        refs: ['HAS_SANTE', 'POLONY_HANDICAP'],
      },
    ],
  },
  {
    axeId: 'san-8',
    titre: 'Plan psychiatrie et transition coordonnée de 16 à 25 ans',
    resume: 'Plan de psychiatrie et transition coordonnée de 16 à 25 ans, moyens renforcés outre-mer, soins psychotraumatiques gratuits pour les enfants victimes et pairs-aidants formés et rémunérés. Effectifs et calendrier non consolidés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'HAS_SANTE'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une transition coordonnée entre pédopsychiatrie et psychiatrie adulte répond à une rupture de parcours documentée, sans effectifs ni calendrier consolidés.',
        refs: ['HAS_SANTE', 'POLONY_HANDICAP'],
      },
    ],
  },
  {
    axeId: 'san-9',
    titre: 'Prévention : orientations de dépistage, surtout outre-mer',
    resume: 'Le volet outre-mer annonce une stratégie de santé (diabète, obésité, santé maternelle et infantile, cancers, santé mentale des jeunes) et le plan handicap un repérage précoce. Vaccinations, médecine scolaire et objectifs chiffrés ne sont pas documentés.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'HAS_SANTE'],
  },
  {
    axeId: 'san-10',
    titre: 'Chlordécone, sargasses, diabète, obésité et restauration',
    resume: 'Lutte contre la chlordécone et les sargasses, prévention du diabète et de l’obésité, amélioration de la restauration et limitation drastique de la restauration rapide outre-mer. Aucune position nationale publiée sur le Nutri-Score ou les PFAS.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_PAYSANS', 'POLONY_EAU', 'HAS_SANTE'],
  },
  {
    axeId: 'san-11',
    titre: 'Loi grand âge, moyens garantis dix ans et droit au répit',
    resume:
      'Le plan handicap prévoit une loi de programmation sur le grand âge et l’autonomie, avec des moyens garantis pendant dix ans et un droit au répit pour les aidants. Le taux d’encadrement en EHPAD et le coût annuel ne sont pas publiés.',
    badgeChiffre: 'Moyens garantis 10 ans',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_HANDICAP', 'COUR_COMPTES'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification: 'Une programmation du grand âge et un droit au répit répondent à des besoins documentés, mais aucun montant ni taux d’encadrement n’est publié.',
        refs: ['HCAAM_DREES', 'POLONY_HANDICAP'],
      },
    ],
  },
  {
    axeId: 'san-12',
    titre: 'Plan médicament : Pharmacie centrale des armées et EPRUS',
    resume: 'Un grand plan médicament s’appuierait sur la Pharmacie centrale des armées pour produire les médicaments essentiels manquants, rétablirait l’établissement de préparation aux urgences sanitaires (EPRUS) et relocaliserait la production. Ni coût, ni stocks, ni calendrier.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'HCAAM_DREES'],
    impactsFond: [
      {
        dimensionId: 'san-d4',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Une production publique de médicaments essentiels et une capacité de réponse aux crises peuvent réduire les ruptures, sous réserve de capacités industrielles non chiffrées.',
        refs: ['HCAAM_DREES', 'INSEE_TES_IMPORT', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axeId: 'san-13',
    titre: 'Alléger les contrôles d’arrêts maladie et la paperasse',
    resume:
      'Le livret médecin critique la paperasse inutile et les effets pervers des contrôles du nombre d’arrêts maladie, sans publier de trajectoire ONDAM ni de règle nouvelle de carence. La simplification est présentée comme un gain de temps médical, sans suppression documentée de tout contrôle.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'directe',
    refs: ['POLONY_MEDECIN', 'POLONY_VIDEO_REVENU', 'POLLAK_2017_CARENCE'],
  },
  {
    axeId: 'san-14',
    titre: 'Télémédecine d’appoint et données de santé souveraines',
    resume:
      'La télémédecine est présentée comme un appoint pour les territoires isolés et les Outre-mer, avec une souveraineté sur les données de santé. Aucune régulation générale des téléconsultations ou cible d’équipement n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'HCAAM_DREES'],
  },
  nonPublie(
    'san-15',
    'Les sources disponibles ne documentent ni maintien, ni suppression, ni transformation de l’Aide médicale d’État ; la fermeté affichée sur l’immigration ne permet pas de déduire une position sur l’AME.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IRDES_AME'],
  ),
]

export const REFERENTIEL_POLONY_SANTE: EvaluationReferentielCandidat = {
  criteres: [
    critere('san-c1', 0.75, 'Les 4 000 places annuelles et la revalorisation des internes sont chiffrées et les IPA seraient déployées, sans cible chiffrée d’IPA ni d’assistants médicaux.', ['POLONY_DISCOURS', 'POLONY_MESURES', 'HCAAM_DREES']),
    critere('san-c2', 0.75, 'Le service territorial et les équipes de soins donnent un mécanisme identifié, avec des preuves limitées sur la rétention après obligation.', ['POLONY_MEDECIN', 'LAURANT_COCHRANE_2018']),
    critere('san-c3', 0.25, 'Des capacités hospitalières à reconstruire et des soins non programmés à organiser sont annoncés, sans cible de lits, de postes, de financement ou de gouvernance.', ['POLONY_DISCOURS', 'POLONY_MEDECIN', 'COUR_COMPTES']),
    critere('san-c4', 0.75, 'Dépistage, psychiatrie des jeunes, prévention maternelle et santé environnementale sont couverts par plusieurs mesures.', ['POLONY_HANDICAP', 'POLONY_OUTRE_MER', 'HAS_SANTE']),
    critere('san-c5', 0.25, 'Seul le remboursement intégral des bilans de dépistage est précisé ; reste à charge général, mutuelles et trajectoire de l’Assurance maladie ne sont pas documentés.', ['POLONY_HANDICAP', 'POLONY_MEDECIN']),
    critere('san-c6', 0.75, 'Un plan médicament appuyé sur la Pharmacie centrale des armées et l’EPRUS est annoncé, avec données de santé souveraines, sans stocks ni coûts chiffrés.', ['POLONY_DISCOURS', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'HCAAM_DREES']),
  ],
}
