import type { CandidatId, ScenarioExecution, SourceId } from './types'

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

export type NiveauPrecision =
  | 'chiffre-calendrier' // Mesure concrète + cible/montant chiffré + calendrier ou mécanisme juridique
  | 'mesure-concrete' // Mesure opérationnelle précise sans calendrier/chiffrage complet
  | 'orientation' // Principe général ou intention sans mécanisme détaillé
  | 'non-precise' // Aucune proposition documentée dans les sources publiques

export type NiveauChiffrage =
  | 'chiffre-finance' // Coût/gain chiffré ET financement ou évaluation indépendante identifié
  | 'chiffre-partiel' // Montant ou cible volumétrique chiffré sans bouclage complet
  | 'non-chiffre' // Absence de chiffrage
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
  niveauChiffrage: NiveauChiffrage
  vecteurJuridique: VecteurJuridique
  capaciteExecution: CapaciteExecution
  refs: readonly SourceId[]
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
  /** Exactement 15 axes comparatifs standardisés. */
  axes: readonly AxeComparatif[]
  /** 6 sous-critères pour les 6 catégories sectorielles, ou 4 sous-critères COR pour Retraite. */
  criteresReferentiel: readonly CritereReferentiel[]
}

export interface DonneesCategorieProgramme {
  categorieId: CategorieProgrammeId
  mesuresParCandidat: Record<CandidatId, readonly MesureThematique[]>
  /** Obligatoire pour les 6 catégories sectorielles et pour Retraite (4 paramètres COR). */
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

export interface SousNotePilier {
  id: 'A' | 'B' | 'C' | 'D'
  titre: string
  description: string
  score: number
  max: number
  /** Sous-critères détaillés (ex. indicateurs macro ou critères institutionnels). */
  criteres?: readonly SousNoteCritere[]
}

export interface EvaluationCategorie {
  candidatId: CandidatId
  categorieId: CategorieProgrammeId
  scenario: ScenarioExecution
  /** Somme arithmétique exacte (non arrondie) des 4 piliers (sur 100). */
  sommeExacte: number
  /** Arrondi à l'entier le plus proche de sommeExacte, sans aucun plafonnement artificiel. */
  noteFinale: number
  piliers: readonly SousNotePilier[]
  ratios: {
    precision: number
    chiffrage: number
    faisabilite: number
    axesDocumentes: number
    axesChiffres: number
  }
}
