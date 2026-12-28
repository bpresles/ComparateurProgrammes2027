/** Pure schema, validation and v4 wire-format mapper for the local "My Candidate" draft. */
import type { ProgramCategoryId } from '../programs/types'
import type { SeedsByDomain, SocietyChoiceResponses } from './societyChoices'
import type { LikertResponse } from './contracts'
import type {
  WealthExposure,
  HouseholdHousing,
  FamilyStatus,
  EmploymentStatus,
} from './householdTax'
import type { ImpactHorizon } from './householdImpact'
import type { PreRetirementSnapshot } from './orchestration'
import type { MyCandidateStep } from './journey'
import {
  HOUSEHOLD_LIMITS,
  isEmploymentStatus,
  isFamilyStatus,
  isHouseholdHousing,
  isWealthExposure,
  validateHouseholdInput,
  type HouseholdInput,
} from './householdProfile'

export const MY_CANDIDATE_STORAGE_KEY = 'comparateur2027:mon-candidat:v1'

/** Version courante du format wire localStorage (inchangée pour préserver les brouillons v4). */
export const MY_CANDIDATE_DRAFT_VERSION = 4 as const

export interface PersistedMyCandidateState {
  readonly version: typeof MY_CANDIDATE_DRAFT_VERSION
  readonly step: MyCandidateStep
  readonly activeProfileId: string | null
  readonly householdInput: HouseholdInput
  readonly priorities: readonly ProgramCategoryId[]
  readonly step2Confirmed: boolean
  readonly drawSeed: number
  readonly seedsByDomain?: SeedsByDomain
  readonly societyResponses: SocietyChoiceResponses
  readonly horizon: ImpactHorizon
  readonly hidePartialScope: boolean
  readonly preRetirementSnapshot: PreRetirementSnapshot | null
}

/** On-disk v4 localStorage wire shape (preserved verbatim for backward compatibility). */
interface WireHouseholdInput {
  revenuNetImposable: number | null
  situationFamiliale: FamilyStatus | null
  nbEnfants: number | null
  age: number | null
  statutPro?: EmploymentStatus
  aEnfantMoins3Ans?: boolean
  nbEnfants14Plus?: number
  caseL?: boolean
  aEuTroisEnfantsOuPlus?: boolean
  logement?: HouseholdHousing
  expositionPatrimoine?: WealthExposure
  forteDepenseEnergie?: boolean
}

interface WirePreRetirementSnapshot {
  statutPro?: EmploymentStatus
  age: number
  revenuAvant: number
  revenuApres: number
}

interface WirePersistedMyCandidateState {
  version: typeof MY_CANDIDATE_DRAFT_VERSION
  etape: MyCandidateStep
  profilActifId: string | null
  saisieFoyer: WireHouseholdInput
  priorites: ProgramCategoryId[]
  etape2Confirmee: boolean
  graineTirage: number
  grainesParDomaine?: SeedsByDomain
  reponsesSociete: SocietyChoiceResponses
  horizon: ImpactHorizon
  masquerPerimetrePartiel: boolean
  snapshotAvantRetraite: WirePreRetirementSnapshot | null
}

const VALID_STEPS = new Set<number>([1, 2, 3, 4])
const VALID_HORIZONS = new Set<number>([2028, 2032, 2035])

function isPlainObject(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
}

function isBoundedFiniteNumber(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= min && val <= max
}

function isBoundedInteger(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max
}

function isNumberOrNull(value: unknown): value is number | null {
  return value === null || typeof value === 'number'
}

