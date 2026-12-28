/** Cas d’usage serverless (`/api/podium`) : préparation de la page HTML Open Graph d’un podium. */
import { resolveHttpOrigin } from '../../../domain/navigation/contentNegotiation.js'
import { DEFAULT_SITE_URL, SITE_NAME } from '../../../domain/publication/siteConstants.js'
import { decodePodiumToken } from '../../../domain/sharing/podiumCodec.js'
import { buildOgPodiumDocument } from '../../../domain/sharing/podiumHtmlPage.js'
import type { ServerRateLimitPort } from '../../ports/serverSharing.js'

/** Identifiant de la règle Vercel Firewall (`@vercel/firewall`) limitant cet endpoint. */
export const PODIUM_PAGE_RATE_LIMIT_ID = 'podium-page-rate-limit'

const RATE_LIMITED_MESSAGE = 'Trop de requêtes. Veuillez réessayer dans quelques secondes.'

export interface OgPodiumPageResponse {
  body: Uint8Array<ArrayBuffer>
  headers: Readonly<Record<string, string>>
  status: 200 | 429
}

export class PrepareOgPodiumPage {
  private readonly envSiteUrl: (() => string | undefined) | undefined
  private readonly limiteurDebit: ServerRateLimitPort | undefined

  constructor(
    envSiteUrl?: () => string | undefined,
    limiteurDebit?: ServerRateLimitPort,
  ) {
    this.envSiteUrl = envSiteUrl
    this.limiteurDebit = limiteurDebit
  }

  async execute(request: Request): Promise<OgPodiumPageResponse> {
    if (await this.estLimite(request)) {
      return this.rateLimitedResponse()
    }
    const url = new URL(request.url)
    const origine = resolveHttpOrigin(url, DEFAULT_SITE_URL, this.envSiteUrl?.())
    const decoded = decodePodiumToken(url.searchParams.get('r'))
    const html = buildOgPodiumDocument({ decoded, origin: origine, siteName: SITE_NAME })
    const body = new TextEncoder().encode(html)

    return {
      status: 200,
      body,
      headers: {
        'Content-Type': 'text/html; charset=utf-8',
        'Content-Length': String(body.byteLength),
        'Cache-Control': 'public, s-maxage=86400, stale-while-revalidate=604800',
        'X-Robots-Tag': 'noindex, follow',
      },
    }
  }

  private rateLimitedResponse(): OgPodiumPageResponse {
    const body = new TextEncoder().encode(RATE_LIMITED_MESSAGE)
    return {
      status: 429,
      body,
      headers: {
        'Content-Type': 'text/plain; charset=utf-8',
        'Content-Length': String(body.byteLength),
        'Cache-Control': 'no-store',
        'Retry-After': '60',
        'X-Robots-Tag': 'noindex, follow',
      },
    }
  }

  private async estLimite(request: Request): Promise<boolean> {
    if (!this.limiteurDebit) return false
    return this.limiteurDebit.isRateLimited(PODIUM_PAGE_RATE_LIMIT_ID, request)
  }
}
