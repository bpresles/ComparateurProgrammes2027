/** Racine de composition dédiée à `/api/og-podium` (`@vercel/og` / Satori + resvg). */
import { createSatoriOgCardRenderer } from '../adapters/secondary/server/satoriOgCardRenderer.js'
import { PrepareOgPodiumCard } from '../application/use-cases/publication/prepareOgPodiumCard.js'

export function createPodiumCardContainer() {
  return {
    preparerCartePodium: new PrepareOgPodiumCard(createSatoriOgCardRenderer()),
  }
}
