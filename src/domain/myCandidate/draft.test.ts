import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'
import {
  MY_CANDIDATE_DRAFT_VERSION,
  serializeMyCandidateDraft,
  parseMyCandidateDraft,
  type DraftValidationContext,
  type PersistedMyCandidateState,
} from './draft'
import type { MyCandidateStep } from './journey'
import type { HouseholdInput } from './householdProfile'

const _t = createTestModules()
const DEFAULT_DRAW_SEED = _t.proposals.getSocietyChoicesConfig().defaultDrawSeed
const { generateSocietyDraw } = _t.societyChoices
const { DEFAULT_PRIORITY_ORDER, arePrioritiesComplete } = _t.myCandidate
const domains = _t.programs.listCategories().map((c) => c.id)

const ctx: DraftValidationContext = {
  validDomains: new Set<string>(domains),
  validLikert: new Set(_t.proposals.getSocietyChoicesConfig().likertOptions.map((o) => o.id)),
  arePrioritiesComplete,
  proposalIdsForDraw: (seed, seedsByDomain) =>
    new Set(generateSocietyDraw(seed, seedsByDomain).proposals.map((p) => p.id)),
}

const draw = generateSocietyDraw(DEFAULT_DRAW_SEED)
const firstProposalId = draw.proposals[0]!.id

function fullHouseholdInput(overrides: Partial<HouseholdInput> = {}): HouseholdInput {
  return {
    taxableNetIncome: 42_000,
    familyStatus: 'couple',
    childCount: 2,
    age: 41,
    employmentStatus: 'salarie_prive',
    hasChildUnder3: false,
    children14PlusCount: 0,
    housing: 'proprietaire',
    wealthExposure: 'standard',
    highEnergySpending: false,
    ...overrides,
  }
}

function stateForStep(step: MyCandidateStep): PersistedMyCandidateState {
  return {
    version: MY_CANDIDATE_DRAFT_VERSION,
    step,
    activeProfileId: step >= 3 ? 'famille-classe-moyenne' : null,
    householdInput: fullHouseholdInput(),
    priorities: [...DEFAULT_PRIORITY_ORDER],
    step2Confirmed: step >= 3,
    drawSeed: DEFAULT_DRAW_SEED,
    societyResponses: step >= 3 ? { [firstProposalId]: 'plutot_d_accord' } : {},
    horizon: 2032,
    hidePartialScope: false,
    preRetirementSnapshot: null,
  }
}

function parseWire(overrides: Record<string, unknown>): PersistedMyCandidateState | null {
  const base = JSON.parse(serializeMyCandidateDraft(stateForStep(4))) as Record<string, unknown>
  return parseMyCandidateDraft(JSON.stringify({ ...base, ...overrides }), ctx)
}

function householdWire(overrides: Record<string, unknown>): Record<string, unknown> {
  const base = JSON.parse(serializeMyCandidateDraft(stateForStep(4))) as {
    saisieFoyer: Record<string, unknown>
  }
  return { ...base.saisieFoyer, ...overrides }
}

