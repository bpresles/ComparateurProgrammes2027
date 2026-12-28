import { describe, expect, it, mock } from 'bun:test'
import { createTestModules, createWebTestContainer } from '../../composition/testHelper'
import type { MacroEngine } from '../../domain/macroeconomics/engine'
import { DEFAULT_SITE_URL } from '../../domain/publication/siteConstants'
import { encodePodiumToken } from '../../domain/sharing/podiumCodec'
import type { FileSystemPort } from '../ports/cli'
import type {
  FileExportPort,
  SocialSharePort,
  ClipboardPort,
  ClientCardImageRendererPort,
} from '../ports/sharing'
import type { ServerRateLimitPort } from '../ports/serverSharing'
import type { SiteConfigPort } from '../ports/system'
import { RunStaticPrerender, type SsrRendererModulePort } from './cli/prerenderCli'
import {
  ExportComparisonCsv,
  GetBaselineTrajectory,
  SimulateComparison,
} from './macroeconomics/macroeconomics'
import { ShareAnonymousPodium } from './myCandidate/myCandidate'
import { NegotiateMarkdownContent } from './publication/negotiateMarkdownContent'
import {
  CACHE_CONTROL_OG_PODIUM,
  CACHE_CONTROL_OG_PODIUM_FALLBACK,
  OG_FALLBACK_IMAGE_PATH,
  OG_PODIUM_RATE_LIMIT_ID,
  PrepareOgPodiumCard,
} from './publication/prepareOgPodiumCard'
import {
  PODIUM_PAGE_RATE_LIMIT_ID,
  PrepareOgPodiumPage,
} from './publication/prepareOgPodiumPage'

