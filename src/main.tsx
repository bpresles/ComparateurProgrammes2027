import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './adapters/primary/web/App.tsx'
import { AppContainerProvider } from './adapters/primary/web/context/AppContainerContext'
import { createBrowserApp } from './composition/browser'
import { normalizePathname } from './domain/navigation/slugs'

async function bootstrap() {
  const rootEl = document.getElementById('root')!
  const { container, preloadView } = createBrowserApp()
  const pathNormalise = normalizePathname(window.location.pathname)
  const routePrerendue = rootEl.dataset.prerendered
  const etatActuel = container.resolveNavigation.readRoute(
    window.location.pathname,
    window.location.search,
  )

  const peutHydrater =
    rootEl.hasChildNodes() &&
    window.location.search === '' &&
    ((routePrerendue !== undefined && routePrerendue === pathNormalise) ||
      (routePrerendue === '/404' && etatActuel.view === 'introuvable'))

  let preloadReussi = true
  if (peutHydrater) {
    try {
      await preloadView(etatActuel.view)
    } catch {
      preloadReussi = false
    }
  }

  const app = (
    <StrictMode>
      <AppContainerProvider container={container}>
        <App />
      </AppContainerProvider>
    </StrictMode>
  )

  if (peutHydrater && preloadReussi) {
    hydrateRoot(rootEl, app)
  } else {
    createRoot(rootEl).render(app)
  }
}

void bootstrap()
