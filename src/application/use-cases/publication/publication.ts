/** Cas d’usage de publication : exports IA. */
import { createAiExportsModule } from '../../../domain/publication/aiExports'
import { DEFAULT_SCENARIO } from '../../../domain/navigation/slugs'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  SourceRepositoryPort,
} from '../../ports/repositories'
import type { SiteConfigPort } from '../../ports/system'
import type { SimulateComparison } from '../macroeconomics/macroeconomics'
import { buildProgramsContext } from '../programs/programsContext'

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
      programsContext: buildProgramsContext({
        candidates: deps.candidates,
        programs: deps.programs,
      }),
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
    return this.moduleExports.buildLlmsTxt(this.simulate.execute(DEFAULT_SCENARIO), siteUrl)
  }

  execute(siteUrl = this.siteConfig.getSiteUrl()) {
    const comparaisons = this.simulate.getAll()
    return {
      llmsTxt: this.moduleExports.buildLlmsTxt(comparaisons[DEFAULT_SCENARIO], siteUrl),
      llmsFullTxt: this.moduleExports.buildLlmsFullTxt(comparaisons, siteUrl),
      markdownPages: this.moduleExports.buildMarkdownPages(comparaisons, siteUrl),
      jsonData: this.moduleExports.buildJsonData(comparaisons, siteUrl),
    }
  }
}
