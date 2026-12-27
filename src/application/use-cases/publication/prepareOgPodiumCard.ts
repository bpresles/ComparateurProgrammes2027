/** Cas d’usage serverless (`/api/og-podium`) : génération de la carte PNG Open Graph 1200×630. */
import { decodePodiumToken } from '../../../domain/sharing/podiumCodec.js'
import type { ServerPodiumImageRendererPort } from '../../ports/serverSharing.js'

export const CACHE_CONTROL_OG_PODIUM =
  'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000'

export class PrepareOgPodiumCard {
  private readonly rendu: ServerPodiumImageRendererPort

  constructor(rendu: ServerPodiumImageRendererPort) {
    this.rendu = rendu
  }

  async execute(requestUrl: string): Promise<{
    body: ArrayBuffer
    headers: Readonly<Record<string, string>>
    status: number
  }> {
    const url = new URL(requestUrl)
    const decoded = decodePodiumToken(url.searchParams.get('r'))
    const png = await this.rendu.generatePng(decoded)
    return {
      status: 200,
      body: png,
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': String(png.byteLength),
        'Access-Control-Allow-Origin': '*',
        'Cache-Control': CACHE_CONTROL_OG_PODIUM,
      },
    }
  }

  headHeaders(): Readonly<Record<string, string>> {
    return {
      'Content-Type': 'image/png',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': CACHE_CONTROL_OG_PODIUM,
    }
  }
}
