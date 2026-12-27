/** Racine de composition ultra-légère pour `/api/podium` (zéro dépendance `@vercel/og`). */
import { PrepareOgPodiumPage } from '../application/use-cases/publication/publication'

export function createPodiumPageContainer() {
  const preparerPagePodium = new PrepareOgPodiumPage(() =>
    typeof process !== 'undefined' ? process.env?.SITE_URL : undefined,
  )

  return {
    preparerPagePodium,
  }
}
