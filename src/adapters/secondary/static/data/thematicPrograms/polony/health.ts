import type {
  CandidateFrameworkEvaluation,
  ThematicMeasure,
} from '../../../../../../domain/programs/types'
import { critere, unpublished } from './shared'

/** Natacha Polony — Santé, 15 axes ; les cibles de formation ne sont pas confondues avec des effets immédiats. */
export const POLONY_HEALTH_MEASURES: readonly ThematicMeasure[] = [
  {
    axisId: 'san-1',
    title: '20 000 médecins par un service territorial obligatoire de trois ans',
    summary: 'Le projet annonce 20 000 médecins supplémentaires en zones sous-dotées par un service territorial obligatoire de trois ans (10 000 généralistes, 10 000 spécialistes), et des centres publics de santé à exercice salarié ; 500 maisons de santé seraient aussi créées ou labellisées. L’effet durable d’une telle obligation reste incertain.',
    numericBadge: '20 000 médecins / 3 ans',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_MEDECIN', 'POLONY_HANDICAP', 'LAURANT_COCHRANE_2018'],
    substanceImpacts: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'debat-academique',
        justification:
          'Une obligation peut envoyer temporairement des médecins dans les territoires, mais les évaluations disponibles portent surtout sur des incitations et des mécanismes différents ; l’effet durable d’un service strict est incertain.',
        theses: {
          favorableThesis:
            'Un service territorial peut réduire rapidement les déserts et garantir une présence médicale dans les zones aujourd’hui sous-dotées.',
          riskOrCritique:
            'Sans adhésion des professionnels ni offres d’installation après le service, la mesure peut provoquer des départs, des contournements et peu de rétention durable.',
        },
        refs: ['LAURANT_COCHRANE_2018', 'BEDARFSPLANUNG_DE', 'HCAAM_DREES'],
      },
    ],
  },
  {
    axisId: 'san-2',
    title: '4 000 places de médecine supplémentaires par an',
    summary:
      'Le plan prévoit 4 000 places supplémentaires chaque année et porte la rémunération nette des internes de 2 500 à 3 000 €. Les capacités d’encadrement, les stages et le coût complet de cette montée en charge ne sont pas chiffrés.',
    numericBadge: '4 000 places/an',
    precisionLevel: 'chiffre-calendrier',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'POLONY_MEDECIN', 'HCAAM_DREES'],
    substanceImpacts: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'long-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Davantage de places peut accroître le nombre de médecins à long terme, mais le délai de formation et les capacités de tutorat rendent l’effet progressif et conditionnel.',
        refs: ['HCAAM_DREES', 'COUR_COMPTES_MEDECINE_3E_2026'],
      },
    ],
  },
  {
    axisId: 'san-3',
    title: 'Équipe traitante sous six mois et pratique avancée infirmière',
    summary: 'Les patients les plus fragiles auraient un médecin ou une équipe traitante sous six mois ; infirmières en pratique avancée déployées partout, infirmiers et pharmaciens davantage associés au parcours de soins. Aucune cible chiffrée d’IPA ou d’assistants médicaux.',
    numericBadge: 'Sous 6 mois',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_DISCOURS', 'POLONY_MEDECIN', 'POLONY_VIDEO_REVENU', 'LAURANT_COCHRANE_2018'],
    substanceImpacts: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Le partage des tâches peut améliorer l’accès et le temps disponible pour les patients, sous réserve de formations, de responsabilités et de rémunérations adaptées.',
        refs: ['LAURANT_COCHRANE_2018', 'HCAAM_DREES'],
      },
    ],
  },
  {
    axisId: 'san-4',
    title: 'Hôpital public : reconstruire les capacités',
    summary: 'Reconstruction annoncée des capacités hospitalières et du temps rendu aux soignants, fidélisation des personnels et construction d’un CHU en Corse. Aucune cible nationale de lits, de postes, de salaires ou de financement n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MEDECIN', 'POLONY_ENFANTS', 'POLONY_CORSE', 'POLONY_OUTRE_MER', 'COUR_COMPTES'],
  },
  unpublished(
    'san-5',
    'Aucune position publiée ne précise la tarification à l’activité, la dotation, le rôle des ARS ou la gouvernance hospitalière ; le seul constat de sous-financement ne documente pas une réforme de financement.',
    ['POLONY_VIDEO_REVENU', 'POLONY_MEDECIN', 'COUR_COMPTES'],
  ),
  {
    axisId: 'san-6',
    title: 'Soins non programmés et orientation des non-urgences',
    summary:
      'Le livret médecin propose de mieux organiser les soins non programmés et d’orienter les patients sans urgence vers la ville. Les moyens de régulation, les horaires et les cibles chiffrées ne sont pas détaillés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_MEDECIN', 'POLONY_MESURES', 'HAS_SANTE'],
    substanceImpacts: [
      {
        dimensionId: 'san-d2',
        amplitude: 0.5,
        horizon: 'court-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification: 'Une orientation vers les soins de ville peut désengorger les urgences si l’offre de proximité et l’information des patients suivent.',
        refs: ['HCAAM_DREES', 'HAS_SANTE'],
      },
    ],
  },
  {
    axisId: 'san-7',
    title: 'Bilans de dépistage remboursés à 100 % dès suspicion',
    summary:
      'Le plan handicap demande la prise en charge intégrale des bilans de dépistage dès suspicion, pour réduire les retards de diagnostic. Il ne s’agit pas d’une généralisation documentée du remboursement à 100 % de tous les soins.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'HAS_SANTE'],
    substanceImpacts: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'court-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Lever le reste à charge des bilans peut réduire les renoncements et les retards de diagnostic, sans évaluation chiffrée du volume supplémentaire.',
        refs: ['HAS_SANTE', 'POLONY_HANDICAP'],
      },
    ],
  },
  {
    axisId: 'san-8',
    title: 'Plan psychiatrie et transition coordonnée de 16 à 25 ans',
    summary: 'Plan de psychiatrie et transition coordonnée de 16 à 25 ans, moyens renforcés outre-mer, soins psychotraumatiques gratuits pour les enfants victimes et pairs-aidants formés et rémunérés. Effectifs et calendrier non consolidés.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'HAS_SANTE'],
    substanceImpacts: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une transition coordonnée entre pédopsychiatrie et psychiatrie adulte répond à une rupture de parcours documentée, sans effectifs ni calendrier consolidés.',
        refs: ['HAS_SANTE', 'POLONY_HANDICAP'],
      },
    ],
  },
  {
    axisId: 'san-9',
    title: 'Prévention : orientations de dépistage, surtout outre-mer',
    summary: 'Le volet outre-mer annonce une stratégie de santé (diabète, obésité, santé maternelle et infantile, cancers, santé mentale des jeunes) et le plan handicap un repérage précoce. Vaccinations, médecine scolaire et objectifs chiffrés ne sont pas documentés.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'HAS_SANTE'],
  },
  {
    axisId: 'san-10',
    title: 'Chlordécone, sargasses, diabète, obésité et restauration',
    summary: 'Lutte contre la chlordécone et les sargasses, prévention du diabète et de l’obésité, amélioration de la restauration et limitation drastique de la restauration rapide outre-mer. Aucune position nationale publiée sur le Nutri-Score ou les PFAS.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_PAYSANS', 'POLONY_EAU', 'HAS_SANTE'],
  },
  {
    axisId: 'san-11',
    title: 'Loi grand âge, pacte pour la dignité et aide à domicile à 70 %',
    summary:
      'Le plan handicap prévoit une loi de programmation grand âge et autonomie avec des moyens garantis dix ans et un droit au répit ; le « pacte pour la dignité » complète le dispositif par la priorité au maintien à domicile, l’adaptation des logements, l’habitat partagé, un tarif horaire de référence de l’aide à domicile relevé de 25 à 30 € et un crédit d’impôt porté à 70 % pour les services essentiels d’aide aux personnes âgées ou handicapées. Le taux d’encadrement en EHPAD et le coût net global ne sont pas publiés.',
    numericBadge: 'Moyens garantis 10 ans ; crédit 70 %',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'chiffre-partiel',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_HANDICAP', 'POLONY_FESP_2026', 'COUR_COMPTES', 'COUR_COMPTES_SAP_2024'],
    substanceImpacts: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une programmation du grand âge, un droit au répit et le recentrage du crédit d’impôt vers les services d’autonomie répondent à des besoins documentés, sans coût global ni taux d’encadrement en EHPAD publiés.',
        refs: ['HCAAM_DREES', 'POLONY_HANDICAP', 'COUR_COMPTES_SAP_2024'],
      },
    ],
  },
  {
    axisId: 'san-12',
    title: 'Plan médicament : Pharmacie centrale des armées et EPRUS',
    summary: 'Un grand plan médicament s’appuierait sur la Pharmacie centrale des armées pour produire les médicaments essentiels manquants, rétablirait l’établissement de préparation aux urgences sanitaires (EPRUS) et relocaliserait la production. Ni coût, ni stocks, ni calendrier.',
    precisionLevel: 'mesure-concrete',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'contrainte-majeure',
    refs: ['POLONY_DISCOURS', 'POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'HCAAM_DREES'],
    substanceImpacts: [
      {
        dimensionId: 'san-d4',
        amplitude: 1,
        horizon: 'long-terme',
        evidenceLevel: 'evaluation-institutionnelle',
        justification:
          'Une production publique de médicaments essentiels et une capacité de réponse aux crises peuvent réduire les ruptures, sous réserve de capacités industrielles non chiffrées.',
        refs: ['HCAAM_DREES', 'INSEE_TES_IMPORT', 'POLONY_VIDEO_REVENU'],
      },
    ],
  },
  {
    axisId: 'san-13',
    title: 'Alléger les contrôles d’arrêts maladie et la paperasse',
    summary:
      'Le livret médecin critique la paperasse inutile et les effets pervers des contrôles du nombre d’arrêts maladie, sans publier de trajectoire ONDAM ni de règle nouvelle de carence. La simplification est présentée comme un gain de temps médical, sans suppression documentée de tout contrôle.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'directe',
    refs: ['POLONY_MEDECIN', 'POLONY_VIDEO_REVENU', 'POLLAK_2017_CARENCE'],
  },
  {
    axisId: 'san-14',
    title: 'Télémédecine d’appoint et données de santé souveraines',
    summary:
      'La télémédecine est présentée comme un appoint pour les territoires isolés et les Outre-mer, avec une souveraineté sur les données de santé. Aucune régulation générale des téléconsultations ou cible d’équipement n’est publiée.',
    precisionLevel: 'orientation',
    costingLevel: 'non-chiffre',
    legalVector: 'loi-ordinaire-decret',
    executionCapacity: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_VIDEO_REVENU', 'HCAAM_DREES'],
  },
  unpublished(
    'san-15',
    'Les sources disponibles ne documentent ni maintien, ni suppression, ni transformation de l’Aide médicale d’État ; la fermeté affichée sur l’immigration ne permet pas de déduire une position sur l’AME.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IRDES_AME'],
  ),
]

