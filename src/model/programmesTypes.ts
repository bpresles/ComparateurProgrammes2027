import type { CandidatId, ScenarioExecution, Signalement, SourceId } from './types'

/** Types purs du comparatif thématique des programmes (zéro dépendance DOM/React). */

export type CategorieProgrammeId =
  | 'economie'
  | 'emploi'
  | 'ecologie'
  | 'education'
  | 'sante'
  | 'retraite'
  | 'democratie'
  | 'finances_publiques'
  | 'culture'
  | 'defense'
  | 'securite'
  | 'justice'
  | 'immigration'
  | 'famille'
  | 'societe'
  | 'logement'
  | 'territoires'
  | 'affaires_etrangeres'

export type IconeCategorieProgramme =
  | 'Factory'
  | 'Briefcase'
  | 'Leaf'
  | 'GraduationCap'
  | 'HeartPulse'
  | 'Hourglass'
  | 'Scale'
  | 'Landmark'
  | 'Palette'
  | 'Shield'
  | 'ShieldAlert'
  | 'Gavel'
  | 'Stamp'
  | 'Baby'
  | 'Users'
  | 'House'
  | 'Map'
  | 'Globe'

export type NiveauPrecision =
  | 'chiffre-calendrier' // Mesure concrète + cible/montant chiffré + calendrier ou mécanisme juridique
  | 'mesure-concrete' // Mesure opérationnelle précise sans calendrier/chiffrage complet
  | 'orientation' // Principe général ou intention sans mécanisme détaillé
  | 'non-precise' // Aucune proposition documentée dans les sources publiques

/**
 * Distingue explicitement deux situations d'absence de mesure afin de garantir l'étanchéité
 * entre Impact sur le fond et Qualité formelle :
 * - 'non-publie' : livret thématique ou chiffrage non encore publié -> neutre sur le fond (socle 50 %),
 *   sanctionné uniquement dans la Qualité formelle (F1 / F2) ;
 * - 'inaction-assumee' : statu quo ou refus d'action assumé face à un problème structurel documenté ->
 *   pénalité d'inaction (−10 %, socle ramené à 40 %) maintenue sur l'Impact sur le fond.
 */
export type NatureAbsenceMesure = 'non-publie' | 'inaction-assumee'

/**
 * Règle unique pour tous les candidats (23/12/2026). Un montant estimé par le comparateur ne compte jamais.
 * Un montant contredit par l’audit (verdict `hors-fourchette` sur l’objet principal) ne peut être
 * `chiffre-finance` : il est au mieux `chiffre-partiel`.
 */
export type NiveauChiffrage =
  // Montant en euros propre à l’objet principal (candidat ou évaluation indépendante citée) ET financement indiqué,
  // recette ou économie au rendement publié, ou ligne d’un budget/plan publié qui la finance.
  | 'chiffre-finance'
  | 'chiffre-partiel' // Montant ou cible chiffrée sans ces conditions (première étape ou volet accessoire compris)
  | 'non-chiffre' // Ni montant ni cible chiffrée
  | 'sans-objet' // Mesure purement institutionnelle/normative sans incidence budgétaire directe

export type VecteurJuridique =
  | 'loi-ordinaire-decret' // Exécutable par loi nationale, PLF ou décret
  | 'accord-social-ou-lo' // Exige négociation partenaires sociaux, loi organique ou transfert massif collectivités
  | 'revision-constitution' // Exige révision constitutionnelle (art. 89 ou référendum constituant)
  | 'accord-ue-ou-traite' // Exige accord européen / traité / BCE / révision droit international
  | 'non-applicable' // Lorsque niveauPrecision === 'non-precise'

export type CapaciteExecution =
  | 'directe' // Moyens administratifs, RH ou industriels disponibles à court terme
  | 'tensions-capacite' // Exige montée en charge RH (médecins, enseignants, militaires) ou industrielle
  | 'contrainte-majeure' // Forte inertie démographique, budgétaire ou dépendance à des acteurs tiers
  | 'non-applicable' // Lorsque niveauPrecision === 'non-precise'

export type NiveauAlignementReferentiel = 0 | 0.25 | 0.5 | 0.75 | 1

export type ModeEvaluation = 'fond' | 'forme'

