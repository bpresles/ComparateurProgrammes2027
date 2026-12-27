/** Cas d’usage de publication : exports IA, pages & cartes OG podium, négociation Markdown. */
import {
  decideNegotiationResponse,
  resolveHttpOrigin,
  type NegotiationDecision,
} from '../../../domain/navigation/contentNegotiation'
import { buildOgPodiumDocument } from '../../../domain/sharing/podiumHtmlPage'
import { decodePodiumToken } from '../../../domain/sharing/podiumCodec'
import { DEFAULT_SITE_URL, SITE_NAME } from '../../../domain/publication/siteConstants'
import { createAiExportsModule } from '../../../domain/publication/aiExports'
import type { ServerPodiumImageRendererPort } from '../../ports/sharing'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
} from '../../ports/repositories'
import type { SiteConfigPort } from '../../ports/system'
import type { SimulateComparison } from '../macroeconomics/macroeconomics'

export class GenerateAiExports {
  private readonly moduleExports: ReturnType<typeof createAiExportsModule>
  private readonly simulate: SimulateComparison
  private readonly siteConfig: SiteConfigPort

  constructor(deps: {
    macro: MacroRepositoryPort
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
    sources: SourceRepositoryPort
    simulate: SimulateComparison
    siteConfig: SiteConfigPort
  }) {
    const metaRubriques = deps.programs.getCategoryMetadata()
    this.simulate = deps.simulate
    this.siteConfig = deps.siteConfig
    this.moduleExports = createAiExportsModule({
      macroContext: deps.macro.getMacroContext(),
      programsContext: deps.programs.getProgramsContext(deps.candidates),
      historicalPrecedents: deps.macro.listHistoricalPrecedents(),
      sources: deps.sources.getSources(),
      sourceCategoryLabels: deps.sources.getCategoryLabels(),
      verificationDate: deps.sources.getVerificationDate(),
      axesPerCategoryLabel: metaRubriques.axesPerCategoryLabel,
      totalAxesCount: metaRubriques.totalAxesCount,
      categoriesCount: metaRubriques.categoriesCount,
    })
  }

  generateLlmsTxt(siteUrl = this.siteConfig.getSiteUrl()): string {
    return this.moduleExports.buildLlmsTxt(this.simulate.execute('median'), siteUrl)
  }

  execute(siteUrl = this.siteConfig.getSiteUrl()) {
    const comparaisons = this.simulate.getAll()
    return {
      llmsTxt: this.moduleExports.buildLlmsTxt(comparaisons.median, siteUrl),
      llmsFullTxt: this.moduleExports.buildLlmsFullTxt(comparaisons, siteUrl),
      markdownPages: this.moduleExports.buildMarkdownPages(comparaisons, siteUrl),
      jsonData: this.moduleExports.buildJsonData(comparaisons, siteUrl),
    }
  }
}

export class PrepareOgPodiumPage {
  private readonly envSiteUrl: (() => string | undefined) | undefined

  constructor(envSiteUrl?: () => string | undefined) {
    this.envSiteUrl = envSiteUrl
  }

  execute(requestUrl: string): {
    body: Uint8Array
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
      acceptHeader: params.acceptHeader,
      origin,
    })
  }
}
