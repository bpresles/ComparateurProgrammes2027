/**
 * Orchestrateur pur de « Qui veut être mon président ? » (3 piliers + sensibilité + variantes).
 * Zéro cache global mutable : `obtenirComparaison` est injecté depuis la couche Application.
 */
import type { TaxSchedulesByCandidate } from '../macroeconomics/taxBrackets'
import type { FullComparison } from '../macroeconomics/comparator'
import { createDistributionModule } from '../macroeconomics/distribution'
import { createMacroEngine } from '../macroeconomics/engine'
import { createProgramEvaluationModule } from '../programs/programEvaluation'
import type { ProgramCategoryId } from '../programs/types'
import type { MacroContext, ProgramsContext } from '../shared/dataContracts'
import type { CandidateId, CandidateProgram, ExecutionScenario } from '../shared/types'
import {
  createSocietyChoicesModule,
  type SocietyChoicesModule,
  type SocietyChoiceProposal,
  type SocietyChoiceResponses,
  type SocietyChoiceScoreResult,
} from './societyChoices'
import type { SocietyChoicesConfig, ProposalDictionary, ReferenceTaxationData } from './contracts'
import { createHouseholdTaxModule, type HouseholdTaxDiagnosis, type HouseholdProfile, type EmploymentStatus } from './householdTax'
import { createHouseholdImpactModule, DEFAULT_HORIZON, type ImpactHorizon, type ProgramHouseholdImpact } from './householdImpact'
import { createHouseholdPublicServicesModule, type HouseholdPublicServiceImpact } from './householdPublicServices'

export const DEFAULT_ALPHA = 0.4

export const DEFAULT_GAMMA = 0.25

export const MAX_GAMMA = 0.5

export const TIE_THRESHOLD = 1e-4

export type MyCandidateEvaluationMode = 'fond' | 'forme'

export type SelectedPriorities = readonly ProgramCategoryId[]

export interface MyCandidateInput {
  readonly profile: HouseholdProfile
  readonly priorities: SelectedPriorities
  readonly scenario: ExecutionScenario
  readonly evaluationMode?: MyCandidateEvaluationMode
  readonly alpha?: number
  readonly gamma?: number
  readonly horizon?: ImpactHorizon
  readonly hidePartialScope?: boolean
  readonly societyResponses?: SocietyChoiceResponses
  readonly societyProposals?: readonly SocietyChoiceProposal[]
  readonly societyDrawSeed?: number
  readonly programs?: readonly CandidateProgram[]
}

export interface CandidatePriorityDetail {
  readonly categoryId: ProgramCategoryId
  readonly rank: number
  readonly weight: number
  readonly score: number
}

export interface MyCandidateRankingRow {
  readonly candidateId: CandidateId
  readonly name: string
  readonly lastName: string
  readonly party: string
  readonly colorVar: string
  readonly lightColor: string
  readonly darkColor: string
  readonly rank: number
  readonly priorityScore: number
  readonly householdScore: number
  readonly societyScore: number | null
  readonly scoreGlobal: number
  readonly partialScope: boolean
  readonly householdImpact: ProgramHouseholdImpact
  readonly publicServiceImpacts: readonly HouseholdPublicServiceImpact[]
  readonly priorityDetails: readonly CandidatePriorityDetail[]
}

export type GapLevel = 'tres-serre' | 'serre' | 'avance-nette'

export interface SensitivityAnalysis {
  readonly top2Gap: number
  readonly gapLevel: GapLevel
  readonly leaderAlphaMinus: CandidateId | null
  readonly leaderAlphaPlus: CandidateId | null
  readonly stableAlpha: boolean
  readonly leadersByScenario: Readonly<Record<ExecutionScenario, CandidateId | null>>
}

export interface SocietyChoiceAxisAlert {
  readonly categoryId: ProgramCategoryId
  readonly categoryLabel: string
  readonly axes: readonly string[]
}

export interface MyCandidateResult {
  readonly diagnosis: HouseholdTaxDiagnosis
  readonly priorities: SelectedPriorities
  readonly scenario: ExecutionScenario
  readonly evaluationMode: MyCandidateEvaluationMode
  readonly horizon: ImpactHorizon
  readonly alpha: number
  readonly gamma: number
  readonly pillarCActive: boolean
  readonly societyResponseCount: number
  readonly ranking: readonly MyCandidateRankingRow[]
  readonly sensitivity: SensitivityAnalysis
  readonly societyAxisAlerts: readonly SocietyChoiceAxisAlert[]
  readonly totalSocietyChoiceAxes: number
}

