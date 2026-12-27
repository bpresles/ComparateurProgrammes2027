import { describe, expect, it } from 'bun:test'
import middleware, {
  prefersMarkdown,
  resolveCanonicalFromMarkdown,
  resolveMarkdownMirror,
} from './middleware'
import { SLUG_BY_CANDIDATE, SLUG_BY_CATEGORY } from './src/domain/navigation/routes'

describe('middleware — négociation Markdown et liens canoniques', () => {
  it('analyse strictement l’en-tête Accept selon RFC 9110', () => {
    expect(prefersMarkdown(null)).toBe(false)
    expect(prefersMarkdown('')).toBe(false)
    expect(prefersMarkdown('*/*')).toBe(false)
    expect(prefersMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8')).toBe(false)
    expect(prefersMarkdown('text/markdown;q=0')).toBe(false)
    expect(prefersMarkdown('text/html;q=0.9, text/markdown;q=0.5')).toBe(false)

    expect(prefersMarkdown('text/markdown')).toBe(true)
    expect(prefersMarkdown('text/x-markdown')).toBe(true)
    expect(prefersMarkdown('text/markdown, text/html;q=0.9')).toBe(true)
    expect(prefersMarkdown('text/html;q=0.5, text/markdown;q=0.8')).toBe(true)
    expect(prefersMarkdown('text/html;q=0.8, text/markdown;q=0.8')).toBe(true)
    expect(prefersMarkdown('TEXT/MARKDOWN; charset=utf-8')).toBe(true)
  })

  it('couvre exactement tous les slugs candidats et thématiques du routeur', () => {
    for (const slug of Object.values(SLUG_BY_CANDIDATE)) {
      expect(resolveMarkdownMirror(`/candidats/${slug}`)).toEqual({
        mdPath: `/llms/candidats/${slug}.md`,
        canonicalPath: `/candidats/${slug}`,
      })
      expect(resolveCanonicalFromMarkdown(`/llms/candidats/${slug}.md`)).toBe(
        `/candidats/${slug}`,
      )
    }

    for (const [catId, slug] of Object.entries(SLUG_BY_CATEGORY)) {
      if (catId === 'economie') {
        expect(resolveMarkdownMirror('/')).toEqual({
          mdPath: '/llms/programmes/economie.md',
          canonicalPath: '/',
        })
        expect(resolveCanonicalFromMarkdown('/llms/programmes/economie.md')).toBe('/')
      } else {
        expect(resolveMarkdownMirror(`/programmes/${slug}`)).toEqual({
          mdPath: `/llms/programmes/${slug}.md`,
          canonicalPath: `/programmes/${slug}`,
        })
        expect(resolveCanonicalFromMarkdown(`/llms/programmes/${slug}.md`)).toBe(
          `/programmes/${slug}`,
        )
      }
    }

    expect(resolveMarkdownMirror('/sources')).toEqual({
      mdPath: '/llms/sources.md',
      canonicalPath: '/sources',
    })
    expect(resolveCanonicalFromMarkdown('/llms/sources.md')).toBe('/sources')

    // Routes exclues / dynamiques
    expect(resolveMarkdownMirror('/qui-veut-etre-mon-president/token123')).toBeNull()
    expect(resolveMarkdownMirror('/p/token123')).toBeNull()
    expect(resolveMarkdownMirror('/og/podium/token123/card.png')).toBeNull()
    expect(resolveMarkdownMirror('/api/podium')).toBeNull()
    expect(resolveMarkdownMirror('/assets/index.js')).toBeNull()
    expect(resolveMarkdownMirror('/mentions-legales')).toBeNull()
    expect(resolveMarkdownMirror('/inexistant')).toBeNull()
  })

  it('réécrit vers le miroir Markdown quand Accept: text/markdown est envoyé', () => {
    const req = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/candidats/raphael-glucksmann',
      { headers: { Accept: 'text/markdown' } },
    )
    const res = middleware(req)
    expect(res.headers.get('x-middleware-rewrite')).toBe(
      'https://comparateur-programmes-2027.balivernologie.info/llms/candidats/raphael-glucksmann.md',
    )
    expect(res.headers.get('Vary')).toBe('Accept')
    expect(res.headers.get('Content-Type')).toBe('text/markdown; charset=utf-8')
    expect(res.headers.get('Link')).toContain(
      '<https://comparateur-programmes-2027.balivernologie.info/candidats/raphael-glucksmann>; rel="canonical"',
    )
  })

  it('laisse passer les navigateurs avec Vary: Accept et Link alternate Markdown', () => {
    const req = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/programmes/sante',
      { headers: { Accept: 'text/html,application/xhtml+xml,*/*;q=0.8' } },
    )
    const res = middleware(req)
    expect(res.headers.get('x-middleware-next')).toBe('1')
    expect(res.headers.get('x-middleware-rewrite')).toBeNull()
    expect(res.headers.get('Vary')).toBe('Accept')
    expect(res.headers.get('Link')).toContain(
      '<https://comparateur-programmes-2027.balivernologie.info/llms/programmes/sante.md>; rel="alternate"; type="text/markdown"',
    )
  })

  it('ajoute Link rel=canonical sur les miroirs /llms/**/*.md et ignore les tokens sociaux', () => {
    const reqMd = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/llms/sources.md',
    )
    const resMd = middleware(reqMd)
    expect(resMd.headers.get('x-middleware-next')).toBe('1')
    expect(resMd.headers.get('Link')).toContain(
      '<https://comparateur-programmes-2027.balivernologie.info/sources>; rel="canonical"',
    )

    for (const p of ['/p/abc', '/qui-veut-etre-mon-president/abc']) {
      const req = new Request(`https://comparateur-programmes-2027.balivernologie.info${p}`, {
        headers: { Accept: 'text/markdown' },
      })
      const res = middleware(req)
      expect(res.headers.get('x-middleware-next')).toBe('1')
      expect(res.headers.get('x-middleware-rewrite')).toBeNull()
    }
  })
})
