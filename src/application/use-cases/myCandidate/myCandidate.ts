/** Cas d’usage de « Qui veut être mon président ? » (foyer, Pilier C, calcul 3 piliers, brouillon, partage anonyme). */
import type { PersistedMyCandidateState } from '../../../domain/myCandidate/draft'
import {
  createSocietyChoicesModule,
  type SeedsByDomain,
  type SocietyChoiceDomainStep,
  type SocietyChoiceProposal,
  type SocietyChoiceResponses,
  type SocietyChoiceDraw,
  type SocietyChoiceScoreResult,
} from '../../../domain/myCandidate/societyChoices'
import type { LikertOption, LikertResponse } from '../../../domain/myCandidate/contracts'
import {
  createHouseholdTaxModule,
  type HouseholdProfile,
} from '../../../domain/myCandidate/householdTax'
import {
  createMyCandidateModule,
  type MyCandidateInput,
  type MyCandidateResult,
  type PreRetirementSnapshot,
  type SelectedPriorities,
} from '../../../domain/myCandidate/orchestration'
import {
  buildHouseholdProfile,
  listMissingHouseholdFields,
  inputFromProfile,
  type HouseholdInput,
} from '../../../domain/myCandidate/householdProfile'
import {
  buildShareCardContent,
  buildSocialShareUrl,
  formatAnonymousSummary,
  formatSocialShareText,
  getShareSiteUrl,
  type SocialSharePlatform,
} from '../../../domain/sharing/shareCard'
import type { ProgramCategoryId } from '../../../domain/programs/types'
import type { MyCandidateDraftStoragePort } from '../../ports/browser'
import type {
  FileExportPort,
  SocialSharePort,
  ClipboardPort,
  ClientCardImageRendererPort,
} from '../../ports/sharing'
import type {
  CandidateRepositoryPort,
  TaxRepositoryPort,
  MacroRepositoryPort,
  ProgramRepositoryPort,
  ProposalRepositoryPort,
} from '../../ports/repositories'
import type { SiteConfigPort, EntropyGeneratorPort } from '../../ports/system'
import type { SimulateComparison } from '../macroeconomics/macroeconomics'
import { buildProgramsContext } from '../programs/programsContext'

export class DiagnoseHousehold {
  private readonly taxModule: ReturnType<typeof createHouseholdTaxModule>
  private readonly taxation: TaxRepositoryPort

  constructor(deps: {
    taxation: TaxRepositoryPort
    candidates: CandidateRepositoryPort
    macro: MacroRepositoryPort
  }) {
    this.taxation = deps.taxation
    this.taxModule = createHouseholdTaxModule({
      taxation: deps.taxation.getTaxData(),
      taxSchedules: deps.candidates.getTaxSchedules(),
      distributionCalibration: deps.macro.getMacroContext().distributionCalibration,
    })
  }

  buildProfile(saisie: HouseholdInput): HouseholdProfile | null {
    return buildHouseholdProfile(saisie)
  }

  inputFromProfile(profil: HouseholdProfile): HouseholdInput {
    return inputFromProfile(profil)
  }

  listMissingFields(saisie: HouseholdInput): string[] {
    return listMissingHouseholdFields(saisie)
  }

  diagnose(profil: HouseholdProfile) {
    return this.taxModule.diagnoseHouseholdTax(profil)
  }

  normalizeProfile(profil: HouseholdProfile) {
    return this.taxModule.normalizeHouseholdProfile(profil)
  }

  ageBracketFromAge(age: number | null) {
    return this.taxModule.ageBracketFromAge(age)
  }

  listSampleProfiles() {
    return this.taxation.listSampleProfiles()
  }

  listAgeBrackets() {
    return this.taxation.listAgeBrackets()
  }

  getIncomeTaxSchedule() {
    return this.taxation.getTaxData().incomeTaxSchedule2026
  }
}

export class GenerateSocietyDraw {
  private readonly societyChoices: ReturnType<typeof createSocietyChoicesModule>
  private readonly entropy: EntropyGeneratorPort
  private readonly proposals: ProposalRepositoryPort

  constructor(deps: {
    proposals: ProposalRepositoryPort
    programs: ProgramRepositoryPort
    entropy: EntropyGeneratorPort
  }) {
    this.entropy = deps.entropy
    this.proposals = deps.proposals
    this.societyChoices = createSocietyChoicesModule({
      config: deps.proposals.getSocietyChoicesConfig(),
      dictionary: deps.proposals.getDictionary(),
      domains: deps.programs.listCategories().map((c) => c.id),
    })
  }

  getDefaultSeed(): number {
    return this.proposals.getSocietyChoicesConfig().defaultDrawSeed
  }

