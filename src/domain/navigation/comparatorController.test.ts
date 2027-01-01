import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'
import {
  comparatorReducer,
  comparatorStateFromRoute,
  comparatorStateToUrlState,
  initialComparatorState,
  type ComparatorAction,
  type ComparatorReducerDeps,
  type ComparatorState,
} from './comparatorController'
import type { ComparatorUrlState } from './navigationState'

const { resolveNavigation } = createTestModules()
const deps: ComparatorReducerDeps = {
  readRoute: (pathname, search) => resolveNavigation.readRoute(pathname, search),
  toggleComparedCandidate: (prev, id, maxColumns) =>
    resolveNavigation.toggleComparedCandidate(prev, id, maxColumns),
  replaceComparedCandidate: (prev, index, candidateId) =>
    resolveNavigation.replaceComparedCandidate(prev, index, candidateId),
  addComparedCandidate: (prev, maxColumns) =>
    resolveNavigation.addComparedCandidate(prev, maxColumns),
  showAllComparedCandidates: (maxColumns) =>
    resolveNavigation.showAllComparedCandidates(maxColumns),
  removeComparedCandidate: (prev, index) =>
    resolveNavigation.removeComparedCandidate(prev, index),
}

const baseState = (overrides: Partial<ComparatorState> = {}): ComparatorState => ({
  ...comparatorStateFromRoute(resolveNavigation.readRoute('/', '')),
  ...overrides,
})

describe('comparatorReducer — liens internes', () => {
  it('navigue vers une route en préservant les champs non concernés par l’URL', () => {
    const initial = baseState({
      scenario: 'rupture',
      tableYear: 2035,
      activeSeries: ['melenchon', 'baseline'],
    })
    const next = comparatorReducer(initial, { type: 'navigate', href: '/classement/emploi' }, deps)
    expect(next.view).toBe('classement')
    expect(next.rankingDomain).toBe('emploi')
    expect(next.rankingCriterion).toBe('programme')
    // scénario et année ne figurent pas dans l'URL cible : conservés
    expect(next.scenario).toBe('rupture')
    expect(next.tableYear).toBe(2035)
    expect(next.activeSeries).toEqual(['melenchon', 'baseline'])
  })

  it('applique les query params présents dans le lien interne ciblé', () => {
    const target = comparatorReducer(
      baseState(),
      { type: 'navigate', href: '/comparateur?scenario=100&annee=2030&candidats=glucksmann,philippe' },
      deps,
    )
    expect(target.view).toBe('comparateur')
    expect(target.scenario).toBe('100')
    expect(target.tableYear).toBe(2030)
    expect(target.activeSeries).toEqual(['glucksmann', 'philippe', 'baseline'])
  })

  it('gère un lien avec ancre/query multiple sans perdre les valeurs', () => {
    const next = comparatorReducer(
      baseState(),
      { type: 'navigate', href: '/programmes/sante?scenario=rupture&modeEval=forme' },
      deps,
    )
    expect(next.view).toBe('programmes')
    expect(next.programCategory).toBe('sante')
    expect(next.scenario).toBe('rupture')
    expect(next.evaluationMode).toBe('forme')
  })
})

describe('comparatorReducer — popstate “route → état”', () => {
  it('réinitialise toujours tous les champs depuis la route, contrairement à un lien interne', () => {
    const initial = baseState({
      scenario: 'median',
      tableYear: 2035,
      activeSeries: ['melenchon', 'baseline'],
      comparedCandidates: ['melenchon'],
      profileCandidateId: 'melenchon',
    })
    const route: ComparatorUrlState = resolveNavigation.readRoute('/classement', '')
    const next = comparatorReducer(initial, { type: 'applyRoute', route }, deps)
    expect(next.view).toBe('classement')
    expect(next.scenario).toBe('rupture')
    expect(next.tableYear).toBe(2032)
    expect(next.activeSeries).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
      'baseline',
    ])
    expect(next.comparedCandidates).toEqual([
      'melenchon',
      'glucksmann',
      'polony',
      'philippe',
      'lisnard',
      'retailleau',
      'lepen',
    ])
    // Le popstate ne ferme pas la fiche ouverte (non persistée dans l'URL).
    expect(next.profileCandidateId).toBe('melenchon')
  })

  it('un lien interne puis un popstate convergent vers le même état de route (fiche fermée)', () => {
    const route = resolveNavigation.readRoute('/candidats/melenchon', '')
    const fromLink = comparatorReducer(
      baseState({ profileCandidateId: null }),
      { type: 'navigate', href: '/candidats/melenchon' },
      deps,
    )
    const fromPop = comparatorReducer(
      baseState({ profileCandidateId: null }),
      { type: 'applyRoute', route },
      deps,
    )
    expect(comparatorStateToUrlState(fromLink)).toEqual(comparatorStateToUrlState(fromPop))
  })
})

describe('comparatorReducer — actions génériques', () => {
  const cases: Array<{
    name: string
    action: ComparatorAction
    check: (next: ComparatorState) => void
  }> = [
    {
      name: 'toggleSeries ajoute puis retire',
      action: { type: 'toggleSeries', series: 'baseline' },
      check: (next) => expect(next.activeSeries.includes('baseline')).toBe(false),
    },
    {
      name: 'setScenario',
      action: { type: 'setScenario', scenario: 'rupture' },
      check: (next) => expect(next.scenario).toBe('rupture'),
    },
    {
      name: 'setTableYear',
      action: { type: 'setTableYear', tableYear: 2030 },
      check: (next) => expect(next.tableYear).toBe(2030),
    },
    {
      name: 'openReportCard ouvre la vue appreciation',
      action: { type: 'openReportCard', candidateId: 'philippe' },
      check: (next) => {
        expect(next.view).toBe('appreciation')
        expect(next.reportCardCandidate).toBe('philippe')
      },
    },
    {
      name: 'setProfileCandidateId',
      action: { type: 'setProfileCandidateId', profileCandidateId: 'polony' },
      check: (next) => expect(next.profileCandidateId).toBe('polony'),
    },
  ]

  it.each(cases)('$name', ({ action, check }) => {
    check(comparatorReducer(baseState(), action, deps))
  })
})

describe('initialComparatorState', () => {
  it('part de “/” quand aucune URL initiale n’est fournie', () => {
    const state = initialComparatorState(null, deps)
    expect(state.view).toBe('programmes')
    expect(state.scenario).toBe('rupture')
  })

  it('lit la route fournie', () => {
    const state = initialComparatorState({ pathname: '/methode', search: '' }, deps)
    expect(state.view).toBe('methode')
  })
})
