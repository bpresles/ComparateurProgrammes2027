import { describe, expect, it } from 'bun:test'
import middleware, {
  prefersMarkdown,
  resolveCanonicalFromMarkdown,
  resolveCanonicalQueryRedirect,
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

    // Routes exclues / dynamiques / invalides
    expect(resolveMarkdownMirror('/qui-veut-etre-mon-president/token123')).toBeNull()
    expect(resolveMarkdownMirror('/p/token123')).toBeNull()
    expect(resolveMarkdownMirror('/og/podium/token123/card.png')).toBeNull()
    expect(resolveMarkdownMirror('/api/podium')).toBeNull()
    expect(resolveMarkdownMirror('/assets/index.js')).toBeNull()
    expect(resolveMarkdownMirror('/mentions-legales')).toBeNull()
    expect(resolveMarkdownMirror('/inexistant')).toBeNull()
    expect(resolveMarkdownMirror('/classement/inexistant')).toBeNull()
    expect(resolveMarkdownMirror('/classement/economie/inexistant')).toBeNull()
    expect(resolveMarkdownMirror('/classement/economie')).toEqual({
      mdPath: '/llms/classement.md',
      canonicalPath: '/classement/economie',
    })
    expect(resolveMarkdownMirror('/classement/economie/pouvoir-achat')).toEqual({
      mdPath: '/llms/classement.md',
      canonicalPath: '/classement/economie/pouvoir-achat',
    })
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

  it('redirige en 301 les anciennes URLs à query strings et paramètres par défaut sans boucle', () => {
    const cas: Array<[string, string, string]> = [
      ['/', '?scenario=rupture&categorie=economie', '/'],
      [
        '/',
        '?scenario=rupture&categorie=economie&compare=melenchon,glucksmann',
        '/?compare=melenchon%2Cglucksmann',
      ],
      ['/', '?categorie=ecologie&scenario=median', '/programmes/ecologie?scenario=median'],
      ['/', '?categorie=finances_publiques', '/programmes/finances-publiques'],
      ['/', '?vue=comparateur&candidats=lepen&annee=2032', '/comparateur?candidats=lepen'],
      ['/', '?candidats=lepen&reference=0', '/comparateur?candidats=lepen&reference=0'],
      ['/', '?vue=appreciation&candidat=melenchon', '/candidats/jean-luc-melenchon'],
      ['/', '?vue=classement&domaine=finances_publiques', '/classement/finances-publiques'],
      [
        '/',
        '?vue=classement&domaine=macro&critere=pouvoirAchat&horizon=2030',
        '/classement/economie/pouvoir-achat?horizon=2030',
      ],
      ['/', '?vue=classement&critere=dette&horizon=2027-2035', '/classement/economie/dette'],
      ['/', '?vue=methode', '/methode'],
      ['/', '?vue=sources', '/sources'],
      ['/', '?vue=mentions-legales', '/mentions-legales'],
      ['/programmes/ecologie', '?scenario=rupture&modeEval=fond', '/programmes/ecologie'],
      ['/comparateur', '?annee=2032&scenario=rupture', '/comparateur'],
      ['/classement/economie/dette', '?horizon=2027-2035', '/classement/economie/dette'],
    ]

    for (const [pathname, search, expected] of cas) {
      expect(resolveCanonicalQueryRedirect(pathname, search)).toBe(expected)
      // Aucune boucle de redirection sur la cible
      const cibleUrl = new URL(expected, 'https://comparateur-programmes-2027.balivernologie.info')
      expect(resolveCanonicalQueryRedirect(cibleUrl.pathname, cibleUrl.search)).toBeNull()
    }

    const req = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/?scenario=rupture&categorie=economie&compare=melenchon,glucksmann',
    )
    const res = middleware(req)
    expect(res.status).toBe(301)
    expect(res.headers.get('Location')).toBe(
      'https://comparateur-programmes-2027.balivernologie.info/?compare=melenchon%2Cglucksmann',
    )
  })

  it('émet un en-tête HTTP Link rel=canonical sur les URLs filtrées conservées en 200', () => {
    const reqCompare = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/?compare=melenchon,glucksmann',
      { headers: { Accept: 'text/html' } },
    )
    const resCompare = middleware(reqCompare)
    expect(resCompare.headers.get('x-middleware-next')).toBe('1')
    expect(resCompare.headers.get('Link')).toBe(
      '<https://comparateur-programmes-2027.balivernologie.info/>; rel="canonical", <https://comparateur-programmes-2027.balivernologie.info/llms/programmes/economie.md>; rel="alternate"; type="text/markdown", <https://comparateur-programmes-2027.balivernologie.info/llms.txt>; rel="alternate"; type="text/plain"',
    )

    const reqScenario = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/comparateur?scenario=median',
      { headers: { Accept: 'text/html' } },
    )
    const resScenario = middleware(reqScenario)
    expect(resScenario.headers.get('x-middleware-next')).toBe('1')
    expect(resScenario.headers.get('Link')).toContain(
      '<https://comparateur-programmes-2027.balivernologie.info/comparateur>; rel="canonical"',
    )

    const reqMentions = new Request(
      'https://comparateur-programmes-2027.balivernologie.info/mentions-legales?utm_source=test',
    )
    const resMentions = middleware(reqMentions)
    expect(resMentions.headers.get('x-middleware-next')).toBe('1')
    expect(resMentions.headers.get('Link')).toBe(
      '<https://comparateur-programmes-2027.balivernologie.info/mentions-legales>; rel="canonical", <https://comparateur-programmes-2027.balivernologie.info/llms.txt>; rel="alternate"; type="text/plain"',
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
