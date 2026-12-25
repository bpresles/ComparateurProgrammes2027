import { CANDIDATS } from '../data/candidats'
import { GRAINE_TIRAGE_DEFAUT } from '../data/choixSociete'
import { PARAMETRES_MESURES_MICRO } from '../data/fiscaliteReference'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques/categories'
import {
  calculerScoreChoixSociete,
  estReponseActive,
  genererTirageChoixSociete,
  type PropositionChoixSociete,
  type ReponsesChoixSociete,
  type ResultatScoreChoixSociete,
} from './choixSociete'
import { calculerComparaison, type ComparaisonComplete } from './comparateur'
import { calculerEvaluationCategorie, SCENARIO_QUALITE_FORMELLE } from './evaluationProgrammes'
import {
  diagnostiquerFiscaliteFoyer,
  normaliserProfilFoyer,
  type DiagnosticFiscalFoyer,
  type ProfilFoyer,
  type StatutPro,
} from './fiscaliteFoyer'
import {
  evaluerImpactFoyerProgramme,
  HORIZON_DEFAUT,
  type HorizonImpact,
  type ImpactFoyerProgramme,
} from './impactFoyer'
import type { CategorieProgrammeId } from './programmesTypes'
import {
  evaluerImpactsServicesPublicsCandidat,
  type ImpactServicePublicFoyer,
} from './servicesPublicsFoyer'
import type { CandidatId, ProgrammeCandidat, ScenarioExecution } from './types'

/**
 * Orchestrateur pur de « Qui est mon candidat ? » :
 * - Pilier A : 18 priorités ordonnées (Borda linéaire inversée w_k = (19 - k) / 171), zéro min-max inter-candidats
 * - Pilier B : impact foyer Option 2 multi-horizon (2028 / 2032 / 2035)
 * - Pilier C : choix de société optionnel (distance de Manhattan normalisée)
 * - Sensibilité, détecteur de scénario et variantes de vie pures.
 * Zéro dépendance DOM/React.
 */

export const NB_PRIORITES = CATEGORIES_PROGRAMMES.length
export const SOMME_RANGS_PRIORITES = (NB_PRIORITES * (NB_PRIORITES + 1)) / 2
export const POIDS_PRIORITES: readonly number[] = Array.from(
  { length: NB_PRIORITES },
  (_, idx) => (NB_PRIORITES - idx) / SOMME_RANGS_PRIORITES,
)
export const ORDRE_PRIORITES_DEFAUT: readonly CategorieProgrammeId[] = [...CATEGORIES_PROGRAMMES]
  .sort((a, b) => a.label.localeCompare(b.label, 'fr'))
  .map((c) => c.id)

const IDS_DOMAINES_VALIDES = new Set<CategorieProgrammeId>(ORDRE_PRIORITES_DEFAUT)

export const ALPHA_DEFAUT = 0.4
export const GAMMA_DEFAUT = 0.25
export const GAMMA_MAX = 0.5
export const SEUIL_EX_AEQUO = 1e-4

export type ModeEvaluationMonCandidat = 'fond' | 'forme'

export type PrioritesSelectionnees = readonly CategorieProgrammeId[]

export interface EntreeMonCandidat {
  readonly profil: ProfilFoyer
  readonly priorites: PrioritesSelectionnees
  readonly scenario: ScenarioExecution
  readonly modeEvaluation?: ModeEvaluationMonCandidat
  readonly alpha?: number
  readonly gamma?: number
  readonly horizon?: HorizonImpact
  readonly masquerPerimetrePartiel?: boolean
  readonly reponsesSociete?: ReponsesChoixSociete
  readonly propositionsSociete?: readonly PropositionChoixSociete[]
  readonly graineTirageSociete?: number
  readonly programmes?: readonly ProgrammeCandidat[]
}

export interface DetailPrioriteCandidat {
  readonly categorieId: CategorieProgrammeId
  readonly rang: number
  readonly poids: number
  readonly score: number
}

