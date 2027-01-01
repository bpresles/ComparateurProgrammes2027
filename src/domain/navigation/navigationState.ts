/** État de navigation, parsing/construction d’URL canonique et résolution du scénario effectif. */
import type { ProgramCategoryId, EvaluationMode } from '../programs/types'
import type { CandidateId, ExecutionScenario, SeriesId } from '../shared/types'
import { DEFAULT_SCENARIO } from './slugs'
import {
  normalizePathname,
  resolveCandidateSlug,
  resolveCategorySlug,
  resolveCriterionSlug,
  candidateUrl,
  programCategoryUrl,
  domainRankingUrl,
  macroRankingUrl,
  comparatorUrl,
  legalNoticeUrl,
  methodologyUrl,
  myCandidateUrl,
  sourcesUrl,
  type RankingCriterionSlugId,
} from './routes'

export type SummaryYear = 2027 | 2030 | 2032 | 2035
export type NavRankingHorizon = '2027-2035' | 2030 | 2032 | 2035
export type NavRankingDomain = 'global-domaines' | ProgramCategoryId
export type NavEconomySubView = 'programme' | RankingCriterionSlugId

export type AppView =
  | 'comparateur'
  | 'classement'
  | 'programmes'
  | 'mon-candidat'
  | 'mentions-legales'
  | 'appreciation'
  | 'methode'
  | 'sources'
  | 'introuvable'

export interface ComparatorUrlState {
  view: AppView
  scenario: ExecutionScenario
  evaluationMode: EvaluationMode
  activeSeries: SeriesId[]
  tableYear: SummaryYear
  rankingDomain: NavRankingDomain
  rankingCriterion: NavEconomySubView
  rankingHorizon: NavRankingHorizon
  programCategory: ProgramCategoryId
  comparedCandidates: CandidateId[]
  reportCardCandidate: CandidateId
}

export interface InitialUrl {
  pathname: string
  search: string
}

export interface NavigationConfig {
  readonly candidateIds: readonly CandidateId[]
  readonly spectrumOrder: readonly CandidateId[]
  readonly categoryIds: readonly ProgramCategoryId[]
  readonly criterionIds: readonly RankingCriterionSlugId[]
  readonly horizonIds: readonly NavRankingHorizon[]
  readonly summaryYears: readonly SummaryYear[]
  readonly sortLeftToRight: (ids: readonly CandidateId[]) => CandidateId[]
}

export { DEFAULT_SCENARIO }
export const DEFAULT_TABLE_YEAR: SummaryYear = 2032
export const DEFAULT_RANKING_HORIZON: NavRankingHorizon = '2027-2035'

/**
 * Hypothèse d'exécution réellement appliquée. Sur les vues utilisant le mode d'évaluation
 * (`programmes`, `appreciation`, et `classement` hors sous-vues macro), le scénario est verrouillé :
 * - `'fond'` -> `'rupture'` (chiffrage crédible hors verrous juridiques) ;
 * - `'forme'` -> `'median'` (qualité formelle et crédibilité à traités et droit constants).
 */
export function resolveScenario(
  scenario: ExecutionScenario,
  modeEvaluation: EvaluationMode,
  vue: AppView,
  domaineClassement: NavRankingDomain,
  critereClassement: NavEconomySubView,
): { scenario: ExecutionScenario; locked: boolean } {
  const vueMacro =
    vue === 'classement' && domaineClassement === 'economie' && critereClassement !== 'programme'
  const utiliseLeMode =
    vue === 'programmes' || vue === 'appreciation' || (vue === 'classement' && !vueMacro)
  if (!utiliseLeMode) {
    return { scenario, locked: false }
  }
  return {
    scenario: modeEvaluation === 'forme' ? 'median' : 'rupture',
    locked: true,
  }
}

