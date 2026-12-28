import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'
import {
  createInitialMyCandidateState,
  myCandidateReducer,
  type MyCandidateAction,
  type MyCandidateControllerDeps,
  type MyCandidateControllerState,
} from './controller'
import { MY_CANDIDATE_DRAFT_VERSION, type PersistedMyCandidateState } from './draft'
import {
  buildHouseholdProfile as buildProfile,
  inputFromProfile,
  type HouseholdInput,
} from './householdProfile'
import type { ReferenceSampleProfile } from './contracts'

const modules = createTestModules()
const {
  DEFAULT_PRIORITY_ORDER,
  arePrioritiesComplete,
  adjustProfileChildren,
  adjustProfileIncome,
  toggleRetirementTransition,
} = modules.myCandidate
const { generateSocietyDraw, orderDomainSteps, isSituationExplored, deriveDomainSeed } =
  modules.societyChoices

const DEFAULT_SEED = modules.proposals.getSocietyChoicesConfig().defaultDrawSeed
const PRIORITIES = [...DEFAULT_PRIORITY_ORDER]

const deps: MyCandidateControllerDeps = {
  defaultDrawSeed: DEFAULT_SEED,
  defaultPriorityOrder: PRIORITIES,
  newSeed: () => 99,
  arePrioritiesComplete,
  buildProfile,
  inputFromProfile,
  deriveDomainSeed,
  orderDomainSteps: (draw, priorities) => orderDomainSteps(draw as never, priorities),
  isSituationExplored,
  adjustProfileChildren,
  adjustProfileIncome,
  toggleRetirementTransition,
  generateDraw: (seed, seeds) => generateSocietyDraw(seed, seeds),
}

const sample: ReferenceSampleProfile = modules.taxation.listSampleProfiles()[0]!

function completeHousehold(): HouseholdInput {
  return {
    taxableNetIncome: 42_000,
    familyStatus: 'couple',
    childCount: 2,
    age: 41,
  }
}

function validState(overrides: Partial<MyCandidateControllerState> = {}): MyCandidateControllerState {
  return {
    ...createInitialMyCandidateState(deps),
    householdInput: completeHousehold(),
    ...overrides,
  }
}

function draft(overrides: Partial<PersistedMyCandidateState> = {}): PersistedMyCandidateState {
  return {
    version: MY_CANDIDATE_DRAFT_VERSION,
    step: 2,
    activeProfileId: 'p1',
    householdInput: completeHousehold(),
    priorities: PRIORITIES,
    step2Confirmed: false,
    drawSeed: DEFAULT_SEED,
    societyResponses: {},
    horizon: 2032,
    hidePartialScope: false,
    preRetirementSnapshot: null,
    ...overrides,
  }
}

function reduce(state: MyCandidateControllerState, action: MyCandidateAction) {
  return myCandidateReducer(state, action, deps)
}

describe('myCandidateReducer — restauration', () => {
  it('restaure intégralement un brouillon et arme le tirage', () => {
    const next = reduce(createInitialMyCandidateState(deps), {
      type: 'restore',
      draft: draft({ step: 3, step2Confirmed: true, seedsByDomain: { sante: 5 } }),
    })
    expect(next.state.restored).toBe(true)
    expect(next.state.step).toBe(3)
    expect(next.state.activeProfileId).toBe('p1')
    expect(next.state.step2Confirmed).toBe(true)
    expect(next.state.seedsByDomain).toEqual({ sante: 5 })
    expect(next.state.drawInitialized).toBe(true)
    expect(next.draft).toBeUndefined()
  })
})

describe('myCandidateReducer — transitions d’étape', () => {
  it.each([
    ['étape 1 incomplète → 2 refusée', { householdInput: { ...completeHousehold(), age: null } }, 2, false],
    ['étape 1 complète → 2 acceptée', {}, 2, true],
  ] as const)('%s', (_, overrides, target, accepted) => {
    const state = validState(overrides as Partial<MyCandidateControllerState>)
    const next = reduce(state, { type: 'gotoStep', target, seed: 5 })
    expect(next.state.step).toBe(accepted ? target : 1)
  })

  it('refuse l’étape 3 sans étape 2 confirmée et l’accepte avec', () => {
    const step2Complete = validState({ step: 2, step2Confirmed: true })
    expect(reduce(step2Complete, { type: 'gotoStep', target: 3, seed: 5 }).state.step).toBe(3)
    expect(reduce(validState({ step: 2 }), { type: 'gotoStep', target: 3, seed: 5 }).state.step).toBe(2)
  })

  it('initialise le tirage uniquement lors du premier passage à l’étape 3', () => {
    const first = reduce(validState({ step: 2, step2Confirmed: true }), {
      type: 'gotoStep',
      target: 3,
      seed: 5,
    })
    expect(first.state.drawInitialized).toBe(true)
    expect(first.state.drawSeed).toBe(5)
    const second = reduce(first.state, { type: 'gotoStep', target: 3, seed: 77 })
    expect(second.state.drawSeed).toBe(5)
  })

  it('persiste immédiatement le brouillon lors d’un passage d’étape avec foyer persistable et priorités valides', () => {
    const next = reduce(validState({ step: 2, step2Confirmed: true }), {
      type: 'gotoStep',
      target: 3,
      seed: 5,
    })
    expect(next.draft).toBeDefined()
    expect(next.draft!.step).toBe(3)
    expect(next.draft!.drawSeed).toBe(5)
  })

  it('ne persiste pas quand le foyer comporte une valeur hors bornes', () => {
    const next = reduce(validState({ step: 1, householdInput: { ...completeHousehold(), age: 200 } }), {
      type: 'gotoStep',
      target: 1,
      seed: 5,
    })
    expect(next.draft).toBeUndefined()
  })
})