export interface PreRetirementSnapshot {
  readonly employmentStatus?: EmploymentStatus
  readonly age: number
  readonly incomeBefore: number
  readonly incomeAfter: number
}

export interface LifeVariant {
  readonly id: 'plus-1-enfant' | 'plus-20-pct-revenu' | 'passage-retraite'
  readonly label: string
  readonly description: string
  readonly profile: HouseholdProfile
}

export function createMyCandidateModule(deps: {
  macroContext: MacroContext
  programsContext: ProgramsContext
  taxation: ReferenceTaxationData
  taxSchedules: TaxSchedulesByCandidate
  societyChoicesConfig: SocietyChoicesConfig
  proposalDictionary: ProposalDictionary
  getComparison: (scenario: ExecutionScenario) => FullComparison
  societyChoicesModule?: Pick<
    SocietyChoicesModule,
    'computeSocietyChoiceScore' | 'isActiveResponse' | 'generateSocietyDraw'
  >
}) {
  const CANDIDATES = deps.programsContext.candidates
  const PROGRAM_CATEGORIES = deps.programsContext.categories
  const DEFAULT_DRAW_SEED = deps.societyChoicesConfig.defaultDrawSeed
  const MICRO_MEASURE_PARAMS = deps.taxation.microMeasureParams
  const calculerComparaisonCachee = deps.getComparison

  const dist = createDistributionModule(deps.macroContext.distributionCalibration)
  const moteur = createMacroEngine(deps.macroContext, dist)
  const fisc = createHouseholdTaxModule({
    taxation: deps.taxation,
    taxSchedules: deps.taxSchedules,
    distributionCalibration: deps.macroContext.distributionCalibration,
    distribution: dist,
  })
  const { diagnoseHouseholdTax, normalizeHouseholdProfile } = fisc
  const { evaluateProgramHouseholdImpact } = createHouseholdImpactModule({
    macroContext: deps.macroContext,
    taxation: deps.taxation,
    taxSchedules: deps.taxSchedules,
    distribution: dist,
    engine: moteur,
    taxModule: fisc,
  })
  const { evaluateCandidatePublicServiceImpacts } = createHouseholdPublicServicesModule({
    programsContext: deps.programsContext,
    taxation: deps.taxation,
    taxSchedules: deps.taxSchedules,
    distributionCalibration: deps.macroContext.distributionCalibration,
    taxModule: fisc,
  })
  const { computeCategoryEvaluation, FORMAL_QUALITY_SCENARIO, SUBSTANCE_SCENARIO } =
    createProgramEvaluationModule(deps.programsContext)
  const choixMod = deps.societyChoicesModule ?? createSocietyChoicesModule({
    config: deps.societyChoicesConfig,
    dictionary: deps.proposalDictionary,
    domains: PROGRAM_CATEGORIES.map((c) => c.id),
  })
  const { computeSocietyChoiceScore, isActiveResponse, generateSocietyDraw } = choixMod

  const NB_PRIORITES = PROGRAM_CATEGORIES.length
  const SOMME_RANGS_PRIORITES = (NB_PRIORITES * (NB_PRIORITES + 1)) / 2
  const POIDS_PRIORITES: readonly number[] = Array.from(
    { length: NB_PRIORITES },
    (_, idx) => (NB_PRIORITES - idx) / SOMME_RANGS_PRIORITES,
  )
  const DEFAULT_PRIORITY_ORDER: readonly ProgramCategoryId[] = [...PROGRAM_CATEGORIES]
    .sort((a, b) => a.label.localeCompare(b.label, 'fr'))
    .map((c) => c.id)

  const IDS_DOMAINES_VALIDES = new Set<ProgramCategoryId>(DEFAULT_PRIORITY_ORDER)
























  /**
   * Place les domaines fournis en tête `#1..#k` (dédupliqués, valides) puis complète
   * avec les domaines restants dans `ORDRE_PRIORITES_DEFAUT`.
   */
  function buildPriorityOrder(
    enTete: readonly ProgramCategoryId[],
  ): ProgramCategoryId[] {
    const vus = new Set<ProgramCategoryId>()
    const resultat: ProgramCategoryId[] = []
    for (const id of enTete) {
      if (IDS_DOMAINES_VALIDES.has(id) && !vus.has(id)) {
        vus.add(id)
        resultat.push(id)
      }
    }
    for (const id of DEFAULT_PRIORITY_ORDER) {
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
  function reorderPriorities(
    list: readonly ProgramCategoryId[],
    deIndex: number,
    versIndex: number,
  ): ProgramCategoryId[] {
    if (list.length === 0) return []
    if (!Number.isFinite(deIndex) || !Number.isFinite(versIndex)) return [...list]
    const source = Math.max(0, Math.min(list.length - 1, Math.round(deIndex)))
    const cible = Math.max(0, Math.min(list.length - 1, Math.round(versIndex)))
    if (source === cible) return [...list]
    const copie = [...list]
    const [element] = copie.splice(source, 1)
    if (element === undefined) return [...list]
    copie.splice(cible, 0, element)
    return copie
  }

  function arePrioritiesComplete(
    priorites: readonly ProgramCategoryId[],
  ): priorites is SelectedPriorities {
    if (priorites.length !== NB_PRIORITES) return false
    const uniques = new Set<ProgramCategoryId>()
    for (const id of priorites) {
      if (!IDS_DOMAINES_VALIDES.has(id) || uniques.has(id)) return false
      uniques.add(id)
    }
    return uniques.size === NB_PRIORITES
  }

  const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

  function computeGlobalScore(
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

  function rankWithTies<T extends { scoreGlobal: number; lastName: string }>(
    lignes: readonly T[],
  ): (T & { rank: number })[] {
    const triees = [...lignes].sort((a, b) => {
      const diff = b.scoreGlobal - a.scoreGlobal
      if (Math.abs(diff) <= TIE_THRESHOLD) {
        return a.lastName.localeCompare(b.lastName, 'fr')
      }
      return diff
    })

    const resultat: (T & { rank: number })[] = []
    for (let i = 0; i < triees.length; i++) {
      const courant = triees[i]!
      const precedent = i > 0 ? triees[i - 1]! : undefined
      const rang =
        precedent !== undefined && Math.abs(precedent.scoreGlobal - courant.scoreGlobal) <= TIE_THRESHOLD
          ? resultat[i - 1]!.rank
          : i + 1
      resultat.push({ ...courant, rank: rang })
    }
    return resultat
  }

  function collectSocietyAxisAlerts(priorites: SelectedPriorities): {
    alerts: SocietyChoiceAxisAlert[]
    total: number
  } {
    const alertes: SocietyChoiceAxisAlert[] = []
    let total = 0
    for (const id of priorites.slice(0, 5)) {
      const cat = PROGRAM_CATEGORIES.find((c) => c.id === id)
      if (cat?.societyChoiceAxes && cat.societyChoiceAxes.length > 0) {
        alertes.push({
          categoryId: id,
          categoryLabel: cat.label,
          axes: cat.societyChoiceAxes,
        })
        total += cat.societyChoiceAxes.length
      }
    }
    return { alerts: alertes, total }
  }

  function computeRankingForScenario(
    programmes: readonly CandidateProgram[],
    profil: HouseholdProfile,
    diagnostic: HouseholdTaxDiagnosis,
    priorites: SelectedPriorities,
    scenario: ExecutionScenario,
    modeEvaluation: MyCandidateEvaluationMode,
    horizon: ImpactHorizon,
    alpha: number,
    gamma: number,
    resSociete: SocietyChoiceScoreResult | null,
    masquerPerimetrePartiel: boolean,
  ): { ranking: MyCandidateRankingRow[]; societyResponseCount: number; pillarCActive: boolean } {
    const scenarioEffectif =
      modeEvaluation === 'forme' ? FORMAL_QUALITY_SCENARIO : scenario
    const comparaison = calculerComparaisonCachee(scenarioEffectif)
    const comparaisonFond =
      modeEvaluation === 'fond' && scenarioEffectif !== SUBSTANCE_SCENARIO
        ? calculerComparaisonCachee(SUBSTANCE_SCENARIO)
        : comparaison
    const evaluationComparaison = modeEvaluation === 'fond' ? comparaisonFond : comparaison
    const base = comparaison.baseline.points

    const pilierCActif = resSociete !== null
    const gammaEffectif = pilierCActif ? gamma : 0
    const scoresSociete = resSociete?.scores ?? null

    const bruts: Omit<MyCandidateRankingRow, 'rank'>[] = []

    for (const prog of programmes) {
      const sim = comparaison.byId[prog.id]
      const impactFoyer = evaluateProgramHouseholdImpact(prog, profil, scenarioEffectif, {
        horizon,
        base,
        simulation: sim,
        diagnosis: diagnostic,
      })

      if (masquerPerimetrePartiel && impactFoyer.partialScope) continue

      const detailsPriorites: CandidatePriorityDetail[] = priorites.map((catId, idx) => {
        const evaluation = computeCategoryEvaluation(catId, prog.id, evaluationComparaison)
        const score =
          modeEvaluation === 'forme'
            ? evaluation.formalEvaluation.exactSum
            : evaluation.substanceEvaluation.exactSum
        return {
          categoryId: catId,
          rank: idx + 1,
          weight: POIDS_PRIORITES[idx]!,
          score,
        }
      })

      const scorePriorites = detailsPriorites.reduce((s, d) => s + d.weight * d.score, 0)
      const scoreSociete = scoresSociete ? scoresSociete[prog.id] : null
      const scoreGlobal = computeGlobalScore(
        impactFoyer.householdScore,
        scorePriorites,
        scoreSociete,
        alpha,
        gammaEffectif,
      )

      const impactsServicesPublics = evaluateCandidatePublicServiceImpacts(
        profil,
        prog.id,
        evaluationComparaison,
      )

      bruts.push({
        candidateId: prog.id,
        name: prog.name,
        lastName: prog.lastName,
        party: prog.party,
        colorVar: prog.colorVar,
        lightColor: prog.lightColor,
        darkColor: prog.darkColor,
        priorityScore: scorePriorites,
        householdScore: impactFoyer.householdScore,
        societyScore: scoreSociete,
        scoreGlobal,
        partialScope: impactFoyer.partialScope,
        householdImpact: impactFoyer,
        publicServiceImpacts: impactsServicesPublics,
        priorityDetails: detailsPriorites,
      })
    }

    return {
      ranking: rankWithTies(bruts),
      societyResponseCount: resSociete?.responseCount ?? 0,
      pillarCActive: pilierCActif,
    }
  }

  /**
   * Calcule le classement complet « Qui est mon candidat ? », la décomposition par pilier
   * et l'analyse de sensibilité (écart #1 vs #2, α ± 0,15, détecteur de scénario).
   */
  function computeMyCandidate(entree: MyCandidateInput): MyCandidateResult {
    const modeEvaluation: MyCandidateEvaluationMode = entree.evaluationMode ?? 'fond'
    const scenarioEffectif: ExecutionScenario =
      modeEvaluation === 'forme' ? FORMAL_QUALITY_SCENARIO : entree.scenario
    const horizon: ImpactHorizon = entree.horizon ?? DEFAULT_HORIZON
    const alpha = clamp(entree.alpha ?? DEFAULT_ALPHA, 0, 1)
    const masquerPerimetrePartiel = entree.hidePartialScope ?? false
    const programmes = entree.programs ?? CANDIDATES

    const hasActiveSociete = entree.societyResponses
      ? Object.values(entree.societyResponses).some((r) => isActiveResponse(r))
      : false
    const gammaDemande = hasActiveSociete ? clamp(entree.gamma ?? DEFAULT_GAMMA, 0, MAX_GAMMA) : 0
    const propositionsSociete =
      entree.societyProposals ??
      generateSocietyDraw(entree.societyDrawSeed ?? DEFAULT_DRAW_SEED).proposals
    const resSociete = entree.societyResponses
      ? computeSocietyChoiceScore(entree.societyResponses, propositionsSociete)
      : null

    const diagnostic = diagnoseHouseholdTax(entree.profile)

    const { ranking, societyResponseCount, pillarCActive } = computeRankingForScenario(
      programmes,
      entree.profile,
      diagnostic,
      entree.priorities,
      scenarioEffectif,
      modeEvaluation,
      horizon,
      alpha,
      gammaDemande,
      resSociete,
      masquerPerimetrePartiel,
    )
    const gamma = pillarCActive ? gammaDemande : 0

    const ecartTop2 =
      ranking.length >= 2 ? ranking[0]!.scoreGlobal - ranking[1]!.scoreGlobal : 0
    const niveauEcart: GapLevel =
      ecartTop2 < 3 ? 'tres-serre' : ecartTop2 < 6 ? 'serre' : 'avance-nette'

    const leaderPourAlpha = (a: number): CandidateId | null => {
      const clamped = clamp(a, 0, 1)
      const test = rankWithTies(
        ranking.map((l) => ({
          candidateId: l.candidateId,
          lastName: l.lastName,
          scoreGlobal: computeGlobalScore(l.householdScore, l.priorityScore, l.societyScore, clamped, gamma),
        })),
      )
      return test[0]?.candidateId ?? null
    }

    const leaderAlphaMoins = leaderPourAlpha(alpha - 0.15)
    const leaderAlphaPlus = leaderPourAlpha(alpha + 0.15)
    const leaderCourant = ranking[0]?.candidateId ?? null
    const stableAlpha = leaderAlphaMoins === leaderCourant && leaderAlphaPlus === leaderCourant

    const leadersParScenario: Record<ExecutionScenario, CandidateId | null> = {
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
        const clsSc = computeRankingForScenario(
          programmes,
          entree.profile,
          diagnostic,
          entree.priorities,
          sc,
          modeEvaluation,
          horizon,
          alpha,
          gamma,
          resSociete,
          masquerPerimetrePartiel,
        )
        leadersParScenario[sc] = clsSc.ranking[0]?.candidateId ?? null
      }
    }

    const { alerts, total } = collectSocietyAxisAlerts(entree.priorities)

    return {
      diagnosis: diagnostic,
      priorities: entree.priorities,
      scenario: scenarioEffectif,
      evaluationMode: modeEvaluation,
      horizon,
      alpha,
      gamma,
      pillarCActive: pillarCActive,
      societyResponseCount: societyResponseCount,
      ranking: ranking,
      sensitivity: {
        top2Gap: ecartTop2,
        gapLevel: niveauEcart,
        leaderAlphaMinus: leaderAlphaMoins,
        leaderAlphaPlus,
        stableAlpha,
        leadersByScenario: leadersParScenario,
      },
      societyAxisAlerts: alerts,
      totalSocietyChoiceAxes: total,
    }
  }



  /**
   * Ajuste le nombre d'enfants à charge d'un profil foyer (+1 ou -1) de façon pure et immuable.
   */
  function adjustProfileChildren(profil: HouseholdProfile, delta: -1 | 1): HouseholdProfile {
    const norm = normalizeHouseholdProfile(profil)
    if (delta === 1) {
      const nouveauNb = Math.min(8, norm.childCount + 1)
      const situationFamiliale =
        norm.familyStatus === 'celibataire' && norm.childCount === 0
          ? 'parent_isole'
          : norm.familyStatus
      return {
        ...norm,
        childCount: nouveauNb,
        familyStatus: situationFamiliale,
        hasChildUnder3: true,
        boxL: false,
      }
    }
    const nouveauNb = Math.max(0, norm.childCount - 1)
    const nbEnfants14Plus = Math.min(norm.children14PlusCount, nouveauNb)
    return {
      ...norm,
      childCount: nouveauNb,
      children14PlusCount: nbEnfants14Plus,
      hasChildUnder3: nouveauNb === 0 ? false : norm.hasChildUnder3,
      familyStatus:
        nouveauNb === 0 && norm.familyStatus === 'parent_isole'
          ? 'celibataire'
          : norm.familyStatus,
    }
  }

  /**
   * Ajuste le revenu net imposable de ±20 % (arrondi à 500 €, borné dans [0, 1 000 000]) de façon pure.
   */
  function adjustProfileIncome(
    profil: HouseholdProfile,
    direction: 'hausse' | 'baisse',
  ): HouseholdProfile {
    const norm = normalizeHouseholdProfile(profil)
    if (direction === 'hausse') {
      const revenuNetImposable =
        norm.taxableNetIncome <= 0
          ? 17_500
          : Math.min(1_000_000, Math.round((norm.taxableNetIncome * 1.2) / 500) * 500)
      return {
        ...norm,
        taxableNetIncome: revenuNetImposable,
      }
    }
    const revenuNetImposable = Math.max(
      0,
      Math.round((norm.taxableNetIncome * 0.8) / 500) * 500,
    )
    return {
      ...norm,
      taxableNetIncome: revenuNetImposable,
    }
  }

  /**
   * Active ou désactive une simulation réversible de passage à la retraite.
   * Préserve les éventuelles modifications sur le nombre d'enfants effectuées entre-temps.
   */
  function toggleRetirementTransition(
    profil: HouseholdProfile,
    snapshotActuel: PreRetirementSnapshot | null,
  ): { profile: HouseholdProfile; snapshot: PreRetirementSnapshot | null } {
    const norm = normalizeHouseholdProfile(profil)
    const taux = MICRO_MEASURE_PARAMS.indicativePensionReplacementRate

    if (snapshotActuel === null) {
      if (norm.employmentStatus === 'retraite') {
        return { profile: profil, snapshot: null }
      }
      const pensionEstimee = Math.round(norm.taxableNetIncome * taux)
      const snapshot: PreRetirementSnapshot = {
        employmentStatus: profil.employmentStatus ?? norm.employmentStatus,
        age: norm.age,
        incomeBefore: norm.taxableNetIncome,
        incomeAfter: pensionEstimee,
      }
      return {
        profile: {
          ...norm,
          employmentStatus: 'retraite',
          age: Math.max(norm.age, 65),
          taxableNetIncome: pensionEstimee,
        },
        snapshot,
      }
    }

    const revenuRestaure =
      norm.taxableNetIncome === snapshotActuel.incomeAfter
        ? snapshotActuel.incomeBefore
        : Math.min(
            1_000_000,
            Math.max(0, Math.round(norm.taxableNetIncome / taux / 500) * 500),
          )

    return {
      profile: {
        ...norm,
        employmentStatus: snapshotActuel.employmentStatus,
        age: snapshotActuel.age,
        taxableNetIncome: revenuRestaure,
      },
      snapshot: null,
    }
  }



  /**
   * Génère 3 projections de variantes de vie pures sans jamais muter le profil source.
   */
  function simulateLifeVariants(profil: HouseholdProfile): readonly LifeVariant[] {
    const norm = normalizeHouseholdProfile(profil)

    const plus1Enfant: HouseholdProfile = {
      ...norm,
      childCount: Math.min(8, norm.childCount + 1),
      hasChildUnder3: true,
      familyStatus:
        norm.familyStatus === 'celibataire' ? 'parent_isole' : norm.familyStatus,
      boxL: false,
    }

    const nouveauRevenu =
      norm.taxableNetIncome <= 0
        ? 17_500
        : Math.min(1_000_000, Math.round((norm.taxableNetIncome * 1.2) / 500) * 500)
    const plus20Revenu: HouseholdProfile = {
      ...norm,
      taxableNetIncome: nouveauRevenu,
    }

    const pensionEstimee = Math.round(
      norm.taxableNetIncome * MICRO_MEASURE_PARAMS.indicativePensionReplacementRate,
    )
    const passageRetraite: HouseholdProfile = {
      ...norm,
      employmentStatus: 'retraite',
      age: Math.max(norm.age, 65),
      taxableNetIncome: pensionEstimee,
    }

    return [
      {
        id: 'plus-1-enfant',
        label: '+1 enfant',
        description: 'Ajout d’un enfant de moins de 3 ans au foyer.',
        profile: plus1Enfant,
      },
      {
        id: 'plus-20-pct-revenu',
        label: '+20 % de revenu',
        description: 'Revenu net imposable relevé de 20 % (arrondi à 500 €).',
        profile: plus20Revenu,
      },
      {
        id: 'passage-retraite',
        label: 'Passage à la retraite',
        description: 'Statut retraité (65 ans min.) avec taux de remplacement indicatif de 72 %.',
        profile: passageRetraite,
      },
    ]
  }

  return {
    NB_PRIORITES,
    SOMME_RANGS_PRIORITES,
    POIDS_PRIORITES,
    DEFAULT_PRIORITY_ORDER,
    buildPriorityOrder: buildPriorityOrder,
    reorderPriorities: reorderPriorities,
    arePrioritiesComplete,
    computeMyCandidate: computeMyCandidate,
    adjustProfileChildren: adjustProfileChildren,
    adjustProfileIncome: adjustProfileIncome,
    toggleRetirementTransition: toggleRetirementTransition,
    simulateLifeVariants: simulateLifeVariants
  }
}

export type MyCandidateModule = ReturnType<typeof createMyCandidateModule>
