import type { CategorieProgrammeId } from '../model/programmesTypes'
import type { CandidatId } from '../model/types'

/**
 * 25 affirmations à la première personne du singulier pour le Pilier C « Vos souhaits & choix »,
 * utilisant l'échelle de Likert à 5 réponses.
 * Zéro logique, zéro nom de candidat 2027, de parti ni sigle partisan dans les textes affichés.
 */

export type ReponseLikert =
  | 'totalement_d_accord'
  | 'plutot_d_accord'
  | 'plutot_pas_d_accord'
  | 'pas_d_accord_du_tout'
  | 'pas_d_avis'

export interface OptionLikert {
  readonly id: ReponseLikert
  readonly label: string
}

export const OPTIONS_LIKERT: readonly OptionLikert[] = [
  { id: 'totalement_d_accord', label: 'Totalement d’accord' },
  { id: 'plutot_d_accord', label: 'Plutôt d’accord' },
  { id: 'plutot_pas_d_accord', label: 'Plutôt pas d’accord' },
  { id: 'pas_d_accord_du_tout', label: 'Pas d’accord du tout' },
  { id: 'pas_d_avis', label: 'Pas d’avis' },
]

export interface AffirmationFond {
  readonly source: 'fond'
  readonly id: string
  readonly titre: string
  readonly domaine: CategorieProgrammeId
  readonly affirmation: string
  readonly dimensionIds: readonly string[]
}

export interface AffirmationOrientation {
  readonly source: 'orientation'
  readonly id: string
  readonly titre: string
  readonly domaine: CategorieProgrammeId
  readonly axeIds: readonly string[]
  readonly affirmation: string
  readonly positions: Readonly<Record<CandidatId, number>>
}

export type SituationChoixSociete = AffirmationFond | AffirmationOrientation

const TIERS = 1 / 3