export type HorizonImpactFond = 'court-terme' | 'moyen-terme' | 'long-terme'

export type NiveauPreuveFond =
  | 'consensus-empirique'
  | 'evaluation-institutionnelle'
  | 'debat-academique'

export type AmplitudeImpactFond = -2 | -1 | -0.5 | 0 | 0.5 | 1 | 2

export interface ThesesControverse {
  theseFavorable: string
  risqueOuCritique: string
}

export interface ImpactMesureFond {
  dimensionId: string
  /** De -2 (dégradation forte documentée) à +2 (amélioration forte documentée), 0 = neutre/statu quo. */
  amplitude: AmplitudeImpactFond
  horizon: HorizonImpactFond
  niveauPreuve: NiveauPreuveFond
  precedentIds?: readonly string[]
  justification: string
  /**
   * Nom précis de l'élément de la mesure concerné par cet impact (ex. « Exit tax renforcée et impôt universel »),
   * lorsqu'il diffère du titre de la mesure. Utilisé pour l'affichage du bulletin.
   */
  libelle?: string
  /**
   * Pour un impact négatif : garde-fous, compensations ou mesures d'accompagnement prévus ailleurs dans le même
   * programme qui répondent à cet effet (ils doivent aussi figurer, avec leur propre impact favorable, sur la mesure concernée).
   */
  attenuePar?: string
  /**
   * Pour un impact négatif dont le tort décrit est le conflit avec le droit de l'Union européenne (contentieux,
   * procédure d'infraction) : ce tort est atténué dans les scénarios qui lèvent les verrous européens.
   * Ne couvre ni la Constitution, ni la CEDH et les conventions hors UE, ni les effets économiques, techniques
   * ou sociaux (représailles commerciales comprises). Sans effet sur un impact positif.
   */
  risqueJuridiqueUe?: true
  /** Requis lorsque niveauPreuve === 'debat-academique' : expose les deux thèses sourcées. */
  theses?: ThesesControverse
  refs: readonly SourceId[]
}

export interface DimensionFond {
  id: string
  code: 'D1' | 'D2' | 'D3' | 'D4'
  libelle: string
  description: string
  /** Pondération sur 100 (la somme des dimensions d'un secteur vaut exactement 100). */
  poids: number
  /** Axes de la catégorie rattachés à cette dimension (utilisé pour la pénalité d'inaction). */
  axeIds: readonly string[]
  /** Si true, l'absence de toute mesure documentée sur ces axes applique la légère pénalité d'inaction (−10 % de la dimension). */
  critiqueSiInaction: boolean
  /** Indique si cette dimension s'appuie directement sur les trajectoires du moteur macroéconomique. */
  estDimensionMacro?: boolean
  /**
   * Dimension mixte : nombre de points (sur `poids`) notés par le pouvoir d’achat médian simulé, le reste
   * venant des mesures. Sans comparaison simulée (tests de mesures), la dimension est notée par les seules mesures.
   */
  pointsSimules?: number
  ancrageEmpirique: string
}

export interface PrecedentSectoriel {
  id: string
  categorieId: CategorieProgrammeId
  titre: string
  periode: string
  choc: string
  mecanisme: string
  enseignement: string
  refs: readonly SourceId[]
}

export interface AxeComparatif {
  id: string
  libelle: string
  /** Explication courte (1 phrase) affichée en sous-titre de ligne. */
  descriptionCourte: string
}

export interface MesureThematique {
  axeId: string
  /** Titre court (max ~70 car.) ou « Non précisé à ce stade » */
  titre: string
  /** Résumé clair et neutre (1 à 2 phrases, zéro jugement de valeur) */
  resume: string
  /** Repère chiffré affiché en badge (ex. « +20 % sur 5 ans », « 200 Md€ / 5 ans ») */
  badgeChiffre?: string
  niveauPrecision: NiveauPrecision
  /** Précise si une absence ou un statu quo relève d'un livret/chiffrage non encore publié ou d'une inaction assumée. */
  natureAbsence?: NatureAbsenceMesure
  niveauChiffrage: NiveauChiffrage
  vecteurJuridique: VecteurJuridique
  capaciteExecution: CapaciteExecution
  refs: readonly SourceId[]
  /**
   * Mesures chiffrées du modèle (`MesureProgramme.id` du même candidat) dont ce texte cite le montant :
   * leur contestation éventuelle (audit) est affichée sur la mesure.
   */
  mesuresModele?: readonly string[]
  /** Précision affichée sur la mesure, sans effet sur la simulation ni sur les notes. */
  signalement?: Signalement
  /** Impacts documentés sur les dimensions de fond du secteur. */
  impactsFond?: readonly ImpactMesureFond[]
}

