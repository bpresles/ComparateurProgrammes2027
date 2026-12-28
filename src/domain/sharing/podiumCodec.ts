/**
 * Codec compact et strictement anonyme pour partager un podium 2027 par URL Open Graph.
 * Module TypeScript pur sans dépendance DOM, React, Vite ni données lourdes.
 *
 * Garantie de confidentialité : aucune donnée personnelle ni fiscale n'est jamais encodée.
 */
import {
  PODIUM_CANDIDATES_META,
  PODIUM_CATEGORIES_META,
  PODIUM_SCENARIO_LABELS,
  type PodiumCandidateId,
  type PodiumCategoryId,
  type PodiumHorizon,
  type PodiumCandidateMeta,
  type PodiumCategoryMeta,
  type PodiumScenario,
} from './lightweightCatalog.js'

export {
  PODIUM_CANDIDATES_META,
  PODIUM_CATEGORIES_META,
  PODIUM_SCENARIO_LABELS,
  type PodiumCandidateId,
  type PodiumCategoryId,
  type PodiumHorizon,
  type PodiumCandidateMeta,
  type PodiumCategoryMeta,
  type PodiumScenario,
}

const CANDIDAT_PAR_ID = new Map<string, PodiumCandidateMeta>(
  PODIUM_CANDIDATES_META.map((c) => [c.id, c]),
)
const CANDIDAT_PAR_CODE = new Map<string, PodiumCandidateMeta>(
  PODIUM_CANDIDATES_META.map((c) => [c.code, c]),
)
const CATEGORIE_PAR_ID = new Map<string, PodiumCategoryMeta>(
  PODIUM_CATEGORIES_META.map((c) => [c.id, c]),
)
const CATEGORIE_PAR_CODE = new Map<string, PodiumCategoryMeta>(
  PODIUM_CATEGORIES_META.map((c) => [c.code, c]),
)

const CODE_PAR_SCENARIO: Readonly<Record<PodiumScenario, string>> = {
  median: 'm',
  rupture: 'r',
  '100': '1',
}
const SCENARIO_PAR_CODE: Readonly<Record<string, PodiumScenario>> = {
  m: 'median',
  r: 'rupture',
  '1': '100',
}

const CODE_PAR_HORIZON: Readonly<Record<PodiumHorizon, string>> = {
  2028: '28',
  2032: '32',
  2035: '35',
}
const HORIZON_PAR_CODE: Readonly<Record<string, PodiumHorizon>> = {
  '28': 2028,
  '32': 2032,
  '35': 2035,
}

const MIN_DIXIEMES = -1500
const MAX_DIXIEMES = 1500

export interface PodiumEncodingEntry {
  readonly id: string
  readonly scoreGlobal: number
}

export interface SharedPodiumData {
  readonly podium: readonly PodiumEncodingEntry[]
  readonly scenario: PodiumScenario
  readonly horizon: PodiumHorizon
  readonly top5Priorities: readonly string[]
}

export interface DecodedPodiumEntry {
  readonly rank: number
  readonly meta: PodiumCandidateMeta
  readonly scoreGlobal: number
  readonly scoreValue: string
  readonly scoreText: string
}

export interface DecodedPodium {
  readonly token: string
  readonly podium: readonly DecodedPodiumEntry[]
  readonly scenario: PodiumScenario
  readonly horizon: PodiumHorizon
  readonly top5Priorities: readonly PodiumCategoryMeta[]
}

export function formatPodiumScore(score: number): string {
  return score.toFixed(1).replace('.', ',')
}

