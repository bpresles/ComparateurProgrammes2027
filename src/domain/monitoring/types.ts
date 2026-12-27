/** Pure types and on-disk wire mappers for the automatic program monitoring domain. */

export type MonitoringSourceType = 'sitemap' | 'html' | 'pdf'

export interface MonitoringSource {
  id: string
  candidateId: string
  candidateName: string
  label: string
  type: MonitoringSourceType
  url: string
  urlFilter?: string
  ignoreLastmod?: boolean
  expectedUnreachable?: boolean
}

export interface MonitoringSourcesManifest {
  description: string
  sources: MonitoringSource[]
}

export interface SitemapEntry {
  loc: string
  lastmod?: string
}

export interface SourceSnapshot {
  id: string
  url: string
  type: MonitoringSourceType
  fingerprint: string
  checkedAt: string
  title?: string
  sitemapEntries?: SitemapEntry[]
  htmlLines?: string[]
  programLinks?: string[]
  sizeBytes?: number
  lastModified?: string
  etag?: string
}

export interface SnapshotsFile {
  version: 1
  updatedAt: string
  snapshots: Record<string, SourceSnapshot>
}

export interface SitemapDiff {
  added: SitemapEntry[]
  removed: SitemapEntry[]
  modified: { loc: string; previousLastmod?: string; newLastmod?: string }[]
}

export interface HtmlDiff {
  newLinks: string[]
  removedLinks: string[]
  addedLines: string[]
  removedLines: string[]
}

export interface PdfDiff {
  previousSize?: number
  newSize?: number
  previousLastModified?: string
  newLastModified?: string
  previousFingerprint: string
  newFingerprint: string
}

export type CheckStatus = 'unchanged' | 'modified' | 'new' | 'unreachable'

export interface MonitoringSourceResult {
  source: MonitoringSource
  status: CheckStatus
  httpStatus?: number
  unreachableReason?: string
  currentSnapshot?: SourceSnapshot
  sitemapDiff?: SitemapDiff
  htmlDiff?: HtmlDiff
  pdfDiff?: PdfDiff
}

export interface MonitoringResult {
  dateIso: string
  results: MonitoringSourceResult[]
  modifiedItems: MonitoringSourceResult[]
  newItems: MonitoringSourceResult[]
  unexpectedUnreachables: MonitoringSourceResult[]
  expectedUnreachables: MonitoringSourceResult[]
  unchanged: MonitoringSourceResult[]
  changesDetected: boolean
  changesFingerprint: string
}

export type FetchOutcome =
  | { ok: true; snapshot: SourceSnapshot }
  | { ok: false; httpStatus?: number; reason: string }

/** On-disk wire formats inside `veille/{sources,snapshots}.json` (preserved verbatim). */
export interface WireMonitoringSource {
  id: string
  candidatId: string
  candidatNom: string
  libelle: string
  type: MonitoringSourceType
  url: string
  filtreUrl?: string
  ignorerLastmod?: boolean
  inaccessibleAttendu?: boolean
}

export interface WireMonitoringSourcesManifest {
  description: string
  sources: WireMonitoringSource[]
}

export interface WireSourceSnapshot {
  id: string
  url: string
  type: MonitoringSourceType
  empreinte: string
  verifieLe: string
  titre?: string
  entreesSitemap?: SitemapEntry[]
  lignesHtml?: string[]
  liensProgrammes?: string[]
  tailleOctets?: number
  lastModified?: string
  etag?: string
}

export interface WireSnapshotsFile {
  version: 1
  misAJourLe: string
  snapshots: Record<string, WireSourceSnapshot>
}

export function parseWireSourcesManifest(raw: WireMonitoringSourcesManifest): MonitoringSourcesManifest {
  return {
    description: raw.description,
    sources: raw.sources.map((s) => ({
      id: s.id,
      candidateId: s.candidatId,
      candidateName: s.candidatNom,
      label: s.libelle,
      type: s.type,
      url: s.url,
      ...(s.filtreUrl !== undefined ? { urlFilter: s.filtreUrl } : {}),
      ...(s.ignorerLastmod !== undefined ? { ignoreLastmod: s.ignorerLastmod } : {}),
      ...(s.inaccessibleAttendu !== undefined
        ? { expectedUnreachable: s.inaccessibleAttendu }
        : {}),
    })),
  }
}

export function parseWireSnapshotsFile(raw: WireSnapshotsFile): SnapshotsFile {
  const snapshots: Record<string, SourceSnapshot> = {}
  for (const [id, s] of Object.entries(raw.snapshots)) {
    snapshots[id] = {
      id: s.id,
      url: s.url,
      type: s.type,
      fingerprint: s.empreinte,
      checkedAt: s.verifieLe,
      ...(s.titre !== undefined ? { title: s.titre } : {}),
      ...(s.entreesSitemap !== undefined ? { sitemapEntries: s.entreesSitemap } : {}),
      ...(s.lignesHtml !== undefined ? { htmlLines: s.lignesHtml } : {}),
      ...(s.liensProgrammes !== undefined ? { programLinks: s.liensProgrammes } : {}),
      ...(s.tailleOctets !== undefined ? { sizeBytes: s.tailleOctets } : {}),
      ...(s.lastModified !== undefined ? { lastModified: s.lastModified } : {}),
      ...(s.etag !== undefined ? { etag: s.etag } : {}),
    }
  }
  return {
    version: 1,
    updatedAt: raw.misAJourLe,
    snapshots,
  }
}

export function serializeWireSnapshotsFile(file: SnapshotsFile): WireSnapshotsFile {
  const snapshots: Record<string, WireSourceSnapshot> = {}
  for (const [id, s] of Object.entries(file.snapshots)) {
    snapshots[id] = {
      id: s.id,
      url: s.url,
      type: s.type,
      empreinte: s.fingerprint,
      verifieLe: s.checkedAt,
      ...(s.title !== undefined ? { titre: s.title } : {}),
      ...(s.sitemapEntries !== undefined ? { entreesSitemap: s.sitemapEntries } : {}),
      ...(s.htmlLines !== undefined ? { lignesHtml: s.htmlLines } : {}),
      ...(s.programLinks !== undefined ? { liensProgrammes: s.programLinks } : {}),
      ...(s.sizeBytes !== undefined ? { tailleOctets: s.sizeBytes } : {}),
      ...(s.lastModified !== undefined ? { lastModified: s.lastModified } : {}),
      ...(s.etag !== undefined ? { etag: s.etag } : {}),
    }
  }
  return {
    version: 1,
    misAJourLe: file.updatedAt,
    snapshots,
  }
}