export interface LigneClassementMonCandidat {
  readonly candidatId: CandidatId
  readonly nom: string
  readonly nomFamille: string
  readonly parti: string
  readonly couleurVar: string
  readonly couleurClair: string
  readonly couleurSombre: string
  readonly rang: number
  readonly scorePriorites: number
  readonly scoreFoyer: number
  readonly scoreSociete: number | null
  readonly scoreGlobal: number
  readonly perimetrePartiel: boolean
  readonly impactFoyer: ImpactFoyerProgramme
  readonly impactsServicesPublics: readonly ImpactServicePublicFoyer[]
  readonly detailsPriorites: readonly DetailPrioriteCandidat[]
}

export type NiveauEcart = 'tres-serre' | 'serre' | 'avance-nette'

export interface AnalyseSensibilite {
  readonly ecartTop2: number
  readonly niveauEcart: NiveauEcart
  readonly leaderAlphaMoins: CandidatId | null
  readonly leaderAlphaPlus: CandidatId | null
  readonly stableAlpha: boolean
  readonly leadersParScenario: Readonly<Record<ScenarioExecution, CandidatId | null>>
}

export interface AxeChoixSocieteAlerte {
  readonly categorieId: CategorieProgrammeId
  readonly labelCategorie: string
  readonly axes: readonly string[]
}

export interface ResultatMonCandidat {
  readonly diagnostic: DiagnosticFiscalFoyer
  readonly priorites: PrioritesSelectionnees
  readonly scenario: ScenarioExecution
  readonly modeEvaluation: ModeEvaluationMonCandidat
  readonly horizon: HorizonImpact
  readonly alpha: number
  readonly gamma: number
  readonly pilierCActif: boolean
  readonly nbReponsesSociete: number
  readonly classement: readonly LigneClassementMonCandidat[]
  readonly sensibilite: AnalyseSensibilite
  readonly alertesAxesSociete: readonly AxeChoixSocieteAlerte[]
  readonly totalAxesChoixDeSociete: number
}

const CACHE_COMPARAISONS = new Map<ScenarioExecution, ComparaisonComplete>()

/**
 * Retourne la simulation macroéconomique complète pour un scénario donné,
 * mise en cache en mémoire (les 3 scénarios ne dépendent d'aucune entrée utilisateur).
 */
export function calculerComparaisonCachee(scenario: ScenarioExecution): ComparaisonComplete {
  const existant = CACHE_COMPARAISONS.get(scenario)
  if (existant) return existant
  const calcule = calculerComparaison(scenario)
  CACHE_COMPARAISONS.set(scenario, calcule)
  return calcule
}

/**
 * Place les domaines fournis en tête `#1..#k` (dédupliqués, valides) puis complète
 * avec les domaines restants dans `ORDRE_PRIORITES_DEFAUT`.
 */
export function construireOrdrePriorites(
  enTete: readonly CategorieProgrammeId[],
): CategorieProgrammeId[] {
  const vus = new Set<CategorieProgrammeId>()
  const resultat: CategorieProgrammeId[] = []
  for (const id of enTete) {
    if (IDS_DOMAINES_VALIDES.has(id) && !vus.has(id)) {
      vus.add(id)
      resultat.push(id)
    }
  }
  for (const id of ORDRE_PRIORITES_DEFAUT) {
    if (!vus.has(id)) {
      vus.add(id)
      resultat.push(id)
    }
  }
  return resultat
}

/**
 * Réordonne une liste de priorités de façon pure et immuable.
 * Extrait l'élément à `deIndex` et l'insère à `versIndex` (borné à `0..liste.length - 1`).
 */
export function reordonnerPriorites(
  liste: readonly CategorieProgrammeId[],
  deIndex: number,
  versIndex: number,
): CategorieProgrammeId[] {
  if (liste.length === 0) return []
  if (!Number.isFinite(deIndex) || !Number.isFinite(versIndex)) return [...liste]
  const source = Math.max(0, Math.min(liste.length - 1, Math.round(deIndex)))
  const cible = Math.max(0, Math.min(liste.length - 1, Math.round(versIndex)))
  if (source === cible) return [...liste]
  const copie = [...liste]
  const [element] = copie.splice(source, 1)
  copie.splice(cible, 0, element)
  return copie
}

