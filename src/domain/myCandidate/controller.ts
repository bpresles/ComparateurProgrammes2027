/**
 * Machine à états pure du parcours « Qui veut être mon président ? ».
 * Encapsule le profil foyer, les priorités, le tirage Pilier C, les réponses,
 * le brouillon persistable et les transitions d’étape (dont « Recommencer »).
 * Aucune dépendance React, DOM, stockage ou horloge : le hook React n’est qu’un adaptateur.
 */
import {
  DEFAULT_ALPHA,
  DEFAULT_GAMMA,
  type PreRetirementSnapshot,
} from './orchestration'
import { DEFAULT_HORIZON, type ImpactHorizon } from './householdImpact'
import { computeEffectiveStep, type MyCandidateStep } from './journey'
import {
  EMPTY_HOUSEHOLD_INPUT,
  isHouseholdInputPersistable,
  type HouseholdInput,
} from './householdProfile'
import type { HouseholdProfile } from './householdTax'
import type { ReferenceSampleProfile, LikertResponse } from './contracts'
import type { SeedsByDomain, SocietyChoiceResponses } from './societyChoices'
import { MY_CANDIDATE_DRAFT_VERSION, type PersistedMyCandidateState } from './draft'
import type { ProgramCategoryId } from '../programs/types'
import type { CandidateId } from '../shared/types'

export interface MyCandidateControllerState {
  readonly restored: boolean
  readonly step: MyCandidateStep
  readonly activeProfileId: string | null
  readonly householdInput: HouseholdInput
  readonly priorities: ProgramCategoryId[]
  readonly step2Confirmed: boolean
  readonly drawSeed: number
  readonly seedsByDomain: SeedsByDomain
  readonly drawInitialized: boolean
  readonly societyResponses: SocietyChoiceResponses
  readonly societyDomainIndex: number
  readonly horizon: ImpactHorizon
  readonly hidePartialScope: boolean
  readonly candidateDetailId: CandidateId | null
  readonly retirementSnapshot: PreRetirementSnapshot | null
  readonly resetKey: number
}

export interface MyCandidateDrawView {
  readonly proposals: readonly { readonly id: string }[]
  readonly byDomain: Readonly<Record<string, readonly { readonly id: string }[]>>
}

export interface MyCandidateDomainStepView {
  readonly proposals: readonly { readonly id: string }[]
}

export interface MyCandidateControllerDeps {
  readonly defaultDrawSeed: number
  readonly defaultPriorityOrder: readonly ProgramCategoryId[]
  readonly newSeed: () => number
  readonly arePrioritiesComplete: (priorities: readonly ProgramCategoryId[]) => boolean
  readonly buildProfile: (input: HouseholdInput) => HouseholdProfile | null
  readonly inputFromProfile: (profile: HouseholdProfile) => HouseholdInput
  readonly deriveDomainSeed: (seed: number, domain: ProgramCategoryId) => number
  readonly orderDomainSteps: (
    draw: MyCandidateDrawView,
    priorities: readonly ProgramCategoryId[],
  ) => readonly MyCandidateDomainStepView[]
  readonly isSituationExplored: (response: LikertResponse | undefined) => boolean
  readonly adjustProfileChildren: (profile: HouseholdProfile, delta: -1 | 1) => HouseholdProfile
  readonly adjustProfileIncome: (
    profile: HouseholdProfile,
    direction: 'hausse' | 'baisse',
  ) => HouseholdProfile
  readonly toggleRetirementTransition: (
    profile: HouseholdProfile,
    snapshot: PreRetirementSnapshot | null,
  ) => { profile: HouseholdProfile; snapshot: PreRetirementSnapshot | null }
  readonly generateDraw: (seed: number, seedsByDomain: SeedsByDomain) => MyCandidateDrawView
}

