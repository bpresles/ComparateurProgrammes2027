/** Racine de composition ultra-légère pour `/api/podium` (zéro dépendance `@vercel/og`). */
import { readServerSiteUrl } from '../adapters/secondary/server/serverEnv.js'
import { createVercelFirewallRateLimiter } from '../adapters/secondary/server/vercelFirewallRateLimiter.js'
import { PrepareOgPodiumPage } from '../application/use-cases/publication/prepareOgPodiumPage.js'

export function createPodiumPageContainer() {
  const preparerPagePodium = new PrepareOgPodiumPage(
    readServerSiteUrl,
    createVercelFirewallRateLimiter(),
  )

  return {
    preparerPagePodium,
  }
}
