/**
 * Réducteur pur de l’état du contrôleur comparateur/classement/programmes.
 * Unifie les transitions issues des liens internes et des `popstate` navigateur
 * autour d’un unique `route → état` et de `(état, action) → état`, sans React ni DOM.
 */
import type { ProgramCategoryId, EvaluationMode } from '../programs/types'
import type { CandidateId, SeriesId } from '../shared/types'
import {
  DEFAULT_RANKING_HORIZON,
  DEFAULT_TABLE_YEAR,
  type AppView,
  type ComparatorUrlState,
  type NavEconomySubView,
  type NavRankingDomain,
  type NavRankingHorizon,
  type SummaryYear,
} from './navigationState'

export interface ComparatorState extends ComparatorUrlState {
  /** Candidat dont la fiche détaillée est ouverte (non persisté dans l’URL). */
  readonly profileCandidateId: CandidateId | null
}

export function comparatorStateFromRoute(route: ComparatorUrlState): ComparatorState {
  return { ...route, profileCandidateId: null }
}

export type ComparatorAction =
  | { type: 'setView'; view: AppView }
  | { type: 'setScenario'; scenario: ComparatorState['scenario'] }
  | { type: 'setEvaluationMode'; evaluationMode: EvaluationMode }
  | { type: 'toggleSeries'; series: SeriesId }
  | { type: 'showAllSeries'; allSeries: readonly SeriesId[] }
  | { type: 'showBaselineOnly' }
  | { type: 'setTableYear'; tableYear: SummaryYear }
  | { type: 'setRankingDomain'; rankingDomain: NavRankingDomain }
  | { type: 'setRankingCriterion'; rankingCriterion: NavEconomySubView }
  | { type: 'setRankingHorizon'; rankingHorizon: NavRankingHorizon }
  | { type: 'setProgramCategory'; programCategory: ProgramCategoryId }
  | { type: 'setComparedCandidates'; comparedCandidates: readonly CandidateId[] }
  | { type: 'setReportCardCandidate'; reportCardCandidate: CandidateId }
  | { type: 'setProfileCandidateId'; profileCandidateId: CandidateId | null }
  | { type: 'navigate'; href: string }
  | { type: 'openReportCard'; candidateId: CandidateId }
  | { type: 'applyRoute'; route: ComparatorUrlState }
  | { type: 'toggleComparedCandidate'; candidateId: CandidateId; maxColumns: number }
  | { type: 'replaceComparedCandidate'; index: number; candidateId: CandidateId }
  | { type: 'addComparedCandidate'; maxColumns: number }
  | { type: 'showAllComparedCandidates'; maxColumns: number }
  | { type: 'removeComparedCandidate'; index: number }

export interface ComparatorReducerDeps {
  readRoute(pathname: string, search: string): ComparatorUrlState
  toggleComparedCandidate(
    prev: readonly CandidateId[],
    id: CandidateId,
    maxColumns: number,
  ): CandidateId[]
  replaceComparedCandidate(
    prev: readonly CandidateId[],
    index: number,
    candidateId: CandidateId,
  ): CandidateId[]
  addComparedCandidate(prev: readonly CandidateId[], maxColumns: number): CandidateId[]
  showAllComparedCandidates(maxColumns: number): CandidateId[]
  removeComparedCandidate(prev: readonly CandidateId[], index: number): CandidateId[]
}

function parseHref(href: string): { pathname: string; search: string } {
  const index = href.indexOf('?')
  if (index === -1) return { pathname: href, search: '' }
  return { pathname: href.slice(0, index), search: href.slice(index) }
}

