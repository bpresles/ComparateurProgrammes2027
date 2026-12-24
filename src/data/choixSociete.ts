import type { CategorieProgrammeId } from '../model/programmesTypes'
import type { CandidatId } from '../model/types'

/**
 * 54 affirmations à la première personne du singulier (3 par domaine × 18 domaines,
 * 41 sur le fond + 13 d'orientation) pour le Pilier C « Vos souhaits & choix »,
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
  // 1. Santé (3 fond)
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
    id: 'aff-sante-hopital',
    titre: 'L’hôpital public & les urgences',
    domaine: 'sante',
    dimensionIds: ['san-d2'],
    affirmation:
      'À l’hôpital public et aux urgences, j’aimerais avant tout renforcer les effectifs soignants et rouvrir des lits pour désengorger les services.',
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

  // 2. Retraite (2 orientation + 1 fond)
  {
    source: 'orientation',
    id: 'aff-retraite-depart',
    titre: 'Ma retraite : départ',
    domaine: 'retraite',
    axeIds: ['ret-1'],
    affirmation:
      'Pour ma retraite, j’aimerais pouvoir partir plus tôt qu’aujourd’hui (revenir à l’âge légal précédent, voire avancer encore le départ pour tous), même s’il faut trouver de nouvelles recettes.',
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
    id: 'aff-retraite-penibilite',
    titre: 'Ma retraite : pénibilité & fins de carrière',
    domaine: 'retraite',
    dimensionIds: ['ret-d4'],
    affirmation:
      'Pour les fins de carrière, je souhaite que la pénibilité du travail et les carrières longues permettent plus facilement un aménagement ou un départ anticipé.',
  },

  // 3. Économie (2 fond + 1 orientation)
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
    source: 'orientation',
    id: 'aff-economie-etat-actionnaire',
    titre: 'L’économie : État actionnaire ou privatisations',
    domaine: 'economie',
    axeIds: ['eco-15'],
    affirmation:
      'Dans les secteurs stratégiques comme l’énergie ou les transports, je préfère que l’État reste ou redevienne actionnaire majoritaire plutôt que de privatiser.',
    positions: {
      melenchon: 1,
      polony: 1,
      glucksmann: 0.5,
      lepen: 0,
      philippe: -0.5,
      retailleau: -1,
      lisnard: -1,
    },
  },

  // 4. Emploi (2 fond + 1 orientation)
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
    source: 'orientation',
    id: 'aff-emploi-public',
    titre: 'L’emploi public : créations ou réductions',
    domaine: 'emploi',
    axeIds: ['emp-5'],
    affirmation:
      'Dans les services publics, je pense qu’il faut créer des postes supplémentaires à l’hôpital et à l’école plutôt que de réduire les effectifs de fonctionnaires.',
    positions: {
      melenchon: 1,
      glucksmann: 0.5,
      polony: 0.5,
      lepen: -0.5,
      philippe: -0.5,
      retailleau: -1,
      lisnard: -1,
    },
  },

  // 5. Écologie (2 fond + 1 orientation)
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
    id: 'aff-ecologie-adaptation',
    titre: 'Adaptation climatique, eau & nature',
    domaine: 'ecologie',
    dimensionIds: ['ecol-d3'],
    affirmation:
      'Face aux canicules, sécheresses et inondations, je souhaite investir en priorité dans l’adaptation des territoires, la gestion de l’eau et la protection de la biodiversité.',
  },

  // 6. Éducation (3 fond)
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
    id: 'aff-education-enseignants',
    titre: 'L’école : salaires & recrutement des professeurs',
    domaine: 'education',
    dimensionIds: ['edu-d2'],
    affirmation:
      'Pour l’école publique, j’estime qu’il faut revaloriser nettement les salaires et la formation des enseignants afin de pallier les manques de professeurs.',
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

  // 7. Finances publiques (2 fond + 1 orientation)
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
    id: 'aff-finances-investissement',
    titre: 'Investissement public d’avenir',
    domaine: 'finances_publiques',
    dimensionIds: ['fin-d4'],
    affirmation:
      'Même lorsqu’on cherche à réduire les déficits, je pense qu’il faut préserver les investissements publics d’avenir dans les infrastructures et la transition.',
  },

  // 8. Logement (2 fond + 1 orientation)
  {
    source: 'fond',
    id: 'aff-logement-offre',
    titre: 'Construire & libérer des logements',
    domaine: 'logement',
    dimensionIds: ['log-d1'],
    affirmation:
      'Pour résoudre la crise du logement, je souhaite accélérer fortement la construction et la remise sur le marché de logements disponibles à la location.',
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
    id: 'aff-logement-mixite',
    titre: 'Quotas nationaux de logement social',
    domaine: 'logement',
    axeIds: ['log-5'],
    affirmation:
      'Pour la mixité urbaine, je suis favorable au maintien ou au relèvement de quotas nationaux obligatoires de logements sociaux dans les communes plutôt que de laisser chaque maire décider.',
    positions: {
      melenchon: 1,
      glucksmann: 1,
      polony: 0,
      philippe: -0.5,
      retailleau: -0.5,
      lisnard: -1,
      lepen: -1,
    },
  },

  // 9. Démocratie (2 orientation + 1 fond)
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
    source: 'fond',
    id: 'aff-democratie-medias-probite',
    titre: 'Pluralisme des médias & probité publique',
    domaine: 'democratie',
    dimensionIds: ['dem-d4'],
    affirmation:
      'Pour la vie démocratique, je souhaite renforcer le pluralisme des médias, la transparence des élus et la protection contre les ingérences numériques.',
  },

  // 10. Immigration (2 orientation + 1 fond)
  {
    source: 'orientation',
    id: 'aff-immigration-flux',
    titre: 'Accueil et frontières',
    domaine: 'immigration',
    axeIds: ['imm-1'],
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
    source: 'orientation',
    id: 'aff-immigration-asile',
    titre: 'Procédures & droit d’asile',
    domaine: 'immigration',
    axeIds: ['imm-5'],
    affirmation:
      'Sur le droit d’asile, je souhaite durcir et accélérer l’examen des demandes, y compris à la frontière ou hors du territoire, plutôt que d’élargir les conditions d’accueil.',
    positions: {
      lisnard: 1,
      retailleau: 1,
      polony: 1,
      philippe: 0.5,
      lepen: 0.5,
      glucksmann: -1,
      melenchon: -1,
    },
  },
  {
    source: 'fond',
    id: 'aff-immigration-insertion',
    titre: 'Maîtrise du français & accès à l’emploi',
    domaine: 'immigration',
    dimensionIds: ['imm-d3'],
    affirmation:
      'Pour les personnes étrangères résidant régulièrement en France, je souhaite renforcer en priorité l’apprentissage du français et l’insertion rapide par l’emploi.',
  },

  // 11. Famille (3 fond)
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
    id: 'aff-famille-petite-enfance',
    titre: 'Modes d’accueil & petite enfance',
    domaine: 'famille',
    dimensionIds: ['fam-d2'],
    affirmation:
      'Pour aider les parents à concilier travail et vie de famille, je souhaite développer des places de crèche et des modes d’accueil abordables pour les jeunes enfants.',
  },
  {
    source: 'fond',
    id: 'aff-famille-protection',
    titre: 'Protection de l’enfance',
    domaine: 'famille',
    dimensionIds: ['fam-d3'],
    affirmation:
      'Pour la protection de l’enfance, je souhaite augmenter nettement les moyens consacrés à la sécurité et à l’accompagnement des enfants en danger.',
  },

  // 12. Justice (3 fond)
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
    id: 'aff-justice-recidive',
    titre: 'Prévenir la récidive',
    domaine: 'justice',
    dimensionIds: ['jus-d1'],
    affirmation:
      'Pour faire reculer durablement la récidive, je souhaite privilégier les peines structurantes, le suivi individualisé et la réinsertion des personnes condamnées.',
  },
  {
    source: 'fond',
    id: 'aff-justice-prisons',
    titre: 'Conditions & capacité des prisons',
    domaine: 'justice',
    dimensionIds: ['jus-d3'],
    affirmation:
      'Dans les établissements pénitentiaires, je souhaite en priorité résorber la surpopulation carcérale pour assurer des conditions dignes et l’exécution effective des peines.',
  },

  // 13. Sécurité (3 fond)
  {
    source: 'fond',
    id: 'aff-securite-quotidien',
    titre: 'Ma sécurité au quotidien',
    domaine: 'securite',
    dimensionIds: ['sec-d1'],
    affirmation:
      'Pour ma sécurité au quotidien, ma priorité est de renforcer la présence visible des forces de l’ordre pour faire reculer les cambriolages et les agressions.',
  },
  {
    source: 'fond',
    id: 'aff-securite-trafics',
    titre: 'Lutte contre les trafics & criminalité organisée',
    domaine: 'securite',
    dimensionIds: ['sec-d2'],
    affirmation:
      'Face à la criminalité organisée et aux trafics de stupéfiants, je souhaite des moyens d’enquête spécialisés et la saisie systématique des avoirs criminels.',
  },
  {
    source: 'fond',
    id: 'aff-securite-police-population',
    titre: 'Relations police-population',
    domaine: 'securite',
    dimensionIds: ['sec-d3'],
    affirmation:
      'Pour renforcer la confiance entre les forces de l’ordre et les habitants, je souhaite améliorer la formation, l’encadrement des contrôles et la police de proximité.',
  },

  // 14. Territoires (3 fond)
  {
    source: 'fond',
    id: 'aff-territoires-proximite',
    titre: 'Services publics de proximité',
    domaine: 'territoires',
    dimensionIds: ['ter-d1'],
    affirmation:
      'Pour mon territoire, je souhaite avant tout préserver et renforcer les guichets publics, écoles, soins et commerces de proximité.',
  },
  {
    source: 'fond',
    id: 'aff-territoires-mobilites',
    titre: 'Transports du quotidien & numérique',
    domaine: 'territoires',
    dimensionIds: ['ter-d2'],
    affirmation:
      'Pour mes déplacements quotidiens, je souhaite investir en priorité dans les trains régionaux, les transports collectifs et la couverture numérique partout sur le territoire.',
  },
  {
    source: 'fond',
    id: 'aff-territoires-equilibre',
    titre: 'Quartiers & territoires fragiles',
    domaine: 'territoires',
    dimensionIds: ['ter-d3'],
    affirmation:
      'Pour les quartiers et territoires en difficulté, je souhaite concentrer l’effort sur la rénovation de l’habitat dégradé et la redynamisation de l’emploi local.',
  },

  // 15. Société (3 fond)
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
    id: 'aff-societe-egalite',
    titre: 'Violences sexistes & discriminations',
    domaine: 'societe',
    dimensionIds: ['soc-d3'],
    affirmation:
      'Pour l’égalité dans la société, je souhaite renforcer en priorité la lutte contre les violences sexistes et contre les discriminations à l’embauche ou au logement.',
  },
  {
    source: 'fond',
    id: 'aff-societe-jeunes-addictions',
    titre: 'Protection des mineurs & addictions',
    domaine: 'societe',
    dimensionIds: ['soc-d4'],
    affirmation:
      'Pour protéger les jeunes et la santé publique, je souhaite encadrer plus strictement les usages numériques des mineurs et renforcer la prévention des addictions.',
  },

  // 16. Défense (2 fond + 1 orientation)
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
    source: 'orientation',
    id: 'aff-defense-europe',
    titre: 'Europe de la défense & achats communs',
    domaine: 'defense',
    axeIds: ['def-5'],
    affirmation:
      'Pour équiper nos armées face aux crises, je suis favorable à des achats groupés et à des fonds communs européens de défense plutôt qu’à une stratégie strictement nationale.',
    positions: {
      glucksmann: 1,
      philippe: 0.5,
      melenchon: 0.5,
      lisnard: 0,
      polony: -0.5,
      retailleau: -0.5,
      lepen: -1,
    },
  },
  {
    source: 'fond',
    id: 'aff-defense-nouveaux-champs',
    titre: 'Drones, cyberdéfense & espace',
    domaine: 'defense',
    dimensionIds: ['def-d4'],
    affirmation:
      'Pour moderniser notre défense, je souhaite investir fortement dans les drones, la cyberdéfense, la marine, l’espace et la défense aérienne.',
  },

  // 17. Culture (3 fond)
  {
    source: 'fond',
    id: 'aff-culture-patrimoine',
    titre: 'Sauvegarde du patrimoine',
    domaine: 'culture',
    dimensionIds: ['cul-d1'],
    affirmation:
      'Pour notre patrimoine culturel, je souhaite consacrer un plan pluriannuel ambitieux à la sauvegarde et à l’entretien des monuments historiques.',
  },
  {
    source: 'fond',
    id: 'aff-culture-acces',
    titre: 'Accès à la culture & ruralité',
    domaine: 'culture',
    dimensionIds: ['cul-d3'],
    affirmation:
      'Pour la culture, je souhaite en priorité renforcer l’éducation artistique à l’école et l’accès aux équipements culturels dans les territoires ruraux.',
  },
  {
    source: 'fond',
    id: 'aff-culture-audiovisuel',
    titre: 'Audiovisuel public & création',
    domaine: 'culture',
    dimensionIds: ['cul-d4'],
    affirmation:
      'Pour le pluralisme culturel, je souhaite garantir un financement pérenne et indépendant à l’audiovisuel public, au livre et à la création française.',
  },

  // 18. Affaires étrangères (2 fond + 1 orientation)
  {
    source: 'fond',
    id: 'aff-diplomatie-aide',
    titre: 'Aide publique au développement',
    domaine: 'affaires_etrangeres',
    dimensionIds: ['aff-d1'],
    affirmation:
      'À l’international, je souhaite maintenir ou augmenter l’aide publique au développement pour agir sur la santé, l’éducation et la stabilité dans les pays partenaires.',
  },
  {
    source: 'fond',
    id: 'aff-diplomatie-paix',
    titre: 'Droit international & règlement des conflits',
    domaine: 'affaires_etrangeres',
    dimensionIds: ['aff-d2'],
    affirmation:
      'Dans la diplomatie mondiale, je souhaite privilégier le respect du droit international, le multilatéralisme et le soutien actif au règlement pacifique des conflits.',
  },
  {
    source: 'orientation',
    id: 'aff-diplomatie-alliances',
    titre: 'Indépendance diplomatique & partenariats',
    domaine: 'affaires_etrangeres',
    axeIds: ['aff-1', 'aff-5'],
    affirmation:
      'Sur la scène internationale, je souhaite que la France adopte une ligne diplomatique indépendante des grands blocs militaires et diversifie ses partenariats mondiaux.',
    positions: {
      melenchon: 1,
      polony: 1,
      lepen: 0.5,
      retailleau: 0,
      lisnard: -0.5,
      philippe: -0.5,
      glucksmann: -1,
    },
  },
]
