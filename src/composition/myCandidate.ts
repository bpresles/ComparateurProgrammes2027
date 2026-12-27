/**
 * Sous-composition lazy pour « Qui veut être mon président ? ».
 * IMPORTANT : seul point client autorisé à importer `referentielPropositionsStatique`
 * (`dictionnairePropositions.json`) afin de préserver le code-splitting du chunk initial.
 */
import type {
  AppContainer,
  MyCandidateContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import { createWebCryptoEntropy } from '../adapters/secondary/browser/webCryptoEntropy'
import { createDomFileExport } from '../adapters/secondary/browser/domFileExport'
import { createNavigatorSocialShare } from '../adapters/secondary/browser/navigatorSocialShare'
import { createNavigatorClipboard } from '../adapters/secondary/browser/navigatorClipboard'
import { createCanvasCardRenderer } from '../adapters/secondary/browser/canvasCardRenderer'
import { createLocalStorageDraftStorage } from '../adapters/secondary/browser/localStorageDraftStorage'
import { createStaticTaxRepository } from '../adapters/secondary/static/staticTaxRepository'
import { createStaticProposalRepository } from '../adapters/secondary/static/staticProposalRepository'
import {
  ComputeMyCandidateResult,
  DiagnoseHousehold,
  GenerateSocietyDraw,
  ManageMyCandidateDraft,
  ShareAnonymousPodium,
} from '../application/use-cases/myCandidate/myCandidate'

export function createMyCandidateContainer(base: AppContainer): MyCandidateContainer {
  const fiscalite = createStaticTaxRepository()
  const propositions = createStaticProposalRepository()
  const entropie = createWebCryptoEntropy()

  const diagnostiquerFoyer = new DiagnoseHousehold({
    taxation: fiscalite,
    candidates: base.repositories.candidates,
    macro: base.repositories.macro,
  })
  const genererTirageSociete = new GenerateSocietyDraw({
    proposals: propositions,
    programs: base.repositories.programs,
    entropy: entropie,
  })
  const calculerResultatMonCandidat = new ComputeMyCandidateResult({
    macro: base.repositories.macro,
    candidates: base.repositories.candidates,
    programs: base.repositories.programs,
    taxation: fiscalite,
    proposals: propositions,
    simulate: base.simulateComparison,
    societyChoicesModule: genererTirageSociete.societyChoices,
  })

  const domainesValides = new Set<string>(
    base.repositories.programs.listCategories().map((c) => c.id),
  )
  const likertValides = new Set(propositions.getSocietyChoicesConfig().likertOptions.map((o) => o.id))

  const stockage = createLocalStorageDraftStorage({
    validDomains: domainesValides,
    validLikert: likertValides,
    arePrioritiesComplete: (p) => calculerResultatMonCandidat.module.arePrioritiesComplete(p),
    proposalIdsForDraw: (graine, grainesParDomaine) =>
      genererTirageSociete.proposalIdsForDraw(graine, grainesParDomaine),
  })
  const gererBrouillon = new ManageMyCandidateDraft(stockage)

  const partagerPodiumAnonyme = new ShareAnonymousPodium({
    clipboard: createNavigatorClipboard(),
    cardRenderer: createCanvasCardRenderer(),
    fileExport: createDomFileExport(),
    socialShare: createNavigatorSocialShare(),
    siteConfig: base.siteConfig,
    programs: base.repositories.programs,
  })

  return {
    diagnoseHousehold: diagnostiquerFoyer,
    generateSocietyDraw: genererTirageSociete,
    computeMyCandidateResult: calculerResultatMonCandidat,
    manageDraft: gererBrouillon,
    shareAnonymousPodium: partagerPodiumAnonyme,
  }
}