export function comparatorReducer(
  state: ComparatorState,
  action: ComparatorAction,
  deps: ComparatorReducerDeps,
): ComparatorState {
  switch (action.type) {
    case 'setView':
      return { ...state, view: action.view }
    case 'setScenario':
      return { ...state, scenario: action.scenario }
    case 'setEvaluationMode':
      return { ...state, evaluationMode: action.evaluationMode }
    case 'toggleSeries':
      return {
        ...state,
        activeSeries: state.activeSeries.includes(action.series)
          ? state.activeSeries.filter((item) => item !== action.series)
          : [...state.activeSeries, action.series],
      }
    case 'showAllSeries':
      return { ...state, activeSeries: [...action.allSeries] }
    case 'showBaselineOnly':
      return { ...state, activeSeries: ['baseline'] }
    case 'setTableYear':
      return { ...state, tableYear: action.tableYear }
    case 'setRankingDomain':
      return { ...state, rankingDomain: action.rankingDomain }
    case 'setRankingCriterion':
      return { ...state, rankingCriterion: action.rankingCriterion }
    case 'setRankingHorizon':
      return { ...state, rankingHorizon: action.rankingHorizon }
    case 'setProgramCategory':
      return { ...state, programCategory: action.programCategory }
    case 'setComparedCandidates':
      return { ...state, comparedCandidates: [...action.comparedCandidates] }
    case 'setReportCardCandidate':
      return { ...state, reportCardCandidate: action.reportCardCandidate }
    case 'setProfileCandidateId':
      return { ...state, profileCandidateId: action.profileCandidateId }
    case 'navigate':
      return applyNavigation(state, action.href, deps)
    case 'openReportCard':
      return {
        ...state,
        reportCardCandidate: action.candidateId,
        view: 'appreciation',
      }
    case 'applyRoute':
      return { ...action.route, profileCandidateId: state.profileCandidateId }
    case 'toggleComparedCandidate':
      return {
        ...state,
        comparedCandidates: deps.toggleComparedCandidate(
          state.comparedCandidates,
          action.candidateId,
          action.maxColumns,
        ),
      }
    case 'replaceComparedCandidate':
      return {
        ...state,
        comparedCandidates: deps.replaceComparedCandidate(
          state.comparedCandidates,
          action.index,
          action.candidateId,
        ),
      }
    case 'addComparedCandidate':
      return {
        ...state,
        comparedCandidates: deps.addComparedCandidate(
          state.comparedCandidates,
          action.maxColumns,
        ),
      }
    case 'showAllComparedCandidates':
      return {
        ...state,
        comparedCandidates: deps.showAllComparedCandidates(action.maxColumns),
      }
    case 'removeComparedCandidate':
      return {
        ...state,
        comparedCandidates: deps.removeComparedCandidate(
          state.comparedCandidates,
          action.index,
        ),
      }
  }
}

function applyNavigation(
  state: ComparatorState,
  href: string,
  deps: Pick<ComparatorReducerDeps, 'readRoute'>,
): ComparatorState {
  const { pathname, search } = parseHref(href)
  const target = deps.readRoute(pathname, search)
  const q = new URLSearchParams(search)
  return {
    ...state,
    view: target.view,
    programCategory: target.view === 'programmes' ? target.programCategory : state.programCategory,
    rankingDomain: target.view === 'classement' ? target.rankingDomain : state.rankingDomain,
    rankingCriterion:
      target.view === 'classement' ? target.rankingCriterion : state.rankingCriterion,
    reportCardCandidate:
      target.view === 'appreciation' ? target.reportCardCandidate : state.reportCardCandidate,
    scenario: q.has('scenario') ? target.scenario : state.scenario,
    evaluationMode: q.has('modeEval') ? target.evaluationMode : state.evaluationMode,
    rankingHorizon: q.has('horizon') ? target.rankingHorizon : state.rankingHorizon,
    comparedCandidates: q.has('compare')
      ? [...target.comparedCandidates]
      : state.comparedCandidates,
    activeSeries:
      q.has('candidats') || q.has('reference') ? [...target.activeSeries] : state.activeSeries,
    tableYear: q.has('annee') ? target.tableYear : state.tableYear,
  }
}

/** Projection de l’état contrôleur vers l’état sérialisé dans l’URL (hors fiche ouverte). */
export function comparatorStateToUrlState(state: ComparatorState): ComparatorUrlState {
  return {
    view: state.view,
    scenario: state.scenario,
    evaluationMode: state.evaluationMode,
    activeSeries: state.activeSeries,
    tableYear: state.tableYear,
    rankingDomain: state.rankingDomain,
    rankingCriterion: state.rankingCriterion,
    rankingHorizon: state.rankingHorizon,
    programCategory: state.programCategory,
    comparedCandidates: state.comparedCandidates,
    reportCardCandidate: state.reportCardCandidate,
  }
}

export function initialComparatorState(
  url: { pathname: string; search: string } | null,
  deps: ComparatorReducerDeps,
): ComparatorState {
  const source = url ?? { pathname: '/', search: '' }
  return comparatorStateFromRoute(deps.readRoute(source.pathname, source.search))
}

export { DEFAULT_RANKING_HORIZON, DEFAULT_TABLE_YEAR }