export type MyCandidateAction =
  | { type: 'restore'; draft: PersistedMyCandidateState }
  | { type: 'gotoStep'; target: MyCandidateStep; seed: number }
  | { type: 'confirmStep2'; seed: number }
  | { type: 'resetSocietyChoices' }
  | { type: 'setHouseholdInput'; input: HouseholdInput }
  | { type: 'setPriorities'; priorities: readonly ProgramCategoryId[] }
  | { type: 'answerSociety'; proposalId: string; response: LikertResponse }
  | { type: 'setSocietyDomainIndex'; index: number }
  | { type: 'goToIncompleteDomain' }
  | { type: 'applySampleProfile'; profile: ReferenceSampleProfile }
  | { type: 'adjustChildren'; delta: -1 | 1 }
  | { type: 'adjustIncome'; direction: 'hausse' | 'baisse' }
  | { type: 'toggleRetirement' }
  | { type: 'clearHousehold' }
  | { type: 'setHorizon'; horizon: ImpactHorizon }
  | { type: 'setHidePartialScope'; hide: boolean }
  | { type: 'setCandidateDetailId'; candidateId: CandidateId | null }
  | { type: 'setRetirementSnapshot'; snapshot: PreRetirementSnapshot | null }
  | { type: 'redrawDomain'; domain: ProgramCategoryId; seed: number }
  | { type: 'restart' }

export interface MyCandidateTransition {
  readonly state: MyCandidateControllerState
  /** Brouillon à écrire immédiatement (transitions d’étape seulement). */
  readonly draft?: PersistedMyCandidateState
}

export function createInitialMyCandidateState(
  deps: Pick<MyCandidateControllerDeps, 'defaultDrawSeed' | 'defaultPriorityOrder'>,
): MyCandidateControllerState {
  return {
    restored: false,
    step: 1,
    activeProfileId: null,
    householdInput: EMPTY_HOUSEHOLD_INPUT,
    priorities: [...deps.defaultPriorityOrder],
    step2Confirmed: false,
    drawSeed: deps.defaultDrawSeed,
    seedsByDomain: {},
    drawInitialized: false,
    societyResponses: {},
    societyDomainIndex: 0,
    horizon: DEFAULT_HORIZON,
    hidePartialScope: false,
    candidateDetailId: null,
    retirementSnapshot: null,
    resetKey: 0,
  }
}

function deriveValidity(state: MyCandidateControllerState, deps: MyCandidateControllerDeps) {
  const profile = deps.buildProfile(state.householdInput)
  const step1Valid = profile !== null
  const step2Valid = deps.arePrioritiesComplete(state.priorities)
  const step2Completed = step1Valid && step2Valid && state.step2Confirmed
  const draw = deps.generateDraw(state.drawSeed, state.seedsByDomain)
  const step3Valid = draw.proposals.every((proposal) =>
    deps.isSituationExplored(state.societyResponses[proposal.id]),
  )
  return { profile, step1Valid, step2Valid, step2Completed, step3Valid, draw }
}

function buildDraft(
  state: MyCandidateControllerState,
  step: MyCandidateStep,
  overrides: Partial<Pick<MyCandidateControllerState, 'step2Confirmed' | 'drawSeed' | 'seedsByDomain'>> = {},
): PersistedMyCandidateState {
  const drawSeed = overrides.drawSeed ?? state.drawSeed
  const seedsByDomain = overrides.seedsByDomain ?? state.seedsByDomain
  return {
    version: MY_CANDIDATE_DRAFT_VERSION,
    step,
    activeProfileId: state.activeProfileId,
    householdInput: state.householdInput,
    priorities: [...state.priorities],
    step2Confirmed: overrides.step2Confirmed ?? state.step2Confirmed,
    drawSeed,
    ...(Object.keys(seedsByDomain).length > 0 ? { seedsByDomain } : {}),
    societyResponses: state.societyResponses,
    horizon: state.horizon,
    hidePartialScope: state.hidePartialScope,
    preRetirementSnapshot: state.retirementSnapshot,
  }
}

function initializeDrawIfNeeded(
  state: MyCandidateControllerState,
  seed: number,
): MyCandidateControllerState {
  if (state.drawInitialized) return state
  return { ...state, drawInitialized: true, drawSeed: seed, seedsByDomain: {} }
}