export function estPrioritesCompletes(
  priorites: readonly CategorieProgrammeId[],
): priorites is PrioritesSelectionnees {
  if (priorites.length !== NB_PRIORITES) return false
  const uniques = new Set<CategorieProgrammeId>()
  for (const id of priorites) {
    if (!IDS_DOMAINES_VALIDES.has(id) || uniques.has(id)) return false
    uniques.add(id)
  }
  return uniques.size === NB_PRIORITES
}

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

function calculerScoreGlobal(
  scoreFoyer: number,
  scorePriorites: number,
  scoreSociete: number | null,
  alpha: number,
  gamma: number,
): number {
  const baseAB = alpha * scoreFoyer + (1 - alpha) * scorePriorites
  if (scoreSociete === null || gamma <= 0) return baseAB
  return (1 - gamma) * baseAB + gamma * scoreSociete
}

function classerAvecExAequo<T extends { scoreGlobal: number; nomFamille: string }>(
  lignes: readonly T[],
): (T & { rang: number })[] {
  const triees = [...lignes].sort((a, b) => {
    const diff = b.scoreGlobal - a.scoreGlobal
    if (Math.abs(diff) <= SEUIL_EX_AEQUO) {
      return a.nomFamille.localeCompare(b.nomFamille, 'fr')
    }
    return diff
  })

  const resultat: (T & { rang: number })[] = []
  for (let i = 0; i < triees.length; i++) {
    const rang =
      i > 0 && Math.abs(triees[i - 1].scoreGlobal - triees[i].scoreGlobal) <= SEUIL_EX_AEQUO
        ? resultat[i - 1].rang
        : i + 1
    resultat.push({ ...triees[i], rang })
  }
  return resultat
}

function collecterAlertesAxesSociete(priorites: PrioritesSelectionnees): {
  alertes: AxeChoixSocieteAlerte[]
  total: number
} {
  const alertes: AxeChoixSocieteAlerte[] = []
  let total = 0
  for (const id of priorites.slice(0, 5)) {
    const cat = CATEGORIES_PROGRAMMES.find((c) => c.id === id)
    if (cat?.axesChoixDeSociete && cat.axesChoixDeSociete.length > 0) {
      alertes.push({
        categorieId: id,
        labelCategorie: cat.label,
        axes: cat.axesChoixDeSociete,
      })
      total += cat.axesChoixDeSociete.length
    }
  }
  return { alertes, total }
}

function calculerClassementPourScenario(
  programmes: readonly ProgrammeCandidat[],
  profil: ProfilFoyer,
  diagnostic: DiagnosticFiscalFoyer,
  priorites: PrioritesSelectionnees,
  scenario: ScenarioExecution,
  modeEvaluation: ModeEvaluationMonCandidat,
  horizon: HorizonImpact,
  alpha: number,
  gamma: number,
  resSociete: ResultatScoreChoixSociete | null,
  masquerPerimetrePartiel: boolean,
): { classement: LigneClassementMonCandidat[]; nbReponsesSociete: number; pilierCActif: boolean } {
  const scenarioEffectif =
    modeEvaluation === 'forme' ? SCENARIO_QUALITE_FORMELLE : scenario
  const comparaison = calculerComparaisonCachee(scenarioEffectif)
  const base = comparaison.baseline.points

  const pilierCActif = resSociete !== null
  const gammaEffectif = pilierCActif ? gamma : 0
  const scoresSociete = resSociete?.scores ?? null

  const bruts: Omit<LigneClassementMonCandidat, 'rang'>[] = []

  for (const prog of programmes) {
    const sim = comparaison.parId[prog.id]
    const impactFoyer = evaluerImpactFoyerProgramme(prog, profil, scenarioEffectif, {
      horizon,
      base,
      simulation: sim,
      diagnostic,
    })

    if (masquerPerimetrePartiel && impactFoyer.perimetrePartiel) continue

    const detailsPriorites: DetailPrioriteCandidat[] = priorites.map((catId, idx) => {
      const evaluation = calculerEvaluationCategorie(catId, prog.id, comparaison)
      const score =
        modeEvaluation === 'forme'
          ? evaluation.evaluationFormelle.sommeExacte
          : evaluation.evaluationFond.sommeExacte
      return {
        categorieId: catId,
        rang: idx + 1,
        poids: POIDS_PRIORITES[idx],
        score,
      }
    })

    const scorePriorites = detailsPriorites.reduce((s, d) => s + d.poids * d.score, 0)
    const scoreSociete = scoresSociete ? scoresSociete[prog.id] : null
    const scoreGlobal = calculerScoreGlobal(
      impactFoyer.scoreFoyer,
      scorePriorites,
      scoreSociete,
      alpha,
      gammaEffectif,
    )

    const impactsServicesPublics = evaluerImpactsServicesPublicsCandidat(
      profil,
      prog.id,
      comparaison,
    )

    bruts.push({
      candidatId: prog.id,
      nom: prog.nom,
      nomFamille: prog.nomFamille,
      parti: prog.parti,
      couleurVar: prog.couleurVar,
      couleurClair: prog.couleurClair,
      couleurSombre: prog.couleurSombre,
      scorePriorites,
      scoreFoyer: impactFoyer.scoreFoyer,
      scoreSociete,
      scoreGlobal,
      perimetrePartiel: impactFoyer.perimetrePartiel,
      impactFoyer,
      impactsServicesPublics,
      detailsPriorites,
    })
  }

  return {
    classement: classerAvecExAequo(bruts),
    nbReponsesSociete: resSociete?.nbReponses ?? 0,
    pilierCActif,
  }
}

