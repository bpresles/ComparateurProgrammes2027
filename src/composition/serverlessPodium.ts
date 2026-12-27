/** Racine de composition ultra-légère pour `/api/podium` (zéro dépendance `@vercel/og`). */
import { PrepareOgPodiumPage } from '../application/use-cases/publication/prepareOgPodiumPage.js'

export function createPodiumPageContainer() {
  const preparerPagePodium = new PrepareOgPodiumPage(() => {
    const runtime = globalThis as { process?: { env?: Record<string, string | undefined> } }
    return runtime.process?.env?.SITE_URL
  })

  return {
    preparerPagePodium,
  }
}
