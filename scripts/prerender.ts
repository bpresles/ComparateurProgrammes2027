import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

interface RouteStatique {
  path: string
  priority: string
  changefreq: string
}

interface ModuleSsr {
  obtenirConfigSeo: () => { siteUrl: string; lastmod: string }
  listerRoutesAPrerendre: () => readonly RouteStatique[]
  rendrePageStatique: (pathname: string, siteUrl?: string) => { headHtml: string; html: string }
  genererLlmsTxt: (siteUrl?: string) => string
  genererExportsIa: (siteUrl?: string) => {
    llmsTxt: string
    llmsFullTxt: string
    pagesMarkdown: Record<string, string>
    donneesJson: unknown
  }
}

const MARQUEUR_HEAD_REGEX = /<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/
const MARQUEUR_ROOT = '<div id="root"><!--app-html--></div>'
const JSONLD_REGEX = /<script id="seo-jsonld" type="application\/ld\+json">([\s\S]*?)<\/script>/

const ROBOTS_AGENTS = [
  '*',
  'Googlebot',
  'Google-Extended',
  'Bingbot',
  'GPTBot',
  'OAI-SearchBot',
  'ChatGPT-User',
  'ClaudeBot',
  'Claude-Web',
  'anthropic-ai',
  'PerplexityBot',
  'Applebot',
  'Applebot-Extended',
  'MistralAI-User',
] as const

function fichierSortiePourRoute(distDir: string, routePath: string): string {
  if (routePath === '/') return path.join(distDir, 'index.html')
  if (routePath === '/404') return path.join(distDir, '404.html')
  const rel = routePath.replace(/^\/+/, '')
  return path.join(distDir, rel, 'index.html')
}

function echapperXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

