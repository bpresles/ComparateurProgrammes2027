import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type {
  SummaryYear,
  NavRankingDomain,
  ComparatorUrlState,
  NavRankingHorizon,
  NavEconomySubView,
  InitialUrl,
  AppView,
} from '../../../../domain/navigation/navigationState'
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

  const initial = useMemo(() => {
    if (urlInitiale) {
      return resolveNavigation.readRoute(urlInitiale.pathname, urlInitiale.search)
    }
    const loc = history.readLocation()
    if (loc) {
      return resolveNavigation.readRoute(loc.pathname, loc.search)
    }
    return resolveNavigation.readRoute('/', '')
  }, [urlInitiale, resolveNavigation, history])

  const [vue, setVue] = useState<AppView>(initial.view)
  const [scenario, setScenario] = useState<ExecutionScenario>(initial.scenario)
  const [seriesActives, setSeriesActives] = useState<SeriesId[]>(initial.activeSeries)
  const [anneeTableau, setAnneeTableau] = useState<SummaryYear>(initial.tableYear)
  const [domaineClassement, setDomaineClassement] = useState<NavRankingDomain>(
    initial.rankingDomain,
  )
  const [critereClassement, setCritereClassement] = useState<NavEconomySubView>(
    initial.rankingCriterion,
  )
  const [horizonClassement, setHorizonClassement] = useState<NavRankingHorizon>(
    initial.rankingHorizon,
  )
  const [categorieProgramme, setCategorieProgramme] = useState<ProgramCategoryId>(
    initial.programCategory,
  )
  const [modeEvaluation, setModeEvaluation] = useState<EvaluationMode>(initial.evaluationMode)
  const [candidatsCompares, setCandidatsCompares] = useState<CandidateId[]>(
    initial.comparedCandidates,
  )
  const [candidatAppreciation, setCandidatAppreciation] = useState<CandidateId>(
    initial.reportCardCandidate,
  )
  const [anneeSurvolee, setAnneeSurvolee] = useState<number | null>(null)
  const [candidatFicheId, setCandidatFicheId] = useState<CandidateId | null>(null)

  const { scenario: effectiveScenario, locked } =
    resolveNavigation.resolveEffectiveScenario(
      scenario,
      modeEvaluation,
      vue,
      domaineClassement,
      critereClassement,
    )
  const comparaison = useMemo(
    () => simulateComparison.execute(effectiveScenario),
    [simulateComparison, effectiveScenario],
  )

  const basculerSerie = useCallback((id: SeriesId) => {
    setSeriesActives((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }, [])

  const toutAfficher = useCallback(() => {
    setSeriesActives([...seriesParDefaut])
  }, [seriesParDefaut])

  const afficherUniquementReference = useCallback(() => {
    setSeriesActives(['baseline'])
  }, [])

  const basculerCandidatCompare = useCallback(
    (id: CandidateId, maxColonnes = maxCandidats) => {
      setCandidatsCompares((prev) =>
        resolveNavigation.toggleComparedCandidate(prev, id, maxColonnes),
      )
    },
    [resolveNavigation, maxCandidats],
  )

  const remplacerCandidatCompare = useCallback(
    (index: number, nouveauId: CandidateId) => {
      setCandidatsCompares((prev) =>
        resolveNavigation.replaceComparedCandidate(prev, index, nouveauId),
      )
    },
    [resolveNavigation],
  )

  const ajouterCandidatCompare = useCallback(
    (maxColonnes = maxCandidats) => {
      setCandidatsCompares((prev) =>
        resolveNavigation.addComparedCandidate(prev, maxColonnes),
      )
    },
    [resolveNavigation, maxCandidats],
  )

  const afficherTousCandidatsCompares = useCallback(
    (maxColonnes = maxCandidats) => {
      setCandidatsCompares(resolveNavigation.showAllComparedCandidates(maxColonnes))
    },
    [resolveNavigation, maxCandidats],
  )

  const retirerCandidatCompare = useCallback(
    (index: number) => {
      setCandidatsCompares((prev) => resolveNavigation.removeComparedCandidate(prev, index))
    },
    [resolveNavigation],
  )

  const naviguerVers = useCallback(
    (href: string, options?: { scrollTop?: boolean }) => {
      const idxQuery = href.indexOf('?')
      const pathname = idxQuery === -1 ? href : href.slice(0, idxQuery)
      const search = idxQuery === -1 ? '' : href.slice(idxQuery)
      const cible = resolveNavigation.readRoute(pathname, search)
      const q = new URLSearchParams(search)

      setVue(cible.view)
      if (cible.view === 'programmes') setCategorieProgramme(cible.programCategory)
      if (cible.view === 'classement') {
        setDomaineClassement(cible.rankingDomain)
        setCritereClassement(cible.rankingCriterion)
      }
      if (cible.view === 'appreciation') setCandidatAppreciation(cible.reportCardCandidate)
      if (q.has('scenario')) setScenario(cible.scenario)
      if (q.has('modeEval')) setModeEvaluation(cible.evaluationMode)
      if (q.has('horizon')) setHorizonClassement(cible.rankingHorizon)
      if (q.has('compare')) setCandidatsCompares(cible.comparedCandidates)
      if (q.has('candidats') || q.has('reference')) setSeriesActives(cible.activeSeries)
      if (q.has('annee')) setAnneeTableau(cible.tableYear)

      if (options?.scrollTop) {
        history.scrollToTop()
      }
    },
    [resolveNavigation, history],
  )

  const ouvrirAppreciation = useCallback(
    (id: CandidateId) => {
      setCandidatAppreciation(id)
      setVue('appreciation')
      history.scrollToTop()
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
      const prochain = resolveNavigation.readRoute(loc.pathname, loc.search)
      setVue(prochain.view)
      setScenario(prochain.scenario)
      setModeEvaluation(prochain.evaluationMode)
      setSeriesActives(prochain.activeSeries)
      setAnneeTableau(prochain.tableYear)
      setDomaineClassement(prochain.rankingDomain)
      setCritereClassement(prochain.rankingCriterion)
      setHorizonClassement(prochain.rankingHorizon)
      setCategorieProgramme(prochain.programCategory)
      setCandidatsCompares(prochain.comparedCandidates)
      setCandidatAppreciation(prochain.reportCardCandidate)
    }
    return history.subscribePopstate(surPopstate)
  }, [history, resolveNavigation])

  const etatUrl = useMemo<ComparatorUrlState>(
    () => ({
      view: vue,
      scenario,
      evaluationMode: modeEvaluation,
      activeSeries: seriesActives,
      tableYear: anneeTableau,
      rankingDomain: domaineClassement,
      rankingCriterion: critereClassement,
      rankingHorizon: horizonClassement,
      programCategory: categorieProgramme,
      comparedCandidates: candidatsCompares,
      reportCardCandidate: candidatAppreciation,
    }),
    [
      vue,
      scenario,
      modeEvaluation,
      seriesActives,
      anneeTableau,
      domaineClassement,
      critereClassement,
      horizonClassement,
      categorieProgramme,
      candidatsCompares,
      candidatAppreciation,
    ],
  )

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

    if (minuteur.current !== undefined) clearTimeout(minuteur.current)
    if (pathCourant !== nouveauPath) {
      history.push(nouvelleUrl)
      return
    }

    minuteur.current = setTimeout(() => {
      history.replace(nouvelleUrl)
    }, 150)

    return () => {
      if (minuteur.current !== undefined) clearTimeout(minuteur.current)
    }
  }, [etatUrl, history, resolveNavigation])

  return {
    etatUrl,
    view: vue,
    setVue,
    naviguerVers,
    scenario,
    effectiveScenario,
    scenarioLocked: locked,
    setScenario,
    evaluationMode: modeEvaluation,
    setModeEvaluation,
    activeSeries: seriesActives,
    basculerSerie,
    toutAfficher,
    afficherUniquementReference,
    tableYear: anneeTableau,
    setAnneeTableau,
    rankingDomain: domaineClassement,
    setDomaineClassement,
    rankingCriterion: critereClassement,
    setCritereClassement,
    rankingHorizon: horizonClassement,
    setHorizonClassement,
    programCategory: categorieProgramme,
    setCategorieProgramme,
    comparedCandidates: candidatsCompares,
    toggleComparedCandidate: basculerCandidatCompare,
    replaceComparedCandidate: remplacerCandidatCompare,
    addComparedCandidate: ajouterCandidatCompare,
    showAllComparedCandidates: afficherTousCandidatsCompares,
    removeComparedCandidate: retirerCandidatCompare,
    hoveredYear: anneeSurvolee,
    setAnneeSurvolee,
    reportCardCandidate: candidatAppreciation,
    ouvrirAppreciation,
    candidatFicheId,
    setCandidatFicheId,
    comparison: comparaison,
  }
}
