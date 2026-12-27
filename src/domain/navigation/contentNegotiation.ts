/** Logique pure de négociation de contenu Markdown (RFC 9110) et résolution des miroirs `/llms/`. */
import { CANDIDATE_SLUGS_SET, normalizePathname, PROGRAM_SLUGS_SET } from './slugs.js'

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
      const m = /^q\s*=\s*(.+)$/i.exec(parts[i])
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
  if (path === '/classement' || path.startsWith('/classement/')) {
    return { mdPath: '/llms/classement.md', canonicalPath: path }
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

function absoluteUrl(origin: string, path: string): string {
  return path === '/' ? `${origin}/` : `${origin}${path}`
}

export type NegotiationDecision =
  | { readonly type: 'next'; readonly headers?: Readonly<Record<string, string>> }
  | { readonly type: 'rewrite'; readonly destinationPath: string; readonly headers: Readonly<Record<string, string>> }

export function decideNegotiationResponse({
  method,
  pathname,
  acceptHeader,
  origin,
}: {
  method: string
  pathname: string
  acceptHeader: string | null
  origin: string
}): NegotiationDecision {
  if (method !== 'GET' && method !== 'HEAD') {
    return { type: 'next' }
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

  const miroir = resolveMarkdownMirror(pathname)
  if (!miroir) {
    return { type: 'next' }
  }

  if (prefersMarkdown(acceptHeader)) {
    const canonicalUrl = absoluteUrl(origin, miroir.canonicalPath)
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

  return {
    type: 'next',
    headers: {
      Vary: 'Accept',
      Link: `<${origin}${miroir.mdPath}>; rel="alternate"; type="text/markdown", <${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
    },
  }
}