/**
 * Calcule le classement complet « Qui est mon candidat ? », la décomposition par pilier
 * et l'analyse de sensibilité (écart #1 vs #2, α ± 0,15, détecteur de scénario).
 */
export function calculerMonCandidat(entree: EntreeMonCandidat): ResultatMonCandidat {
  const modeEvaluation: ModeEvaluationMonCandidat = entree.modeEvaluation ?? 'fond'
  const scenarioEffectif: ScenarioExecution =
    modeEvaluation === 'forme' ? SCENARIO_QUALITE_FORMELLE : entree.scenario
  const horizon: HorizonImpact = entree.horizon ?? HORIZON_DEFAUT
  const alpha = clamp(entree.alpha ?? ALPHA_DEFAUT, 0, 1)
  const masquerPerimetrePartiel = entree.masquerPerimetrePartiel ?? false
  const programmes = entree.programmes ?? CANDIDATS

  const hasActiveSociete = entree.reponsesSociete
    ? Object.values(entree.reponsesSociete).some((r) => estReponseActive(r))
    : false
  const gammaDemande = hasActiveSociete ? clamp(entree.gamma ?? GAMMA_DEFAUT, 0, GAMMA_MAX) : 0
  const propositionsSociete =
    entree.propositionsSociete ??
    genererTirageChoixSociete(entree.graineTirageSociete ?? GRAINE_TIRAGE_DEFAUT).propositions
  const resSociete = entree.reponsesSociete
    ? calculerScoreChoixSociete(entree.reponsesSociete, propositionsSociete)
    : null

  const diagnostic = diagnostiquerFiscaliteFoyer(entree.profil)

  const { classement, nbReponsesSociete, pilierCActif } = calculerClassementPourScenario(
    programmes,
    entree.profil,
    diagnostic,
    entree.priorites,
    scenarioEffectif,
    modeEvaluation,
    horizon,
    alpha,
    gammaDemande,
    resSociete,
    masquerPerimetrePartiel,
  )
  const gamma = pilierCActif ? gammaDemande : 0

  const ecartTop2 =
    classement.length >= 2 ? classement[0].scoreGlobal - classement[1].scoreGlobal : 0
  const niveauEcart: NiveauEcart =
    ecartTop2 < 3 ? 'tres-serre' : ecartTop2 < 6 ? 'serre' : 'avance-nette'

  const leaderPourAlpha = (a: number): CandidatId | null => {
    const clamped = clamp(a, 0, 1)
    const test = classerAvecExAequo(
      classement.map((l) => ({
        candidatId: l.candidatId,
        nomFamille: l.nomFamille,
        scoreGlobal: calculerScoreGlobal(l.scoreFoyer, l.scorePriorites, l.scoreSociete, clamped, gamma),
      })),
    )
    return test[0]?.candidatId ?? null
  }

  const leaderAlphaMoins = leaderPourAlpha(alpha - 0.15)
  const leaderAlphaPlus = leaderPourAlpha(alpha + 0.15)
  const leaderCourant = classement[0]?.candidatId ?? null
  const stableAlpha = leaderAlphaMoins === leaderCourant && leaderAlphaPlus === leaderCourant

  const leadersParScenario: Record<ScenarioExecution, CandidatId | null> = {
    median: null,
    rupture: null,
    '100': null,
  }
  for (const sc of ['median', 'rupture', '100'] as const) {
    if (sc === scenarioEffectif) {
      leadersParScenario[sc] = leaderCourant
    } else if (modeEvaluation === 'forme') {
      leadersParScenario[sc] = leaderCourant
    } else {
      const clsSc = calculerClassementPourScenario(
        programmes,
        entree.profil,
        diagnostic,
        entree.priorites,
        sc,
        modeEvaluation,
        horizon,
        alpha,
        gamma,
        resSociete,
        masquerPerimetrePartiel,
      )
      leadersParScenario[sc] = clsSc.classement[0]?.candidatId ?? null
    }
  }

  const { alertes, total } = collecterAlertesAxesSociete(entree.priorites)

  return {
    diagnostic,
    priorites: entree.priorites,
    scenario: scenarioEffectif,
    modeEvaluation,
    horizon,
    alpha,
    gamma,
    pilierCActif,
    nbReponsesSociete,
    classement,
    sensibilite: {
      ecartTop2,
      niveauEcart,
      leaderAlphaMoins,
      leaderAlphaPlus,
      stableAlpha,
      leadersParScenario,
    },
    alertesAxesSociete: alertes,
    totalAxesChoixDeSociete: total,
  }
}