export function myCandidateReducer(
  state: MyCandidateControllerState,
  action: MyCandidateAction,
  deps: MyCandidateControllerDeps,
): MyCandidateTransition {
  switch (action.type) {
    case 'restore':
      return {
        state: {
          ...state,
          restored: true,
          step: action.draft.step,
          activeProfileId: action.draft.activeProfileId,
          householdInput: action.draft.householdInput,
          priorities: [...action.draft.priorities],
          step2Confirmed: action.draft.step2Confirmed,
          drawSeed: action.draft.drawSeed,
          seedsByDomain: action.draft.seedsByDomain ?? {},
          drawInitialized: true,
          societyResponses: action.draft.societyResponses,
          horizon: action.draft.horizon,
          hidePartialScope: action.draft.hidePartialScope,
          retirementSnapshot: action.draft.preRetirementSnapshot,
        },
      }
    case 'gotoStep':
      return gotoStep(state, action.target, action.seed, deps)
    case 'confirmStep2':
      return confirmStep2(state, action.seed, deps)
    case 'resetSocietyChoices':
      return { state: { ...state, societyResponses: {}, societyDomainIndex: 0 } }
    case 'setHouseholdInput':
      return {
        state: {
          ...state,
          restored: true,
          activeProfileId: null,
          retirementSnapshot: null,
          householdInput: action.input,
        },
      }
    case 'setPriorities':
      return { state: { ...state, restored: true, priorities: [...action.priorities] } }
    case 'answerSociety':
      return {
        state: {
          ...state,
          restored: true,
          societyResponses: { ...state.societyResponses, [action.proposalId]: action.response },
        },
      }
    case 'setSocietyDomainIndex':
      return { state: { ...state, societyDomainIndex: action.index } }
    case 'goToIncompleteDomain': {
      const { draw } = deriveValidity(state, deps)
      const steps = deps.orderDomainSteps(draw, state.priorities)
      const idx = steps.findIndex((step) =>
        step.proposals.some(
          (proposal) => !deps.isSituationExplored(state.societyResponses[proposal.id]),
        ),
      )
      return { state: idx === -1 ? state : { ...state, societyDomainIndex: idx } }
    }
    case 'applySampleProfile':
      return { state: applySampleProfile(state, action.profile) }
    case 'adjustChildren': {
      const profile = deps.buildProfile(state.householdInput)
      if (!profile) return { state }
      return applyProfileVariant(state, deps.adjustProfileChildren(profile, action.delta), deps)
    }
    case 'adjustIncome': {
      const profile = deps.buildProfile(state.householdInput)
      if (!profile) return { state }
      return applyProfileVariant(
        state,
        deps.adjustProfileIncome(profile, action.direction),
        deps,
      )
    }
    case 'toggleRetirement': {
      const profile = deps.buildProfile(state.householdInput)
      if (!profile) return { state }
      const next = deps.toggleRetirementTransition(profile, state.retirementSnapshot)
      return applyProfileVariant(
        { ...state, retirementSnapshot: next.snapshot },
        next.profile,
        deps,
      )
    }
    case 'clearHousehold':
      return {
        state: {
          ...state,
          activeProfileId: null,
          retirementSnapshot: null,
          householdInput: EMPTY_HOUSEHOLD_INPUT,
          resetKey: state.resetKey + 1,
        },
      }
    case 'setHorizon':
      return { state: { ...state, horizon: action.horizon } }
    case 'setHidePartialScope':
      return { state: { ...state, hidePartialScope: action.hide } }
    case 'setCandidateDetailId':
      return { state: { ...state, candidateDetailId: action.candidateId } }
    case 'setRetirementSnapshot':
      return { state: { ...state, retirementSnapshot: action.snapshot } }
    case 'redrawDomain':
      return { state: redrawDomain(state, action.domain, action.seed, deps) }
    case 'restart':
      return {
        state: {
          ...createInitialMyCandidateState(deps),
          resetKey: state.resetKey + 1,
        },
      }
  }
}

