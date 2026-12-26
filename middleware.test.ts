import { describe, expect, it } from 'bun:test'
import middleware, {
  prefereMarkdown,
  resoudreCanonicalDepuisMarkdown,
  resoudreMiroirMarkdown,
} from './middleware'
import { SLUG_PAR_CANDIDAT, SLUG_PAR_CATEGORIE } from './src/seo/routes'

describe('middleware — négociation Markdown et liens canoniques', () => {
  it('analyse strictement l’en-tête Accept selon RFC 9110', () => {
    expect(prefereMarkdown(null)).toBe(false)
    expect(prefereMarkdown('')).toBe(false)
    expect(prefereMarkdown('*/*')).toBe(false)
    expect(prefereMarkdown('text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8')).toBe(false)
    expect(prefereMarkdown('text/markdown;q=0')).toBe(false)
    expect(prefereMarkdown('text/html;q=0.9, text/markdown;q=0.5')).toBe(false)

    expect(prefereMarkdown('text/markdown')).toBe(true)
    expect(prefereMarkdown('text/x-markdown')).toBe(true)
    expect(prefereMarkdown('text/markdown, text/html;q=0.9')).toBe(true)
    expect(prefereMarkdown('text/html;q=0.5, text/markdown;q=0.8')).toBe(true)
    expect(prefereMarkdown('text/html;q=0.8, text/markdown;q=0.8')).toBe(true)
    expect(prefereMarkdown('TEXT/MARKDOWN; charset=utf-8')).toBe(true)
  })

  it('couvre exactement tous les slugs candidats et thématiques du routeur', () => {
    for (const slug of Object.values(SLUG_PAR_CANDIDAT)) {
      expect(resoudreMiroirMarkdown(`/candidats/${slug}`)).toEqual({
        mdPath: `/llms/candidats/${slug}.md`,
        canonicalPath: `/candidats/${slug}`,
      })
      expect(resoudreCanonicalDepuisMarkdown(`/llms/candidats/${slug}.md`)).toBe(
        `/candidats/${slug}`,
      )
    }

    for (const [catId, slug] of Object.entries(SLUG_PAR_CATEGORIE)) {
      if (catId === 'economie') {
        expect(resoudreMiroirMarkdown('/')).toEqual({
          mdPath: '/llms/programmes/economie.md',
          canonicalPath: '/',
        })
        expect(resoudreCanonicalDepuisMarkdown('/llms/programmes/economie.md')).toBe('/')
      } else {
        expect(resoudreMiroirMarkdown(`/programmes/${slug}`)).toEqual({
          mdPath: `/llms/programmes/${slug}.md`,
          canonicalPath: `/programmes/${slug}`,
        })
        expect(resoudreCanonicalDepuisMarkdown(`/llms/programmes/${slug}.md`)).toBe(
          `/programmes/${slug}`,
        )
      }
    }

    expect(resoudreMiroirMarkdown('/sources')).toEqual({
      mdPath: '/llms/sources.md',
      canonicalPath: '/sources',
    })
    expect(resoudreCanonicalDepuisMarkdown('/llms/sources.md')).toBe('/sources')

    // Routes exclues / dynamiques
    expect(resoudreMiroirMarkdown('/qui-veut-etre-mon-president/token123')).toBeNull()
    expect(resoudreMiroirMarkdown('/p/token123')).toBeNull()
    expect(resoudreMiroirMarkdown('/og/podium/token123/card.png')).toBeNull()
    expect(resoudreMiroirMarkdown('/api/podium')).toBeNull()
    expect(resoudreMiroirMarkdown('/assets/index.js')).toBeNull()
    expect(resoudreMiroirMarkdown('/mentions-legales')).toBeNull()
    expect(resoudreMiroirMarkdown('/inexistant')).toBeNull()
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