function parseQueryOptions(q: URLSearchParams, cfg: NavigationConfig) {
  const idsCandidats = new Set<CandidateId>(cfg.candidateIds)
  const anneesValides = new Set<number>(cfg.summaryYears)
  const horizonsValides = new Set<string>(cfg.horizonIds.map(String))
  const seriesParDefaut: SeriesId[] = [...cfg.candidateIds, 'baseline']
  const maxCompares = cfg.candidateIds.length

  const sc = q.get('scenario')
  const scenario: ExecutionScenario =
    sc === '100'
      ? '100'
      : sc === 'median'
        ? 'median'
        : sc === 'rupture'
          ? 'rupture'
          : DEFAULT_SCENARIO
  const me = q.get('modeEval')
  const modeEvaluation: EvaluationMode = me === 'forme' ? 'forme' : 'fond'

  const an = Number(q.get('annee'))
  const anneeTableau: SummaryYear = anneesValides.has(an)
    ? (an as SummaryYear)
    : DEFAULT_TABLE_YEAR

  const horParam = q.get('horizon')
  const horizonClassement: NavRankingHorizon =
    horParam && horizonsValides.has(horParam)
      ? horParam === '2027-2035'
        ? '2027-2035'
        : (Number(horParam) as Exclude<NavRankingHorizon, '2027-2035'>)
      : DEFAULT_RANKING_HORIZON

  const compareParam = q.get('compare')
  let candidatsCompares: CandidateId[] = [...cfg.spectrumOrder]
  if (compareParam !== null) {
    const valides = compareParam
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is CandidateId => idsCandidats.has(s as CandidateId))
    const uniques = Array.from(new Set(valides)).slice(0, maxCompares)
    if (uniques.length >= 1) {
      candidatsCompares = cfg.sortLeftToRight(uniques)
    }
  }

  const candParam = q.get('candidats')
  const refParam = q.get('reference')
  let seriesActives: SeriesId[]
  if (candParam === null) {
    seriesActives =
      refParam === '0'
        ? seriesParDefaut.filter((id) => id !== 'baseline')
        : [...seriesParDefaut]
  } else if (candParam === 'aucun') {
    seriesActives = refParam === '0' ? [] : ['baseline']
  } else {
    const valides = candParam
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is CandidateId => idsCandidats.has(s as CandidateId))
    const uniques = Array.from(new Set(valides))
    seriesActives = refParam === '0' ? uniques : [...uniques, 'baseline']
  }

  return {
    scenario,
    evaluationMode: modeEvaluation,
    tableYear: anneeTableau,
    rankingHorizon: horizonClassement,
    comparedCandidates: candidatsCompares,
    activeSeries: seriesActives,
  }
}

function readLegacyQueryState(q: URLSearchParams, cfg: NavigationConfig): ComparatorUrlState {
  const opts = parseQueryOptions(q, cfg)
  const idsCandidats = new Set<CandidateId>(cfg.candidateIds)
  const criteresValides = new Set<RankingCriterionSlugId>(cfg.criterionIds)
  const categoriesValides = new Set<ProgramCategoryId>(cfg.categoryIds)

  const vueParam = q.get('vue')
  const vue: AppView =
    vueParam === 'comparateur'
      ? 'comparateur'
      : vueParam === 'classement'
        ? 'classement'
        : vueParam === 'mentions-legales'
          ? 'mentions-legales'
          : vueParam === 'appreciation'
            ? 'appreciation'
            : vueParam === 'methode'
              ? 'methode'
              : vueParam === 'sources'
                ? 'sources'
                : vueParam === 'programmes'
                  ? 'programmes'
                  : q.has('candidats') || q.has('annee') || q.has('reference')
                    ? 'comparateur'
                    : 'programmes'

  const domParam = q.get('domaine')
  const critParam = q.get('critere')
  const horParam = q.get('horizon')

  let domaineClassement: NavRankingDomain = 'global-domaines'
  const estAncienLienMacro =
    domParam === 'macro' || (domParam === null && (critParam !== null || horParam !== null))

  if (domParam === 'global-domaines') {
    domaineClassement = 'global-domaines'
  } else if (estAncienLienMacro) {
    domaineClassement = 'economie'
  } else if (domParam && categoriesValides.has(domParam as ProgramCategoryId)) {
    domaineClassement = domParam as ProgramCategoryId
  }

  let critereClassement: NavEconomySubView = 'programme'
  const critResolu = critParam ? resolveCriterionSlug(critParam) : null
  if (critParam === 'programme') {
    critereClassement = 'programme'
  } else if (critResolu && criteresValides.has(critResolu)) {
    critereClassement = critResolu
  } else if (critParam && criteresValides.has(critParam as RankingCriterionSlugId)) {
    critereClassement = critParam as RankingCriterionSlugId
  } else if (estAncienLienMacro) {
    critereClassement = 'global'
  }

  const catParam = q.get('categorie')
  const categorieProgramme: ProgramCategoryId =
    catParam && categoriesValides.has(catParam as ProgramCategoryId)
      ? (catParam as ProgramCategoryId)
      : 'economie'

  const appParam = q.get('candidat')
  const candidatAppreciation: CandidateId =
    appParam && idsCandidats.has(appParam as CandidateId)
      ? (appParam as CandidateId)
      : cfg.spectrumOrder[0]!

  return {
    view: vue,
    ...opts,
    rankingDomain: domaineClassement,
    rankingCriterion: critereClassement,
    programCategory: categorieProgramme,
    reportCardCandidate: candidatAppreciation,
  }
}

