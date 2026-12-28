/** Pure transformation of raw census entries into publishable registry JSON files. */
import type { RegistryIndex, WireRecordedMeasure, WireMeasuresByAxis } from './registry'
import type { CandidateId } from '../shared/types'

/** Raw census input JSON wire shape (preserved verbatim). */
export interface RawMeasure {
  id: string
  mesure: string
  citation: string
  source: string
  date?: string | null
  page_ou_section?: string | null
  autresSources?: readonly { source: string }[]
  aussiDans?: readonly { source: string }[]
}

export interface ExportInput {
  registries: Partial<Record<CandidateId, readonly RawMeasure[]>>
  /** Measure ID to axis ID, or `hors:<reason>` for an excluded measure. */
  assignment: Readonly<Record<string, string>>
  domains: readonly { id: string; axes: readonly { id: string }[] }[]
}

export interface ExportResult {
  index: RegistryIndex
  /** Key `<candidate>/<domain>`. Values preserve `public/registre/` wire format. */
  files: Record<string, WireMeasuresByAxis>
  excluded: number
}

const PUBLIC_URL = /^https?:\/\//

/** Removes internal census markers (extracted text line number, technical page slug). */
export function cleanLocation(raw: string): string {
  return raw
    .replace(/\s*\((?:lignes?|l\.)\s*\d+[^)]*\)/gi, '')
    .replace(/\s+—\s+[a-z0-9]+(?:-[a-z0-9]+){2,}$/, '')
    .trim()
}

function secondarySources(raw: RawMeasure): readonly string[] {
  const others = [...(raw.autresSources ?? []), ...(raw.aussiDans ?? [])].map((s) => s.source)
  return [...new Set(others)].filter((url) => url !== raw.source && PUBLIC_URL.test(url))
}

export function publishMeasure(raw: RawMeasure): WireRecordedMeasure {
  if (!PUBLIC_URL.test(raw.source)) {
    throw new Error(`Mesure sans source publique : ${raw.id}`)
  }
  return {
    mesure: raw.mesure,
    citation: raw.citation,
    source: raw.source,
    date: raw.date ?? '',
    emplacement: cleanLocation(raw.page_ou_section ?? ''),
    autresSources: secondarySources(raw),
  }
}

/** Axis of a measure, or `null` if excluded. */
function assignedAxis(
  id: string,
  assignment: ExportInput['assignment'],
  domainByAxis: ReadonlyMap<string, string>,
): string | null {
  const axis = assignment[id]
  if (axis?.startsWith('hors:')) return null
  if (axis === undefined || !domainByAxis.has(axis)) {
    throw new Error(`Mesure sans axe connu : ${id} (${axis ?? 'non affectée'})`)
  }
  return axis
}

export function prepareExport({ registries, assignment, domains }: ExportInput): ExportResult {
  const domainByAxis = new Map(domains.flatMap((d) => d.axes.map((a) => [a.id, d.id] as const)))
  const result: ExportResult = { index: {}, files: {}, excluded: 0 }

  for (const [candidate, measures] of Object.entries(registries)) {
    const counts: Record<string, number> = {}
    const byDomain: Record<string, Record<string, WireRecordedMeasure[]>> = Object.fromEntries(
      domains.map((d) => [d.id, {}]),
    )
    for (const raw of measures) {
      const axis = assignedAxis(raw.id, assignment, domainByAxis)
      if (axis === null) {
        result.excluded += 1
        continue
      }
      counts[axis] = (counts[axis] ?? 0) + 1
      const domain = byDomain[domainByAxis.get(axis)!]!
      domain[axis] = [...(domain[axis] ?? []), publishMeasure(raw)]
    }
    result.index[candidate as CandidateId] = counts
    for (const [domain, byAxis] of Object.entries(byDomain)) {
      result.files[`${candidate}/${domain}`] = byAxis
    }
  }
  return result
}
