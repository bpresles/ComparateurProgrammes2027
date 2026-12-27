/** Cas d’usage de publication : exports IA et ré-exports des cas d’usage podium / négociation. */
import { createAiExportsModule } from '../../../domain/publication/aiExports'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
} from '../../ports/repositories'
import type { SiteConfigPort } from '../../ports/system'
import type { SimulateComparison } from '../macroeconomics/macroeconomics'

export { NegotiateMarkdownContent } from './negotiateMarkdownContent.js'
export { PrepareOgPodiumPage } from './prepareOgPodiumPage.js'
export { CACHE_CONTROL_OG_PODIUM, PrepareOgPodiumCard } from './prepareOgPodiumCard.js'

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
