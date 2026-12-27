import { describe, expect, it, mock } from 'bun:test'
import { createTestModules } from '../../composition/testHelper'
import { DEFAULT_SITE_URL } from '../../domain/publication/siteConstants'
import type { FileSystemPort } from '../ports/cli'
import type { MyCandidateDraftStoragePort, ThemePort } from '../ports/browser'
import type {
  FileExportPort,
  SocialSharePort,
  ClipboardPort,
  ClientCardImageRendererPort,
} from '../ports/sharing'
import type { SiteConfigPort } from '../ports/system'
import { RunStaticPrerender, type SsrRendererModulePort } from './cli/prerenderCli'
import { ExportComparisonCsv, SimulateComparison } from './macroeconomics/macroeconomics'
import {
  ManageMyCandidateDraft,
  ShareAnonymousPodium,
} from './myCandidate/myCandidate'
import { ManageTheme } from './navigation/navigation'
import { NegotiateMarkdownContent, PrepareOgPodiumPage } from './publication/publication'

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

  it('GererTheme délègue lecture, application, bascule et abonnement au ThemePort', () => {
    let courant: 'light' | 'dark' = 'light'
    const cb = () => {}
    const desabonner = () => {}
    const port: ThemePort = {
      readClientSnapshot: () => courant,
      readServerSnapshot: () => 'light',
      apply: (t) => {
        courant = t
      },
      toggle: () => {
        courant = courant === 'light' ? 'dark' : 'light'
      },
      subscribe: mock(() => desabonner),
    }

    const useCase = new ManageTheme(port)
    expect(useCase.readServerSnapshot()).toBe('light')
    expect(useCase.readClientSnapshot()).toBe('light')
    useCase.toggle()
    expect(useCase.readClientSnapshot()).toBe('dark')
    useCase.apply('light')
    expect(useCase.readClientSnapshot()).toBe('light')
    expect(useCase.subscribe(cb)).toBe(desabonner)
  })

  it('GererBrouillonMonCandidat délègue charger, sauvegarder, effacer et sabonner', () => {
    let mem: unknown = null
    const desabonner = () => {}
    const port: MyCandidateDraftStoragePort = {
      readClientSnapshot: () => mem as never,
      readServerSnapshot: () => null,
      load: () => mem as never,
      save: (etat) => {
        mem = etat
      },
      clear: () => {
        mem = null
      },
      subscribe: () => desabonner,
    }

    const useCase = new ManageMyCandidateDraft(port)
    const etat = {
      version: 4 as const,
      step: 1 as const,
      activeProfileId: null,
      householdInput: { taxableNetIncome: null, familyStatus: null, childCount: null, age: null },
      priorities: [...modules.myCandidate.DEFAULT_PRIORITY_ORDER],
      step2Confirmed: false,
      drawSeed: 1,
      societyResponses: {},
      horizon: 2032 as const,
      hidePartialScope: false,
      preRetirementSnapshot: null,
    }

    expect(useCase.load()).toBeNull()
    useCase.save(etat)
    expect(useCase.load()).toEqual(etat)
    expect(useCase.readClientSnapshot()).toEqual(etat)
    expect(useCase.readServerSnapshot()).toBeNull()
    useCase.clear()
    expect(useCase.load()).toBeNull()
    expect(useCase.subscribe(() => {})).toBe(desabonner)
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
    let modePartage: 'partage' | 'annule' | 'non-supporte' = 'partage'

    const pressePapiers: ClipboardPort = { copyText: copierTexte, copyImage: copierImage }
    const exportFichier: FileExportPort = { downloadText: () => {}, downloadBlob: telechargerBlob }
    const partageSocial: SocialSharePort = {
      openExternalUrl: ouvrirUrlExterne,
      isMobile: () => false,
      shareNativeFile: async () => modePartage,
    }
    const renduCarte: ClientCardImageRendererPort = { generatePng: genererPng }
    const configSite: SiteConfigPort = {
      getSiteUrl: () => DEFAULT_SITE_URL,
      getModificationDateIso: () => '2026-12-23',
      getIndexNowKey: () => 'a'.repeat(32),
    }

    const useCase = new ShareAnonymousPodium({
      clipboard: pressePapiers,
      cardRenderer: renduCarte,
      fileExport: exportFichier,
      socialShare: partageSocial,
      siteConfig: configSite,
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
    modePartage = 'non-supporte'
    copierTexte.mockClear()
    const resFallback = await useCase.shareOnNetwork('instagram', resultat, 'Instagram')
    expect(resFallback.message).toBe('Image PNG téléchargée — importez-la sur Instagram.')
    expect(copierImage).toHaveBeenCalledTimes(1)
    expect(copierTexte).toHaveBeenCalledTimes(0)
    expect(telechargerBlob).toHaveBeenCalledTimes(1)
    expect(ouvrirUrlExterne).toHaveBeenCalledTimes(2)
  })

  it('PreparerPagePodiumOg et NegocierContenuMarkdown produisent les réponses attendues', () => {
    const og = new PrepareOgPodiumPage()
    const page = og.execute('https://comparateur-programmes-2027.balivernologie.info/api/podium?r=invalide')
    expect(page.status).toBe(200)
    expect(page.headers['Content-Type']).toContain('text/html')
    const html = new TextDecoder().decode(page.body)
    expect(html).toContain('/og-image.png')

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
