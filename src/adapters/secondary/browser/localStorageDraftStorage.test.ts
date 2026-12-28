import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../../composition/testHelper'
import {
  MY_CANDIDATE_STORAGE_KEY,
  serializeMyCandidateDraft,
  type PersistedMyCandidateState,
} from '../../../domain/myCandidate/draft'
import { createLocalStorageDraftStorage } from './localStorageDraftStorage'

const _t = createTestModules()
const DEFAULT_DRAW_SEED = _t.proposals.getSocietyChoicesConfig().defaultDrawSeed
const { generateSocietyDraw } = _t.societyChoices
const { DEFAULT_PRIORITY_ORDER, arePrioritiesComplete } = _t.myCandidate
const domains = _t.programs.listCategories().map((c) => c.id)

const validationContext = {
  validDomains: new Set<string>(domains),
  validLikert: new Set(_t.proposals.getSocietyChoicesConfig().likertOptions.map((o) => o.id)),
  arePrioritiesComplete,
  proposalIdsForDraw: (seed: number, seedsByDomain: Record<string, number>) =>
    new Set(generateSocietyDraw(seed, seedsByDomain).proposals.map((p) => p.id)),
}

const loadDraft = (storage?: Storage) =>
  createLocalStorageDraftStorage(validationContext, storage).load()
const saveDraft = (state: PersistedMyCandidateState, storage?: Storage) =>
  createLocalStorageDraftStorage(validationContext, storage).save(state)
const clearDraft = (storage?: Storage) =>
  createLocalStorageDraftStorage(validationContext, storage).clear()
const readServerSnapshot = () =>
  createLocalStorageDraftStorage(validationContext).readServerSnapshot()

function createMemoryStorage(): Storage {
  const map = new Map<string, string>()
  return {
    get length() {
      return map.size
    },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (idx: number) => [...map.keys()][idx] ?? null,
    removeItem: (k: string) => {
      map.delete(k)
    },
    setItem: (k: string, v: string) => {
      map.set(k, v)
    },
  }
}