  getLikertOptions(): readonly LikertOption[] {
    return this.proposals.getSocietyChoicesConfig().likertOptions
  }

  getDrawMetadata() {
    const cfg = this.proposals.getSocietyChoicesConfig()
    return {
      domainCount: cfg.societyChoiceDomainsCount,
      proposalsPerDomainCount: cfg.proposalsPerDomainCount,
      nbTotalPropositions: cfg.totalSocietyProposalsCount,
      likertOptions: cfg.likertOptions,
    }
  }

  newSeed(): number {
    return this.entropy.generateUint32Seed()
  }

  deriveDomainSeed(graineBase: number, domaine: ProgramCategoryId): number {
    return this.societyChoices.deriveDomainSeed(graineBase, domaine)
  }

  generateDraw(
    graine: number = this.getDefaultSeed(),
    grainesParDomaine?: SeedsByDomain,
  ): SocietyChoiceDraw {
    return this.societyChoices.generateSocietyDraw(graine, grainesParDomaine)
  }

  orderSteps(
    tirage: SocietyChoiceDraw,
    priorites: readonly ProgramCategoryId[],
  ): SocietyChoiceDomainStep[] {
    return this.societyChoices.orderDomainSteps(tirage, priorites)
  }

  isSituationExplored(reponse: LikertResponse | undefined): boolean {
    return this.societyChoices.isSituationExplored(reponse)
  }

  isActiveResponse(reponse: LikertResponse | undefined): boolean {
    return this.societyChoices.isActiveResponse(reponse)
  }

  likertAgreementScore(reponse: LikertResponse): number | null {
    return this.societyChoices.likertAgreementScore(reponse)
  }

  computeScore(
    reponses: SocietyChoiceResponses,
    propositions: readonly SocietyChoiceProposal[],
  ): SocietyChoiceScoreResult | null {
    return this.societyChoices.computeSocietyChoiceScore(reponses, propositions)
  }

  proposalIdsForDraw(
    graine: number,
    grainesParDomaine: SeedsByDomain,
  ): ReadonlySet<string> {
    return new Set(this.generateDraw(graine, grainesParDomaine).proposals.map((p) => p.id))
  }

  responsesValidForDraw(
    reponses: SocietyChoiceResponses,
    tirage: SocietyChoiceDraw,
  ): boolean {
    return tirage.proposals.every((p) => this.societyChoices.isSituationExplored(reponses[p.id]))
  }
}

export class ComputeMyCandidateResult {
  private readonly module: ReturnType<typeof createMyCandidateModule>

  constructor(deps: {
    macro: MacroRepositoryPort
    candidates: CandidateRepositoryPort
    programs: ProgramRepositoryPort
    taxation: TaxRepositoryPort
    proposals: ProposalRepositoryPort
    simulate: SimulateComparison
    societyDraw?: GenerateSocietyDraw
  }) {
    const societyDraw = deps.societyDraw
    this.module = createMyCandidateModule({
      macroContext: deps.macro.getMacroContext(),
      programsContext: buildProgramsContext({
        candidates: deps.candidates,
        programs: deps.programs,
      }),
      taxation: deps.taxation.getTaxData(),
      taxSchedules: deps.candidates.getTaxSchedules(),
      societyChoicesConfig: deps.proposals.getSocietyChoicesConfig(),
      proposalDictionary: deps.proposals.getDictionary(),
      getComparison: (scenario) => deps.simulate.execute(scenario),
      societyChoicesModule: societyDraw
        ? {
            computeSocietyChoiceScore: (reponses, propositions) =>
              societyDraw.computeScore(reponses, propositions),
            isActiveResponse: (reponse) => societyDraw.isActiveResponse(reponse),
            generateSocietyDraw: (graine, grainesParDomaine) =>
              societyDraw.generateDraw(graine, grainesParDomaine),
          }
        : undefined,
    })
  }

  getDefaultPriorityOrder(): readonly ProgramCategoryId[] {
    return this.module.DEFAULT_PRIORITY_ORDER
  }

  getPriorityWeights(): readonly number[] {
    return this.module.POIDS_PRIORITES
  }

  arePrioritiesComplete(priorites: readonly ProgramCategoryId[]): priorites is SelectedPriorities {
    return this.module.arePrioritiesComplete(priorites)
  }

  reorderPriorities(
    list: readonly ProgramCategoryId[],
    fromIndex: number,
    toIndex: number,
  ): ProgramCategoryId[] {
    return this.module.reorderPriorities(list, fromIndex, toIndex)
  }

  adjustProfileChildren(profil: HouseholdProfile, delta: -1 | 1): HouseholdProfile {
    return this.module.adjustProfileChildren(profil, delta)
  }

