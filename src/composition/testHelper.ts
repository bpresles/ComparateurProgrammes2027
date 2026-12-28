/** Assistant de composition synchrone pour les tests unitaires, d’intégration et SSR. */
import { createElement, type ReactNode } from 'react'
import {
  ContentContainerProvider,
  MethodologyContainerProvider,
  MyCandidateContainerProvider,
  type AppContainer,
  type MethodologyContainer,
  type MyCandidateContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import { createStaticCandidateRepository } from '../adapters/secondary/static/staticCandidateRepository'
import { createStaticTaxRepository } from '../adapters/secondary/static/staticTaxRepository'
import { createStaticLexiconRepository } from '../adapters/secondary/static/staticLexiconRepository'
import { createStaticMacroRepository } from '../adapters/secondary/static/staticMacroRepository'
import { createStaticProgramRepository } from '../adapters/secondary/static/staticProgramRepository'
import { createStaticProposalRepository } from '../adapters/secondary/static/staticProposalRepository'
import { createStaticSourceRepository } from '../adapters/secondary/static/staticSourceRepository'
import { SimulateComparison } from '../application/use-cases/macroeconomics/macroeconomics'
import { ResolveNavigation } from '../application/use-cases/navigation/navigation'
import { buildProgramsContext } from '../application/use-cases/programs/programsContext'
import { createReformulationModule } from '../domain/ingestion/proposalReformulation'
import { createDistributionModule } from '../domain/macroeconomics/distribution'
import { createMacroEngine } from '../domain/macroeconomics/engine'
import { createValidationModule } from '../domain/macroeconomics/validation'
import { createSocietyChoicesModule } from '../domain/myCandidate/societyChoices'
import { createHouseholdTaxModule } from '../domain/myCandidate/householdTax'
import { createHouseholdImpactModule } from '../domain/myCandidate/householdImpact'
import { createMyCandidateModule } from '../domain/myCandidate/orchestration'
import { createHouseholdPublicServicesModule } from '../domain/myCandidate/householdPublicServices'
import { createReportCardModule } from '../domain/programs/reportCard'
import { createRankingModule } from '../domain/programs/ranking'
import { createDomainRankingModule } from '../domain/programs/domainRanking'
import { createSubstanceEvaluationModule } from '../domain/programs/substanceEvaluation'
import { createProgramEvaluationModule } from '../domain/programs/programEvaluation'
import { createAiExportsModule } from '../domain/publication/aiExports'
import { createSeoMetadataModule } from '../domain/publication/seoMetadata'
import type { ExecutionScenario } from '../domain/shared/types'
import { createSsrContainer } from './ssr'

export interface WebTestContainer {
  readonly app: AppContainer
  readonly myCandidate: MyCandidateContainer
  readonly methodology: MethodologyContainer
  readonly wrap: (children: ReactNode) => ReactNode
}

export function createWebTestContainer(): WebTestContainer {
  const ssr = createSsrContainer()
  const wrap = (children: ReactNode): ReactNode =>
    createElement(ContentContainerProvider, {
      container: ssr.app,
      children: createElement(MyCandidateContainerProvider, {
        container: ssr.myCandidateContainer,
        children: createElement(MethodologyContainerProvider, {
          container: ssr.methodologyContainer,
          children,
        }),
      }),
    })

  return {
    app: ssr.app,
    myCandidate: ssr.myCandidateContainer,
    methodology: ssr.methodologyContainer,
    wrap,
  }
}

export function createTestModules() {
  const candidats = createStaticCandidateRepository()
  const macro = createStaticMacroRepository()
  const programmes = createStaticProgramRepository()
  const sources = createStaticSourceRepository()
  const fiscalite = createStaticTaxRepository()
  const propositions = createStaticProposalRepository()
  const lexiques = createStaticLexiconRepository()

  const contexteMacro = macro.getMacroContext()
  const contexteProgrammes = buildProgramsContext({ candidates: candidats, programs: programmes })
  const metaRubriques = programmes.getCategoryMetadata()
  const distribution = createDistributionModule(contexteMacro.distributionCalibration)
  const moteur = createMacroEngine(contexteMacro, distribution)
  const simuler = new SimulateComparison({
    candidates: candidats,
    macro,
    distribution,
    engine: moteur,
  })
  const validation = createValidationModule(contexteMacro, moteur)
  const classement = createRankingModule(contexteProgrammes.allSeries)
  const classementDomaines = createDomainRankingModule(contexteProgrammes)
  const evaluationFond = createSubstanceEvaluationModule(contexteProgrammes)
  const evaluationProgrammes = createProgramEvaluationModule(contexteProgrammes)
  const appreciation = createReportCardModule(contexteProgrammes)
  const fiscaliteFoyer = createHouseholdTaxModule({
    taxation: fiscalite.getTaxData(),
    taxSchedules: fiscalite.getTaxSchedules(),
    distributionCalibration: contexteMacro.distributionCalibration,
    distribution,
  })
  const impactFoyer = createHouseholdImpactModule({
    macroContext: contexteMacro,
    taxation: fiscalite.getTaxData(),
    taxSchedules: fiscalite.getTaxSchedules(),
    distribution,
    engine: moteur,
    taxModule: fiscaliteFoyer,
  })
  const servicesPublicsFoyer = createHouseholdPublicServicesModule({
    programsContext: contexteProgrammes,
    taxation: fiscalite.getTaxData(),
    taxSchedules: fiscalite.getTaxSchedules(),
    distributionCalibration: contexteMacro.distributionCalibration,
    taxModule: fiscaliteFoyer,
  })
  const choixSociete = createSocietyChoicesModule({
    config: propositions.getSocietyChoicesConfig(),
    dictionary: propositions.getDictionary(),
    domains: programmes.listCategories().map((c) => c.id),
  })
  const monCandidat = createMyCandidateModule({
    macroContext: contexteMacro,
    programsContext: contexteProgrammes,
    taxation: fiscalite.getTaxData(),
    taxSchedules: fiscalite.getTaxSchedules(),
    societyChoicesConfig: propositions.getSocietyChoicesConfig(),
    proposalDictionary: propositions.getDictionary(),
    getComparison: (scenario: ExecutionScenario) => simuler.execute(scenario),
  })
  const reformulation = createReformulationModule(lexiques.getReformulationLexicons())
  const metadataSeo = createSeoMetadataModule({
    macroContext: contexteMacro,
    programsContext: contexteProgrammes,
    sources: sources.getSources(),
    verificationDate: sources.getVerificationDate(),
    axesPerCategoryLabel: metaRubriques.axesPerCategoryLabel,
    dimensionsPerCategoryLabel: metaRubriques.dimensionsPerCategoryLabel,
    totalAxesCount: metaRubriques.totalAxesCount,
    categoriesCount: metaRubriques.categoriesCount,
  })
  const exportsIa = createAiExportsModule({
    macroContext: contexteMacro,
    programsContext: contexteProgrammes,
    historicalPrecedents: macro.listHistoricalPrecedents(),
    sources: sources.getSources(),
    sourceCategoryLabels: sources.getCategoryLabels(),
    verificationDate: sources.getVerificationDate(),
    axesPerCategoryLabel: metaRubriques.axesPerCategoryLabel,
    totalAxesCount: metaRubriques.totalAxesCount,
    categoriesCount: metaRubriques.categoriesCount,
  })
  const resoudreNavigation = new ResolveNavigation({ candidates: candidats, programs: programmes, macro })

  return {
    candidates: candidats,
    macro,
    programs: programmes,
    sources,
    taxation: fiscalite,
    proposals: propositions,
    lexicons: lexiques,
    macroContext: contexteMacro,
    programsContext: contexteProgrammes,
    simulate: simuler,
    computeComparison: (scenario: ExecutionScenario) => simuler.execute(scenario),
    distribution,
    engine: moteur,
    validation,
    ranking: classement,
    domainRanking: classementDomaines,
    substanceEvaluation: evaluationFond,
    programEvaluation: evaluationProgrammes,
    reportCard: appreciation,
    fiscaliteFoyer,
    householdImpact: impactFoyer,
    householdPublicServices: servicesPublicsFoyer,
    societyChoices: choixSociete,
    myCandidate: monCandidat,
    reformulation,
    seoMetadata: metadataSeo,
    aiExports: exportsIa,
    resolveNavigation: resoudreNavigation,
  }
}
