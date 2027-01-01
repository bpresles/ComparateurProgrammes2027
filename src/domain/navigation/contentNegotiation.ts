/** Logique pure de négociation de contenu Markdown (RFC 9110), redirections legacy et liens canoniques. */
import {
  CANDIDATE_SLUGS_SET,
  CRITERION_SLUGS_SET,
  DEFAULT_SCENARIO,
  normalizePathname,
  PROGRAM_SLUGS_SET,
  resolveCandidateSlug,
  resolveCategorySlug,
  resolveCriterionSlug,
  SLUG_BY_CANDIDATE,
  SLUG_BY_CATEGORY,
  SLUG_BY_CRITERION,
} from './slugs.js'

export interface MarkdownMirror {
  readonly mdPath: string
  readonly canonicalPath: string
}

export function resolveHttpOrigin(
  url: URL,
  defaultOrigin: string,
  envSiteUrl?: string,
): string {
  if (envSiteUrl && envSiteUrl.trim().length > 0) {
    return envSiteUrl.trim().replace(/\/+$/, '')
  }
  const host = url.hostname.toLowerCase()
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.vercel.app')) {
    return url.origin.replace(/\/+$/, '')
  }
  return defaultOrigin
}

/**
 * Parseur RFC 9110 strict de l'en-tête `Accept`.
 * Retourne `true` uniquement si `text/markdown` (ou `text/x-markdown`) est explicitement
 * demandé avec `q > 0` et une qualité >= à celle de `text/html` (si présent).
 */
export function prefersMarkdown(acceptHeader: string | null): boolean {
  if (!acceptHeader) return false

  let qMarkdown = -1
  let qHtml = -1

  for (const rawEntry of acceptHeader.split(',')) {
    const entry = rawEntry.trim()
    if (!entry) continue
    const parts = entry.split(';').map((s) => s.trim())
    const mediaType = parts[0]?.toLowerCase()
    if (!mediaType) continue

    let q = 1
    let qInvalide = false
    for (let i = 1; i < parts.length; i++) {
      const part = parts[i]
      if (part === undefined) continue
      const m = /^q\s*=\s*(.+)$/i.exec(part)
      if (!m) continue
      const parsed = Number(m[1])
      if (!Number.isFinite(parsed) || parsed < 0 || parsed > 1) {
        qInvalide = true
        break
      }
      q = parsed
    }
    if (qInvalide) continue

    if (mediaType === 'text/markdown' || mediaType === 'text/x-markdown') {
      if (q > qMarkdown) qMarkdown = q
    } else if (mediaType === 'text/html') {
      if (q > qHtml) qHtml = q
    }
  }

  if (qMarkdown <= 0) return false
  if (qHtml >= 0 && qMarkdown < qHtml) return false
  return true
}

/** Associe une route HTML canonique à son miroir Markdown sous `/llms/`. */
export function resolveMarkdownMirror(pathname: string): MarkdownMirror | null {
  const path = normalizePathname(pathname)

  if (path === '/') {
    return { mdPath: '/llms/programmes/economie.md', canonicalPath: '/' }
  }
  if (path === '/comparateur') {
    return { mdPath: '/llms/comparateur.md', canonicalPath: '/comparateur' }
  }
  if (path === '/methode') {
    return { mdPath: '/llms/methode.md', canonicalPath: '/methode' }
  }
  if (path === '/sources') {
    return { mdPath: '/llms/sources.md', canonicalPath: '/sources' }
  }
  if (path === '/qui-veut-etre-mon-president') {
    return {
      mdPath: '/llms/qui-veut-etre-mon-president.md',
      canonicalPath: '/qui-veut-etre-mon-president',
    }
  }
  if (path === '/classement') {
    return { mdPath: '/llms/classement.md', canonicalPath: '/classement' }
  }
  if (path.startsWith('/classement/economie/')) {
    const slug = path.slice('/classement/economie/'.length)
    if (!slug.includes('/') && CRITERION_SLUGS_SET.has(slug)) {
      return { mdPath: '/llms/classement.md', canonicalPath: `/classement/economie/${slug}` }
    }
    return null
  }
  if (path.startsWith('/classement/')) {
    const slug = path.slice('/classement/'.length)
    if (!slug.includes('/') && (slug === 'economie' || PROGRAM_SLUGS_SET.has(slug))) {
      return { mdPath: '/llms/classement.md', canonicalPath: `/classement/${slug}` }
    }
    return null
  }
  if (path.startsWith('/programmes/')) {
    const slug = path.slice('/programmes/'.length)
    if (!slug.includes('/') && PROGRAM_SLUGS_SET.has(slug)) {
      return { mdPath: `/llms/programmes/${slug}.md`, canonicalPath: `/programmes/${slug}` }
    }
    return null
  }
  if (path.startsWith('/candidats/')) {
    const slug = path.slice('/candidats/'.length)
    if (!slug.includes('/') && CANDIDATE_SLUGS_SET.has(slug)) {
      return { mdPath: `/llms/candidats/${slug}.md`, canonicalPath: `/candidats/${slug}` }
    }
    return null
  }

  return null
}

