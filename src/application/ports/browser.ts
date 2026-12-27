/** Ports sortants d’interaction avec le navigateur (historique, DOM meta, thème, stockage local). */
import type { PersistedMyCandidateState } from '../../domain/myCandidate/draft'
import type { PageMetadata } from '../../domain/publication/seoMetadata'

export type Theme = 'light' | 'dark'

export interface BrowserLocation {
  readonly pathname: string
  readonly search: string
}

export interface BrowserHistoryPort {
  readLocation(): BrowserLocation | null
  push(url: string): void
  replace(url: string): void
  scrollToTop(): void
  subscribePopstate(cb: () => void): () => void
}

export interface DocumentMetaPort {
  apply(meta: PageMetadata, siteUrl: string): void
}

export interface ThemePort {
  readClientSnapshot(): Theme
  readServerSnapshot(): Theme
  apply(theme: Theme): void
  toggle(): void
  subscribe(cb: () => void): () => void
}

export interface MyCandidateDraftStoragePort {
  readClientSnapshot(): PersistedMyCandidateState | null
  readServerSnapshot(): PersistedMyCandidateState | null
  load(): PersistedMyCandidateState | null
  save(state: PersistedMyCandidateState): void
  clear(): void
  subscribe(cb: () => void): () => void
}
