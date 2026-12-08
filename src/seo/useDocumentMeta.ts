import { useEffect } from 'react'
import { obtenirSiteUrl, SITE_NAME } from './config'
import type { MetadataPage } from './metadata'

function definirMeta(attr: 'name' | 'property', cle: string, contenu: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${cle}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, cle)
    document.head.appendChild(el)
  }
  el.setAttribute('content', contenu)
}

function definirLien(rel: string, href: string, hreflang?: string) {
  const selecteur = hreflang
    ? `link[rel="${rel}"][hreflang="${hreflang}"]`
    : `link[rel="${rel}"]:not([hreflang])`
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

/** Synchronise document.title, balises meta/OG/Twitter, canonical/hreflang et JSON-LD lors de la navigation SPA. */
export function useDocumentMeta(meta: MetadataPage) {
  useEffect(() => {
    if (typeof document === 'undefined') return

    document.title = meta.title
    const ogUrl = meta.canonicalUrl || `${obtenirSiteUrl()}/`

    definirMeta('name', 'description', meta.description)
    definirMeta('name', 'robots', meta.robots)
    definirMeta('name', 'author', SITE_NAME)

    definirLien('canonical', meta.canonicalUrl)
    definirLien('alternate', meta.canonicalUrl, 'fr')
    definirLien('alternate', meta.canonicalUrl, 'x-default')

    definirMeta('property', 'og:type', meta.ogType)
    definirMeta('property', 'og:site_name', SITE_NAME)
    definirMeta('property', 'og:locale', 'fr_FR')
    definirMeta('property', 'og:url', ogUrl)
    definirMeta('property', 'og:title', meta.title)
    definirMeta('property', 'og:description', meta.description)
    definirMeta('property', 'og:image', meta.ogImage)
    definirMeta('property', 'og:image:alt', meta.ogImageAlt)

    definirMeta('name', 'twitter:card', 'summary_large_image')
    definirMeta('name', 'twitter:title', meta.title)
    definirMeta('name', 'twitter:description', meta.description)
    definirMeta('name', 'twitter:image', meta.ogImage)
    definirMeta('name', 'twitter:image:alt', meta.ogImageAlt)

    let script = document.getElementById('seo-jsonld') as HTMLScriptElement | null
    if (!script) {
      script = document.createElement('script')
      script.id = 'seo-jsonld'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(meta.jsonLd)
  }, [meta])
}
