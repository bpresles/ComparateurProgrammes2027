/** Builders d’URL et listage des routes canoniques (purs, sans import data/). */
import type { ProgramCategoryId } from '../programs/types'
import type { CandidateId } from '../shared/types'
import {
  normalizePathname,
  resolveCandidateSlug,
  resolveCategorySlug,
  resolveCriterionSlug,
  ROUTE_404,
  SLUG_BY_CANDIDATE,
  SLUG_BY_CATEGORY,
  SLUG_BY_CRITERION,
  type RankingCriterionSlugId,
} from './slugs'

export {
  normalizePathname,
  resolveCandidateSlug,
  resolveCategorySlug,
  resolveCriterionSlug,
  ROUTE_404,
  SLUG_BY_CANDIDATE,
  SLUG_BY_CATEGORY,
  SLUG_BY_CRITERION,
  type RankingCriterionSlugId,
}

export function homeUrl(): string {
  return '/'
}

export function programCategoryUrl(cat: ProgramCategoryId): string {
  return cat === 'economie' ? '/' : `/programmes/${SLUG_BY_CATEGORY[cat]}`
}

export function comparatorUrl(): string {
  return '/comparateur'
}

export function rankingUrl(): string {
  return '/classement'
}

export function myCandidateUrl(): string {
  return '/qui-veut-etre-mon-president'
}

export function domainRankingUrl(domaine: 'global-domaines' | ProgramCategoryId): string {
  return domaine === 'global-domaines' ? '/classement' : `/classement/${SLUG_BY_CATEGORY[domaine]}`
}

export function macroRankingUrl(critere: RankingCriterionSlugId): string {
  return `/classement/economie/${SLUG_BY_CRITERION[critere]}`
}

export function candidateUrl(id: CandidateId): string {
  return `/candidats/${SLUG_BY_CANDIDATE[id]}`
}

export function methodologyUrl(): string {
  return '/methode'
}

export function sourcesUrl(): string {
  return '/sources'
}

export function legalNoticeUrl(): string {
  return '/mentions-legales'
}

export interface NavigationClickEvent {
  defaultPrevented: boolean
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
}

/** Détermine si un clic sur un lien <a> doit être intercepté pour une navigation SPA fluide. */
export function isInternalNavigationClick(e: NavigationClickEvent): boolean {
  return (
    !e.defaultPrevented &&
    e.button === 0 &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey
  )
}

export interface StaticRoute {
  path: string
  priority: string
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'
}

/** Liste des routes canoniques indexables (hors /404). */
export function listStaticRoutes(params: {
  candidateIds: readonly CandidateId[]
  categoryIds: readonly ProgramCategoryId[]
  criterionIds: readonly RankingCriterionSlugId[]
}): readonly StaticRoute[] {
  const routes: StaticRoute[] = [{ path: '/', priority: '1.0', changefreq: 'weekly' }]

  for (const catId of params.categoryIds) {
    if (catId === 'economie') continue
    routes.push({
      path: programCategoryUrl(catId),
      priority: '0.85',
      changefreq: 'weekly',
    })
  }

  routes.push({ path: comparatorUrl(), priority: '0.9', changefreq: 'weekly' })
  routes.push({ path: rankingUrl(), priority: '0.9', changefreq: 'weekly' })
  routes.push({ path: myCandidateUrl(), priority: '0.9', changefreq: 'weekly' })

  for (const catId of params.categoryIds) {
    routes.push({
      path: domainRankingUrl(catId),
      priority: '0.8',
      changefreq: 'weekly',
    })
  }

  for (const critereId of params.criterionIds) {
    routes.push({
      path: macroRankingUrl(critereId),
      priority: '0.75',
      changefreq: 'weekly',
    })
  }

  for (const candId of params.candidateIds) {
    routes.push({
      path: candidateUrl(candId),
      priority: '0.9',
      changefreq: 'weekly',
    })
  }

  routes.push({ path: methodologyUrl(), priority: '0.7', changefreq: 'monthly' })
  routes.push({ path: sourcesUrl(), priority: '0.7', changefreq: 'monthly' })
  routes.push({ path: legalNoticeUrl(), priority: '0.3', changefreq: 'yearly' })

  return routes
}