function construireSitemapXml(
  routes: readonly RouteStatique[],
  siteUrl: string,
  lastmod: string,
): string {
  const urls = routes
    .map((r) => {
      const loc = r.path === '/' ? `${siteUrl}/` : `${siteUrl}${r.path}`
      return [
        '  <url>',
        `    <loc>${echapperXml(loc)}</loc>`,
        `    <lastmod>${echapperXml(lastmod)}</lastmod>`,
        `    <changefreq>${echapperXml(r.changefreq)}</changefreq>`,
        `    <priority>${echapperXml(r.priority)}</priority>`,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

function construireRobotsTxt(siteUrl: string): string {
  const blocs = ROBOTS_AGENTS.map((agent) =>
    [`User-agent: ${agent}`, 'Allow: /', 'Disallow: /api/'].join('\n'),
  ).join('\n\n')

  return [
    `# Index IA & données structurées : ${siteUrl}/llms.txt`,
    `# Dossier complet Markdown : ${siteUrl}/llms-full.txt`,
    `# Export JSON structuré : ${siteUrl}/data/comparateur-2027.json`,
    '',
    blocs,
    '',
    `Sitemap: ${siteUrl}/sitemap.xml`,
    '',
  ].join('\n')
}

function injecterHtml(
  template: string,
  headHtml: string,
  appHtml: string,
  routeAttribut: string,
): string {
  const avecHead = template.replace(MARQUEUR_HEAD_REGEX, headHtml)
  return avecHead.replace(
    MARQUEUR_ROOT,
    `<div id="root" data-prerendered="${routeAttribut}">${appHtml}</div>`,
  )
}

function validerPagePrerendue(routePath: string, documentComplet: string): void {
  if (!documentComplet.includes('<h1')) {
    throw new Error(`Balise <h1> manquante sur la route ${routePath}`)
  }
  if (!documentComplet.includes('<link rel="canonical"')) {
    throw new Error(`Balise <link rel="canonical"> manquante sur la route ${routePath}`)
  }
  const matchJsonLd = JSONLD_REGEX.exec(documentComplet)
  if (!matchJsonLd) {
    throw new Error(`Script JSON-LD manquant sur la route ${routePath}`)
  }
  try {
    const parsed = JSON.parse(matchJsonLd[1]) as { '@context'?: string; '@graph'?: unknown[] }
    if (parsed['@context'] !== 'https://schema.org' || !Array.isArray(parsed['@graph'])) {
      throw new Error('Structure JSON-LD invalide')
    }
  } catch (err) {
    throw new Error(`JSON-LD non parsable sur la route ${routePath} : ${String(err)}`, {
      cause: err,
    })
  }
}

async function executer() {
  const racine = process.cwd()
  const distDir = path.join(racine, 'dist')
  const ssrEntryPath = path.join(racine, 'node_modules', '.tmp', 'ssr', 'entry-server.js')

  const templatePath = path.join(distDir, 'index.html')
  const template = await readFile(templatePath, 'utf8')

  if (!MARQUEUR_HEAD_REGEX.test(template)) {
    throw new Error('Marqueurs <!--seo-head-start-->...<!--seo-head-end--> introuvables dans dist/index.html')
  }
  if (!template.includes(MARQUEUR_ROOT)) {
    throw new Error(`Marqueur ${MARQUEUR_ROOT} introuvable dans dist/index.html`)
  }

  const ssr = (await import(pathToFileURL(ssrEntryPath).href)) as ModuleSsr
  const { siteUrl, lastmod } = ssr.obtenirConfigSeo()
  const routes = ssr.listerRoutesAPrerendre()

  for (const route of routes) {
    const { headHtml, html } = ssr.rendrePageStatique(route.path, siteUrl)
    if (html.length <= 500 || !html.includes('<h1')) {
      throw new Error(`Pré-rendu invalide ou incomplet pour la route ${route.path}`)
    }
    const documentComplet = injecterHtml(template, headHtml, html, route.path)
    validerPagePrerendue(route.path, documentComplet)
    const cible = fichierSortiePourRoute(distDir, route.path)
    await mkdir(path.dirname(cible), { recursive: true })
    await writeFile(cible, documentComplet, 'utf8')
  }

  // Page 404 statique (absente du sitemap, noindex, follow)
  const { headHtml: head404, html: html404 } = ssr.rendrePageStatique('/404', siteUrl)
  if (!html404.includes('<h1')) {
    throw new Error('Pré-rendu invalide pour /404')
  }
  await writeFile(
    path.join(distDir, '404.html'),
    injecterHtml(template, head404, html404, '/404'),
    'utf8',
  )

  // sitemap.xml et robots.txt
  await writeFile(
    path.join(distDir, 'sitemap.xml'),
    construireSitemapXml(routes, siteUrl, lastmod),
    'utf8',
  )
  await writeFile(path.join(distDir, 'robots.txt'), construireRobotsTxt(siteUrl), 'utf8')

  // Exports IA & Open Data (llms.txt, .well-known/llms.txt, llms-full.txt, llms/**/*.md, data/comparateur-2027.json)
  const { llmsTxt, llmsFullTxt, pagesMarkdown, donneesJson } = ssr.genererExportsIa(siteUrl)

  await writeFile(path.join(distDir, 'llms.txt'), llmsTxt, 'utf8')
  await mkdir(path.join(distDir, '.well-known'), { recursive: true })
  await writeFile(path.join(distDir, '.well-known', 'llms.txt'), llmsTxt, 'utf8')
  await writeFile(path.join(distDir, 'llms-full.txt'), llmsFullTxt, 'utf8')

  for (const [relPath, contenu] of Object.entries(pagesMarkdown)) {
    const cibleMd = path.join(distDir, 'llms', relPath)
    await mkdir(path.dirname(cibleMd), { recursive: true })
    await writeFile(cibleMd, contenu, 'utf8')
  }

  await mkdir(path.join(distDir, 'data'), { recursive: true })
  await writeFile(
    path.join(distDir, 'data', 'comparateur-2027.json'),
    JSON.stringify(donneesJson, null, 2),
    'utf8',
  )

  console.log(
    `Pré-rendu SEO & IA terminé : ${routes.length} pages canoniques + 404.html + sitemap.xml + robots.txt + llms.txt + llms-full.txt + ${Object.keys(pagesMarkdown).length} miroirs Markdown + comparateur-2027.json (${siteUrl})`,
  )
}

executer().catch((err) => {
  console.error(err)
  process.exit(1)
})