function parseHouseholdInput(raw: unknown): HouseholdInput | null {
  if (!isPlainObject(raw)) return null

  const {
    revenuNetImposable,
    situationFamiliale,
    nbEnfants,
    age,
    statutPro,
    aEnfantMoins3Ans,
    nbEnfants14Plus,
    caseL,
    aEuTroisEnfantsOuPlus,
    logement,
    expositionPatrimoine,
    forteDepenseEnergie,
  } = raw

  // Les 4 champs obligatoires doivent être présents (null autorisé pour un brouillon partiel).
  if (!isNumberOrNull(revenuNetImposable)) return null
  if (!(situationFamiliale === null || isFamilyStatus(situationFamiliale))) return null
  if (!isNumberOrNull(nbEnfants)) return null
  if (!isNumberOrNull(age)) return null
  if (statutPro !== undefined && !isEmploymentStatus(statutPro)) return null
  if (aEnfantMoins3Ans !== undefined && typeof aEnfantMoins3Ans !== 'boolean') return null
  if (nbEnfants14Plus !== undefined && typeof nbEnfants14Plus !== 'number') return null
  if (caseL !== undefined && typeof caseL !== 'boolean') return null
  if (aEuTroisEnfantsOuPlus !== undefined && typeof aEuTroisEnfantsOuPlus !== 'boolean') return null
  if (logement !== undefined && !isHouseholdHousing(logement)) return null
  if (expositionPatrimoine !== undefined && !isWealthExposure(expositionPatrimoine)) return null
  if (forteDepenseEnergie !== undefined && typeof forteDepenseEnergie !== 'boolean') return null

  const saisie: HouseholdInput = {
    taxableNetIncome: revenuNetImposable,
    familyStatus: situationFamiliale,
    childCount: nbEnfants,
    age,
    ...(statutPro !== undefined ? { employmentStatus: statutPro } : {}),
    ...(aEnfantMoins3Ans !== undefined ? { hasChildUnder3: aEnfantMoins3Ans } : {}),
    ...(nbEnfants14Plus !== undefined ? { children14PlusCount: nbEnfants14Plus } : {}),
    ...(caseL !== undefined ? { boxL: caseL } : {}),
    ...(aEuTroisEnfantsOuPlus !== undefined
      ? { hadThreeOrMoreChildren: aEuTroisEnfantsOuPlus }
      : {}),
    ...(logement !== undefined ? { housing: logement } : {}),
    ...(expositionPatrimoine !== undefined ? { wealthExposure: expositionPatrimoine } : {}),
    ...(forteDepenseEnergie !== undefined ? { highEnergySpending: forteDepenseEnergie } : {}),
  }

  // Réutilise la validation canonique : seuls les champs encore manquants sont tolérés.
  const validation = validateHouseholdInput(saisie)
  if (!validation.ok && validation.errors.some((error) => error.code !== 'missing')) {
    return null
  }
  return saisie
}

function validateSeedsByDomain(
  raw: unknown,
  validDomains: ReadonlySet<string>,
): SeedsByDomain | null {
  if (raw === undefined) return {}
  if (!isPlainObject(raw)) return null
  const clean: SeedsByDomain = {}
  for (const [k, v] of Object.entries(raw)) {
    if (!validDomains.has(k)) return null
    if (!isBoundedInteger(v, 1, 0xffffffff)) return null
    clean[k as ProgramCategoryId] = v
  }
  return clean
}

function validateSocietyResponses(
  raw: unknown,
  validIds: ReadonlySet<string>,
  validLikert: ReadonlySet<LikertResponse>,
): SocietyChoiceResponses | null {
  if (!isPlainObject(raw)) return null
  const clean: SocietyChoiceResponses = {}
  for (const [k, v] of Object.entries(raw)) {
    if (!validIds.has(k)) return null
    if (typeof v !== 'string' || !validLikert.has(v as LikertResponse)) return null
    clean[k] = v as LikertResponse
  }
  return clean
}

function parseRetirementSnapshot(raw: unknown): PreRetirementSnapshot | null | undefined {
  if (raw === null) return null
  if (!isPlainObject(raw)) return undefined
  const { statutPro, age, revenuAvant, revenuApres } = raw
  if (statutPro !== undefined && !isEmploymentStatus(statutPro)) {
    return undefined
  }
  if (
    !isBoundedInteger(age, HOUSEHOLD_LIMITS.age.min, HOUSEHOLD_LIMITS.age.max)
  ) {
    return undefined
  }
  if (
    !isBoundedFiniteNumber(
      revenuAvant,
      HOUSEHOLD_LIMITS.taxableNetIncome.min,
      HOUSEHOLD_LIMITS.taxableNetIncome.max,
    )
  ) {
    return undefined
  }
  if (
    !isBoundedFiniteNumber(
      revenuApres,
      HOUSEHOLD_LIMITS.taxableNetIncome.min,
      HOUSEHOLD_LIMITS.taxableNetIncome.max,
    )
  ) {
    return undefined
  }
  return {
    ...(statutPro !== undefined ? { employmentStatus: statutPro as EmploymentStatus } : {}),
    age,
    incomeBefore: revenuAvant,
    incomeAfter: revenuApres,
  }
}

export interface DraftValidationContext {
  readonly validDomains: ReadonlySet<string>
  readonly validLikert: ReadonlySet<LikertResponse>
  readonly arePrioritiesComplete: (priorities: readonly ProgramCategoryId[]) => boolean
  readonly proposalIdsForDraw: (
    drawSeed: number,
    seedsByDomain: SeedsByDomain,
  ) => ReadonlySet<string>
}

