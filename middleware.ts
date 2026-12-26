import { next, rewrite } from '@vercel/functions'

const DEFAULT_ORIGIN = 'https://comparateur-programmes-2027.balivernologie.info'

const PROGRAMME_SLUGS = new Set([
  'emploi',
  'ecologie',
  'education',
  'sante',
  'retraite',
  'democratie',
  'finances-publiques',
  'culture',
  'defense',
  'securite',
  'justice',
  'immigration',
  'famille',
  'societe',
  'logement',
  'territoires',
  'affaires-etrangeres',
])

const CANDIDAT_SLUGS = new Set([
  'raphael-glucksmann',
  'marine-le-pen',
  'david-lisnard',
  'jean-luc-melenchon',
  'edouard-philippe',
  'natacha-polony',
  'bruno-retailleau',
])

function normaliserPath(pathname: string): string {
  let p = pathname.trim() || '/'
  if (!p.startsWith('/')) p = `/${p}`
  p = p.replace(/\/{2,}/g, '/')
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
  return p
}

function resoudreOrigine(url: URL): string {
  const host = url.hostname.toLowerCase()
  if (host === 'localhost' || host === '127.0.0.1' || host.endsWith('.vercel.app')) {
    return url.origin.replace(/\/+$/, '')
  }
  return DEFAULT_ORIGIN
}

/**
 * Parseur RFC 9110 strict de l'en-tête `Accept`.
 * Retourne `true` uniquement si `text/markdown` (ou `text/x-markdown`) est explicitement
 * demandé avec `q > 0` et une qualité >= à celle de `text/html` (si présent).
 */
export function prefereMarkdown(acceptHeader: string | null): boolean {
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
export function resoudreMiroirMarkdown(
  pathname: string,
): { mdPath: string; canonicalPath: string } | null {
  const path = normaliserPath(pathname)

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
    if (!slug.includes('/') && PROGRAMME_SLUGS.has(slug)) {
      return { mdPath: `/llms/programmes/${slug}.md`, canonicalPath: `/programmes/${slug}` }
    }
    return null
  }
  if (path.startsWith('/candidats/')) {
    const slug = path.slice('/candidats/'.length)
    if (!slug.includes('/') && CANDIDAT_SLUGS.has(slug)) {
      return { mdPath: `/llms/candidats/${slug}.md`, canonicalPath: `/candidats/${slug}` }
    }
    return null
  }

  return null
}

/** Retourne l'URL canonique HTML correspondant à un miroir Markdown sous `/llms/`. */
export function resoudreCanonicalDepuisMarkdown(pathname: string): string | null {
  const path = normaliserPath(pathname)

  if (path === '/llms/programmes/economie.md') return '/'
  if (path === '/llms/classement.md') return '/classement'
  if (path === '/llms/comparateur.md') return '/comparateur'
  if (path === '/llms/methode.md') return '/methode'
  if (path === '/llms/sources.md') return '/sources'
  if (path === '/llms/qui-veut-etre-mon-president.md') return '/qui-veut-etre-mon-president'

  if (path.startsWith('/llms/programmes/') && path.endsWith('.md')) {
    const slug = path.slice('/llms/programmes/'.length, -'.md'.length)
    if (!slug.includes('/') && PROGRAMME_SLUGS.has(slug)) {
      return `/programmes/${slug}`
    }
    return null
  }
  if (path.startsWith('/llms/candidats/') && path.endsWith('.md')) {
    const slug = path.slice('/llms/candidats/'.length, -'.md'.length)
    if (!slug.includes('/') && CANDIDAT_SLUGS.has(slug)) {
      return `/candidats/${slug}`
    }
    return null
  }

  return null
}

function urlAbsolue(origin: string, path: string): string {
  return path === '/' ? `${origin}/` : `${origin}${path}`
}

export default function middleware(request: Request): Response {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return next()
  }

  const url = new URL(request.url)
  const origin = resoudreOrigine(url)

  const canonicalDepuisMd = resoudreCanonicalDepuisMarkdown(url.pathname)
  if (canonicalDepuisMd) {
    const canonicalUrl = urlAbsolue(origin, canonicalDepuisMd)
    return next({
      headers: {
        Link: `<${canonicalUrl}>; rel="canonical", <${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
      },
    })
  }

  const miroir = resoudreMiroirMarkdown(url.pathname)
  if (!miroir) {
    return next()
  }

  if (prefereMarkdown(request.headers.get('accept'))) {
    const canonicalUrl = urlAbsolue(origin, miroir.canonicalPath)
    return rewrite(new URL(miroir.mdPath, request.url), {
      headers: {
        Vary: 'Accept',
        'Content-Type': 'text/markdown; charset=utf-8',
        Link: `<${canonicalUrl}>; rel="canonical", <${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
      },
    })
  }

  return next({
    headers: {
      Vary: 'Accept',
      Link: `<${origin}${miroir.mdPath}>; rel="alternate"; type="text/markdown", <${origin}/llms.txt>; rel="alternate"; type="text/plain"`,
    },
  })
}

export const config = {
  matcher: [
    '/',
    '/programmes/:slug',
    '/candidats/:slug',
    '/classement',
    '/classement/:path*',
    '/comparateur',
    '/methode',
    '/sources',
    '/qui-veut-etre-mon-president',
    '/llms/:path*',
  ],
}
