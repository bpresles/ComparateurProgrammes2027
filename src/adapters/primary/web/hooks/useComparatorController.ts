import { useCallback, useEffect, useMemo, useReducer, useRef } from 'react'
import type {
  SummaryYear,
  NavRankingDomain,
  ComparatorUrlState,
  NavRankingHorizon,
  NavEconomySubView,
  InitialUrl,
  AppView,
} from '../../../../domain/navigation/navigationState'
import {
  comparatorReducer,
  comparatorStateFromRoute,
  comparatorStateToUrlState,
  type ComparatorAction,
  type ComparatorReducerDeps,
  type ComparatorState,
} from '../../../../domain/navigation/comparatorController'
import { normalizePathname } from '../../../../domain/navigation/slugs'
import type { ProgramCategoryId, EvaluationMode } from '../../../../domain/programs/types'
import type { CandidateId, ExecutionScenario, SeriesId } from '../../../../domain/shared/types'
import { useAppContainer } from '../context/AppContainerContext'

export type { SummaryYear, ComparatorUrlState, InitialUrl, AppView }

export function useComparatorController(urlInitiale?: InitialUrl) {
  const { repositories, resolveNavigation, simulateComparison, history } = useAppContainer()
  const maxCandidats = repositories.candidates.listCandidates().length
  const seriesParDefaut = useMemo<SeriesId[]>(
    () => [...repositories.candidates.listCandidates().map((c) => c.id), 'baseline'],
    [repositories.candidates],
  )
  const deps = useMemo<ComparatorReducerDeps>(
    () => ({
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
    }),
    [resolveNavigation],
  )

  const initialState = useMemo<ComparatorState>(() => {
    if (urlInitiale) {
      return comparatorStateFromRoute(
        resolveNavigation.readRoute(urlInitiale.pathname, urlInitiale.search),
      )
    }
    const loc = history.readLocation()
    if (loc) {
      return comparatorStateFromRoute(resolveNavigation.readRoute(loc.pathname, loc.search))
    }
    return comparatorStateFromRoute(resolveNavigation.readRoute('/', ''))
  }, [urlInitiale, resolveNavigation, history])

  const [state, dispatch] = useReducer(
    (current: ComparatorState, action: ComparatorAction) =>
      comparatorReducer(current, action, deps),
    initialState,
  )

  const { scenario: effectiveScenario, locked } = resolveNavigation.resolveEffectiveScenario(
    state.scenario,
    state.evaluationMode,
    state.view,
    state.rankingDomain,
    state.rankingCriterion,
  )
  const comparaison = useMemo(
    () => simulateComparison.execute(effectiveScenario),
    [simulateComparison, effectiveScenario],
  )

  const basculerSerie = useCallback(
    (series: SeriesId) => dispatch({ type: 'toggleSeries', series }),
    [],
  )
  const toutAfficher = useCallback(
    () => dispatch({ type: 'showAllSeries', allSeries: seriesParDefaut }),
    [seriesParDefaut],
  )
  const afficherUniquementReference = useCallback(
    () => dispatch({ type: 'showBaselineOnly' }),
    [],
  )

  const basculerCandidatCompare = useCallback(
    (candidateId: CandidateId, maxColumns = maxCandidats) =>
      dispatch({ type: 'toggleComparedCandidate', candidateId, maxColumns }),
    [maxCandidats],
  )
  const remplacerCandidatCompare = useCallback(
    (index: number, candidateId: CandidateId) =>
      dispatch({ type: 'replaceComparedCandidate', index, candidateId }),
    [],
  )
  const ajouterCandidatCompare = useCallback(
    (maxColumns = maxCandidats) => dispatch({ type: 'addComparedCandidate', maxColumns }),
    [maxCandidats],
  )
  const afficherTousCandidatsCompares = useCallback(
    (maxColumns = maxCandidats) =>
      dispatch({ type: 'showAllComparedCandidates', maxColumns }),
    [maxCandidats],
  )
  const retirerCandidatCompare = useCallback(
    (index: number) => dispatch({ type: 'removeComparedCandidate', index }),
    [],
  )

  const naviguerVers = useCallback(
    (href: string, options?: { scrollTop?: boolean }) => {
      dispatch({ type: 'navigate', href })
      if (options?.scrollTop) history.scrollToTop()
    },
    [history],
  )

  const depuisPopstateRef = useRef(false)
  const monteRef = useRef(false)
  const minuteur = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)

  useEffect(() => {
    const surPopstate = () => {
      const loc = history.readLocation()
      if (!loc) return
      depuisPopstateRef.current = true
      dispatch({
        type: 'applyRoute',
        route: resolveNavigation.readRoute(loc.pathname, loc.search),
      })
    }
    return history.subscribePopstate(surPopstate)
  }, [history, resolveNavigation])

  const etatUrl = useMemo<ComparatorUrlState>(() => comparatorStateToUrlState(state), [state])

  useEffect(() => {
    const loc = history.readLocation()
    if (!loc) return
    if (etatUrl.view === 'introuvable') {
      monteRef.current = true
      depuisPopstateRef.current = false
      return
    }

    const nouvelleUrl = resolveNavigation.buildUrl(etatUrl)
    const urlCourante = `${normalizePathname(loc.pathname)}${loc.search}`

    if (depuisPopstateRef.current) {
      depuisPopstateRef.current = false
      monteRef.current = true
      return
    }

    if (!monteRef.current) {
      monteRef.current = true
      if (urlCourante !== nouvelleUrl) {
        history.replace(nouvelleUrl)
      }
      return
    }

    const pathCourant = normalizePathname(loc.pathname)
    const idxQ = nouvelleUrl.indexOf('?')
    const nouveauPath = idxQ === -1 ? nouvelleUrl : nouvelleUrl.slice(0, idxQ)

    clearTimeout(minuteur.current)
    if (pathCourant !== nouveauPath) {
      history.push(nouvelleUrl)
      return
    }

    minuteur.current = setTimeout(() => {
      history.replace(nouvelleUrl)
    }, 150)

    return () => {
      clearTimeout(minuteur.current)
    }
  }, [etatUrl, history, resolveNavigation])

  return {
    etatUrl,
    view: state.view,
    setVue: (view: AppView) => dispatch({ type: 'setView', view }),
    naviguerVers,
    scenario: state.scenario,
    effectiveScenario,
    scenarioLocked: locked,
    setScenario: (scenario: ExecutionScenario) => dispatch({ type: 'setScenario', scenario }),
    evaluationMode: state.evaluationMode,
    setModeEvaluation: (evaluationMode: EvaluationMode) =>
      dispatch({ type: 'setEvaluationMode', evaluationMode }),
    activeSeries: state.activeSeries,
    basculerSerie,
    toutAfficher,
    afficherUniquementReference,
    tableYear: state.tableYear,
    setAnneeTableau: (tableYear: SummaryYear) => dispatch({ type: 'setTableYear', tableYear }),
    rankingDomain: state.rankingDomain,
    setDomaineClassement: (rankingDomain: NavRankingDomain) =>
      dispatch({ type: 'setRankingDomain', rankingDomain }),
    rankingCriterion: state.rankingCriterion,
    setCritereClassement: (rankingCriterion: NavEconomySubView) =>
      dispatch({ type: 'setRankingCriterion', rankingCriterion }),
    rankingHorizon: state.rankingHorizon,
    setHorizonClassement: (rankingHorizon: NavRankingHorizon) =>
      dispatch({ type: 'setRankingHorizon', rankingHorizon }),
    programCategory: state.programCategory,
    setCategorieProgramme: (programCategory: ProgramCategoryId) =>
      dispatch({ type: 'setProgramCategory', programCategory }),
    comparedCandidates: state.comparedCandidates,
    toggleComparedCandidate: basculerCandidatCompare,
    replaceComparedCandidate: remplacerCandidatCompare,
    addComparedCandidate: ajouterCandidatCompare,
    showAllComparedCandidates: afficherTousCandidatsCompares,
    removeComparedCandidate: retirerCandidatCompare,
    reportCardCandidate: state.reportCardCandidate,
    candidatFicheId: state.profileCandidateId,
    setCandidatFicheId: (profileCandidateId: CandidateId | null) =>
      dispatch({ type: 'setProfileCandidateId', profileCandidateId }),
    comparison: comparaison,
  }
}
