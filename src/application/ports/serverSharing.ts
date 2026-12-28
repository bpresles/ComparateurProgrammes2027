/** Port secondaire serveur pour le rendu PNG Open Graph d’un podium (`/api/og-podium`). */
import type { DecodedPodium } from '../../domain/sharing/podiumCodec.js'

export interface ServerPodiumImageRendererPort {
  generatePng(decoded: DecodedPodium): Promise<ArrayBuffer>
}

/** Port secondaire de limitation de débit des fonctions serverless (Vercel Firewall). */
export interface ServerRateLimitPort {
  /**
   * Retourne `true` si la requête dépasse la limite configurée pour cet identifiant de règle.
   * L’implémentation doit échouer ouverte (false) si l’infrastructure de limitation est indisponible.
   */
  isRateLimited(rateLimitId: string, request: Request): Promise<boolean>
}