export interface CritereReferentiel {
  id: string
  libelle: string
  description: string
}

export interface EvaluationReferentielCandidat {
  criteres: readonly {
    critereId: string
    score: NiveauAlignementReferentiel
    justification: string
    refs?: readonly SourceId[]
  }[]
}

export interface RubriqueCategorie {
  id: CategorieProgrammeId
  label: string
  labelCourt: string
  description: string
  icone: IconeCategorieProgramme
  /** Indique si le Pilier A s'appuie sur le moteur macroéconomique (Économie, Emploi, Retraite, Finances publiques). */
  estMacro: boolean
  referentielsInstitutionnels: readonly SourceId[]
  /** Axes comparatifs standardisés (de 5 à 20). */
  axes: readonly AxeComparatif[]
  /** Sous-critères institutionnels ; vide si la rubrique n'a pas de référentiel. */
  criteresReferentiel: readonly CritereReferentiel[]
  /** 2 à 4 dimensions objectives d'impact sur le fond (total = 100 pts). */
  dimensionsFond: readonly DimensionFond[]
  /** Axes sans effet de fond noté (choix de société ou preuves insuffisantes) : seule la qualité formelle les juge. */
  axesChoixDeSociete?: readonly string[]
}

export interface DonneesCategorieProgramme {
  categorieId: CategorieProgrammeId
  mesuresParCandidat: Record<CandidatId, readonly MesureThematique[]>
  /** Obligatoire dès que la rubrique définit des `criteresReferentiel`. */
  referentielParCandidat?: Record<CandidatId, EvaluationReferentielCandidat>
}

export interface SousNoteCritere {
  id: string
  libelle: string
  score: number
  max: number
  detail: string
  refs?: readonly SourceId[]
}

export interface SousNotePilierFormel {
  id: 'F1' | 'F2' | 'F3'
  titre: string
  description: string
  score: number
  max: number
}

export interface EvaluationFormelle {
  sommeExacte: number
  noteFinale: number
  piliers: readonly SousNotePilierFormel[]
}

export interface ImpactAppliqueFond extends ImpactMesureFond {
  axeId: string
  mesureTitre: string
  coeffRealisation: number
  contributionPonderee: number
}

export interface SousNoteDimensionFond {
  dimensionId: string
  code: 'D1' | 'D2' | 'D3' | 'D4'
  libelle: string
  description: string
  score: number
  max: number
  estMacro: boolean
  /** Indique si la pénalité d'inaction (−10 % de la dimension) s'est appliquée pour statu quo / inaction assumée. */
  penaliteInactionAppliquee: boolean
  /** Couverture de la dimension : documentée, livret non encore publié (neutre sur le fond) ou inaction assumée (−10 %). */
  statutCouverture: 'documente' | 'non-publie' | 'inaction-assumee'
  detailMacro?: readonly SousNoteCritere[]
  impactsAppliques: readonly ImpactAppliqueFond[]
  precedentsIds: readonly string[]
  ancrageEmpirique: string
}

export interface EvaluationFond {
  sommeExacte: number
  noteFinale: number
  dimensions: readonly SousNoteDimensionFond[]
  precedentsMobilises: readonly string[]
}

export interface EvaluationCategorie {
  candidatId: CandidatId
  categorieId: CategorieProgrammeId
  scenario: ScenarioExecution
  /** Score principal par défaut : sommeExacte de evaluationFond (/100). */
  sommeExacte: number
  /** Score principal par défaut : noteFinale de evaluationFond (/100). */
  noteFinale: number
  evaluationFond: EvaluationFond
  evaluationFormelle: EvaluationFormelle
  ratios: {
    precision: number
    chiffrage: number
    faisabilite: number
    axesDocumentes: number
    axesChiffres: number
  }
}