export interface SnapshotAvantRetraite {
  readonly statutPro?: StatutPro
  readonly age: number
  readonly revenuAvant: number
  readonly revenuApres: number
}

/**
 * Ajuste le nombre d'enfants à charge d'un profil foyer (+1 ou -1) de façon pure et immuable.
 */
export function ajusterEnfantsProfil(profil: ProfilFoyer, delta: -1 | 1): ProfilFoyer {
  const norm = normaliserProfilFoyer(profil)
  if (delta === 1) {
    const nouveauNb = Math.min(8, norm.nbEnfants + 1)
    const situationFamiliale =
      norm.situationFamiliale === 'celibataire' && norm.nbEnfants === 0
        ? 'parent_isole'
        : norm.situationFamiliale
    return {
      ...norm,
      nbEnfants: nouveauNb,
      situationFamiliale,
      aEnfantMoins3Ans: true,
      caseL: false,
    }
  }
  const nouveauNb = Math.max(0, norm.nbEnfants - 1)
  const nbEnfants14Plus = Math.min(norm.nbEnfants14Plus, nouveauNb)
  return {
    ...norm,
    nbEnfants: nouveauNb,
    nbEnfants14Plus,
    aEnfantMoins3Ans: nouveauNb === 0 ? false : norm.aEnfantMoins3Ans,
    situationFamiliale:
      nouveauNb === 0 && norm.situationFamiliale === 'parent_isole'
        ? 'celibataire'
        : norm.situationFamiliale,
  }
}

/**
 * Ajuste le revenu net imposable de ±20 % (arrondi à 500 €, borné dans [0, 1 000 000]) de façon pure.
 */
export function ajusterRevenuProfil(
  profil: ProfilFoyer,
  direction: 'hausse' | 'baisse',
): ProfilFoyer {
  const norm = normaliserProfilFoyer(profil)
  if (direction === 'hausse') {
    const revenuNetImposable =
      norm.revenuNetImposable <= 0
        ? 17_500
        : Math.min(1_000_000, Math.round((norm.revenuNetImposable * 1.2) / 500) * 500)
    return {
      ...norm,
      revenuNetImposable,
    }
  }
  const revenuNetImposable = Math.max(
    0,
    Math.round((norm.revenuNetImposable * 0.8) / 500) * 500,
  )
  return {
    ...norm,
    revenuNetImposable,
  }
}

