/** Adaptateur secondaire lisant la configuration du site depuis `process.env` / `import.meta.env`. */
import type { SourceMetadataRepositoryPort } from '../../../application/ports/repositories'
import type { SiteConfigPort } from '../../../application/ports/system'
import {
  convertFrDateToIso,
  DEFAULT_SITE_URL,
  INDEXNOW_KEY,
} from '../../../domain/publication/siteConstants'

export function createEnvSiteConfig(
  sourcesPort?: Pick<SourceMetadataRepositoryPort, 'getVerificationDate'>,
  dateVerificationFallback = '',
): SiteConfigPort {
  return {
    getSiteUrl: () => {
      const envBuild = typeof process !== 'undefined' ? process.env?.SITE_URL : undefined
      const envVite = import.meta.env?.VITE_SITE_URL
      const brut = (envBuild || envVite || DEFAULT_SITE_URL).trim()
      return brut.replace(/\/+$/, '') || DEFAULT_SITE_URL
    },
    getModificationDateIso: () => {
      const dateFr = sourcesPort ? sourcesPort.getVerificationDate() : dateVerificationFallback
      return convertFrDateToIso(dateFr)
    },
    getIndexNowKey: () => {
      const envKey = typeof process !== 'undefined' ? process.env?.INDEXNOW_KEY : undefined
      return envKey || INDEXNOW_KEY
    },
  }
}