/** Lit l'état complet depuis un pathname propre et sa query string (compatible liens legacy ?vue=...). */
export function readComparatorRoute(
  pathname: string,
  search: string,
  cfg: NavigationConfig,
): ComparatorUrlState {
  const path = normalizePathname(pathname)
  const q = new URLSearchParams(search)
  const opts = parseQueryOptions(q, cfg)

  const base: ComparatorUrlState = {
    view: 'programmes',
    ...opts,
    rankingDomain: 'global-domaines',
    rankingCriterion: 'programme',
    programCategory: 'economie',
    reportCardCandidate: cfg.spectrumOrder[0]!,
  }

  if (path === '/') {
    const aParametresLegacy =
      q.has('vue') ||
      q.has('candidats') ||
      q.has('annee') ||
      q.has('reference') ||
      q.has('domaine') ||
      q.has('critere') ||
      q.has('horizon') ||
      q.has('categorie') ||
      q.has('candidat')
    if (aParametresLegacy) {
      return readLegacyQueryState(q, cfg)
    }
    return base
  }

  if (path === '/programmes') return base

  if (path.startsWith('/programmes/')) {
    const slug = path.slice('/programmes/'.length)
    const cat = !slug.includes('/') ? resolveCategorySlug(slug) : null
    if (!cat) return { ...base, view: 'introuvable' }
    return { ...base, view: 'programmes', programCategory: cat }
  }

  if (path === '/comparateur') {
    return { ...base, view: 'comparateur' }
  }

  if (
    path === '/qui-veut-etre-mon-president' ||
    path.startsWith('/qui-veut-etre-mon-president/') ||
    path === '/mon-candidat' ||
    path === '/p' ||
    path.startsWith('/p/')
  ) {
    return { ...base, view: 'mon-candidat' }
  }

  if (path === '/classement') {
    return { ...base, view: 'classement', rankingDomain: 'global-domaines' }
  }

  if (path.startsWith('/classement/economie/')) {
    const slug = path.slice('/classement/economie/'.length)
    const crit = !slug.includes('/') ? resolveCriterionSlug(slug) : null
    if (crit) {
      return {
        ...base,
        view: 'classement',
        rankingDomain: 'economie',
        rankingCriterion: crit,
      }
    }
    return { ...base, view: 'introuvable' }
  }

  if (path.startsWith('/classement/')) {
    const slug = path.slice('/classement/'.length)
    const dom = !slug.includes('/') ? resolveCategorySlug(slug) : null
    if (!dom) return { ...base, view: 'introuvable' }
    return {
      ...base,
      view: 'classement',
      rankingDomain: dom,
      rankingCriterion: 'programme',
    }
  }

  if (path === '/candidats') {
    return { ...base, view: 'classement', rankingDomain: 'global-domaines' }
  }

  if (path.startsWith('/candidats/')) {
    const slug = path.slice('/candidats/'.length)
    const cand = !slug.includes('/') ? resolveCandidateSlug(slug) : null
    if (!cand) return { ...base, view: 'introuvable' }
    return { ...base, view: 'appreciation', reportCardCandidate: cand }
  }

  if (path === '/methode') return { ...base, view: 'methode' }
  if (path === '/sources') return { ...base, view: 'sources' }
  if (path === '/mentions-legales') return { ...base, view: 'mentions-legales' }

  return { ...base, view: 'introuvable' }
}

/**
 * Construit le chemin canonique (plus query string uniquement pour les options non par défaut).
 */
