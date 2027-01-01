import type { CandidateId, ExecutionScenario, MeasureNotice, SourceId } from '../shared/types.js'

/** Types purs du comparatif thématique des programmes (zéro dépendance DOM/React). */

export type ProgramCategoryId =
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

export type ProgramCategoryIcon =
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

export type PrecisionLevel =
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
export type MeasureAbsenceNature = 'non-publie' | 'inaction-assumee'

/**
 * Règle unique pour tous les candidats (23/12/2026). Un montant estimé par le comparateur ne compte jamais.
 * Un montant contredit par l’audit (verdict `hors-fourchette` sur l’objet principal) ne peut être
 * `chiffre-finance` : il est au mieux `chiffre-partiel`.
 */
export type CostingLevel =
  // Montant en euros propre à l’objet principal (candidat ou évaluation indépendante citée) ET financement indiqué,
  // recette ou économie au rendement publié, ou ligne d’un budget/plan publié qui la finance.
  | 'chiffre-finance'
  | 'chiffre-partiel' // Montant ou cible chiffrée sans ces conditions (première étape ou volet accessoire compris)
  | 'non-chiffre' // Ni montant ni cible chiffrée
  | 'sans-objet' // Mesure purement institutionnelle/normative sans incidence budgétaire directe

export type LegalVector =
  | 'loi-ordinaire-decret' // Exécutable par loi nationale, PLF ou décret
  | 'accord-social-ou-lo' // Exige négociation partenaires sociaux, loi organique ou transfert massif collectivités
  | 'revision-constitution' // Exige révision constitutionnelle (art. 89 ou référendum constituant)
  | 'accord-ue-ou-traite' // Exige accord européen / traité / BCE / révision droit international
  | 'non-applicable' // Lorsque niveauPrecision === 'non-precise'

export type ExecutionCapacity =
  | 'directe' // Moyens administratifs, RH ou industriels disponibles à court terme
  | 'tensions-capacite' // Exige montée en charge RH (médecins, enseignants, militaires) ou industrielle
  | 'contrainte-majeure' // Forte inertie démographique, budgétaire ou dépendance à des acteurs tiers
  | 'non-applicable' // Lorsque niveauPrecision === 'non-precise'

export type FrameworkAlignmentLevel = 0 | 0.25 | 0.5 | 0.75 | 1

export type EvaluationMode = 'fond' | 'forme'

export type SubstanceImpactHorizon = 'court-terme' | 'moyen-terme' | 'long-terme'

export type SubstanceEvidenceLevel =
  | 'consensus-empirique'
  | 'evaluation-institutionnelle'
  | 'debat-academique'

export type SubstanceImpactAmplitude = -2 | -1 | -0.5 | 0 | 0.5 | 1 | 2

export interface ControversyTheses {
  favorableThesis: string
  riskOrCritique: string
}

export interface MeasureSubstanceImpact {
  dimensionId: string
  /** De -2 (dégradation forte documentée) à +2 (amélioration forte documentée), 0 = neutre/statu quo. */
  amplitude: SubstanceImpactAmplitude
  horizon: SubstanceImpactHorizon
  evidenceLevel: SubstanceEvidenceLevel
  precedentIds?: readonly string[]
  justification: string
  /**
   * Nom précis de l'élément de la mesure concerné par cet impact (ex. « Exit tax renforcée et impôt universel »),
   * lorsqu'il diffère du titre de la mesure. Utilisé pour l'affichage du bulletin.
   */
  label?: string
  /**
   * Pour un impact négatif : garde-fous, compensations ou mesures d'accompagnement prévus ailleurs dans le même
   * programme qui répondent à cet effet (ils doivent aussi figurer, avec leur propre impact favorable, sur la mesure concernée).
   */
  mitigatedBy?: string
  /**
   * Pour un impact négatif dont le tort décrit est le conflit avec le droit de l'Union européenne (contentieux,
   * procédure d'infraction) : ce tort est atténué dans les scénarios qui lèvent les verrous européens.
   * Ne couvre ni la Constitution, ni la CEDH et les conventions hors UE, ni les effets économiques, techniques
   * ou sociaux (représailles commerciales comprises). Sans effet sur un impact positif.
   */
  euLegalRisk?: true
  /** Requis lorsque niveauPreuve === 'debat-academique' : expose les deux thèses sourcées. */
  theses?: ControversyTheses
  refs: readonly SourceId[]
}

export interface SubstanceDimension {
  id: string
  code: 'D1' | 'D2' | 'D3' | 'D4'
  label: string
  description: string
  /** Pondération sur 100 (la somme des dimensions d'un secteur vaut exactement 100). */
  weight: number
  /** Axes de la catégorie rattachés à cette dimension (utilisé pour la pénalité d'inaction). */
  axisIds: readonly string[]
  /** Si true, l'absence de toute mesure documentée sur ces axes applique la légère pénalité d'inaction (−10 % de la dimension). */
  criticalIfInaction: boolean
  /** Indique si cette dimension s'appuie directement sur les trajectoires du moteur macroéconomique. */
  isMacroDimension?: boolean
  /**
   * Dimension mixte : nombre de points (sur `poids`) notés par le pouvoir d’achat médian simulé, le reste
   * venant des mesures. Sans comparaison simulée (tests de mesures), la dimension est notée par les seules mesures.
   */
  simulatedPoints?: number
  empiricalAnchor: string
}

