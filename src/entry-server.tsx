import { StrictMode } from 'react'
import { renderToString } from 'react-dom/server'
import App from './App.tsx'
import { PageMethode } from './components/methodologie/PageMethode'
import { PageSources } from './components/methodologie/PageSources'
import { PageMonCandidat } from './components/monCandidat/PageMonCandidat'
import { calculerComparaison } from './model/comparateur'
import {
  construireDonneesJson,
  construireLlmsFullTxt,
  construireLlmsTxt,
  construirePagesMarkdown,
  type ComparaisonsParScenario,
  type DonneesExportJson,
} from './seo/aiExports'
import { obtenirDateModificationIso, obtenirSiteUrl } from './seo/config'
import { construireMetadataPage, serialiserHeadHtml } from './seo/metadata'
import { listerRoutesStatiques, type RouteStatique } from './seo/routes'
import { lireRouteComparateur } from './state/useComparateurState'
import { enregistrerVuesSync } from './vuesRegistre'

enregistrerVuesSync({ PageMethode, PageSources, PageMonCandidat })

let cacheComparaisons: ComparaisonsParScenario | null = null

function obtenirComparaisons(): ComparaisonsParScenario {
  if (!cacheComparaisons) {
    cacheComparaisons = {
      median: calculerComparaison('median'),
      rupture: calculerComparaison('rupture'),
      '100': calculerComparaison('100'),
    }
  }
  return cacheComparaisons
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
  const comparaison = obtenirComparaisons().median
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
  return construireLlmsTxt(obtenirComparaisons().median, siteUrl)
}

export function genererExportsIa(siteUrl = obtenirSiteUrl()): {
  llmsTxt: string
  llmsFullTxt: string
  pagesMarkdown: Record<string, string>
  donneesJson: DonneesExportJson
} {
  const comparaisons = obtenirComparaisons()
  return {
    llmsTxt: construireLlmsTxt(comparaisons.median, siteUrl),
    llmsFullTxt: construireLlmsFullTxt(comparaisons, siteUrl),
    pagesMarkdown: construirePagesMarkdown(comparaisons, siteUrl),
    donneesJson: construireDonneesJson(comparaisons, siteUrl),
  }
}