export function buildComparatorUrl(
  etat: ComparatorUrlState,
  cfg: NavigationConfig,
): string {
  const q = new URLSearchParams()
  const maxCompares = cfg.candidateIds.length

  if (etat.view === 'mentions-legales') return legalNoticeUrl()
  if (etat.view === 'methode') return methodologyUrl()
  if (etat.view === 'sources') return sourcesUrl()
  if (etat.view === 'introuvable') return '/404'

  if (etat.view === 'mon-candidat') {
    const path = myCandidateUrl()
    if (etat.scenario !== DEFAULT_SCENARIO) q.set('scenario', etat.scenario)
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  if (etat.view === 'appreciation') {
    const path = candidateUrl(etat.reportCardCandidate)
    if (etat.scenario !== DEFAULT_SCENARIO) q.set('scenario', etat.scenario)
    if (etat.evaluationMode === 'forme') q.set('modeEval', 'forme')
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  if (etat.view === 'programmes') {
    const path = programCategoryUrl(etat.programCategory)
    if (etat.scenario !== DEFAULT_SCENARIO) q.set('scenario', etat.scenario)
    if (etat.evaluationMode === 'forme') q.set('modeEval', 'forme')
    const estCompareDefaut =
      etat.comparedCandidates.length === cfg.spectrumOrder.length &&
      etat.comparedCandidates.every((id, i) => id === cfg.spectrumOrder[i])
    if (!estCompareDefaut) {
      q.set('compare', etat.comparedCandidates.slice(0, maxCompares).join(','))
    }
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  if (etat.view === 'classement') {
    const estMacro =
      etat.rankingDomain === 'economie' && etat.rankingCriterion !== 'programme'
    const path = estMacro
      ? macroRankingUrl(etat.rankingCriterion as RankingCriterionSlugId)
      : domainRankingUrl(etat.rankingDomain)
    if (etat.scenario !== DEFAULT_SCENARIO) q.set('scenario', etat.scenario)
    if (estMacro && etat.rankingHorizon !== DEFAULT_RANKING_HORIZON) {
      q.set('horizon', String(etat.rankingHorizon))
    }
    if (!estMacro && etat.evaluationMode === 'forme') {
      q.set('modeEval', 'forme')
    }
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  const path = comparatorUrl()
  if (etat.scenario !== DEFAULT_SCENARIO) q.set('scenario', etat.scenario)
  const candidatsActifs = etat.activeSeries.filter((id): id is CandidateId => id !== 'baseline')
  const baselineActif = etat.activeSeries.includes('baseline')
  if (candidatsActifs.length === 0) {
    q.set('candidats', 'aucun')
  } else if (candidatsActifs.length < cfg.candidateIds.length) {
    q.set('candidats', candidatsActifs.join(','))
  }
  if (!baselineActif) {
    q.set('reference', '0')
  }
  if (etat.tableYear !== DEFAULT_TABLE_YEAR) {
    q.set('annee', String(etat.tableYear))
  }
  const qs = q.toString()
  return qs ? `${path}?${qs}` : path
}

export function writeComparatorUrl(
  etat: ComparatorUrlState,
  cfg: NavigationConfig,
): string {
  const url = buildComparatorUrl(etat, cfg)
  const idx = url.indexOf('?')
  return idx === -1 ? '' : url.slice(idx + 1)
}

export function toggleComparedCandidatePure(
  prev: readonly CandidateId[],
  id: CandidateId,
  maxColonnes: number,
  trier: (ids: readonly CandidateId[]) => CandidateId[],
  maxTotal: number,
): CandidateId[] {
  const limite = Math.max(1, Math.min(maxTotal, maxColonnes))
  const visibles = prev.slice(0, limite)
  if (visibles.includes(id)) {
    return visibles.length > 1 ? visibles.filter((item) => item !== id) : [...visibles]
  }
  if (visibles.length >= limite) return [...prev]
  return trier([...visibles, id])
}

export function replaceComparedCandidatePure(
  prev: readonly CandidateId[],
  index: number,
  nouveauId: CandidateId,
  trier: (ids: readonly CandidateId[]) => CandidateId[],
): CandidateId[] {
  if (index < 0 || index >= prev.length) return [...prev]
  const copie = [...prev]
  const ancienId = copie[index]!
  if (ancienId === nouveauId) return [...prev]
  const idxExistant = copie.indexOf(nouveauId)
  if (idxExistant !== -1) {
    copie[idxExistant] = ancienId
  }
  copie[index] = nouveauId
  return trier(copie)
}

export function addComparedCandidatePure(
  prev: readonly CandidateId[],
  maxColonnes: number,
  ordreEchiquier: readonly CandidateId[],
  trier: (ids: readonly CandidateId[]) => CandidateId[],
): CandidateId[] {
  const limite = Math.max(1, Math.min(ordreEchiquier.length, maxColonnes))
  const visibles = prev.slice(0, limite)
  if (visibles.length >= limite) return [...prev]
  const suivant = ordreEchiquier.find((id) => !visibles.includes(id))
  return suivant ? trier([...visibles, suivant]) : [...prev]
}

export function removeComparedCandidatePure(
  prev: readonly CandidateId[],
  index: number,
): CandidateId[] {
  if (prev.length <= 1 || index < 0 || index >= prev.length) return [...prev]
  return prev.filter((_, i) => i !== index)
}
