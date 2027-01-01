/** Source de vérité unique et ultra-légère des slugs de navigation (sans import data/). */
import type { ProgramCategoryId } from '../programs/types.js'
import type { CandidateId, ExecutionScenario } from '../shared/types.js'

export const DEFAULT_SCENARIO: ExecutionScenario = 'rupture'

export type RankingCriterionSlugId =
  | 'global'
  | 'growth'
  | 'unemployment'
  | 'deficit'
  | 'debt'
  | 'gini'
  | 'poverty'
  | 'purchasingPower'

export const ROUTE_404 = '/404'

export const SLUG_BY_CANDIDATE: Record<CandidateId, string> = {
  glucksmann: 'raphael-glucksmann',
  lepen: 'marine-le-pen',
  lisnard: 'david-lisnard',
  melenchon: 'jean-luc-melenchon',
  philippe: 'edouard-philippe',
  polony: 'natacha-polony',
  retailleau: 'bruno-retailleau',
}

const CANDIDAT_PAR_SLUG: Record<string, CandidateId> = {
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

export const SLUG_BY_CATEGORY: Record<ProgramCategoryId, string> = {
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

const CATEGORIE_PAR_SLUG: Record<string, ProgramCategoryId> = {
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

export const SLUG_BY_CRITERION: Record<RankingCriterionSlugId, string> = {
  global: 'global',
  growth: 'croissance',
  unemployment: 'chomage',
  deficit: 'deficit',
  debt: 'dette',
  gini: 'gini',
  poverty: 'pauvrete',
  purchasingPower: 'pouvoir-achat',
}

const CRITERE_PAR_SLUG: Record<string, RankingCriterionSlugId> = {
  global: 'global',
  croissance: 'growth',
  chomage: 'unemployment',
  deficit: 'deficit',
  dette: 'debt',
  gini: 'gini',
  pauvrete: 'poverty',
  'pouvoir-achat': 'purchasingPower',
  pouvoirachat: 'purchasingPower',
}

export const CANDIDATE_SLUGS_SET: ReadonlySet<string> = new Set(Object.values(SLUG_BY_CANDIDATE))

export const CRITERION_SLUGS_SET: ReadonlySet<string> = new Set(Object.values(SLUG_BY_CRITERION))

/** Slugs canoniques de `/programmes/:slug` (hors `economie` qui est servi à `/`). */
export const PROGRAM_SLUGS_SET: ReadonlySet<string> = new Set(
  Object.entries(SLUG_BY_CATEGORY)
    .filter(([id]) => id !== 'economie')
    .map(([, slug]) => slug),
)

export function resolveCandidateSlug(slug: string): CandidateId | null {
  return CANDIDAT_PAR_SLUG[slug.toLowerCase()] ?? null
}

export function resolveCategorySlug(slug: string): ProgramCategoryId | null {
  return CATEGORIE_PAR_SLUG[slug.toLowerCase()] ?? null
}

export function resolveCriterionSlug(slug: string): RankingCriterionSlugId | null {
  return CRITERE_PAR_SLUG[slug.toLowerCase()] ?? null
}

/** Normalise un pathname HTTP (collapse //, /index.html -> /, retire / final sauf /). */
export function normalizePathname(pathname: string): string {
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