  adjustProfileIncome(
    profil: HouseholdProfile,
    direction: 'hausse' | 'baisse',
  ): HouseholdProfile {
    return this.module.adjustProfileIncome(profil, direction)
  }

  toggleRetirementTransition(
    profil: HouseholdProfile,
    snapshotActuel: PreRetirementSnapshot | null,
  ): { profile: HouseholdProfile; snapshot: PreRetirementSnapshot | null } {
    return this.module.toggleRetirementTransition(profil, snapshotActuel)
  }

  execute(entree: MyCandidateInput): MyCandidateResult {
    return this.module.computeMyCandidate(entree)
  }
}

export class ManageMyCandidateDraft {
  private readonly stockage: MyCandidateDraftStoragePort

  constructor(stockage: MyCandidateDraftStoragePort) {
    this.stockage = stockage
  }

  readClientSnapshot = (): PersistedMyCandidateState | null => this.stockage.readClientSnapshot()
  readServerSnapshot = (): PersistedMyCandidateState | null => this.stockage.readServerSnapshot()
  load = (): PersistedMyCandidateState | null => this.stockage.load()
  save = (etat: PersistedMyCandidateState): void => this.stockage.save(etat)
  clear = (): void => this.stockage.clear()
  subscribe = (cb: () => void): (() => void) => this.stockage.subscribe(cb)
}

export class ShareAnonymousPodium {
  private readonly clipboard: ClipboardPort
  private readonly cardRenderer: ClientCardImageRendererPort
  private readonly fileExport: FileExportPort
  private readonly socialShare: SocialSharePort
  private readonly siteConfig: SiteConfigPort
  private readonly programs: ProgramRepositoryPort

  constructor(deps: {
    clipboard: ClipboardPort
    cardRenderer: ClientCardImageRendererPort
    fileExport: FileExportPort
    socialShare: SocialSharePort
    siteConfig: SiteConfigPort
    programs: ProgramRepositoryPort
  }) {
    this.clipboard = deps.clipboard
    this.cardRenderer = deps.cardRenderer
    this.fileExport = deps.fileExport
    this.socialShare = deps.socialShare
    this.siteConfig = deps.siteConfig
    this.programs = deps.programs
  }

  buildSummary(resultat: MyCandidateResult): string {
    return formatAnonymousSummary(
      resultat,
      this.programs.listCategories(),
      this.siteConfig.getSiteUrl(),
    )
  }

  async copySummary(resultat: MyCandidateResult): Promise<boolean> {
    return this.clipboard.copyText(this.buildSummary(resultat))
  }

  async downloadCardPng(resultat: MyCandidateResult): Promise<boolean> {
    const contenu = buildShareCardContent(
      resultat,
      this.programs.listCategories(),
      this.siteConfig.getSiteUrl(),
    )
    const blob = await this.cardRenderer.generatePng(contenu)
    if (!blob) return false
    this.fileExport.downloadBlob('mon-candidat-2027-anonyme.png', blob)
    return true
  }

  async shareOnNetwork(
    plateforme: SocialSharePlatform,
    resultat: MyCandidateResult,
    nomPlateforme: string,
  ): Promise<{ message: string }> {
    const siteUrl = this.siteConfig.getSiteUrl()

    if (plateforme === 'x' || plateforme === 'bluesky') {
      const url = buildSocialShareUrl(plateforme, resultat, siteUrl)
      this.socialShare.openExternalUrl(url)
      return {
        message: `Fenêtre ${nomPlateforme} ouverte avec l’aperçu dynamique de votre podium.`,
      }
    }

    const contenu = buildShareCardContent(
      resultat,
      this.programs.listCategories(),
      siteUrl,
    )
    const blob = await this.cardRenderer.generatePng(contenu)
    if (!blob) return { message: '' }

    const texte = formatSocialShareText(resultat)
    const url = getShareSiteUrl(siteUrl)
    const titre = 'Qui veut être mon président ? — 2027'

    const res = await this.socialShare.shareNativeFile({
      blob,
      fileName: 'mon-candidat-2027-anonyme.png',
      title: titre,
      text: `${texte} ${url}`,
      url,
    })
    if (res === 'shared' || res === 'cancelled') {
      return { message: '' }
    }

    await this.clipboard.copyImage(blob)
    this.fileExport.downloadBlob('mon-candidat-2027-anonyme.png', blob)
    this.socialShare.openExternalUrl(buildSocialShareUrl(plateforme, resultat, siteUrl))
    return {
      message: `Image PNG téléchargée — importez-la sur ${nomPlateforme}.`,
    }
  }
}