export function encodePodiumToken(donnees: SharedPodiumData): string {
  const podiumEncode = donnees.podium.slice(0, 3).map((item) => {
    const meta = CANDIDAT_PAR_ID.get(item.id)
    if (!meta) {
      throw new Error(`Identifiant de candidat inconnu pour le partage : ${item.id}`)
    }
    const dixiemes = Math.max(
      MIN_DIXIEMES,
      Math.min(MAX_DIXIEMES, Math.round(item.scoreGlobal * 10)),
    )
    const scoreCode = dixiemes < 0 ? `n${Math.abs(dixiemes)}` : String(dixiemes)
    return `${meta.code}${scoreCode}`
  })

  if (podiumEncode.length < 2) {
    throw new Error('Le podium à encoder doit comporter au moins 2 candidats.')
  }

  const sc = CODE_PAR_SCENARIO[donnees.scenario] ?? 'm'
  const hh = CODE_PAR_HORIZON[donnees.horizon] ?? '32'

  const prioCodes = donnees.top5Priorities
    .slice(0, 5)
    .map((id) => CATEGORIE_PAR_ID.get(id)?.code)
    .filter((code): code is string => code !== undefined)
    .join('')

  return prioCodes
    ? `${podiumEncode.join('-')}-${sc}${hh}-${prioCodes}`
    : `${podiumEncode.join('-')}-${sc}${hh}`
}

export function decodePodiumToken(tokenBrut: string | null | undefined): DecodedPodium | null {
  if (!tokenBrut || typeof tokenBrut !== 'string') return null
  const token = tokenBrut.trim()
  if (token.length < 8 || token.length > 64) return null
  if (!/^[a-z0-9-]+$/.test(token)) return null

  const segments = token.split('-')
  if (segments.length < 3 || segments.length > 5) return null

  const idxMeta = segments.findIndex((seg) => /^[mr1](28|32|35)$/.test(seg))
  if (idxMeta !== 2 && idxMeta !== 3) return null

  const segsPodium = segments.slice(0, idxMeta)
  const segMeta = segments[idxMeta]
  if (segMeta === undefined) return null
  const segsApres = segments.slice(idxMeta + 1)
  if (segsApres.length > 1) return null

  const scenarioCode = segMeta[0]
  if (scenarioCode === undefined) return null
  const scenario = SCENARIO_PAR_CODE[scenarioCode]
  const horizon = HORIZON_PAR_CODE[segMeta.slice(1)]
  if (!scenario || !horizon) return null

  const vusCandidats = new Set<string>()
  const podium: DecodedPodiumEntry[] = []
  for (const [i, seg] of segsPodium.entries()) {
    const m = /^([a-z]{2})(n?\d{1,4})$/.exec(seg)
    if (!m) return null
    const code = m[1]
    if (code === undefined) return null
    const meta = CANDIDAT_PAR_CODE.get(code)
    if (!meta || vusCandidats.has(meta.id)) return null
    vusCandidats.add(meta.id)

    const brutScore = m[2]
    if (brutScore === undefined) return null
    const negatif = brutScore.startsWith('n')
    const absDixiemes = Number(negatif ? brutScore.slice(1) : brutScore)
    if (!Number.isInteger(absDixiemes)) return null
    const dixiemes = negatif ? -absDixiemes : absDixiemes
    if (dixiemes < MIN_DIXIEMES || dixiemes > MAX_DIXIEMES) return null

    const scoreGlobal = dixiemes / 10
    const scoreValeur = formatPodiumScore(scoreGlobal)
    podium.push({
      rank: i + 1,
      meta,
      scoreGlobal,
      scoreValue: scoreValeur,
      scoreText: `${scoreValeur} %`,
    })
  }

  const prioritesTop5: PodiumCategoryMeta[] = []
  if (segsApres.length === 1) {
    const segPrio = segsApres[0]
    if (!segPrio || segPrio.length > 10 || segPrio.length % 2 !== 0) return null
    const vusCats = new Set<string>()
    for (let i = 0; i < segPrio.length; i += 2) {
      const code = segPrio.slice(i, i + 2)
      const cat = CATEGORIE_PAR_CODE.get(code)
      if (!cat || vusCats.has(cat.id)) return null
      vusCats.add(cat.id)
      prioritesTop5.push(cat)
    }
  }

  return {
    token,
    podium,
    scenario,
    horizon,
    top5Priorities: prioritesTop5,
  }
}

export function buildSharedPodiumUrl(siteUrl: string, token: string): string {
  const base = siteUrl.trim().replace(/\/+$/, '')
  return `${base}/p/${encodeURIComponent(token)}`
}
