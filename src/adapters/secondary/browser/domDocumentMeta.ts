/** Adaptateur secondaire DOM pour synchroniser le `<head>` SEO / Open Graph / JSON-LD. */
import type { DocumentMetaPort } from '../../../application/ports/browser'
import { SITE_NAME } from '../../../domain/publication/siteConstants'
import type { PageMetadata } from '../../../domain/publication/seoMetadata'

function setMeta(attr: 'name' | 'property', cle: string, contenu: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${cle}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, cle)
    document.head.appendChild(el)
  }
  el.setAttribute('content', contenu)
}

function setLink(rel: string, href: string, hreflang?: string) {
  const selecteur = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang]):not([type])`
  let el = document.head.querySelector<HTMLLinkElement>(selecteur)
  if (!href) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    if (hreflang) el.setAttribute('hreflang', hreflang)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
}

function setTypedLink(rel: string, type: string, href: string | undefined, title: string) {
  const selecteur = `link[rel="${rel}"][type="${type}"]`
  let el = document.head.querySelector<HTMLLinkElement>(selecteur)
  if (!href) {
    el?.remove()
    return
  }
  if (!el) {
    el = document.createElement('link')
    el.setAttribute('rel', rel)
    el.setAttribute('type', type)
    document.head.appendChild(el)
  }
  el.setAttribute('href', href)
  el.setAttribute('title', title)
}

export function createDomDocumentMeta(): DocumentMetaPort {
  return {
    apply: (meta: PageMetadata, siteUrl: string) => {
      if (typeof document === 'undefined') return
      document.title = meta.title
      const ogUrl = meta.canonicalUrl || `${siteUrl}/`

      setMeta('name', 'description', meta.description)
      setMeta('name', 'robots', meta.robots)
      setMeta('name', 'author', SITE_NAME)

      setLink('canonical', meta.canonicalUrl)
      setLink('alternate', meta.canonicalUrl, 'fr')
      setLink('alternate', meta.canonicalUrl, 'x-default')
      setTypedLink(
        'alternate',
        'text/plain',
        meta.llmsTxtUrl || `${siteUrl}/llms.txt`,
        'Index IA (llms.txt)',
      )
      setTypedLink('alternate', 'text/markdown', meta.markdownAlternateUrl, 'Version Markdown')

      setMeta('property', 'og:type', meta.ogType)
      setMeta('property', 'og:site_name', SITE_NAME)
      setMeta('property', 'og:locale', 'fr_FR')
      setMeta('property', 'og:url', ogUrl)
      setMeta('property', 'og:title', meta.title)
      setMeta('property', 'og:description', meta.description)
      setMeta('property', 'og:image', meta.ogImage)
      setMeta('property', 'og:image:alt', meta.ogImageAlt)

      setMeta('name', 'twitter:card', 'summary_large_image')
      setMeta('name', 'twitter:title', meta.title)
      setMeta('name', 'twitter:description', meta.description)
      setMeta('name', 'twitter:image', meta.ogImage)
      setMeta('name', 'twitter:image:alt', meta.ogImageAlt)

      let script = document.getElementById('seo-jsonld') as HTMLScriptElement | null
      if (!script) {
        script = document.createElement('script')
        script.id = 'seo-jsonld'
        script.type = 'application/ld+json'
        document.head.appendChild(script)
      }
      script.textContent = JSON.stringify(meta.jsonLd)
    },
  }
}

export function createNoopDocumentMeta(): DocumentMetaPort {
  return { apply: () => {} }
}
