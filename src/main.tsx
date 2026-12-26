import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { normaliserPathname } from './seo/routes'
import { lireRouteComparateur } from './state/useComparateurState'
import { chargerVueSiNecessaire } from './vuesRegistre'

async function demarrer() {
  const rootEl = document.getElementById('root')!
  const pathNormalise = normaliserPathname(window.location.pathname)
  const routePrerendue = rootEl.dataset.prerendered
  const etatActuel = lireRouteComparateur(window.location.pathname, window.location.search)

  await chargerVueSiNecessaire(etatActuel.vue)

  const app = (
    <StrictMode>
      <App />
    </StrictMode>
  )

  const peutHydrater =
    rootEl.hasChildNodes() &&
    window.location.search === '' &&
    ((routePrerendue !== undefined && routePrerendue === pathNormalise) ||
      (routePrerendue === '/404' && etatActuel.vue === 'introuvable'))

  if (peutHydrater) {
    hydrateRoot(rootEl, app)
  } else {
    createRoot(rootEl).render(app)
  }
}

void demarrer()
