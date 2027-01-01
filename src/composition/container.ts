/**
 * Fabrique commune de conteneur applicatif, indépendante du runtime.
 * Tous les adaptateurs variables (repositories, registre, thème, historique, méta DOM,
 * config site, vues paresseuses, export) sont injectés en paramètres : cette fabrique
 * n’importe aucun module navigateur ou Node et est partagée entre `browser.ts`,
 * `ssr.ts` et `testHelper.ts`.
 */
import type {
  ContentContainer,
  MethodologyContainer,
  MyCandidateContainer,
  ProgramsContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import type { MyCandidateDraftStoragePort } from '../application/ports/browser'
import type {
  CandidateRepositoryPort,
  MacroRepositoryPort,
  ProgramCatalogRepositoryPort,
  ProposalRepositoryPort,
  SectoralPrecedentsRepositoryPort,
  SourceRepositoryPort,
} from '../application/ports/repositories'
import type {
  ClipboardPort,
  ClientCardImageRendererPort,
  FileExportPort,
  SocialSharePort,
} from '../application/ports/sharing'
import type { EntropyGeneratorPort, SiteConfigPort } from '../application/ports/system'
import type { SimulateComparison } from '../application/use-cases/macroeconomics/macroeconomics'
import {
  ComputeMyCandidateResult,
  DiagnoseHousehold,
  GenerateSocietyDraw,
  ShareAnonymousPodium,
} from '../application/use-cases/myCandidate/myCandidate'
import {
  EvaluateDomainPrograms,
  ExportReportCardPdf,
  GetCandidateReportCard,
  GetMethodology,
  GetRanking,
  GetSourceRegistry,
} from '../application/use-cases/programs/programs'
import type { SeedsByDomain } from '../domain/myCandidate/societyChoices'
import type { ProgramCategoryId } from '../domain/programs/types'
import {
  buildAppShell,
  buildCommonCore,
  createAppContainer,
  type ContainerAdapters,
  type ContainerOptions,
  type CoverageEntry,
  type FullContainerAdapters,
} from './appContainer'

export {
  createAppContainer,
  type ContainerAdapters,
  type ContainerOptions,
  type CoverageEntry,
  type FullContainerAdapters,
}

/** Conteneur complet synchrone : programmes et sources complets + cas d’usage associés. */
export function createContentContainer(
  adapters: FullContainerAdapters,
  options: ContainerOptions,
): ContentContainer {
  const core = buildCommonCore(adapters, options)
  const fullRepositories: ContentContainer['repositories'] = {
    ...core.repositories,
    programs: adapters.fullPrograms,
    sources: adapters.sources,
  }
  const programsContainer: ProgramsContainer = {
    ...buildAppShell(adapters, core),
    repositories: fullRepositories,
    lazyViews: adapters.lazyViews,
  }
  return {
    ...programsContainer,
    repositories: fullRepositories,
    evaluateDomainPrograms: new EvaluateDomainPrograms({
      candidates: adapters.candidates,
      programs: adapters.fullPrograms,
    }),
    getRanking: new GetRanking({
      candidates: adapters.candidates,
      programs: adapters.fullPrograms,
      macro: adapters.macro,
    }),
    getCandidateReportCard: new GetCandidateReportCard({
      candidates: adapters.candidates,
      programs: adapters.fullPrograms,
    }),
    exportReportCardPdf: new ExportReportCardPdf({
      fileExport: adapters.fileExport,
      loadBuildPdf: () =>
        import('../domain/programs/reportCardPdf').then((m) => m.buildReportCardPdf),
      pdfFontLoader: adapters.pdfFontLoader,
    }),
  }
}

export interface MethodologyContainerBase {
  readonly repositories: {
    readonly candidates: CandidateRepositoryPort
    readonly macro: MacroRepositoryPort
    readonly programs: ProgramCatalogRepositoryPort & SectoralPrecedentsRepositoryPort
    readonly sources: SourceRepositoryPort
  }
  readonly simulateComparison: SimulateComparison
}

/** Sous-composition Méthode/Sources réutilisant le dépôt de sources du conteneur de base. */
export function createMethodologyContainer(
  base: MethodologyContainerBase,
  sectoralPrecedents: SectoralPrecedentsRepositoryPort,
): MethodologyContainer {
  const getSourceRegistry = new GetSourceRegistry({
    sources: base.repositories.sources,
    candidates: base.repositories.candidates,
  })
  return {
    getMethodology: new GetMethodology({
      macro: base.repositories.macro,
      programs: {
        ...base.repositories.programs,
        ...sectoralPrecedents,
      },
      candidates: base.repositories.candidates,
      sourceRegistry: getSourceRegistry,
      distribution: base.simulateComparison.distribution,
      engine: base.simulateComparison.engine,
    }),
    getSourceRegistry,
  }
}

export interface MyCandidateAdapters {
  readonly proposals: ProposalRepositoryPort
  readonly entropy: EntropyGeneratorPort
  readonly fileExport: FileExportPort
  readonly clipboard: ClipboardPort
  readonly cardRenderer: ClientCardImageRendererPort
  readonly socialShare: SocialSharePort
  /** Persistance du brouillon, fournie directement ou construite à partir des cas d’usage. */
  readonly draftStorage:
    | MyCandidateDraftStoragePort
    | ((useCases: {
        readonly arePrioritiesComplete: (priorities: readonly ProgramCategoryId[]) => boolean
        readonly proposalIdsForDraw: (
          seed: number,
          seedsByDomain: SeedsByDomain,
        ) => ReadonlySet<string>
      }) => MyCandidateDraftStoragePort)
}

/** Sous-composition « Mon candidat » partagée, tous adaptateurs injectés. */
export function createMyCandidateContainer(
  base: ProgramsContainer & { readonly siteConfig: SiteConfigPort },
  adapters: MyCandidateAdapters,
): MyCandidateContainer {
  const diagnostiquerFoyer = new DiagnoseHousehold({
    taxation: base.repositories.taxation,
    candidates: base.repositories.candidates,
    macro: base.repositories.macro,
  })
  const genererTirageSociete = new GenerateSocietyDraw({
    proposals: adapters.proposals,
    programs: base.repositories.programs,
    entropy: adapters.entropy,
  })
  const calculerResultatMonCandidat = new ComputeMyCandidateResult({
    macro: base.repositories.macro,
    candidates: base.repositories.candidates,
    programs: base.repositories.programs,
    taxation: base.repositories.taxation,
    proposals: adapters.proposals,
    simulate: base.simulateComparison,
    societyDraw: genererTirageSociete,
  })
  const partagerPodiumAnonyme = new ShareAnonymousPodium({
    clipboard: adapters.clipboard,
    cardRenderer: adapters.cardRenderer,
    fileExport: adapters.fileExport,
    socialShare: adapters.socialShare,
    siteConfig: base.siteConfig,
    programs: base.repositories.programs,
  })
  const draftStorage =
    typeof adapters.draftStorage === 'function'
      ? adapters.draftStorage({
          arePrioritiesComplete: (priorities) =>
            calculerResultatMonCandidat.arePrioritiesComplete(priorities),
          proposalIdsForDraw: (seed, seedsByDomain) =>
            genererTirageSociete.proposalIdsForDraw(seed, seedsByDomain),
        })
      : adapters.draftStorage
  return {
    diagnoseHousehold: diagnostiquerFoyer,
    generateSocietyDraw: genererTirageSociete,
    computeMyCandidateResult: calculerResultatMonCandidat,
    draftStorage,
    shareAnonymousPodium: partagerPodiumAnonyme,
  }
}
