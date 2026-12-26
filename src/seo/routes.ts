import { CANDIDATS } from '../data/candidats'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques'
import { CRITERES_CLASSEMENT, type CritereClassement } from '../model/classement'
import type { DomaineClassement } from '../model/classementDomaines'
import type { CategorieProgrammeId } from '../model/programmesTypes'
import type { CandidatId } from '../model/types'

export const ROUTE_404 = '/404'

export const SLUG_PAR_CANDIDAT: Record<CandidatId, string> = {
  glucksmann: 'raphael-glucksmann',
  lepen: 'marine-le-pen',
  lisnard: 'david-lisnard',
  melenchon: 'jean-luc-melenchon',
  philippe: 'edouard-philippe',
  polony: 'natacha-polony',
  retailleau: 'bruno-retailleau',
}

const CANDIDAT_PAR_SLUG: Record<string, CandidatId> = {
  'raphael-glucksmann': 'glucksmann',
  'marine-le-pen': 'lepen',
  'david-lisnard': 'lisnard',
  'jean-luc-melenchon': 'melenchon',
  'edouard-philippe': 'philippe',
  'natacha-polony': 'polony',
  'bruno-retailleau': 'retailleau',
  // Alias courts acceptés pour rétro-compatibilité et redirections
  glucksmann: 'glucksmann',
  lepen: 'lepen',
  lisnard: 'lisnard',
  melenchon: 'melenchon',
  philippe: 'philippe',
  polony: 'polony',
  retailleau: 'retailleau',
}

export const SLUG_PAR_CATEGORIE: Record<CategorieProgrammeId, string> = {
  economie: 'economie',
  emploi: 'emploi',
  ecologie: 'ecologie',
  education: 'education',
  sante: 'sante',
  retraite: 'retraite',
  democratie: 'democratie',
  finances_publiques: 'finances-publiques',
  culture: 'culture',
  defense: 'defense',
  securite: 'securite',
  justice: 'justice',
  immigration: 'immigration',
  famille: 'famille',
  societe: 'societe',
  logement: 'logement',
  territoires: 'territoires',
  affaires_etrangeres: 'affaires-etrangeres',
}

const CATEGORIE_PAR_SLUG: Record<string, CategorieProgrammeId> = {
  economie: 'economie',
  emploi: 'emploi',
  ecologie: 'ecologie',
  education: 'education',
  sante: 'sante',
  retraite: 'retraite',
  democratie: 'democratie',
  'finances-publiques': 'finances_publiques',
  finances_publiques: 'finances_publiques',
  culture: 'culture',
  defense: 'defense',
  securite: 'securite',
  justice: 'justice',
  immigration: 'immigration',
  famille: 'famille',
  societe: 'societe',
  logement: 'logement',
  territoires: 'territoires',
  'affaires-etrangeres': 'affaires_etrangeres',
  affaires_etrangeres: 'affaires_etrangeres',
}

export const SLUG_PAR_CRITERE: Record<CritereClassement, string> = {
  global: 'global',
  croissance: 'croissance',
  chomage: 'chomage',
  deficit: 'deficit',
  dette: 'dette',
  gini: 'gini',
  pauvrete: 'pauvrete',
  pouvoirAchat: 'pouvoir-achat',
}

const CRITERE_PAR_SLUG: Record<string, CritereClassement> = {
  global: 'global',
  croissance: 'croissance',
  chomage: 'chomage',
  deficit: 'deficit',
  dette: 'dette',
  gini: 'gini',
  pauvrete: 'pauvrete',
  'pouvoir-achat': 'pouvoirAchat',
  pouvoirachat: 'pouvoirAchat',
}

export function resoudreCandidatSlug(slug: string): CandidatId | null {
  return CANDIDAT_PAR_SLUG[slug.toLowerCase()] ?? null
}

export function resoudreCategorieSlug(slug: string): CategorieProgrammeId | null {
  return CATEGORIE_PAR_SLUG[slug.toLowerCase()] ?? null
}

export function resoudreCritereSlug(slug: string): CritereClassement | null {
  return CRITERE_PAR_SLUG[slug.toLowerCase()] ?? null
}

