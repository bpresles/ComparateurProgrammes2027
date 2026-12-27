/** Cas d’usage serverless (`/api/podium`) : préparation de la page HTML Open Graph d’un podium. */
import { resolveHttpOrigin } from '../../../domain/navigation/contentNegotiation.js'
import { DEFAULT_SITE_URL, SITE_NAME } from '../../../domain/publication/siteConstants.js'
import { decodePodiumToken } from '../../../domain/sharing/podiumCodec.js'
import { buildOgPodiumDocument } from '../../../domain/sharing/podiumHtmlPage.js'

export class PrepareOgPodiumPage {
  private readonly envSiteUrl: (() => string | undefined) | undefined

  constructor(envSiteUrl?: () => string | undefined) {
    this.envSiteUrl = envSiteUrl
  }

  execute(requestUrl: string): {
    body: Uint8Array<ArrayBuffer>
    headers: Readonly<Record<string, string>>
    status: number
  } {
    const url = new URL(requestUrl)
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
      },
    }
  }
}