export const SITUATIONS_CHOIX_SOCIETE: readonly SituationChoixSociete[] = [
  {
    source: 'fond',
    id: 'aff-sante-delais',
    titre: 'Ma santé : délais & médecins',
    domaine: 'sante',
    dimensionIds: ['san-d1'],
    affirmation:
      'Pour ma santé, j’aimerais avant tout que les délais de rendez-vous soient plus courts et qu’il soit plus facile de trouver un médecin près de chez moi.',
  },
  {
    source: 'fond',
    id: 'aff-sante-reste-charge',
    titre: 'Ma santé : reste à charge',
    domaine: 'sante',
    dimensionIds: ['san-d3'],
    affirmation:
      'Pour ma santé, je souhaiterais en priorité que mon reste à charge soit réduit et que la prévention soit mieux prise en charge.',
  },
  {
    source: 'orientation',
    id: 'aff-retraite-depart',
    titre: 'Ma retraite : départ',
    domaine: 'retraite',
    axeIds: ['ret-1'],
    affirmation:
      'Pour ma retraite, j’aimerais pouvoir partir plus tôt qu’aujourd’hui (revenir à l’âge légal d’avant la réforme Macron, voire partir plus tôt pour tous), même s’il faut trouver de nouvelles recettes.',
    positions: {
      melenchon: 1,
      glucksmann: 0.5,
      lepen: 0.5,
      polony: 0,
      retailleau: -0.5,
      philippe: -1,
      lisnard: -1,
    },
  },
  {
    source: 'orientation',
    id: 'aff-retraite-epargne',
    titre: 'Ma retraite : solidarité ou épargne',
    domaine: 'retraite',
    axeIds: ['ret-3'],
    affirmation:
      'Pour ma future pension, j’aimerais qu’une part de mes cotisations soit épargnée pour ma propre retraite plutôt que de tout financer uniquement par la solidarité entre générations.',
    positions: {
      lisnard: 1,
      lepen: 1,
      retailleau: TIERS,
      philippe: -TIERS,
      polony: -TIERS,
      melenchon: -1,
      glucksmann: -1,
    },
  },
  {
    source: 'fond',
    id: 'aff-economie-competitivite',
    titre: 'L’économie : entreprises & investissement',
    domaine: 'economie',
    dimensionIds: ['eco-d2'],
    affirmation:
      'Pour l’économie du pays, je souhaite privilégier avant tout la compétitivité, l’investissement et l’allègement des charges sur les entreprises.',
  },
  {
    source: 'fond',
    id: 'aff-economie-pouvoir-achat',
    titre: 'Mon pouvoir d’achat',
    domaine: 'economie',
    dimensionIds: ['eco-d3'],
    affirmation:
      'Pour mon quotidien, j’attends en priorité des mesures directes qui protègent mon pouvoir d’achat et amortissent mes factures d’énergie et de logement.',
  },
  {
    source: 'fond',
    id: 'aff-emploi-salaires',
    titre: 'Mon travail : revenus nets',
    domaine: 'emploi',
    dimensionIds: ['emp-d3'],
    affirmation:
      'Pour le travail, je souhaite en priorité revaloriser directement les bas salaires et le revenu net des travailleurs modestes.',
  },
  {
    source: 'fond',
    id: 'aff-emploi-embauche',
    titre: 'L’emploi : freins à l’embauche',
    domaine: 'emploi',
    dimensionIds: ['emp-d2'],
    affirmation:
      'Pour l’emploi, je préfère qu’on baisse surtout le coût du travail pour les entreprises afin de faciliter l’embauche durable.',
  },
  {
    source: 'fond',
    id: 'aff-ecologie-climat',
    titre: 'Le climat et mes déplacements',
    domaine: 'ecologie',
    dimensionIds: ['ecol-d1'],
    affirmation:
      'Pour le climat, je souhaite des mesures ambitieuses qui fassent réellement baisser les émissions, même si cela implique des changements forts sur les transports ou le logement.',
  },
  {
    source: 'orientation',
    id: 'aff-ecologie-electricite',
    titre: 'Mon électricité de demain',
    domaine: 'ecologie',
    axeIds: ['ecol-2', 'ecol-3'],
    affirmation:
      'Pour notre électricité future, je souhaite concentrer l’effort avant tout sur le nucléaire et les barrages plutôt que de développer massivement l’éolien et le solaire.',
    positions: {
      lepen: 1,
      lisnard: 1,
      retailleau: 1,
      philippe: TIERS,
      glucksmann: -TIERS,
      polony: -TIERS,
      melenchon: -1,
    },
  },
  {
    source: 'fond',
    id: 'aff-education-fondamentaux',
    titre: 'L’école : savoirs fondamentaux',
    domaine: 'education',
    dimensionIds: ['edu-d1'],
    affirmation:
      'Pour l’école, ma priorité est de concentrer les efforts sur la maîtrise de la lecture, des mathématiques et un climat plus exigeant en classe.',
  },
  {
    source: 'fond',
    id: 'aff-education-inegalites',
    titre: 'L’école : égalité & inclusion',
    domaine: 'education',
    dimensionIds: ['edu-d3'],
    affirmation:
      'Pour l’école, je souhaite en priorité réduire les inégalités sociales, renforcer la mixité et mieux accompagner les élèves en situation de handicap.',
  },
  {
    source: 'fond',
    id: 'aff-finances-deficit',
    titre: 'Les comptes publics',
    domaine: 'finances_publiques',
    dimensionIds: ['fin-d3'],
    affirmation:
      'Pour les comptes publics, je préfère un budget très prudent qui privilégie avant tout la crédibilité financière et la maîtrise de la dette.',
  },
  {
    source: 'orientation',
    id: 'aff-finances-patrimoine',
    titre: 'Patrimoine et transmission',
    domaine: 'finances_publiques',
    axeIds: ['fin-6', 'fin-7'],
    affirmation:
      'Pour la fiscalité du patrimoine, je trouve juste de faire davantage contribuer les très grandes fortunes et les très gros héritages.',
    positions: {
      melenchon: 1,
      glucksmann: 0.5,
      polony: 0.5,
      lepen: 0,
      philippe: -0.5,
      retailleau: -0.5,
      lisnard: -1,
    },
  },
  {
    source: 'fond',
    id: 'aff-logement-cout',
    titre: 'Me loger à un prix abordable',
    domaine: 'logement',
    dimensionIds: ['log-d2'],
    affirmation:
      'Pour me loger, je souhaite avant tout freiner la hausse des loyers et alléger le poids du logement dans le budget des ménages.',
  },
  {
    source: 'orientation',
    id: 'aff-democratie-institutions',
    titre: 'Nos institutions',
    domaine: 'democratie',
    axeIds: ['dem-1'],
    affirmation:
      'Pour nos institutions, j’estime que la Ve République est à bout de souffle et qu’il faut changer profondément les règles constitutionnelles.',
    positions: {
      melenchon: 1,
      glucksmann: 1,
      polony: TIERS,
      lepen: -TIERS,
      lisnard: -TIERS,
      retailleau: -TIERS,
      philippe: -1,
    },
  },
  {
    source: 'orientation',
    id: 'aff-democratie-europe',
    titre: 'La France et l’Europe',
    domaine: 'democratie',
    axeIds: ['dem-15'],
    affirmation:
      'Entre la France et l’Union européenne, je pense que la loi votée en France devrait pouvoir passer avant les règles européennes sur nos choix vitaux.',
    positions: {
      lepen: 1,
      retailleau: 0.5,
      lisnard: 0.5,
      melenchon: 0,
      polony: 0,
      philippe: -0.5,
      glucksmann: -1,
    },
  },
  {
    source: 'orientation',
    id: 'aff-immigration-flux',
    titre: 'Accueil et frontières',
    domaine: 'immigration',
    axeIds: ['imm-1', 'imm-2'],
    affirmation:
      'Sur l’immigration, je souhaite réduire fortement les entrées et durcir les conditions d’accès au séjour, plutôt que d’élargir les régularisations.',
    positions: {
      lepen: 1,
      lisnard: 1,
      philippe: 0.5,
      retailleau: 0.5,
      polony: 0,
      glucksmann: -0.5,
      melenchon: -1,
    },
  },
  {
    source: 'fond',
    id: 'aff-famille-pauvrete',
    titre: 'Soutien aux familles',
    domaine: 'famille',
    dimensionIds: ['fam-d1'],
    affirmation:
      'Pour les familles, je souhaite en priorité renforcer la protection contre la pauvreté des enfants et des parents isolés.',
  },
  {
    source: 'fond',
    id: 'aff-justice-delais',
    titre: 'Une justice plus rapide',
    domaine: 'justice',
    dimensionIds: ['jus-d2', 'jus-d4'],
    affirmation:
      'Pour la justice, je souhaite avant tout raccourcir nettement les délais de jugement et mieux protéger les victimes.',
  },
  {
    source: 'fond',
    id: 'aff-securite-quotidien',
    titre: 'Ma sécurité au quotidien',
    domaine: 'securite',
    dimensionIds: ['sec-d1', 'sec-d2'],
    affirmation:
      'Pour ma sécurité au quotidien, ma priorité est de faire reculer la délinquance et les trafics dans mon quartier et sur le territoire.',
  },
  {
    source: 'fond',
    id: 'aff-territoires-proximite',
    titre: 'Mon territoire au quotidien',
    domaine: 'territoires',
    dimensionIds: ['ter-d1', 'ter-d2'],
    affirmation:
      'Pour mon territoire, je souhaite avant tout améliorer les services publics de proximité, les transports du quotidien et la connexion numérique.',
  },
  {
    source: 'fond',
    id: 'aff-societe-handicap',
    titre: 'Autonomie & handicap',
    domaine: 'societe',
    dimensionIds: ['soc-d2'],
    affirmation:
      'Pour la solidarité, je souhaite en priorité améliorer l’autonomie et le niveau de vie des personnes handicapées et de leurs aidants.',
  },
  {
    source: 'fond',
    id: 'aff-defense-moyens',
    titre: 'La défense du pays',
    domaine: 'defense',
    dimensionIds: ['def-d1'],
    affirmation:
      'Pour notre défense, je souhaite augmenter nettement les moyens, munitions et équipements de nos armées face aux tensions internationales.',
  },
  {
    source: 'fond',
    id: 'aff-culture-acces',
    titre: 'Culture & médias',
    domaine: 'culture',
    dimensionIds: ['cul-d3', 'cul-d4'],
    affirmation:
      'Pour la culture, je souhaite en priorité renforcer l’accès à la culture à l’école et dans les territoires ruraux, et préserver l’indépendance de l’audiovisuel public.',
  },
]
