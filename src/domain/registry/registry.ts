/** Recorded measures registry: pure domain types, wire-format mappers and calculations. */
import type { ProgramCategoryId, ThematicMeasure, ProgramCategoryData } from '../programs/types'
import type { CandidateId } from '../shared/types'

/** On-disk wire format inside `public/registre/<candidate>/<domain>.json` (preserved verbatim). */
export interface WireRecordedMeasure {
  mesure: string
  citation: string
  source: string
  date: string
  emplacement: string
  autresSources: readonly string[]
}

export type WireMeasuresByAxis = Record<string, readonly WireRecordedMeasure[]>

export interface RecordedMeasure {
  measure: string
  quote: string
  source: string
  date: string
  /** Page or section of the cited document. */
  location: string
  otherSources: readonly string[]
}

/** Number of recorded measures per candidate then per axis. */
export type RegistryIndex = Partial<Record<CandidateId, Record<string, number>>>

/** Measures of a candidate in a domain, grouped by axis. */
export type MeasuresByAxis = Record<string, readonly RecordedMeasure[]>

export interface RegistryCoverage {
  /** Thematic entries describing a proposal. */
  documentedEntries: number
  /** Among them, entries backed by at least one recorded measure. */
  backedEntries: number
  /** Integer percentage. */
  rate: number
}

export class UnknownAxisError extends Error {
  constructor(axisId: string, categoryId: ProgramCategoryId) {
    super(`Axe inconnu dans le domaine ${categoryId} : ${axisId}`)
    this.name = 'UnknownAxisError'
  }
}

export function parseWireMeasuresByAxis(raw: WireMeasuresByAxis): MeasuresByAxis {
  const out: MeasuresByAxis = {}
  for (const [axisId, entries] of Object.entries(raw)) {
    out[axisId] = entries.map((e) => ({
      measure: e.mesure,
      quote: e.citation,
      source: e.source,
      date: e.date,
      location: e.emplacement,
      otherSources: e.autresSources,
    }))
  }
  return out
}

export function serializeWireRecordedMeasure(m: RecordedMeasure): WireRecordedMeasure {
  return {
    mesure: m.measure,
    citation: m.quote,
    source: m.source,
    date: m.date,
    emplacement: m.location,
    autresSources: m.otherSources,
  }
}

export function candidateEntries(
  programs: Readonly<Record<string, ProgramCategoryData>>,
  candidateId: CandidateId,
): readonly ThematicMeasure[] {
  return Object.values(programs).flatMap((p) => p.measuresByCandidate[candidateId])
}

export function computeCoverage(
  entries: readonly Pick<ThematicMeasure, 'axisId' | 'precisionLevel'>[],
  counts: Readonly<Record<string, number>>,
): RegistryCoverage {
  const documented = entries.filter((f) => f.precisionLevel !== 'non-precise')
  const backedEntries = documented.filter((f) => (counts[f.axisId] ?? 0) > 0).length
  const documentedEntries = documented.length
  const rate = documentedEntries === 0 ? 0 : Math.round((100 * backedEntries) / documentedEntries)
  return { documentedEntries, backedEntries, rate }
}