export function serializeMyCandidateDraft(state: PersistedMyCandidateState): string {
  const inp = state.householdInput
  const saisieFoyer: WireHouseholdInput = {
    revenuNetImposable: inp.taxableNetIncome,
    situationFamiliale: inp.familyStatus,
    nbEnfants: inp.childCount,
    age: inp.age,
    ...(inp.employmentStatus !== undefined ? { statutPro: inp.employmentStatus } : {}),
    ...(inp.hasChildUnder3 !== undefined ? { aEnfantMoins3Ans: inp.hasChildUnder3 } : {}),
    ...(inp.children14PlusCount !== undefined ? { nbEnfants14Plus: inp.children14PlusCount } : {}),
    ...(inp.boxL !== undefined ? { caseL: inp.boxL } : {}),
    ...(inp.hadThreeOrMoreChildren !== undefined
      ? { aEuTroisEnfantsOuPlus: inp.hadThreeOrMoreChildren }
      : {}),
    ...(inp.housing !== undefined ? { logement: inp.housing } : {}),
    ...(inp.wealthExposure !== undefined ? { expositionPatrimoine: inp.wealthExposure } : {}),
    ...(inp.highEnergySpending !== undefined ? { forteDepenseEnergie: inp.highEnergySpending } : {}),
  }

  const snap = state.preRetirementSnapshot
  const snapshotAvantRetraite: WirePreRetirementSnapshot | null = snap
    ? {
        ...(snap.employmentStatus !== undefined ? { statutPro: snap.employmentStatus } : {}),
        age: snap.age,
        revenuAvant: snap.incomeBefore,
        revenuApres: snap.incomeAfter,
      }
    : null

  const wire: WirePersistedMyCandidateState = {
    version: MY_CANDIDATE_DRAFT_VERSION,
    etape: state.step,
    profilActifId: state.activeProfileId,
    saisieFoyer,
    priorites: [...state.priorities],
    etape2Confirmee: state.step2Confirmed,
    graineTirage: state.drawSeed,
    ...(state.seedsByDomain && Object.keys(state.seedsByDomain).length > 0
      ? { grainesParDomaine: state.seedsByDomain }
      : {}),
    reponsesSociete: state.societyResponses,
    horizon: state.horizon,
    masquerPerimetrePartiel: state.hidePartialScope,
    snapshotAvantRetraite,
  }

  return JSON.stringify(wire)
}

/**
 * Migration explicite du format wire localStorage.
 * - v4 : format courant, conservé tel quel (aucune perte d’un brouillon valide).
 * - versions antérieures/inconnues ou JSON corrompu : rejet déterministe (`null`),
 *   le snapshot brut reste en place jusqu’à ce que l’utilisateur déclenche une
 *   nouvelle sauvegarde (aucun effacement silencieux côté stockage).
 * Les anciens brouillons v4 devenus incohérents avec les invariants du foyer sont
 * également rejetés de façon déterministe plutôt que réinterprétés silencieusement.
 */
function migrateWireDraft(parsed: Record<string, unknown>): Record<string, unknown> | null {
  switch (parsed.version) {
    case MY_CANDIDATE_DRAFT_VERSION:
      return parsed
    default:
      return null
  }
}

export function parseMyCandidateDraft(
  raw: string | null,
  ctx: DraftValidationContext,
): PersistedMyCandidateState | null {
  if (!raw) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return null
  }
  if (!isPlainObject(parsed)) return null
  const wire = migrateWireDraft(parsed)
  if (!wire) return null
  if (typeof wire.etape !== 'number' || !VALID_STEPS.has(wire.etape)) return null
  if (wire.profilActifId !== null && typeof wire.profilActifId !== 'string') return null

  const householdInput = parseHouseholdInput(wire.saisieFoyer)
  if (!householdInput) return null

  if (!Array.isArray(wire.priorites)) return null
  const priorities = wire.priorites as ProgramCategoryId[]
  if (!ctx.arePrioritiesComplete(priorities)) return null

  if (typeof wire.etape2Confirmee !== 'boolean') return null

  if (!isBoundedInteger(wire.graineTirage, 1, 0xffffffff)) return null
  const drawSeed = wire.graineTirage
  const seedsByDomain = validateSeedsByDomain(wire.grainesParDomaine, ctx.validDomains)
  if (!seedsByDomain) return null
  const validIds = ctx.proposalIdsForDraw(drawSeed, seedsByDomain)

  const societyResponses = validateSocietyResponses(
    wire.reponsesSociete,
    validIds,
    ctx.validLikert,
  )
  if (!societyResponses) return null

  if (typeof wire.horizon !== 'number' || !VALID_HORIZONS.has(wire.horizon)) return null
  if (typeof wire.masquerPerimetrePartiel !== 'boolean') return null

  const preRetirementSnapshot = parseRetirementSnapshot(wire.snapshotAvantRetraite)
  if (preRetirementSnapshot === undefined) return null

  return {
    version: MY_CANDIDATE_DRAFT_VERSION,
    step: wire.etape as MyCandidateStep,
    activeProfileId: wire.profilActifId,
    householdInput,
    priorities: [...priorities],
    step2Confirmed: wire.etape2Confirmee,
    drawSeed,
    ...(Object.keys(seedsByDomain).length > 0 ? { seedsByDomain } : {}),
    societyResponses,
    horizon: wire.horizon as ImpactHorizon,
    hidePartialScope: wire.masquerPerimetrePartiel,
    preRetirementSnapshot,
  }
}
