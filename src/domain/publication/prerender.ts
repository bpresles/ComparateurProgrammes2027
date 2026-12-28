/** Fonctions pures de pré-rendu statique SEO/IA (sitemap, robots.txt, injection HTML, validation). */
import type { StaticRoute } from '../navigation/routes'

export const HEAD_MARKER_REGEX = /<!--seo-head-start-->[\s\S]*?<!--seo-head-end-->/
export const ROOT_MARKER = '<div id="root"><!--app-html--></div>'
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

export function relativeOutputPathForRoute(routePath: string): string {
  if (routePath === '/') return 'index.html'
  if (routePath === '/404') return '404.html'
  return `${routePath.replace(/^\/+/, '')}/index.html`
}

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export function buildSitemapXml(
  routes: readonly StaticRoute[],
  siteUrl: string,
  lastmod: string,
): string {
  const urls = routes
    .map((r) => {
      const loc = r.path === '/' ? `${siteUrl}/` : `${siteUrl}${r.path}`
      return [
        '  <url>',
        `    <loc>${escapeXml(loc)}</loc>`,
        `    <lastmod>${escapeXml(lastmod)}</lastmod>`,
        `    <changefreq>${escapeXml(r.changefreq)}</changefreq>`,
        `    <priority>${escapeXml(r.priority)}</priority>`,
        '  </url>',
      ].join('\n')
    })
    .join('\n')

  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

export function buildRobotsTxt(siteUrl: string): string {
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

export function injectHtml(
  template: string,
  headHtml: string,
  appHtml: string,
  routeAttribut: string,
): string {
  const avecHead = template.replace(HEAD_MARKER_REGEX, () => headHtml)
  return avecHead.replace(
    ROOT_MARKER,
    () => `<div id="root" data-prerendered="${routeAttribut}">${appHtml}</div>`,
  )
}

export function validatePrerenderedPage(routePath: string, documentComplet: string): void {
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
    const parsed = JSON.parse(matchJsonLd[1]!) as { '@context'?: string; '@graph'?: unknown[] }
    if (parsed['@context'] !== 'https://schema.org' || !Array.isArray(parsed['@graph'])) {
      throw new Error('Structure JSON-LD invalide')
    }
  } catch (err) {
    throw new Error(`JSON-LD non parsable sur la route ${routePath} : ${String(err)}`, {
      cause: err,
    })
  }
}
