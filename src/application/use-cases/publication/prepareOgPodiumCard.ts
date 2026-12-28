/** Cas d’usage serverless (`/api/og-podium`) : génération de la carte PNG Open Graph 1200×630. */
import { decodePodiumToken } from '../../../domain/sharing/podiumCodec.js'
import type {
  ServerPodiumImageRendererPort,
  ServerRateLimitPort,
} from '../../ports/serverSharing.js'

export const CACHE_CONTROL_OG_PODIUM =
  'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000'

/** Identifiant de la règle Vercel Firewall (`@vercel/firewall`) limitant cet endpoint. */
export const OG_PODIUM_RATE_LIMIT_ID = 'og-podium-rate-limit'

/** Redirection courte vers l’image statique générique pour les jetons absents ou invalides. */
export const CACHE_CONTROL_OG_PODIUM_FALLBACK =
  'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400'

export const OG_FALLBACK_IMAGE_PATH = '/og-image.png'

export type OgPodiumCardResponse =
  | {
      status: 200
      body: ArrayBuffer
      headers: Readonly<Record<string, string>>
    }
  | {
      status: 302
      body: null
      headers: Readonly<Record<string, string>>
    }
  | {
      status: 429
      body: null
      headers: Readonly<Record<string, string>>
    }

export interface OgPodiumHeadResponse {
  status: 200 | 302 | 429
  headers: Readonly<Record<string, string>>
}

export class PrepareOgPodiumCard {
  private readonly rendu: ServerPodiumImageRendererPort
  private readonly limiteurDebit: ServerRateLimitPort | undefined

  constructor(rendu: ServerPodiumImageRendererPort, limiteurDebit?: ServerRateLimitPort) {
    this.rendu = rendu
    this.limiteurDebit = limiteurDebit
  }

  async execute(request: Request): Promise<OgPodiumCardResponse> {
    if (await this.estLimite(request)) {
      return { status: 429, body: null, headers: this.rateLimitedHeaders() }
    }
    const decoded = decodePodiumToken(new URL(request.url).searchParams.get('r'))
    // Court-circuit : un jeton invalide ne doit jamais déclencher de rendu Satori/WASM.
    // 302 vers l’image statique /og-image.png : compatible X/LinkedIn/Discord et traité
    // par le cache CDN sans ré-exécuter la fonction à chaque crawler.
    if (decoded === null) {
      return {
        status: 302,
        body: null,
        headers: this.fallbackHeaders(),
      }
    }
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

  /** Réponse HEAD alignée sur le statut de GET, sans rendu Satori/WASM pour les jetons valides. */
  async head(request: Request): Promise<OgPodiumHeadResponse> {
    if (await this.estLimite(request)) {
      return { status: 429, headers: this.rateLimitedHeaders() }
    }
    const decoded = decodePodiumToken(new URL(request.url).searchParams.get('r'))
    if (decoded === null) {
      return { status: 302, headers: this.fallbackHeaders() }
    }
    return { status: 200, headers: this.headHeaders() }
  }

  headHeaders(): Readonly<Record<string, string>> {
    return {
      'Content-Type': 'image/png',
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': CACHE_CONTROL_OG_PODIUM,
    }
  }

  private fallbackHeaders(): Readonly<Record<string, string>> {
    return {
      Location: OG_FALLBACK_IMAGE_PATH,
      'Access-Control-Allow-Origin': '*',
      'Cache-Control': CACHE_CONTROL_OG_PODIUM_FALLBACK,
    }
  }

  private rateLimitedHeaders(): Readonly<Record<string, string>> {
    return {
      'Retry-After': '60',
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    }
  }

  private async estLimite(request: Request): Promise<boolean> {
    if (!this.limiteurDebit) return false
    return this.limiteurDebit.isRateLimited(OG_PODIUM_RATE_LIMIT_ID, request)
  }
}
