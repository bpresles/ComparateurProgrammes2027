/**
 * Sous-composition lazy pour « Qui veut être mon président ? ».
 * Reçoit son `ProposalRepositoryPort` par injection : aucun import statique de `proposalDictionary.json`.
 */
import type {
  MyCandidateContainer,
  ProgramsContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import type { ProposalRepositoryPort } from '../application/ports/repositories'
import { createWebCryptoEntropy } from '../adapters/secondary/browser/webCryptoEntropy'
import { createDomFileExport } from '../adapters/secondary/browser/domFileExport'
import { createNavigatorSocialShare } from '../adapters/secondary/browser/navigatorSocialShare'
import { createNavigatorClipboard } from '../adapters/secondary/browser/navigatorClipboard'
import { createCanvasCardRenderer } from '../adapters/secondary/browser/canvasCardRenderer'
import { createLocalStorageDraftStorage } from '../adapters/secondary/browser/localStorageDraftStorage'
import { createStaticTaxRepository } from '../adapters/secondary/static/staticTaxRepository'
import { createMyCandidateContainer as createMyCandidateFromBase } from './container'

export function createMyCandidateContainer(
  base: ProgramsContainer,
  propositions: ProposalRepositoryPort,
): MyCandidateContainer {
  const domainesValides = new Set<string>(
    base.repositories.programs.listCategories().map((category) => category.id),
  )
  const likertValides = new Set(
    propositions.getSocietyChoicesConfig().likertOptions.map((option) => option.id),
  )

  return createMyCandidateFromBase(
    {
      ...base,
      repositories: { ...base.repositories, taxation: createStaticTaxRepository() },
      siteConfig: base.siteConfig,
    },
    {
      proposals: propositions,
      entropy: createWebCryptoEntropy(),
      fileExport: createDomFileExport(),
      clipboard: createNavigatorClipboard(),
      cardRenderer: createCanvasCardRenderer(),
      socialShare: createNavigatorSocialShare(),
      draftStorage: ({ arePrioritiesComplete, proposalIdsForDraw }) =>
        createLocalStorageDraftStorage({
          validDomains: domainesValides,
          validLikert: likertValides,
          arePrioritiesComplete,
          proposalIdsForDraw,
        }),
    },
  )
}
