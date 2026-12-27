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
import type { HouseholdInput } from './householdProfile'

export const MY_CANDIDATE_STORAGE_KEY = 'comparateur2027:mon-candidat:v1'

export interface PersistedMyCandidateState {
  readonly version: 4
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
  version: 4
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
const VALID_FAMILY_STATUSES = new Set<FamilyStatus>([
  'celibataire',
  'couple',
  'parent_isole',
  'veuf',
])
const VALID_EMPLOYMENT_STATUSES = new Set<EmploymentStatus>([
  'salarie_prive',
  'fonctionnaire',
  'independant',
  'retraite',
  'etudiant_jeune',
  'sans_emploi',
])
const VALID_HOUSING = new Set<HouseholdHousing>([
  'non_precise',
  'locataire_prive',
  'locataire_hlm',
  'proprietaire',
])
const VALID_WEALTH = new Set<WealthExposure>([
  'standard',
  'patrimoine_sup_1_3m',
  'patrimoine_sup_100m',
  'succession_en_vue',
])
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

  if (revenuNetImposable !== null && !isBoundedFiniteNumber(revenuNetImposable, 0, 1_000_000)) {
    return null
  }
  if (
    situationFamiliale !== null &&
    (typeof situationFamiliale !== 'string' ||
      !VALID_FAMILY_STATUSES.has(situationFamiliale as FamilyStatus))
  ) {
    return null
  }
  if (nbEnfants !== null && !isBoundedInteger(nbEnfants, 0, 8)) return null
  if (age !== null && !isBoundedInteger(age, 18, 95)) return null
  if (
    statutPro !== undefined &&
    (typeof statutPro !== 'string' || !VALID_EMPLOYMENT_STATUSES.has(statutPro as EmploymentStatus))
  ) {
    return null
  }
  if (aEnfantMoins3Ans !== undefined && typeof aEnfantMoins3Ans !== 'boolean') return null
  if (nbEnfants14Plus !== undefined && !isBoundedInteger(nbEnfants14Plus, 0, 8)) return null
  if (caseL !== undefined && typeof caseL !== 'boolean') return null
  if (aEuTroisEnfantsOuPlus !== undefined && typeof aEuTroisEnfantsOuPlus !== 'boolean') return null
  if (
    logement !== undefined &&
    (typeof logement !== 'string' || !VALID_HOUSING.has(logement as HouseholdHousing))
  ) {
    return null
  }
  if (
    expositionPatrimoine !== undefined &&
    (typeof expositionPatrimoine !== 'string' ||
      !VALID_WEALTH.has(expositionPatrimoine as WealthExposure))
  ) {
    return null
  }
  if (forteDepenseEnergie !== undefined && typeof forteDepenseEnergie !== 'boolean') return null

  return {
    taxableNetIncome: revenuNetImposable as number | null,
    familyStatus: situationFamiliale as FamilyStatus | null,
    childCount: nbEnfants as number | null,
    age: age as number | null,
    ...(statutPro !== undefined ? { employmentStatus: statutPro as EmploymentStatus } : {}),
    ...(aEnfantMoins3Ans !== undefined ? { hasChildUnder3: aEnfantMoins3Ans } : {}),
    ...(nbEnfants14Plus !== undefined ? { children14PlusCount: nbEnfants14Plus } : {}),
    ...(caseL !== undefined ? { boxL: caseL } : {}),
    ...(aEuTroisEnfantsOuPlus !== undefined ? { hadThreeOrMoreChildren: aEuTroisEnfantsOuPlus } : {}),
    ...(logement !== undefined ? { housing: logement as HouseholdHousing } : {}),
    ...(expositionPatrimoine !== undefined
      ? { wealthExposure: expositionPatrimoine as WealthExposure }
      : {}),
    ...(forteDepenseEnergie !== undefined ? { highEnergySpending: forteDepenseEnergie } : {}),
  }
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
  if (
    statutPro !== undefined &&
    (typeof statutPro !== 'string' || !VALID_EMPLOYMENT_STATUSES.has(statutPro as EmploymentStatus))
  ) {
    return undefined
  }
  if (!isBoundedInteger(age, 18, 95)) return undefined
  if (!isBoundedFiniteNumber(revenuAvant, 0, 1_000_000)) return undefined
  if (!isBoundedFiniteNumber(revenuApres, 0, 1_000_000)) return undefined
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
    version: 4,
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
  if (parsed.version !== 4) return null
  if (typeof parsed.etape !== 'number' || !VALID_STEPS.has(parsed.etape)) return null
  if (parsed.profilActifId !== null && typeof parsed.profilActifId !== 'string') return null

  const householdInput = parseHouseholdInput(parsed.saisieFoyer)
  if (!householdInput) return null

  if (!Array.isArray(parsed.priorites)) return null
  const priorities = parsed.priorites as ProgramCategoryId[]
  if (!ctx.arePrioritiesComplete(priorities)) return null

  if (typeof parsed.etape2Confirmee !== 'boolean') return null

  if (!isBoundedInteger(parsed.graineTirage, 1, 0xffffffff)) return null
  const drawSeed = parsed.graineTirage
  const seedsByDomain = validateSeedsByDomain(parsed.grainesParDomaine, ctx.validDomains)
  if (!seedsByDomain) return null
  const validIds = ctx.proposalIdsForDraw(drawSeed, seedsByDomain)

  const societyResponses = validateSocietyResponses(
    parsed.reponsesSociete,
    validIds,
    ctx.validLikert,
  )
  if (!societyResponses) return null

  if (typeof parsed.horizon !== 'number' || !VALID_HORIZONS.has(parsed.horizon)) return null
  if (typeof parsed.masquerPerimetrePartiel !== 'boolean') return null

  const preRetirementSnapshot = parseRetirementSnapshot(parsed.snapshotAvantRetraite)
  if (preRetirementSnapshot === undefined) return null

  return {
    version: 4,
    step: parsed.etape as MyCandidateStep,
    activeProfileId: parsed.profilActifId,
    householdInput,
    priorities: [...priorities],
    step2Confirmed: parsed.etape2Confirmee,
    drawSeed,
    ...(Object.keys(seedsByDomain).length > 0 ? { seedsByDomain } : {}),
    societyResponses,
    horizon: parsed.horizon as ImpactHorizon,
    hidePartialScope: parsed.masquerPerimetrePartiel,
    preRetirementSnapshot,
  }
}
