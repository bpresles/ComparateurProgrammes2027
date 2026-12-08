import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { calculerComparaison, type ComparaisonComplete } from './model/comparateur'
import { obtenirDateModificationIso, obtenirSiteUrl } from './seo/config'
import { construireLlmsTxt, construireMetadataPage, serialiserHeadHtml } from './seo/metadata'
import { listerRoutesStatiques, type RouteStatique } from './seo/routes'
import { lireRouteComparateur } from './state/useComparateurState'

let cacheComparaison: ComparaisonComplete | null = null
function obtenirComparaisonMedian(): ComparaisonComplete {
  if (!cacheComparaison) {
    cacheComparaison = calculerComparaison('median')
  }
  return cacheComparaison
}

export function obtenirConfigSeo(): { siteUrl: string; lastmod: string } {
  return {
    siteUrl: obtenirSiteUrl(),
    lastmod: obtenirDateModificationIso(),
  }
}

export function listerRoutesAPrerendre(): readonly RouteStatique[] {
  return listerRoutesStatiques()
}

export function rendrePageStatique(
  pathname: string,
  siteUrl = obtenirSiteUrl(),
): { headHtml: string; html: string } {
  const etat = lireRouteComparateur(pathname, '')
  const comparaison = obtenirComparaisonMedian()
  const meta = construireMetadataPage(etat, comparaison, siteUrl)
  const headHtml = serialiserHeadHtml(meta)
  const html = renderToString(
    <StrictMode>
      <App urlInitiale={{ pathname, search: '' }} />
    </StrictMode>,
  )
  return { headHtml, html }
}

export function genererLlmsTxt(siteUrl = obtenirSiteUrl()): string {
  return construireLlmsTxt(obtenirComparaisonMedian(), siteUrl)
}