describe('myCandidateReducer — confirmer Étape 2', () => {
  it('confirme et passe à l’étape 3 sur foyer + priorités valides', () => {
    const next = reduce(validState({ step: 2 }), { type: 'confirmStep2', seed: 5 })
    expect(next.state.step).toBe(3)
    expect(next.state.step2Confirmed).toBe(true)
    expect(next.draft?.step).toBe(3)
    expect(next.draft?.step2Confirmed).toBe(true)
  })

  it('refuse sans foyer complet ou priorités complètes', () => {
    const noHousehold = validState({ step: 2, householdInput: { ...completeHousehold(), age: null } })
    expect(reduce(noHousehold, { type: 'confirmStep2', seed: 5 }).state.step).toBe(2)
    const partialPriorities = validState({ step: 2, priorities: PRIORITIES.slice(0, 2) })
    expect(reduce(partialPriorities, { type: 'confirmStep2', seed: 5 }).state.step).toBe(2)
  })
})

describe('myCandidateReducer — actions de saisie', () => {
  it('modifier le foyer active la restauration et efface profil/snapshot', () => {
    const next = reduce(
      validState({ activeProfileId: 'p1', retirementSnapshot: { age: 60, incomeBefore: 1, incomeAfter: 2 } }),
      { type: 'setHouseholdInput', input: completeHousehold() },
    )
    expect(next.state.restored).toBe(true)
    expect(next.state.activeProfileId).toBeNull()
    expect(next.state.retirementSnapshot).toBeNull()
  })

  it('profil type remplace foyer, priorités et incrémente resetKey', () => {
    const next = reduce(validState(), { type: 'applySampleProfile', profile: sample })
    expect(next.state.activeProfileId).toBe(sample.id)
    expect(next.state.priorities).toEqual([...sample.priorities])
    expect(next.state.resetKey).toBe(1)
  })

  it('réponse société enregistre la réponse sans toucher au reste', () => {
    const next = reduce(validState(), { type: 'answerSociety', proposalId: 'p-1', response: 'plutot_d_accord' })
    expect(next.state.societyResponses).toEqual({ 'p-1': 'plutot_d_accord' })
  })

  it('redrawDomain exclut les réponses des anciennes propositions du domaine', () => {
    const state = validState({ societyResponses: { garde: 'plutot_d_accord' } })
    const next = reduce(state, { type: 'redrawDomain', domain: 'sante', seed: 4 })
    expect(next.state.seedsByDomain.sante).toBe(4)
    expect(next.state.drawInitialized).toBe(true)
    expect(next.state.societyResponses).toEqual({ garde: 'plutot_d_accord' })
  })
})

describe('myCandidateReducer — Recommencer', () => {
  it('réinitialise tout sauf resetKey qui s’incrémente', () => {
    const dirty = validState({
      step: 4,
      step2Confirmed: true,
      activeProfileId: 'p1',
      societyResponses: { x: 'plutot_d_accord' },
      horizon: 2035,
      hidePartialScope: true,
      candidateDetailId: 'lepen',
      resetKey: 3,
    })
    const next = reduce(dirty, { type: 'restart' })
    expect(next.state.step).toBe(1)
    expect(next.state.restored).toBe(false)
    expect(next.state.step2Confirmed).toBe(false)
    expect(next.state.activeProfileId).toBeNull()
    expect(next.state.societyResponses).toEqual({})
    expect(next.state.horizon).toBe(2032)
    expect(next.state.hidePartialScope).toBe(false)
    expect(next.state.candidateDetailId).toBeNull()
    expect(next.state.resetKey).toBe(4)
    expect(next.state.priorities).toEqual([...PRIORITIES])
  })
})
