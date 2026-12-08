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
}

const MARQUEUR_HEAD_REGEX = /<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/
const MARQUEUR_ROOT = '<div id="root"><!--app-html--></div>'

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

  // sitemap.xml, robots.txt, llms.txt
  await writeFile(
    path.join(distDir, 'sitemap.xml'),
    construireSitemapXml(routes, siteUrl, lastmod),
    'utf8',
  )
  await writeFile(
    path.join(distDir, 'robots.txt'),
    `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
    'utf8',
  )
  await writeFile(path.join(distDir, 'llms.txt'), ssr.genererLlmsTxt(siteUrl), 'utf8')

  console.log(
    `Pré-rendu SEO terminé : ${routes.length} pages canoniques + 404.html + sitemap.xml + robots.txt + llms.txt (${siteUrl})`,
  )
}

executer().catch((err) => {
  console.error(err)
  process.exit(1)
})