export function urlAccueil(): string {
  return '/'
}

export function urlCategorieProgramme(cat: CategorieProgrammeId): string {
  return cat === 'economie' ? '/' : `/programmes/${SLUG_PAR_CATEGORIE[cat]}`
}

export function urlComparateur(): string {
  return '/comparateur'
}

export function urlClassement(): string {
  return '/classement'
}

export function urlMonCandidat(): string {
  return '/qui-veut-etre-mon-president'
}

export function urlClassementDomaine(domaine: DomaineClassement): string {
  return domaine === 'global-domaines' ? '/classement' : `/classement/${SLUG_PAR_CATEGORIE[domaine]}`
}

export function urlClassementMacro(critere: CritereClassement): string {
  return `/classement/economie/${SLUG_PAR_CRITERE[critere]}`
}

export function urlCandidat(id: CandidatId): string {
  return `/candidats/${SLUG_PAR_CANDIDAT[id]}`
}

export function urlMethode(): string {
  return '/methode'
}

export function urlSources(): string {
  return '/sources'
}

export function urlMentionsLegales(): string {
  return '/mentions-legales'
}

/** Normalise un pathname HTTP (collapse //, /index.html -> /, retire / final sauf /). */
export function normaliserPathname(pathname: string): string {
  let p = pathname.trim() || '/'
  if (!p.startsWith('/')) p = `/${p}`
  p = p.replace(/\/{2,}/g, '/')
  if (p === '/index.html') return '/'
  if (p.endsWith('/index.html')) {
    p = p.slice(0, -'/index.html'.length) || '/'
  }
  if (p.length > 1 && p.endsWith('/')) {
    p = p.slice(0, -1)
  }
  return p
}

export interface EvenementClicNavigation {
  defaultPrevented: boolean
  button: number
  metaKey: boolean
  ctrlKey: boolean
  shiftKey: boolean
  altKey: boolean
}

/** Détermine si un clic sur un lien <a> doit être intercepté pour une navigation SPA fluide. */
export function estClicNavigationInterne(e: EvenementClicNavigation): boolean {
  return (
    !e.defaultPrevented &&
    e.button === 0 &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.shiftKey &&
    !e.altKey
  )
}

export interface RouteStatique {
  path: string
  priority: string
  changefreq: 'daily' | 'weekly' | 'monthly' | 'yearly'
}

/** Liste des routes canoniques indexables (hors /404). */
export function listerRoutesStatiques(): readonly RouteStatique[] {
  const routes: RouteStatique[] = [{ path: '/', priority: '1.0', changefreq: 'weekly' }]

  for (const cat of CATEGORIES_PROGRAMMES) {
    if (cat.id === 'economie') continue
    routes.push({
      path: urlCategorieProgramme(cat.id),
      priority: '0.85',
      changefreq: 'weekly',
    })
  }

  routes.push({ path: urlComparateur(), priority: '0.9', changefreq: 'weekly' })
  routes.push({ path: urlClassement(), priority: '0.9', changefreq: 'weekly' })
  routes.push({ path: urlMonCandidat(), priority: '0.9', changefreq: 'weekly' })

  for (const cat of CATEGORIES_PROGRAMMES) {
    routes.push({
      path: urlClassementDomaine(cat.id),
      priority: '0.8',
      changefreq: 'weekly',
    })
  }

  for (const critere of CRITERES_CLASSEMENT) {
    routes.push({
      path: urlClassementMacro(critere.id),
      priority: '0.75',
      changefreq: 'weekly',
    })
  }

  for (const cand of CANDIDATS) {
    routes.push({
      path: urlCandidat(cand.id),
      priority: '0.9',
      changefreq: 'weekly',
    })
  }

  routes.push({ path: urlMethode(), priority: '0.7', changefreq: 'monthly' })
  routes.push({ path: urlSources(), priority: '0.7', changefreq: 'monthly' })
  routes.push({ path: urlMentionsLegales(), priority: '0.3', changefreq: 'yearly' })

  return routes
}
