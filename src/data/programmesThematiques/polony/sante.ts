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
    resume:
      'Le projet annonce 20 000 médecins mobilisés par un service territorial obligatoire de trois ans : 10 000 généralistes et 10 000 spécialistes supplémentaires dans les territoires sous-dotés. Aucune étude primaire d’une obligation stricte de cette durée n’a été identifiée ; la rétention après le service reste incertaine.',
    badgeChiffre: '20 000 médecins / 3 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_MEDECIN', 'POLONY_HANDICAP', 'LAURANT_COCHRANE_2018'],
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
    refs: ['POLONY_MESURES', 'POLONY_OUTRE_MER', 'POLONY_MEDECIN', 'HCAAM_DREES'],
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
    titre: 'Équipe traitante sous six mois et 500 maisons de santé',
    resume:
      'Le livret médecin garantit aux patients les plus fragiles un médecin ou une équipe traitante sous six mois et propose de créer ou labelliser 500 maisons de santé. Il privilégie aussi le travail en équipe et la délégation de tâches ; aucune cible chiffrée d’IPA ou d’assistants médicaux n’est publiée.',
    badgeChiffre: '500 maisons de santé',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_MEDECIN', 'POLONY_VIDEO_REVENU', 'LAURANT_COCHRANE_2018'],
    impactsFond: [
      {
        dimensionId: 'san-d1',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le partage des tâches et les maisons de santé peuvent améliorer l’accès et le temps disponible pour les patients, sous réserve de formations, de responsabilités et de rémunérations adaptées.',
        refs: ['LAURANT_COCHRANE_2018', 'HCAAM_DREES'],
      },
    ],
  },
  {
    axeId: 'san-4',
    titre: 'Redonner de l’air à l’hôpital public',
    resume:
      'Les sources demandent des moyens et des effectifs pour l’hôpital public, avec des situations particulières en outre-mer et en Corse. Aucune cible nationale chiffrée de lits, de postes ou de réduction des délais n’est publiée.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MEDECIN', 'POLONY_ENFANTS', 'POLONY_CORSE', 'POLONY_OUTRE_MER', 'COUR_COMPTES'],
    impactsFond: [
      {
        dimensionId: 'san-d2',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Des moyens supplémentaires peuvent réduire les tensions de capacité, mais l’effet dépend de leur affectation aux services et aux territoires réellement sous tension.',
        refs: ['COUR_COMPTES', 'HAS_SANTE'],
      },
    ],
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
        justification:
          'Une orientation vers les soins de ville peut désengorger les urgences si l’offre de proximité et l’information des patients suivent réellement.',
        refs: ['HAS_SANTE', 'COUR_COMPTES', 'LAURANT_COCHRANE_2018'],
      },
    ],
  },
  {
    axeId: 'san-7',
    titre: 'Bilans de dépistage remboursés à 100 % dès suspicion',
    resume:
      'Le plan handicap demande la prise en charge intégrale des bilans de dépistage dès suspicion, pour réduire les retards de diagnostic. Il ne s’agit pas d’une généralisation documentée du remboursement à 100 % de tous les soins.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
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
    resume:
      'Le programme prévoit un plan de psychiatrie et une transition coordonnée entre pédopsychiatrie et psychiatrie adulte de 16 à 25 ans, avec des moyens renforcés outre-mer. Les effectifs et le calendrier ne sont pas consolidés.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'HAS_SANTE'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La continuité entre pédopsychiatrie et psychiatrie adulte répond à une rupture de parcours documentée et à des besoins de santé mentale des jeunes.',
        refs: ['HAS_SANTE', 'POLONY_HANDICAP'],
      },
    ],
  },
  {
    axeId: 'san-9',
    titre: 'Dépistage précoce, prévention maternelle et outre-mer',
    resume:
      'Le projet renforce les dépistages précoces, la prévention maternelle et les actions de santé dans les Outre-mer. Les vaccinations et les objectifs chiffrés de couverture ne sont pas documentés dans les sources disponibles.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_HANDICAP', 'POLONY_MESURES', 'POLONY_OUTRE_MER', 'HAS_SANTE'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le dépistage précoce et la prévention maternelle peuvent réduire des complications évitables, avec une attention particulière aux territoires les plus exposés.',
        refs: ['HAS_SANTE', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'san-10',
    titre: 'Chlordécone, sargasses, diabète, obésité et restauration',
    resume:
      'Le volet outre-mer et paysan associe lutte contre la chlordécone et les sargasses, prévention du diabète et de l’obésité et amélioration de la restauration. Aucune position nationale publiée sur le Nutri-Score ou les PFAS n’est retenue.',
    niveauPrecision: 'mesure-concrete',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'tensions-capacite',
    refs: ['POLONY_OUTRE_MER', 'POLONY_PAYSANS', 'POLONY_EAU', 'HAS_SANTE'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 0.5,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La réduction des expositions environnementales et l’amélioration de l’alimentation peuvent avoir des bénéfices sanitaires, mais les effets dépendent des moyens et du suivi épidémiologique.',
        refs: ['HAS_SANTE', 'ADEME_TRANSITION', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  {
    axeId: 'san-11',
    titre: 'Loi grand âge, moyens garantis dix ans et droit au répit',
    resume:
      'Le plan handicap prévoit une loi de programmation sur le grand âge et l’autonomie, avec des moyens garantis pendant dix ans et un droit au répit pour les aidants. Le taux d’encadrement en EHPAD et le coût annuel ne sont pas publiés.',
    badgeChiffre: 'Moyens garantis 10 ans',
    niveauPrecision: 'chiffre-calendrier',
    niveauChiffrage: 'chiffre-partiel',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_HANDICAP', 'COUR_COMPTES'],
    impactsFond: [
      {
        dimensionId: 'san-d3',
        amplitude: 1,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'Le soutien aux aidants et le financement pluriannuel du grand âge répondent à des besoins documentés de répit, de maintien à domicile et de qualité d’accompagnement.',
        refs: ['POLONY_HANDICAP', 'COUR_COMPTES'],
      },
    ],
  },
  {
    axeId: 'san-12',
    titre: 'Relocalisation des médicaments et des principes actifs',
    resume:
      'La stratégie industrielle veut reconstruire les capacités de production de médicaments et de principes actifs, notamment pour les antibiotiques et les produits essentiels. Aucun niveau de stock stratégique ni calendrier chiffré n’est publié.',
    niveauPrecision: 'orientation',
    niveauChiffrage: 'non-chiffre',
    vecteurJuridique: 'loi-ordinaire-decret',
    capaciteExecution: 'contrainte-majeure',
    refs: ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'HCAAM_DREES'],
    impactsFond: [
      {
        dimensionId: 'san-d4',
        amplitude: 1,
        horizon: 'long-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La relocalisation de principes actifs essentiels réduit la dépendance aux importations et le risque de rupture lors d’une crise, malgré des coûts et des délais industriels.',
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
    impactsFond: [
      {
        dimensionId: 'san-d4',
        amplitude: -0.5,
        horizon: 'court-terme',
        niveauPreuve: 'debat-academique',
        justification:
          'Réduire les contrôles peut diminuer la paperasse, mais affaiblir la vérification des arrêts peut augmenter les dépenses si aucune alternative de contrôle ciblé n’est mise en place.',
        attenuePar:
          'Le projet cible la paperasse inutile et les effets pervers des contrôles, sans annoncer une suppression générale de toute vérification.',
        theses: {
          theseFavorable:
            'Moins de formulaires et de contrôles répétitifs peuvent rendre du temps médical et améliorer la relation de soin.',
          risqueOuCritique:
            'Sans contrôle ciblé et données de suivi, la diminution des vérifications peut accroître les arrêts indus et la dépense d’Assurance maladie.',
        },
        refs: ['POLLAK_2017_CARENCE', 'COUR_COMPTES'],
      },
    ],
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
    impactsFond: [
      {
        dimensionId: 'san-d4',
        amplitude: 0.5,
        horizon: 'moyen-terme',
        niveauPreuve: 'evaluation-institutionnelle',
        justification:
          'La télémédecine peut compléter l’offre dans les zones isolées, mais elle ne remplace pas les professionnels et suppose des outils, une connexion et un encadrement adapté.',
        refs: ['HCAAM_DREES', 'POLONY_OUTRE_MER'],
      },
    ],
  },
  nonPublie(
    'san-15',
    'Les sources disponibles ne documentent ni maintien, ni suppression, ni transformation de l’Aide médicale d’État ; la fermeté affichée sur l’immigration ne permet pas de déduire une position sur l’AME.',
    ['POLONY_MESURES', 'POLONY_VIDEO_REVENU', 'IRDES_AME'],
  ),
]

export const REFERENTIEL_POLONY_SANTE: EvaluationReferentielCandidat = {
  criteres: [
    critere('san-c1', 0.75, 'Les 4 000 places annuelles et la revalorisation des internes sont chiffrées, mais les capacités de formation et les autres métiers ne le sont pas.', ['POLONY_MESURES', 'HCAAM_DREES']),
    critere('san-c2', 0.75, 'Le service territorial et les équipes de soins donnent un mécanisme identifié, avec des preuves limitées sur la rétention après obligation.', ['POLONY_MEDECIN', 'LAURANT_COCHRANE_2018']),
    critere('san-c3', 0.5, 'L’hôpital public et les soins non programmés sont prioritaires, sans cible nationale de lits, de postes ou de financement.', ['POLONY_MEDECIN', 'COUR_COMPTES']),
    critere('san-c4', 0.75, 'Dépistage, psychiatrie des jeunes, prévention maternelle et santé environnementale sont couverts par plusieurs mesures.', ['POLONY_HANDICAP', 'POLONY_OUTRE_MER', 'HAS_SANTE']),
    critere('san-c5', 0.5, 'Le remboursement de certains bilans est précisé, mais le reste à charge général et la trajectoire ONDAM ne sont pas documentés.', ['POLONY_HANDICAP', 'POLONY_MEDECIN']),
    critere('san-c6', 0.75, 'Relocalisation pharmaceutique, données souveraines et télémédecine d’appoint structurent le volet souveraineté, sans stocks chiffrés.', ['POLONY_PRODUIRE', 'POLONY_OUTRE_MER', 'HCAAM_DREES']),
  ],
}
