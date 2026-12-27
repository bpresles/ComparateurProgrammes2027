/** Cas d’usage Edge : négociation de contenu Markdown (RFC 9110) et liens canoniques `/llms/`. */
import {
  decideNegotiationResponse,
  resolveHttpOrigin,
  type NegotiationDecision,
} from '../../../domain/navigation/contentNegotiation.js'
import { DEFAULT_SITE_URL } from '../../../domain/publication/siteConstants.js'

export class NegotiateMarkdownContent {
  execute(params: {
    method: string
    url: string
    acceptHeader: string | null
  }): NegotiationDecision {
    const parsed = new URL(params.url)
    const origin = resolveHttpOrigin(parsed, DEFAULT_SITE_URL)
    return decideNegotiationResponse({
      method: params.method,
      pathname: parsed.pathname,
      search: parsed.search,
      acceptHeader: params.acceptHeader,
      origin,
    })
  }
}