describe('Cas d’usage applicatifs (ports simulés en mémoire)', () => {
  const modules = createTestModules()

  it('SimulerComparaison maintient un cache d’instance isolé par instance', () => {
    const a = new SimulateComparison({ candidates: modules.candidates, macro: modules.macro })
    const b = new SimulateComparison({ candidates: modules.candidates, macro: modules.macro })

    const r1 = a.execute('median')
    const r2 = a.execute('median')
    const r3 = b.execute('median')

    expect(r1).toBe(r2)
    expect(r1).not.toBe(r3)
    expect(r1.scenario).toBe('median')
    expect(r3.scenario).toBe('median')
  })

  it('ne calcule qu’une baseline par scénario et exactement trois pour getAll()', () => {
    const countingEngine = (): { engine: MacroEngine; baselines: () => number } => {
      let baselines = 0
      return {
        engine: {
          ...modules.engine,
          computeBaselineTrajectory: (options) => {
            baselines += 1
            return modules.engine.computeBaselineTrajectory(options)
          },
        },
        baselines: () => baselines,
      }
    }

    const median = countingEngine()
    const medianUseCase = new SimulateComparison({
      candidates: modules.candidates,
      macro: modules.macro,
      distribution: modules.distribution,
      engine: median.engine,
    })
    medianUseCase.execute('median')
    medianUseCase.execute('median')
    expect(median.baselines()).toBe(1)

    const all = countingEngine()
    const allUseCase = new SimulateComparison({
      candidates: modules.candidates,
      macro: modules.macro,
      distribution: modules.distribution,
      engine: all.engine,
    })
    const comparaisons = allUseCase.getAll()
    expect(comparaisons.median.scenario).toBe('median')
    expect(comparaisons.rupture.scenario).toBe('rupture')
    expect(comparaisons['100'].scenario).toBe('100')
    expect(all.baselines()).toBe(3)
  })

  it('GetBaselineTrajectory réutilise le moteur et la distribution fournis', () => {
    let baselineCalls = 0
    const engine: MacroEngine = {
      ...modules.engine,
      computeBaselineTrajectory: (options) => {
        baselineCalls += 1
        return modules.engine.computeBaselineTrajectory(options)
      },
    }
    const useCase = new GetBaselineTrajectory(modules.macro, {
      engine,
      distribution: modules.distribution,
    })
    const trajectoire = useCase.execute()

    expect(baselineCalls).toBe(1)
    expect(trajectoire.points).toHaveLength(10)
    expect(trajectoire.medianNowcast2026).toBe(modules.distribution.medianReelNowcast2026())
  })

  it('GetMethodology du conteneur partage le moteur et la distribution du SimulateComparison existant', () => {
    const conteneur = createWebTestContainer()
    const engine = conteneur.app.simulateComparison.engine
    const distribution = conteneur.app.simulateComparison.distribution
    let baselineCalls = 0
    let nowcastCalls = 0
    const originalBaseline = engine.computeBaselineTrajectory
    const originalNowcast = distribution.medianReelNowcast2026
    engine.computeBaselineTrajectory = (options) => {
      baselineCalls += 1
      return originalBaseline(options)
    }
    distribution.medianReelNowcast2026 = () => {
      nowcastCalls += 1
      return originalNowcast()
    }

    const methodologie = conteneur.methodology.getMethodology.execute()

    expect(baselineCalls).toBe(1)
    expect(nowcastCalls).toBe(1)
    expect(methodologie.trajectoireBase.points).toHaveLength(10)
  })

  it('ExporterComparaisonCsv délègue le téléchargement texte au port ExportFichierPort', () => {
    const telechargerTexte = mock(() => {})
    const exportFichier: FileExportPort = {
      downloadText: telechargerTexte,
      downloadBlob: mock(() => {}),
    }
    const useCase = new ExportComparisonCsv({
      candidates: modules.candidates,
      macro: modules.macro,
      fileExport: exportFichier,
    })

    const comparaison = modules.computeComparison('median')
    const res = useCase.execute({ comparison: comparaison, activeSeries: ['baseline', 'melenchon'] })

    expect(res.fileName).toContain('.csv')
    expect(res.content.length).toBeGreaterThan(100)
    expect(telechargerTexte).toHaveBeenCalledTimes(1)
    expect(telechargerTexte).toHaveBeenCalledWith(res.fileName, res.content)
  })

  it('PartagerPodiumAnonyme respecte l’anonymat, X/Bluesky sans canvas, et Instagram natif vs fallback', async () => {
    const resultat = modules.myCandidate.computeMyCandidate({
      profile: {
        taxableNetIncome: 84_321,
        familyStatus: 'parent_isole',
        childCount: 2,
        age: 41,
      },
      priorities: modules.myCandidate.DEFAULT_PRIORITY_ORDER,
      scenario: 'median',
      horizon: 2032,
    })

    const appelsTexte: string[] = []
    const copierTexte = mock(async (t: string) => {
      appelsTexte.push(t)
      return true
    })
    const copierImage = mock(async () => true)
    const telechargerBlob = mock(() => {})
    const ouvrirUrlExterne = mock(() => {})
    const genererPng = mock(async () => new Blob(['png'], { type: 'image/png' }))
    let shareMode: 'shared' | 'cancelled' | 'unsupported' = 'shared'

    const clipboard: ClipboardPort = { copyText: copierTexte, copyImage: copierImage }
    const fileExport: FileExportPort = { downloadText: () => {}, downloadBlob: telechargerBlob }
    const socialShare: SocialSharePort = {
      openExternalUrl: ouvrirUrlExterne,
      isMobile: () => false,
      shareNativeFile: async () => shareMode,
    }
    const cardRenderer: ClientCardImageRendererPort = { generatePng: genererPng }
    const siteConfig: SiteConfigPort = {
      getSiteUrl: () => DEFAULT_SITE_URL,
      getModificationDateIso: () => '2026-12-23',
      getIndexNowKey: () => 'a'.repeat(32),
    }

    const useCase = new ShareAnonymousPodium({
      clipboard,
      cardRenderer,
      fileExport,
      socialShare,
      siteConfig,
      programs: modules.programs,
    })

    // Copie texte anonyme
    expect(await useCase.copySummary(resultat)).toBe(true)
    const texteCopie = appelsTexte[0]
    expect(texteCopie).not.toContain('84321')
    expect(texteCopie).not.toContain('84 321')
    expect(texteCopie).not.toContain('41')
    expect(texteCopie).not.toContain('parent')

    // X / Bluesky : zéro rendu canvas
    await useCase.shareOnNetwork('x', resultat, 'X')
    expect(genererPng).toHaveBeenCalledTimes(0)
    expect(ouvrirUrlExterne).toHaveBeenCalledTimes(1)

    // Instagram avec Web Share natif réussi
    const resNatif = await useCase.shareOnNetwork('instagram', resultat, 'Instagram')
    expect(resNatif.message).toBe('')
    expect(genererPng).toHaveBeenCalledTimes(1)
    expect(telechargerBlob).toHaveBeenCalledTimes(0)

    // Instagram fallback desktop : copie image (sans l'écraser par copierTexte), télécharge et ouvre l'URL
    shareMode = 'unsupported'
    copierTexte.mockClear()
    const resFallback = await useCase.shareOnNetwork('instagram', resultat, 'Instagram')
    expect(resFallback.message).toBe('Image PNG téléchargée — importez-la sur Instagram.')
    expect(copierImage).toHaveBeenCalledTimes(1)
    expect(copierTexte).toHaveBeenCalledTimes(0)
    expect(telechargerBlob).toHaveBeenCalledTimes(1)
    expect(ouvrirUrlExterne).toHaveBeenCalledTimes(2)
  })

  it('PrepareOgPodiumCard court-circuite le rendu pour un jeton invalide et conserve le PNG pour un jeton valide', async () => {
    let appelsRendu = 0
    const useCase = new PrepareOgPodiumCard({
      generatePng: async () => {
        appelsRendu += 1
        return new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer
      },
    })

    const urlsInvalides = [
      'https://exemple.fr/api/og-podium',
      'https://exemple.fr/api/og-podium?r=',
      'https://exemple.fr/api/og-podium?r=invalide',
      'https://exemple.fr/api/og-podium?r=me684-me612-ph500-m32',
    ]
    for (const url of urlsInvalides) {
      const res = await useCase.execute(new Request(url))
      expect(res.status).toBe(302)
      expect(res.body).toBeNull()
      expect(res.headers['Location']).toBe(OG_FALLBACK_IMAGE_PATH)
      expect(res.headers['Access-Control-Allow-Origin']).toBe('*')
      expect(res.headers['Cache-Control']).toBe(CACHE_CONTROL_OG_PODIUM_FALLBACK)

      const head = await useCase.head(new Request(url))
      expect(head.status).toBe(302)
      expect(head.headers).toEqual(res.headers)
    }
    expect(appelsRendu).toBe(0)

    const token = encodePodiumToken({
      podium: [
        { id: 'melenchon', scoreGlobal: 68.4 },
        { id: 'glucksmann', scoreGlobal: 61.2 },
        { id: 'polony', scoreGlobal: -4.5 },
      ],
      scenario: 'rupture',
      horizon: 2035,
      top5Priorities: ['education', 'sante', 'economie', 'famille', 'ecologie'],
    })
    const urlValide = `https://exemple.fr/api/og-podium?r=${token}`
    const resValide = await useCase.execute(new Request(urlValide))
    expect(appelsRendu).toBe(1)
    expect(resValide.status).toBe(200)
    expect(resValide.body?.byteLength).toBe(4)
    expect(resValide.headers['Content-Type']).toBe('image/png')
    expect(resValide.headers['Content-Length']).toBe('4')
    expect(resValide.headers['Access-Control-Allow-Origin']).toBe('*')
    expect(resValide.headers['Cache-Control']).toBe(CACHE_CONTROL_OG_PODIUM)
    expect(resValide.headers['Location']).toBeUndefined()

    const headValide = await useCase.head(new Request(urlValide))
    expect(appelsRendu).toBe(1)
    expect(headValide.status).toBe(200)
    expect(headValide.headers['Content-Type']).toBe('image/png')
    expect(headValide.headers['Access-Control-Allow-Origin']).toBe('*')
    expect(headValide.headers['Cache-Control']).toBe(CACHE_CONTROL_OG_PODIUM)
    expect(headValide.headers['Location']).toBeUndefined()
  })

  it('PrepareOgPodiumCard et PrepareOgPodiumPage répondent 429 quand la limitation de débit est active', async () => {
    const appels: string[] = []
    const limiteur: ServerRateLimitPort = {
      isRateLimited: async (rateLimitId) => {
        appels.push(rateLimitId)
        return true
      },
    }
    let appelsRendu = 0
    const card = new PrepareOgPodiumCard(
      {
        generatePng: async () => {
          appelsRendu += 1
          return new Uint8Array([0x89, 0x50, 0x4e, 0x47]).buffer
        },
      },
      limiteur,
    )
    const req = new Request('https://exemple.fr/api/og-podium?r=invalide')
    const resCard = await card.execute(req)
    expect(resCard.status).toBe(429)
    expect(resCard.body).toBeNull()
    expect(resCard.headers['Retry-After']).toBe('60')
    expect(resCard.headers['Cache-Control']).toBe('no-store')
    const headCard = await card.head(req)
    expect(headCard.status).toBe(429)
    expect(headCard.headers['Retry-After']).toBe('60')
    expect(appelsRendu).toBe(0)
    expect(appels).toEqual([OG_PODIUM_RATE_LIMIT_ID, OG_PODIUM_RATE_LIMIT_ID])

    const page = new PrepareOgPodiumPage(undefined, limiteur)
    const resPage = await page.execute(new Request('https://exemple.fr/api/podium?r=invalide'))
    expect(resPage.status).toBe(429)
    expect(resPage.headers['Retry-After']).toBe('60')
    expect(resPage.headers['Cache-Control']).toBe('no-store')
    expect(resPage.headers['X-Robots-Tag']).toBe('noindex, follow')
    expect(new TextDecoder().decode(resPage.body)).toContain('Trop de requêtes')
    expect(appels).toEqual([
      OG_PODIUM_RATE_LIMIT_ID,
      OG_PODIUM_RATE_LIMIT_ID,
      PODIUM_PAGE_RATE_LIMIT_ID,
    ])
  })

  it('PrepareOgPodiumPage et NegotiateMarkdownContent produisent les réponses attendues', async () => {
    const og = new PrepareOgPodiumPage()
    const page = await og.execute(
      new Request('https://comparateur-programmes-2027.balivernologie.info/api/podium?r=invalide'),
    )
    expect(page.status).toBe(200)
    expect(page.headers['Content-Type']).toContain('text/html')
    expect(page.headers['X-Robots-Tag']).toBe('noindex, follow')
    const html = new TextDecoder().decode(page.body)
    expect(html).toContain('/og-image.png')
    expect(html).toContain('<meta name="robots" content="noindex, follow" />')

    const nego = new NegotiateMarkdownContent()
    const dMd = nego.execute({
      method: 'GET',
      url: 'https://comparateur-programmes-2027.balivernologie.info/programmes/sante',
      acceptHeader: 'text/markdown',
    })
    expect(dMd.type).toBe('rewrite')
    if (dMd.type === 'rewrite') {
      expect(dMd.destinationPath).toBe('/llms/programmes/sante.md')
    }

    const dHtml = nego.execute({
      method: 'GET',
      url: 'https://comparateur-programmes-2027.balivernologie.info/programmes/sante',
      acceptHeader: 'text/html',
    })
    expect(dHtml.type).toBe('next')
  })

  it('ExecuterPrerenderStatique écrit pages canoniques, 404, sitemap, robots et exports IA en mémoire', async () => {
    const fs = new Map<string, string>()
    fs.set(
      'dist/index.html',
      '<!doctype html><html><head><!--seo-head-start--><!--seo-head-end--></head><body><div id="root"><!--app-html--></div></body></html>',
    )
    const fichiers: FileSystemPort = {
      list: async () => [],
      read: async (c) => {
        const v = fs.get(c)
        if (v === undefined) throw new Error(`Absent: ${c}`)
        return v
      },
      empty: async () => {},
      write: async (c, contenu) => {
        fs.set(c, contenu)
      },
    }

    const htmlLong = `<h1>Titre</h1><p>${'x'.repeat(600)}</p>`
    const head =
      '<link rel="canonical" href="https://exemple.fr/" /><script id="seo-jsonld" type="application/ld+json">{"@context":"https://schema.org","@graph":[]}</script>'

    const ssr: SsrRendererModulePort = {
      getSeoConfig: () => ({ siteUrl: 'https://exemple.fr', lastmod: '2026-12-23' }),
      listPrerenderRoutes: () => [{ path: '/', priority: '1.0', changefreq: 'weekly' }],
      renderStaticPage: () => ({ headHtml: head, html: htmlLong }),
      generateAiExports: () => ({
        llmsTxt: '# llms',
        llmsFullTxt: '# full',
        markdownPages: { 'comparateur.md': '# cmp' },
        jsonData: { ok: true },
      }),
    }

    const useCase = new RunStaticPrerender(fichiers)
    const bilan = await useCase.execute({ distDir: 'dist', ssr })

    expect(bilan).toEqual({ routesCount: 1, markdownMirrorsCount: 1, siteUrl: 'https://exemple.fr' })
    expect(fs.has('dist/index.html')).toBe(true)
    expect(fs.has('dist/404.html')).toBe(true)
    expect(fs.has('dist/sitemap.xml')).toBe(true)
    expect(fs.has('dist/robots.txt')).toBe(true)
    expect(fs.has('dist/llms.txt')).toBe(true)
    expect(fs.has('dist/.well-known/llms.txt')).toBe(true)
    expect(fs.has('dist/llms-full.txt')).toBe(true)
    expect(fs.has('dist/llms/comparateur.md')).toBe(true)
    expect(fs.has('dist/data/comparateur-2027.json')).toBe(true)
  })
})