/** Retourne l'URL canonique HTML correspondant à un miroir Markdown sous `/llms/`. */
export function resolveCanonicalFromMarkdown(pathname: string): string | null {
  const path = normalizePathname(pathname)

  if (path === '/llms/programmes/economie.md') return '/'
  if (path === '/llms/classement.md') return '/classement'
  if (path === '/llms/comparateur.md') return '/comparateur'
  if (path === '/llms/methode.md') return '/methode'
  if (path === '/llms/sources.md') return '/sources'
  if (path === '/llms/qui-veut-etre-mon-president.md') return '/qui-veut-etre-mon-president'

  if (path.startsWith('/llms/programmes/') && path.endsWith('.md')) {
    const slug = path.slice('/llms/programmes/'.length, -'.md'.length)
    if (!slug.includes('/') && PROGRAM_SLUGS_SET.has(slug)) {
      return `/programmes/${slug}`
    }
    return null
  }
  if (path.startsWith('/llms/candidats/') && path.endsWith('.md')) {
    const slug = path.slice('/llms/candidats/'.length, -'.md'.length)
    if (!slug.includes('/') && CANDIDATE_SLUGS_SET.has(slug)) {
      return `/candidats/${slug}`
    }
    return null
  }

  return null
}

const LEGACY_ROOT_PARAMS = [
  'vue',
  'categorie',
  'domaine',
  'critere',
  'candidat',
  'candidats',
  'annee',
  'reference',
] as const

const LEGACY_ROUTING_ONLY_PARAMS = [
  'vue',
  'categorie',
  'domaine',
  'critere',
  'candidat',
] as const

function stripRedundantDefaultParams(targetPath: string, params: URLSearchParams): boolean {
  let modified = false
  if (params.get('scenario') === DEFAULT_SCENARIO) {
    params.delete('scenario')
    modified = true
  }
  if (params.get('modeEval') === 'fond') {
    params.delete('modeEval')
    modified = true
  }
  if (targetPath === '/comparateur' && params.get('annee') === '2032') {
    params.delete('annee')
    modified = true
  }
  if (
    targetPath.startsWith('/classement/economie/') &&
    params.get('horizon') === '2027-2035'
  ) {
    params.delete('horizon')
    modified = true
  }
  return modified
}

function resolveLegacyRootPathname(q: URLSearchParams): string {
  const vueParam = q.get('vue')
  const vue =
    vueParam === 'comparateur' ||
    vueParam === 'classement' ||
    vueParam === 'mentions-legales' ||
    vueParam === 'appreciation' ||
    vueParam === 'methode' ||
    vueParam === 'sources' ||
    vueParam === 'programmes'
      ? vueParam
      : q.has('candidats') || q.has('annee') || q.has('reference')
        ? 'comparateur'
        : 'programmes'

  if (vue === 'comparateur') return '/comparateur'
  if (vue === 'methode') return '/methode'
  if (vue === 'sources') return '/sources'
  if (vue === 'mentions-legales') return '/mentions-legales'

  if (vue === 'appreciation') {
    const candParam = q.get('candidat')
    const cand = candParam ? resolveCandidateSlug(candParam) : null
    return `/candidats/${SLUG_BY_CANDIDATE[cand ?? 'melenchon']}`
  }

  if (vue === 'classement') {
    const domParam = q.get('domaine')
    const critParam = q.get('critere')
    const horParam = q.get('horizon')
    const estAncienLienMacro =
      domParam === 'macro' || (domParam === null && (critParam !== null || horParam !== null))

    if (domParam === 'global-domaines') return '/classement'
    if (estAncienLienMacro) {
      const crit = critParam && critParam !== 'programme' ? resolveCriterionSlug(critParam) : null
      return `/classement/economie/${SLUG_BY_CRITERION[crit ?? 'global']}`
    }
    const dom = domParam ? resolveCategorySlug(domParam) : null
    if (!dom) return '/classement'
    if (dom === 'economie' && critParam && critParam !== 'programme') {
      const crit = resolveCriterionSlug(critParam)
      return crit ? `/classement/economie/${SLUG_BY_CRITERION[crit]}` : '/classement/economie'
    }
    return `/classement/${SLUG_BY_CATEGORY[dom]}`
  }

  const catParam = q.get('categorie')
  const cat = catParam ? resolveCategorySlug(catParam) : null
  return !cat || cat === 'economie' ? '/' : `/programmes/${SLUG_BY_CATEGORY[cat]}`
}

