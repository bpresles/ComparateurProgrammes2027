import { describe, expect, it } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'
import { normalizePathname } from '../navigation/routes'
import { DEFAULT_SITE_URL, LICENSE_URL, PARENT_SITE_URL } from './siteConstants'

const _t = createTestModules()
const { computeComparison: computeComparison, resolveNavigation: resoudreNavigation } = _t
const { buildPageMetadata, serializeHeadHtml: serializeHeadHtml } = _t.seoMetadata
const { buildLlmsTxt } = _t.aiExports
const listStaticRoutes = () => resoudreNavigation.listStaticRoutes()
const readComparatorRoute = (pathname: string, search = '') =>
  resoudreNavigation.readRoute(pathname, search)
const buildComparatorUrl = (etat: Parameters<typeof resoudreNavigation.buildUrl>[0]) =>
  resoudreNavigation.buildUrl(etat)

describe('SEO — routes canoniques, métadonnées et données structurées', () => {
  const comparaison = computeComparison('median')
  const routes = listStaticRoutes()

  it('énumère exactement 57 routes canoniques uniques sans slash final (hors racine) ni camelCase pouvoirAchat', () => {
    expect(routes.length).toBe(57)
    const chemins = routes.map((r) => r.path)
    expect(new Set(chemins).size).toBe(57)
    expect(chemins).toContain('/sources')
    expect(chemins).toContain('/classement/economie/pouvoir-achat')
    expect(chemins).not.toContain('/classement/economie/pouvoirAchat')

    for (const p of chemins) {
      if (p !== '/') {
        expect(p.endsWith('/')).toBe(false)
      }
      expect(p.includes('?')).toBe(false)
      expect(normalizePathname(p)).toBe(p)
      // Aller-retour exact entre chemin statique et routeur
      const etat = readComparatorRoute(p, '')
      expect(etat.view).not.toBe('introuvable')
      expect(buildComparatorUrl(etat)).toBe(p)
    }
  })

  it('génère des titres uniques, descriptions uniques, canonicals, liens alternatifs IA et JSON-LD valides sur les 56 routes', () => {
    const titres = new Set<string>()
    const descriptions = new Set<string>()
    const canonicals = new Set<string>()

    for (const route of routes) {
      const etat = readComparatorRoute(route.path, '')
      const meta = buildPageMetadata(etat, comparaison, DEFAULT_SITE_URL)

      expect(meta.title.length).toBeGreaterThanOrEqual(25)
      expect(meta.title.length).toBeLessThanOrEqual(75)
      if (route.path.startsWith('/candidats/')) {
        expect(meta.title.length).toBeLessThanOrEqual(66)
      }
      expect(meta.title).toContain('Balivernologie')

      expect(meta.description.length).toBeGreaterThanOrEqual(80)
      expect(meta.description.length).toBeLessThanOrEqual(180)

      expect(meta.canonicalUrl.startsWith(DEFAULT_SITE_URL)).toBe(true)
      expect(meta.robots).toContain('index, follow')

      expect(titres.has(meta.title)).toBe(false)
      expect(descriptions.has(meta.description)).toBe(false)
      expect(canonicals.has(meta.canonicalUrl)).toBe(false)
      titres.add(meta.title)
      descriptions.add(meta.description)
      canonicals.add(meta.canonicalUrl)

      const head = serializeHeadHtml(meta)
      expect(head).toContain(`<link rel="canonical" href="${meta.canonicalUrl}" />`)
      expect(head).toContain(
        `<link rel="alternate" type="text/plain" href="${DEFAULT_SITE_URL}/llms.txt"`,
      )
      if (route.path !== '/mentions-legales') {
        expect(head).toContain('rel="alternate" type="text/markdown"')
      }
      expect(head).toContain('property="og:image"')
      expect(head).toContain('name="twitter:card"')

      const matchJsonLd = head.match(
        /<script id="seo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )
      expect(matchJsonLd).not.toBeNull()
      const parsed = JSON.parse(matchJsonLd![1]) as {
        '@context': string
        '@graph': Array<Record<string, unknown>>
      }
      expect(parsed['@context']).toBe('https://schema.org')
      const types = parsed['@graph'].map((n) => n['@type'])
      expect(types).toContain('WebSite')
      expect(types).toContain('Organization')

      const org = parsed['@graph'].find((n) => n['@type'] === 'Organization')!
      expect(org.url).toBe(`${PARENT_SITE_URL}/`)
      expect(org.sameAs).toEqual([`${PARENT_SITE_URL}/`, `${DEFAULT_SITE_URL}/`])
    }
  })

  it('produit les schémas spécialisés enrichis (Dataset complet, ImageObject Article, ItemList, FAQPage, BreadcrumbList)', () => {
    const graphPour = (path: string) => {
      const meta = buildPageMetadata(
        readComparatorRoute(path, ''),
        comparaison,
        DEFAULT_SITE_URL,
      )
      return meta.jsonLd['@graph'] as Array<Record<string, unknown>>
    }
    const typesPour = (path: string) => graphPour(path).map((n) => n['@type'])

    expect(typesPour('/')).toContain('Dataset')
    expect(typesPour('/programmes/ecologie')).toContain('BreadcrumbList')
    expect(typesPour('/comparateur')).toContain('WebApplication')
    expect(typesPour('/comparateur')).toContain('Dataset')
    expect(typesPour('/qui-veut-etre-mon-president')).toContain('WebApplication')
    expect(typesPour('/qui-veut-etre-mon-president')).toContain('BreadcrumbList')
    expect(typesPour('/classement')).toContain('ItemList')
    expect(typesPour('/classement/economie/dette')).toContain('ItemList')
    expect(typesPour('/classement/economie/pouvoir-achat')).toContain('ItemList')
    expect(typesPour('/candidats/jean-luc-melenchon')).toContain('Article')
    expect(typesPour('/candidats/natacha-polony')).toContain('Article')
    expect(typesPour('/methode')).toContain('TechArticle')
    expect(typesPour('/methode')).toContain('FAQPage')
    expect(typesPour('/sources')).toContain('CollectionPage')
    expect(typesPour('/sources')).toContain('Dataset')

    for (const path of ['/', '/comparateur']) {
      const dataset = graphPour(path).find((n) => n['@type'] === 'Dataset')!
      expect(dataset.license).toBe(LICENSE_URL)
      expect(typeof dataset.datePublished).toBe('string')
      expect(typeof dataset.dateModified).toBe('string')
      expect(Array.isArray(dataset.keywords)).toBe(true)
      expect(typeof dataset.measurementTechnique).toBe('string')
      const dist = dataset.distribution as Array<{ '@type': string; contentUrl: string }>
      expect(dist.map((d) => d.contentUrl)).toEqual([
        `${DEFAULT_SITE_URL}/data/comparateur-2027.json`,
        `${DEFAULT_SITE_URL}/registre/index.json`,
        `${DEFAULT_SITE_URL}/llms-full.txt`,
      ])
    }

    const article = graphPour('/candidats/jean-luc-melenchon').find((n) => n['@type'] === 'Article')!
    expect(article.image).toEqual({
      '@type': 'ImageObject',
      url: `${DEFAULT_SITE_URL}/og-image.png`,
      width: 1200,
      height: 630,
    })
  })

  it('marque la page 404 en noindex, follow et sans balise canonical', () => {
    const etat = readComparatorRoute('/n-existe-pas', '')
    expect(etat.view).toBe('introuvable')
    const meta = buildPageMetadata(etat, comparaison, DEFAULT_SITE_URL)
    expect(meta.robots).toBe('noindex, follow')
    expect(meta.canonicalUrl).toBe('')
    const head = serializeHeadHtml(meta)
    expect(head).not.toContain('rel="canonical"')
    expect(head).toContain('content="noindex, follow"')
  })

  it('génère un llms.txt contenant les accès directs IA, le tableau des 7 candidats et toutes les URLs canoniques', () => {
    const llms = buildLlmsTxt(comparaison, DEFAULT_SITE_URL)
    expect(llms).toContain('# Comparateur de programmes — Présidentielle 2027 (Balivernologie)')
    expect(llms).toContain(`${DEFAULT_SITE_URL}/llms-full.txt`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/data/comparateur-2027.json`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/registre/index.json`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/llms/candidats/jean-luc-melenchon.md`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/llms/programmes/economie.md`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/candidats/jean-luc-melenchon`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/candidats/natacha-polony`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/programmes/ecologie`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/sources`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/llms/sources.md`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/comparateur`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/qui-veut-etre-mon-president`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/classement/economie/pouvoir-achat`)
    expect(llms).not.toContain('/classement/economie/pouvoirAchat')
  })
})