/**
 * Active ou désactive une simulation réversible de passage à la retraite.
 * Préserve les éventuelles modifications sur le nombre d'enfants effectuées entre-temps.
 */
export function basculerPassageRetraite(
  profil: ProfilFoyer,
  snapshotActuel: SnapshotAvantRetraite | null,
): { profil: ProfilFoyer; snapshot: SnapshotAvantRetraite | null } {
  const norm = normaliserProfilFoyer(profil)
  const taux = PARAMETRES_MESURES_MICRO.tauxRemplacementRetraiteIndicatif

  if (snapshotActuel === null) {
    if (norm.statutPro === 'retraite') {
      return { profil, snapshot: null }
    }
    const pensionEstimee = Math.round(norm.revenuNetImposable * taux)
    const snapshot: SnapshotAvantRetraite = {
      statutPro: profil.statutPro ?? norm.statutPro,
      age: norm.age,
      revenuAvant: norm.revenuNetImposable,
      revenuApres: pensionEstimee,
    }
    return {
      profil: {
        ...norm,
        statutPro: 'retraite',
        age: Math.max(norm.age, 65),
        revenuNetImposable: pensionEstimee,
      },
      snapshot,
    }
  }

  const revenuRestaure =
    norm.revenuNetImposable === snapshotActuel.revenuApres
      ? snapshotActuel.revenuAvant
      : Math.min(
          1_000_000,
          Math.max(0, Math.round(norm.revenuNetImposable / taux / 500) * 500),
        )

  return {
    profil: {
      ...norm,
      statutPro: snapshotActuel.statutPro,
      age: snapshotActuel.age,
      revenuNetImposable: revenuRestaure,
    },
    snapshot: null,
  }
}

export interface VarianteVie {
  readonly id: 'plus-1-enfant' | 'plus-20-pct-revenu' | 'passage-retraite'
  readonly label: string
  readonly description: string
  readonly profil: ProfilFoyer
}

/**
 * Génère 3 projections de variantes de vie pures sans jamais muter le profil source.
 */
export function simulerVariantesVie(profil: ProfilFoyer): readonly VarianteVie[] {
  const norm = normaliserProfilFoyer(profil)

  const plus1Enfant: ProfilFoyer = {
    ...norm,
    nbEnfants: Math.min(8, norm.nbEnfants + 1),
    aEnfantMoins3Ans: true,
    situationFamiliale:
      norm.situationFamiliale === 'celibataire' ? 'parent_isole' : norm.situationFamiliale,
    caseL: false,
  }

  const nouveauRevenu =
    norm.revenuNetImposable <= 0
      ? 17_500
      : Math.min(1_000_000, Math.round((norm.revenuNetImposable * 1.2) / 500) * 500)
  const plus20Revenu: ProfilFoyer = {
    ...norm,
    revenuNetImposable: nouveauRevenu,
  }

  const pensionEstimee = Math.round(
    norm.revenuNetImposable * PARAMETRES_MESURES_MICRO.tauxRemplacementRetraiteIndicatif,
  )
  const passageRetraite: ProfilFoyer = {
    ...norm,
    statutPro: 'retraite',
    age: Math.max(norm.age, 65),
    revenuNetImposable: pensionEstimee,
  }

  return [
    {
      id: 'plus-1-enfant',
      label: '+1 enfant',
      description: 'Ajout d’un enfant de moins de 3 ans au foyer.',
      profil: plus1Enfant,
    },
    {
      id: 'plus-20-pct-revenu',
      label: '+20 % de revenu',
      description: 'Revenu net imposable relevé de 20 % (arrondi à 500 €).',
      profil: plus20Revenu,
    },
    {
      id: 'passage-retraite',
      label: 'Passage à la retraite',
      description: 'Statut retraité (65 ans min.) avec taux de remplacement indicatif de 72 %.',
      profil: passageRetraite,
    },
  ]
}