describe('localStorageDraftStorage', () => {
  const defaultDraw = generateSocietyDraw(DEFAULT_DRAW_SEED)
  const validState: PersistedMyCandidateState = {
    version: 4,
    step: 4,
    activeProfileId: 'famille-classe-moyenne',
    householdInput: {
      taxableNetIncome: 56_000,
      familyStatus: 'couple',
      childCount: 2,
      age: 40,
      employmentStatus: 'salarie_prive',
      housing: 'proprietaire',
      highEnergySpending: true,
    },
    priorities: [...DEFAULT_PRIORITY_ORDER],
    step2Confirmed: true,
    drawSeed: DEFAULT_DRAW_SEED,
    societyResponses: {
      [defaultDraw.proposals[0]!.id]: 'totalement_d_accord',
    },
    horizon: 2032,
    hidePartialScope: false,
    preRetirementSnapshot: null,
  }

  it('sauvegarde au format JSON v4 compatible, recharge et efface proprement un état valide', () => {
    const storage = createMemoryStorage()
    expect(loadDraft(storage)).toBeNull()

    saveDraft(validState, storage)
    const raw = JSON.parse(storage.getItem(MY_CANDIDATE_STORAGE_KEY) ?? '{}') as Record<
      string,
      unknown
    >
    expect(raw.version).toBe(4)
    expect(raw.etape).toBe(4)
    expect(raw.profilActifId).toBe('famille-classe-moyenne')
    expect((raw.saisieFoyer as Record<string, unknown>).revenuNetImposable).toBe(56_000)
    expect(loadDraft(storage)).toEqual(validState)

    const healthSeed = 987654321
    const overriddenDraw = generateSocietyDraw(DEFAULT_DRAW_SEED, { sante: healthSeed })
    const overriddenState: PersistedMyCandidateState = {
      ...validState,
      seedsByDomain: { sante: healthSeed },
      societyResponses: {
        [overriddenDraw.byDomain.sante[0]!.id]: 'plutot_d_accord',
      },
    }
    saveDraft(overriddenState, storage)
    expect(loadDraft(storage)).toEqual(overriddenState)

    clearDraft(storage)
    expect(loadDraft(storage)).toBeNull()
    expect(storage.getItem(MY_CANDIDATE_STORAGE_KEY)).toBeNull()
  })

  it('recharge le brouillon à chacune des étapes 1 à 4 avec l’étape réellement persistée', () => {
    const storage = createMemoryStorage()
    for (const step of [1, 2, 3, 4] as const) {
      const state: PersistedMyCandidateState = {
        ...validState,
        step,
        step2Confirmed: step >= 3,
        societyResponses: step >= 3 ? validState.societyResponses : {},
      }
      saveDraft(state, storage)
      const raw = JSON.parse(storage.getItem(MY_CANDIDATE_STORAGE_KEY) ?? '{}') as {
        etape?: number
      }
      expect(raw.etape).toBe(step)
      expect(loadDraft(storage)).toEqual(state)
    }
  })

  it('traite un brouillon corrompu ou d’une version inconnue sans supprimer le snapshot brut', () => {
    const storage = createMemoryStorage()
    const validWire = JSON.parse(serializeMyCandidateDraft(validState)) as Record<string, unknown>
    const ancienSnapshot = JSON.stringify({ ...validWire, version: 3 })
    storage.setItem(MY_CANDIDATE_STORAGE_KEY, ancienSnapshot)
    expect(loadDraft(storage)).toBeNull()
    expect(storage.getItem(MY_CANDIDATE_STORAGE_KEY)).toBe(ancienSnapshot)

    const corrompu = '{json-invalide'
    storage.setItem(MY_CANDIDATE_STORAGE_KEY, corrompu)
    expect(loadDraft(storage)).toBeNull()
    expect(storage.getItem(MY_CANDIDATE_STORAGE_KEY)).toBe(corrompu)

    // Un snapshot v4 valide reste ensuite restaurable sans altération.
    saveDraft(validState, storage)
    expect(loadDraft(storage)).toEqual(validState)
  })

  it('rejette les données corrompues, incompatibles ou hors bornes', () => {
    const storage = createMemoryStorage()
    const validWire = JSON.parse(serializeMyCandidateDraft(validState)) as Record<string, unknown>

    storage.setItem(MY_CANDIDATE_STORAGE_KEY, '{json-invalide')
    expect(loadDraft(storage)).toBeNull()

    for (const version of [1, 2, 3, 5]) {
      storage.setItem(MY_CANDIDATE_STORAGE_KEY, JSON.stringify({ ...validWire, version }))
      expect(loadDraft(storage)).toBeNull()
    }

    storage.setItem(
      MY_CANDIDATE_STORAGE_KEY,
      JSON.stringify({ ...validWire, grainesParDomaine: { inexistant: 42 } }),
    )
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(
      MY_CANDIDATE_STORAGE_KEY,
      JSON.stringify({ ...validWire, grainesParDomaine: { sante: 0 } }),
    )
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(MY_CANDIDATE_STORAGE_KEY, JSON.stringify({ ...validWire, graineTirage: 0 }))
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(MY_CANDIDATE_STORAGE_KEY, JSON.stringify({ ...validWire, graineTirage: 1.5 }))
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(
      MY_CANDIDATE_STORAGE_KEY,
      JSON.stringify({ ...validWire, priorites: DEFAULT_PRIORITY_ORDER.slice(0, 5) }),
    )
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(MY_CANDIDATE_STORAGE_KEY, JSON.stringify({ ...validWire, horizon: 2040 }))
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(
      MY_CANDIDATE_STORAGE_KEY,
      JSON.stringify({
        ...validWire,
        saisieFoyer: { ...(validWire.saisieFoyer as Record<string, unknown>), age: 12 },
      }),
    )
    expect(loadDraft(storage)).toBeNull()

    storage.setItem(
      MY_CANDIDATE_STORAGE_KEY,
      JSON.stringify({
        ...validWire,
        reponsesSociete: { 'prop-inconnue': 'totalement_d_accord' },
      }),
    )
    expect(loadDraft(storage)).toBeNull()

    // An ID from another seed (absent from current draw) must be rejected
    const otherDraw = generateSocietyDraw(DEFAULT_DRAW_SEED + 1)
    const currentIds = new Set(defaultDraw.proposals.map((p) => p.id))
    const otherSeedProp = otherDraw.proposals.find((p) => !currentIds.has(p.id))
    if (otherSeedProp) {
      storage.setItem(
        MY_CANDIDATE_STORAGE_KEY,
        JSON.stringify({
          ...validWire,
          reponsesSociete: { [otherSeedProp.id]: 'totalement_d_accord' },
        }),
      )
      expect(loadDraft(storage)).toBeNull()
    }
  })

  it('reste SSR-safe sans window/localStorage', () => {
    expect(readServerSnapshot()).toBeNull()
    expect(loadDraft()).toBeNull()
    expect(() => saveDraft(validState)).not.toThrow()
    expect(() => clearDraft()).not.toThrow()
  })
})
