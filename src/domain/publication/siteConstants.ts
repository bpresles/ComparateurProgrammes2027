/** Constantes éditoriales et de publication du site (zéro accès process.env / import.meta.env). */
export const DEFAULT_SITE_URL = 'https://comparateur-programmes-2027.balivernologie.info'
export const PARENT_SITE_URL = 'https://www.balivernologie.info'
export const SITE_NAME = 'Balivernologie'
export const SITE_LABEL = 'Comparateur de programmes — Présidentielle 2027'
export const CONTACT_EMAIL = 'contact@balivernologie.info'
export const PUBLICATION_DATE_ISO = '2026-11-27'
export const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
export const INDEXNOW_KEY = 'ee8ff069193239bd638f1068aa29319a'

/** Convertit une date de vérification (JJ/MM/AAAA) en date ISO AAAA-MM-JJ. */
export function convertFrDateToIso(dateFr: string): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dateFr.trim())
  if (!m) return PUBLICATION_DATE_ISO
  return `${m[3]}-${m[2]}-${m[1]}`
}