describe('brouillon Mon candidat — format v4 et validation canonique', () => {
  it('sérialise et restaure le step réellement persisté pour chacune des étapes 1 à 4', () => {
    for (const step of [1, 2, 3, 4] as const) {
      const state = stateForStep(step)
      const parsed = parseMyCandidateDraft(serializeMyCandidateDraft(state), ctx)
      expect(parsed).toEqual(state)
      expect(parsed!.step).toBe(step)
    }
  })

  it('restaure les priorités et les réponses société aux étapes 3 et 4', () => {
    const state: PersistedMyCandidateState = {
      ...stateForStep(3),
      priorities: [...DEFAULT_PRIORITY_ORDER].reverse(),
      societyResponses: {
        [firstProposalId]: 'totalement_d_accord',
        [draw.proposals[1]!.id]: 'pas_d_avis',
      },
    }
    const parsed = parseMyCandidateDraft(serializeMyCandidateDraft(state), ctx)
    expect(parsed).not.toBeNull()
    expect(parsed!.priorities).toEqual(state.priorities)
    expect(parsed!.societyResponses).toEqual(state.societyResponses)
  })

  it('accepte un brouillon partiel à l’étape 1 (champs obligatoires encore null)', () => {
    const state: PersistedMyCandidateState = {
      ...stateForStep(1),
      householdInput: {
        taxableNetIncome: null,
        familyStatus: 'celibataire',
        childCount: null,
        age: null,
      },
    }
    const parsed = parseMyCandidateDraft(serializeMyCandidateDraft(state), ctx)
    expect(parsed).toEqual(state)
  })

  it('accepte les cas limites valides : zéro enfant, enfants 14+, valeurs maximales', () => {
    const zeroEnfant = parseWire({
      saisieFoyer: householdWire({ nbEnfants: 0, nbEnfants14Plus: 0, aEnfantMoins3Ans: false }),
    })
    expect(zeroEnfant).not.toBeNull()

    const enfants14Plus = parseWire({
      saisieFoyer: householdWire({ nbEnfants: 2, nbEnfants14Plus: 2 }),
    })
    expect(enfants14Plus).not.toBeNull()
    expect(enfants14Plus!.householdInput.children14PlusCount).toBe(2)

    const max = parseWire({
      saisieFoyer: householdWire({
        revenuNetImposable: 1_000_000,
        age: 95,
        nbEnfants: 8,
        nbEnfants14Plus: 8,
        aEnfantMoins3Ans: true,
        caseL: false,
      }),
    })
    expect(max).not.toBeNull()
    expect(max!.householdInput.childCount).toBe(8)
  })

  it('accepte parent_isole avec enfant et rejette les incohérences du foyer', () => {
    const parentIsoleValide = parseWire({
      saisieFoyer: householdWire({
        situationFamiliale: 'parent_isole',
        nbEnfants: 1,
        nbEnfants14Plus: 0,
      }),
    })
    expect(parentIsoleValide).not.toBeNull()

    expect(
      parseWire({
        saisieFoyer: householdWire({ situationFamiliale: 'parent_isole', nbEnfants: 0 }),
      }),
    ).toBeNull()

    expect(
      parseWire({
        saisieFoyer: householdWire({ nbEnfants: 1, nbEnfants14Plus: 2 }),
      }),
    ).toBeNull()

    expect(
      parseWire({
        saisieFoyer: householdWire({ nbEnfants: 0, aEnfantMoins3Ans: true }),
      }),
    ).toBeNull()

    expect(
      parseWire({
        saisieFoyer: householdWire({
          situationFamiliale: 'couple',
          nbEnfants: 0,
          caseL: true,
        }),
      }),
    ).toBeNull()
  })

  it('rejette de façon déterministe JSON corrompu, versions antérieures/inconnues et champs invalides', () => {
    expect(parseMyCandidateDraft(null, ctx)).toBeNull()
    expect(parseMyCandidateDraft('{json-invalide', ctx)).toBeNull()
    expect(parseMyCandidateDraft('[]', ctx)).toBeNull()

    const base = JSON.parse(serializeMyCandidateDraft(stateForStep(4))) as Record<string, unknown>
    expect(base.version).toBe(MY_CANDIDATE_DRAFT_VERSION)
    for (const version of [1, 2, 3, 5, '4']) {
      expect(parseMyCandidateDraft(JSON.stringify({ ...base, version }), ctx)).toBeNull()
    }

    expect(parseWire({ saisieFoyer: householdWire({ age: 12 }) })).toBeNull()
    expect(parseWire({ saisieFoyer: householdWire({ nbEnfants: 9 }) })).toBeNull()
    expect(parseWire({ saisieFoyer: householdWire({ logement: 'chateau' }) })).toBeNull()
    expect(parseWire({ saisieFoyer: householdWire({ statutPro: 'astronaute' }) })).toBeNull()
    expect(parseWire({ saisieFoyer: householdWire({ expositionPatrimoine: 'yacht' }) })).toBeNull()
    expect(parseWire({ saisieFoyer: { ...householdWire({}), nbEnfants: 'deux' } })).toBeNull()
    expect(parseWire({ etape: 5 })).toBeNull()
  })
})