export const POLONY_HEALTH_FRAMEWORK: CandidateFrameworkEvaluation = {
  criteria: [
    critere('san-c1', 0.75, 'Les 4 000 places annuelles et la revalorisation des internes sont chiffrées et les IPA seraient déployées, sans cible chiffrée d’IPA ni d’assistants médicaux.', ['POLONY_DISCOURS', 'POLONY_MESURES', 'HCAAM_DREES']),
    critere('san-c2', 0.75, 'Le service territorial et les équipes de soins donnent un mécanisme identifié, avec des preuves limitées sur la rétention après obligation.', ['POLONY_MEDECIN', 'LAURANT_COCHRANE_2018']),
    critere('san-c3', 0.25, 'Des capacités hospitalières à reconstruire et des soins non programmés à organiser sont annoncés, sans cible de lits, de postes, de financement ou de gouvernance.', ['POLONY_DISCOURS', 'POLONY_MEDECIN', 'COUR_COMPTES']),
    critere('san-c4', 0.75, 'Dépistage, psychiatrie des jeunes, prévention maternelle et santé environnementale sont couverts par plusieurs mesures.', ['POLONY_HANDICAP', 'POLONY_OUTRE_MER', 'HAS_SANTE']),
    critere('san-c5', 0.25, 'Seul le remboursement intégral des bilans de dépistage est précisé ; reste à charge général, mutuelles et trajectoire de l’Assurance maladie ne sont pas documentés.', ['POLONY_HANDICAP', 'POLONY_MEDECIN']),
    critere('san-c6', 0.75, 'Un plan médicament appuyé sur la Pharmacie centrale des armées et l’EPRUS est annoncé, avec données de santé souveraines, sans stocks ni coûts chiffrés.', ['POLONY_DISCOURS', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'HCAAM_DREES']),
  ],
}
