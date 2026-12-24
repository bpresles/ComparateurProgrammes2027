import { describe, expect, it } from 'bun:test'
import { calculerComparaison } from '../model/comparateur'
import { construireUrlComparateur, lireRouteComparateur } from '../state/useComparateurState'
import { DEFAULT_SITE_URL } from './config'
import { construireLlmsTxt, construireMetadataPage, serialiserHeadHtml } from './metadata'
import { listerRoutesStatiques, normaliserPathname } from './routes'

describe('SEO — routes canoniques, métadonnées et données structurées', () => {
  const comparaison = calculerComparaison('median')
  const routes = listerRoutesStatiques()

  it('énumère exactement 56 routes canoniques uniques sans slash final (hors racine)', () => {
    expect(routes.length).toBe(56)
    const chemins = routes.map((r) => r.path)
    expect(new Set(chemins).size).toBe(56)

    for (const p of chemins) {
      if (p !== '/') {
        expect(p.endsWith('/')).toBe(false)
      }
      expect(p.includes('?')).toBe(false)
      expect(normaliserPathname(p)).toBe(p)
      // Aller-retour exact entre chemin statique et routeur
      const etat = lireRouteComparateur(p, '')
      expect(etat.vue).not.toBe('introuvable')
      expect(construireUrlComparateur(etat)).toBe(p)
    }
  })

  it('génère des titres uniques, descriptions uniques, canonicals et JSON-LD valides sur les 56 routes', () => {
    const titres = new Set<string>()
    const descriptions = new Set<string>()
    const canonicals = new Set<string>()

    for (const route of routes) {
      const etat = lireRouteComparateur(route.path, '')
      const meta = construireMetadataPage(etat, comparaison, DEFAULT_SITE_URL)

      expect(meta.title.length).toBeGreaterThanOrEqual(25)
      expect(meta.title.length).toBeLessThanOrEqual(75)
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

      const head = serialiserHeadHtml(meta)
      expect(head).toContain(`<link rel="canonical" href="${meta.canonicalUrl}" />`)
      expect(head).toContain('property="og:image"')
      expect(head).toContain('name="twitter:card"')

      const matchJsonLd = head.match(
        /<script id="seo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/,
      )
      expect(matchJsonLd).not.toBeNull()
      const parsed = JSON.parse(matchJsonLd![1]) as {
        '@context': string
        '@graph': Array<{ '@type': string }>
      }
      expect(parsed['@context']).toBe('https://schema.org')
      const types = parsed['@graph'].map((n) => n['@type'])
      expect(types).toContain('WebSite')
      expect(types).toContain('Organization')
    }
  })

  it('produit les schémas spécialisés attendus (Dataset, ItemList, Article, FAQPage, BreadcrumbList)', () => {
    const typesPour = (path: string) => {
      const meta = construireMetadataPage(
        lireRouteComparateur(path, ''),
        comparaison,
        DEFAULT_SITE_URL,
      )
      return (meta.jsonLd['@graph'] as Array<{ '@type': string }>).map((n) => n['@type'])
    }

    expect(typesPour('/')).toContain('Dataset')
    expect(typesPour('/programmes/ecologie')).toContain('BreadcrumbList')
    expect(typesPour('/comparateur')).toContain('WebApplication')
    expect(typesPour('/comparateur')).toContain('Dataset')
    expect(typesPour('/qui-veut-etre-mon-president')).toContain('WebApplication')
    expect(typesPour('/qui-veut-etre-mon-president')).toContain('BreadcrumbList')
    expect(typesPour('/classement')).toContain('ItemList')
    expect(typesPour('/classement/economie/dette')).toContain('ItemList')
    expect(typesPour('/candidats/jean-luc-melenchon')).toContain('Article')
    expect(typesPour('/candidats/natacha-polony')).toContain('Article')
    expect(typesPour('/methode')).toContain('TechArticle')
    expect(typesPour('/methode')).toContain('FAQPage')
  })

  it('marque la page 404 en noindex, follow et sans balise canonical', () => {
    const etat = lireRouteComparateur('/n-existe-pas', '')
    expect(etat.vue).toBe('introuvable')
    const meta = construireMetadataPage(etat, comparaison, DEFAULT_SITE_URL)
    expect(meta.robots).toBe('noindex, follow')
    expect(meta.canonicalUrl).toBe('')
    const head = serialiserHeadHtml(meta)
    expect(head).not.toContain('rel="canonical"')
    expect(head).toContain('content="noindex, follow"')
  })

  it('génère un llms.txt contenant toutes les sections et les URLs canoniques', () => {
    const llms = construireLlmsTxt(comparaison, DEFAULT_SITE_URL)
    expect(llms).toContain('# Comparateur de programmes — Présidentielle 2027 (Balivernologie)')
    expect(llms).toContain(`${DEFAULT_SITE_URL}/candidats/jean-luc-melenchon`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/candidats/natacha-polony`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/programmes/ecologie`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/comparateur`)
    expect(llms).toContain(`${DEFAULT_SITE_URL}/qui-veut-etre-mon-president`)
  })
})
