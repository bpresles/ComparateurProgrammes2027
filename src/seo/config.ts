import { DATE_VERIFICATION } from '../data/sources'

export const DEFAULT_SITE_URL = 'https://comparateur-programmes-2027.balivernologie.info'
export const PARENT_SITE_URL = 'https://www.balivernologie.info'
export const SITE_NAME = 'Balivernologie'
export const SITE_LABEL = 'Comparateur de programmes — Présidentielle 2027'
export const CONTACT_EMAIL = 'contact@balivernologie.info'
export const DATE_PUBLICATION_ISO = '2026-11-27'
export const LICENSE_URL = 'https://creativecommons.org/licenses/by-nc-sa/4.0/'
export const INDEXNOW_KEY = 'ee8ff069193239bd638f1068aa29319a'

/**
 * URL canonique du site sans slash final.
 * Lit SITE_URL (Node/Bun build), puis VITE_SITE_URL (Vite client), puis la valeur par défaut.
 */
export function obtenirSiteUrl(): string {
  const envBuild = typeof process !== 'undefined' ? process.env?.SITE_URL : undefined
  const envVite = import.meta.env?.VITE_SITE_URL
  const brut = (envBuild || envVite || DEFAULT_SITE_URL).trim()
  return brut.replace(/\/+$/, '') || DEFAULT_SITE_URL
}

/** Convertit la date de vérification (JJ/MM/AAAA) en date ISO AAAA-MM-JJ pour les métadonnées. */
export function obtenirDateModificationIso(): string {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(DATE_VERIFICATION.trim())
  if (!m) return DATE_PUBLICATION_ISO
  return `${m[3]}-${m[2]}-${m[1]}`
}