function gotoStep(
  state: MyCandidateControllerState,
  target: MyCandidateStep,
  seed: number,
  deps: MyCandidateControllerDeps,
): MyCandidateTransition {
  const { step1Valid, step2Valid, step2Completed, step3Valid } = deriveValidity(state, deps)
  if (target === 2 && !step1Valid) return { state }
  if (target === 3 && !step2Completed) return { state }
  if (target === 4 && !(step2Completed && step3Valid)) return { state }

  const nextState = {
    ...(target === 3 ? initializeDrawIfNeeded(state, seed) : state),
    restored: true,
    step: target,
  }
  const shouldPersist = step2Valid && isHouseholdInputPersistable(nextState.householdInput)
  return {
    state: nextState,
    draft: shouldPersist ? buildDraft(nextState, target) : undefined,
  }
}

function confirmStep2(
  state: MyCandidateControllerState,
  seed: number,
  deps: MyCandidateControllerDeps,
): MyCandidateTransition {
  const { step1Valid, step2Valid } = deriveValidity(state, deps)
  if (!step1Valid || !step2Valid) return { state }

  const nextState: MyCandidateControllerState = {
    ...initializeDrawIfNeeded(state, seed),
    restored: true,
    step2Confirmed: true,
    step: 3,
  }
  return {
    state: nextState,
    draft: buildDraft(nextState, 3, { step2Confirmed: true }),
  }
}

function applySampleProfile(
  state: MyCandidateControllerState,
  profile: ReferenceSampleProfile,
): MyCandidateControllerState {
  return {
    ...state,
    restored: true,
    activeProfileId: profile.id,
    retirementSnapshot: null,
    householdInput: {
      taxableNetIncome: profile.taxableNetIncome,
      familyStatus: profile.familyStatus,
      childCount: profile.childCount,
      children14PlusCount: profile.children14PlusCount,
      hasChildUnder3: profile.hasChildUnder3,
      age: profile.age,
      employmentStatus: profile.employmentStatus,
      housing: profile.housing,
      highEnergySpending: profile.highEnergySpending,
    },
    priorities: [...profile.priorities],
    resetKey: state.resetKey + 1,
  }
}

function applyProfileVariant(
  state: MyCandidateControllerState,
  profile: HouseholdProfile,
  deps: MyCandidateControllerDeps,
): MyCandidateTransition {
  return {
    state: {
      ...state,
      activeProfileId: null,
      householdInput: deps.inputFromProfile(profile),
      resetKey: state.resetKey + 1,
    },
  }
}

function redrawDomain(
  state: MyCandidateControllerState,
  domain: ProgramCategoryId,
  seed: number,
  deps: MyCandidateControllerDeps,
): MyCandidateControllerState {
  const draw = deps.generateDraw(state.drawSeed, state.seedsByDomain)
  const previousIds = new Set((draw.byDomain[domain] ?? []).map((proposal) => proposal.id))
  const previousSeed = state.seedsByDomain[domain] ?? deps.deriveDomainSeed(state.drawSeed, domain)
  const nextSeed = seed === previousSeed ? ((seed + 1) >>> 0) || 1 : seed
  const filtered: SocietyChoiceResponses = {}
  for (const [id, response] of Object.entries(state.societyResponses)) {
    if (!previousIds.has(id) && response !== undefined) filtered[id] = response
  }
  return {
    ...state,
    restored: true,
    seedsByDomain: { ...state.seedsByDomain, [domain]: nextSeed },
    drawInitialized: true,
    societyResponses: filtered,
  }
}

/** Brouillon persistable dérivé de l’état courant (sans effet de bord). */
export function deriveDraft(
  state: MyCandidateControllerState,
  deps: MyCandidateControllerDeps,
): PersistedMyCandidateState | null {
  if (!state.restored) return null
  if (!deps.arePrioritiesComplete(state.priorities)) return null
  if (!Number.isInteger(state.drawSeed) || state.drawSeed < 1) return null
  if (!isHouseholdInputPersistable(state.householdInput)) return null
  const { profile, step3Valid } = deriveValidity(state, deps)
  const step = computeEffectiveStep({
    step: state.step,
    step1Valid: profile !== null,
    step2Completed:
      profile !== null &&
      deps.arePrioritiesComplete(state.priorities) &&
      state.step2Confirmed,
    step3Valid,
  })
  return buildDraft(state, step)
}

export { DEFAULT_ALPHA, DEFAULT_GAMMA }
