/** Secondary localStorage adapter for the "My Candidate" draft (SSR-safe). */
import type { MyCandidateDraftStoragePort } from '../../../application/ports/browser'
import {
  MY_CANDIDATE_STORAGE_KEY,
  parseMyCandidateDraft,
  serializeMyCandidateDraft,
  type DraftValidationContext,
  type PersistedMyCandidateState,
} from '../../../domain/myCandidate/draft'

export function createLocalStorageDraftStorage(
  validationContext: DraftValidationContext,
  storageOverride?: Storage,
): MyCandidateDraftStoragePort {
  const listeners = new Set<() => void>()
  let lastRawCache: string | null | undefined
  let lastStateCache: PersistedMyCandidateState | null = null

  function getStorage(): Storage | null {
    if (storageOverride) return storageOverride
    if (typeof window === 'undefined') return null
    try {
      return window.localStorage
    } catch {
      return null
    }
  }

  function notify(): void {
    for (const cb of listeners) cb()
  }

  return {
    readServerSnapshot: () => null,
    readClientSnapshot: () => {
      const storage = getStorage()
      if (!storage) return null
      let raw: string | null
      try {
        raw = storage.getItem(MY_CANDIDATE_STORAGE_KEY)
      } catch {
        return null
      }
      if (raw === lastRawCache) return lastStateCache
      lastRawCache = raw
      // JSON corrompu ou version inconnue : `null` déterministe, sans supprimer le snapshot brut.
      lastStateCache = parseMyCandidateDraft(raw, validationContext)
      return lastStateCache
    },
    load: () => {
      const storage = getStorage()
      if (!storage) return null
      try {
        // Ne supprime jamais la clé : un brouillon valide ou rejeté reste intact jusqu’à un save/clear explicite.
        return parseMyCandidateDraft(storage.getItem(MY_CANDIDATE_STORAGE_KEY), validationContext)
      } catch {
        return null
      }
    },
    save: (state) => {
      const storage = getStorage()
      if (!storage) return
      try {
        const raw = serializeMyCandidateDraft(state)
        storage.setItem(MY_CANDIDATE_STORAGE_KEY, raw)
        lastRawCache = raw
        lastStateCache = state
        if (!storageOverride) notify()
      } catch {
        /* storage unavailable or quota exceeded */
      }
    },
    clear: () => {
      const storage = getStorage()
      if (!storage) return
      try {
        storage.removeItem(MY_CANDIDATE_STORAGE_KEY)
        lastRawCache = null
        lastStateCache = null
        if (!storageOverride) notify()
      } catch {
        /* storage unavailable */
      }
    },
    subscribe: (cb) => {
      listeners.add(cb)
      const handleStorage = (e: StorageEvent) => {
        if (e.key === null || e.key === MY_CANDIDATE_STORAGE_KEY) {
          lastRawCache = undefined
          cb()
        }
      }
      if (!storageOverride && typeof window !== 'undefined') {
        window.addEventListener('storage', handleStorage)
      }
      return () => {
        listeners.delete(cb)
        if (!storageOverride && typeof window !== 'undefined') {
          window.removeEventListener('storage', handleStorage)
        }
      }
    },
  }
}
