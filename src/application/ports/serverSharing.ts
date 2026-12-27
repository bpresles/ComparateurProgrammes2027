/** Port secondaire serveur pour le rendu PNG Open Graph d’un podium (`/api/og-podium`). */
import type { DecodedPodium } from '../../domain/sharing/podiumCodec.js'

export interface ServerPodiumImageRendererPort {
  generatePng(decoded: DecodedPodium | null): Promise<ArrayBuffer>
}
