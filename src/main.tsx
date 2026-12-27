import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './adapters/primary/web/App.tsx'
import { AppContainerProvider } from './adapters/primary/web/context/AppContainerContext'
import { createBrowserContainer } from './composition/browser'
import { loadViewIfNeeded } from './composition/lazyViews'
import { normalizePathname } from './domain/navigation/slugs'

async function bootstrap() {
  const rootEl = document.getElementById('root')!
  const conteneur = createBrowserContainer()
  const pathNormalise = normalizePathname(window.location.pathname)
  const routePrerendue = rootEl.dataset.prerendered
  const etatActuel = conteneur.resolveNavigation.readRoute(
    window.location.pathname,
    window.location.search,
  )

  let preloadReussi = true
  try {
    await loadViewIfNeeded(etatActuel.view, conteneur)
  } catch {
    preloadReussi = false
  }

  const app = (
    <StrictMode>
      <AppContainerProvider container={conteneur}>
        <App />
      </AppContainerProvider>
    </StrictMode>
  )

  const peutHydrater =
    preloadReussi &&
    rootEl.hasChildNodes() &&
    window.location.search === '' &&
    ((routePrerendue !== undefined && routePrerendue === pathNormalise) ||
      (routePrerendue === '/404' && etatActuel.view === 'introuvable'))

  if (peutHydrater) {
    hydrateRoot(rootEl, app)
  } else {
    createRoot(rootEl).render(app)
  }
}

void bootstrap()