/**
 * Résout une redirection 301 vers le chemin propre canonique lorsque l'URL utilise
 * des paramètres legacy pré-SSG (`?vue=...`, `?categorie=...`, etc.) ou des options par défaut redondantes.
 */
export function resolveCanonicalQueryRedirect(pathname: string, search: string): string | null {
  if (!search || search === '?') return null

  const path = normalizePathname(pathname)
  const q = new URLSearchParams(search)

  if (path === '/' && LEGACY_ROOT_PARAMS.some((k) => q.has(k))) {
    const targetPath = resolveLegacyRootPathname(q)
    const nextParams = new URLSearchParams(q)
    for (const key of LEGACY_ROUTING_ONLY_PARAMS) {
      nextParams.delete(key)
    }
    if (targetPath !== '/comparateur') {
      nextParams.delete('candidats')
      nextParams.delete('annee')
      nextParams.delete('reference')
    }
    stripRedundantDefaultParams(targetPath, nextParams)
    const qs = nextParams.toString()
    const destination = qs ? `${targetPath}?${qs}` : targetPath
    return destination === `${path}${search}` ? null : destination
  }

  const estRouteConnue = path === '/mentions-legales' || resolveMarkdownMirror(path) !== null
  if (!estRouteConnue) return null

  const nextParams = new URLSearchParams(q)
  if (!stripRedundantDefaultParams(path, nextParams)) return null

  const qs = nextParams.toString()
  const destination = qs ? `${path}?${qs}` : path
  return destination === `${path}${search}` ? null : destination
}

function absoluteUrl(origin: string, path: string): string {
  return path === '/' ? `${origin}/` : `${origin}${path}`
}

export type NegotiationDecision =
  | { readonly type: 'next'; readonly headers?: Readonly<Record<string, string>> }
  | {
      readonly type: 'redirect'
      readonly status: 301
      readonly location: string
      readonly headers?: Readonly<Record<string, string>>
    }
  | {
      readonly type: 'rewrite'
      readonly destinationPath: string
      readonly headers: Readonly<Record<string, string>>
    }

export function decideNegotiationResponse({
  method,
  pathname,
  search = '',
  acceptHeader,
  origin,
}: {
  method: string
  pathname: string
  search?: string
  acceptHeader: string | null
  origin: string
}): NegotiationDecision {
  if (method !== 'GET' && method !== 'HEAD') {
    return { type: 'next' }
  }

  const redirectPath = resolveCanonicalQueryRedirect(pathname, search)
  if (redirectPath) {
    return {
      type: 'redirect',
      status: 301,
      location: `${origin}${redirectPath}`,
    }
  }

  const canonicalDepuisMd = resolveCanonicalFromMarkdown(pathname)
  if (canonicalDepuisMd) {
    const canonicalUrl = absoluteUrl(origin, canonicalDepuisMd)
    return {
      type: 'next',
      headers: {
        Link: `<${canonicalUrl}>; rel="canonical", <${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
      },
    }
  }

  const hasQuery = Boolean(search && search !== '?')
  const normalizedPath = normalizePathname(pathname)
  if (normalizedPath === '/mentions-legales') {
    const canonicalUrl = absoluteUrl(origin, '/mentions-legales')
    const links = hasQuery
      ? [
          `<${canonicalUrl}>; rel="canonical"`,
          `<${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
        ]
      : [`<${origin}/llms.txt>; rel="alternate"; type="text/plain"`]
    return {
      type: 'next',
      headers: {
        Link: links.join(', '),
      },
    }
  }

  const miroir = resolveMarkdownMirror(pathname)
  if (!miroir) {
    return { type: 'next' }
  }

  const canonicalUrl = absoluteUrl(origin, miroir.canonicalPath)

  if (prefersMarkdown(acceptHeader)) {
    return {
      type: 'rewrite',
      destinationPath: miroir.mdPath,
      headers: {
        Vary: 'Accept',
        'Content-Type': 'text/markdown; charset=utf-8',
        Link: `<${canonicalUrl}>; rel="canonical", <${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
      },
    }
  }

  const linkParts: string[] = []
  if (hasQuery) {
    linkParts.push(`<${canonicalUrl}>; rel="canonical"`)
  }
  linkParts.push(
    `<${origin}${miroir.mdPath}>; rel="alternate"; type="text/markdown"`,
    `<${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
  )

  return {
    type: 'next',
    headers: {
      Vary: 'Accept',
      Link: linkParts.join(', '),
    },
  }
}