export interface SectoralPrecedent {
  id: string
  categoryId: ProgramCategoryId
  title: string
  period: string
  shock: string
  mechanism: string
  lesson: string
  refs: readonly SourceId[]
}

export interface ComparisonAxis {
  id: string
  label: string
  /** Explication courte (1 phrase) affichée en sous-titre de ligne. */
  shortDescription: string
}

export interface ThematicMeasure {
  axisId: string
  /** Titre court (max ~70 car.) ou « Non précisé à ce stade » */
  title: string
  /** Résumé clair et neutre (1 à 2 phrases, zéro jugement de valeur) */
  summary: string
  /** Repère chiffré affiché en badge (ex. « +20 % sur 5 ans », « 200 Md€ / 5 ans ») */
  numericBadge?: string
  precisionLevel: PrecisionLevel
  /** Précise si une absence ou un statu quo relève d'un livret/chiffrage non encore publié ou d'une inaction assumée. */
  absenceNature?: MeasureAbsenceNature
  costingLevel: CostingLevel
  legalVector: LegalVector
  executionCapacity: ExecutionCapacity
  refs: readonly SourceId[]
  /**
   * Mesures chiffrées du modèle (`MesureProgramme.id` du même candidat) dont ce texte cite le montant :
   * leur contestation éventuelle (audit) est affichée sur la mesure.
   */
  modelMeasures?: readonly string[]
  /** Précision affichée sur la mesure, sans effet sur la simulation ni sur les notes. */
  notice?: MeasureNotice
  /** Impacts documentés sur les dimensions de fond du secteur. */
  substanceImpacts?: readonly MeasureSubstanceImpact[]
}

export interface FrameworkCriterion {
  id: string
  label: string
  description: string
}

export interface CandidateFrameworkEvaluation {
  criteria: readonly {
    criterionId: string
    score: FrameworkAlignmentLevel
    justification: string
    refs?: readonly SourceId[]
  }[]
}

export interface CategoryDefinition {
  id: ProgramCategoryId
  label: string
  shortLabel: string
  description: string
  icon: ProgramCategoryIcon
  /** Indique si le Pilier A s'appuie sur le moteur macroéconomique (Économie, Emploi, Retraite, Finances publiques). */
  isMacro: boolean
  institutionalFrameworks: readonly SourceId[]
  /** Axes comparatifs standardisés (de 5 à 20). */
  axes: readonly ComparisonAxis[]
  /** Sous-critères institutionnels ; vide si la rubrique n'a pas de référentiel. */
  frameworkCriteria: readonly FrameworkCriterion[]
  /** 2 à 4 dimensions objectives d'impact sur le fond (total = 100 pts). */
  substanceDimensions: readonly SubstanceDimension[]
  /** Axes sans effet de fond noté (choix de société ou preuves insuffisantes) : seule la qualité formelle les juge. */
  societyChoiceAxes?: readonly string[]
}

export interface ProgramCategoryData {
  categoryId: ProgramCategoryId
  measuresByCandidate: Record<CandidateId, readonly ThematicMeasure[]>
  /** Obligatoire dès que la rubrique définit des `criteresReferentiel`. */
  frameworkByCandidate?: Record<CandidateId, CandidateFrameworkEvaluation>
}

export interface CriterionSubScore {
  id: string
  label: string
  score: number
  max: number
  detail: string
  refs?: readonly SourceId[]
}

export interface FormalPillarSubScore {
  id: 'F1' | 'F2' | 'F3'
  title: string
  description: string
  score: number
  max: number
}

export interface FormalEvaluation {
  exactSum: number
  finalScore: number
  pillars: readonly FormalPillarSubScore[]
}

export interface AppliedSubstanceImpact extends MeasureSubstanceImpact {
  axisId: string
  measureTitle: string
  realizationCoeff: number
  weightedContribution: number
}

export interface SubstanceDimensionSubScore {
  dimensionId: string
  code: 'D1' | 'D2' | 'D3' | 'D4'
  label: string
  description: string
  score: number
  max: number
  isMacro: boolean
  /** Indique si la pénalité d'inaction (−10 % de la dimension) s'est appliquée pour statu quo / inaction assumée. */
  inactionPenaltyApplied: boolean
  /** Couverture de la dimension : documentée, livret non encore publié (neutre sur le fond) ou inaction assumée (−10 %). */
  coverageStatus: 'documente' | 'non-publie' | 'inaction-assumee'
  macroDetail?: readonly CriterionSubScore[]
  appliedImpacts: readonly AppliedSubstanceImpact[]
  precedentIds: readonly string[]
  empiricalAnchor: string
}

export interface SubstanceEvaluation {
  exactSum: number
  finalScore: number
  dimensions: readonly SubstanceDimensionSubScore[]
  usedPrecedents: readonly string[]
}

export interface CategoryEvaluation {
  candidateId: CandidateId
  categoryId: ProgramCategoryId
  scenario: ExecutionScenario
  /** Score principal par défaut : sommeExacte de evaluationFond (/100). */
  exactSum: number
  /** Score principal par défaut : noteFinale de evaluationFond (/100). */
  finalScore: number
  substanceEvaluation: SubstanceEvaluation
  formalEvaluation: FormalEvaluation
  ratios: {
    precision: number
    costing: number
    feasibility: number
    documentedAxes: number
    costedAxes: number
    disputedAxes: number
    outOfRangeAxes: number
  }
}
