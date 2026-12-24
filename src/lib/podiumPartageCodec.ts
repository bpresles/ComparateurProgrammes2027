/**
 * Codec compact et strictement anonyme pour partager un podium 2027 par URL Open Graph.
 * Module TypeScript pur sans dépendance DOM, React, Vite ni données lourdes :
 * réutilisable côté client et dans les fonctions serverless Vercel (`api/*.ts`).
 *
 * Garantie de confidentialité : aucune donnée personnelle ni fiscale n'est jamais encodée
 * (ni revenu, ni âge, ni enfants, ni situation familiale, ni patrimoine).
 */

export type CandidatPodiumId =
  | 'glucksmann'
  | 'lepen'
  | 'lisnard'
  | 'melenchon'
  | 'philippe'
  | 'polony'
  | 'retailleau'

export type CategoriePodiumId =
  | 'economie'
  | 'emploi'
  | 'ecologie'
  | 'education'
  | 'sante'
  | 'retraite'
  | 'democratie'
  | 'finances_publiques'
  | 'culture'
  | 'defense'
  | 'securite'
  | 'justice'
  | 'immigration'
  | 'famille'
  | 'societe'
  | 'logement'
  | 'territoires'
  | 'affaires_etrangeres'

export type ScenarioPodium = 'median' | 'rupture' | '100'
export type HorizonPodium = 2028 | 2032 | 2035

export interface MetaCandidatPodium {
  readonly code: string
  readonly id: CandidatPodiumId
  readonly nom: string
  readonly nomFamille: string
  readonly parti: string
  readonly couleurAccent: string
  readonly perimetrePartiel: boolean
}

export interface MetaCategoriePodium {
  readonly code: string
  readonly id: CategoriePodiumId
  readonly labelCourt: string
}

export const CANDIDATS_PODIUM_META: readonly MetaCandidatPodium[] = [
  {
    code: 'gl',
    id: 'glucksmann',
    nom: 'Raphaël Glucksmann',
    nomFamille: 'Glucksmann',
    parti: 'Place Publique',
    couleurAccent: '#f472b6',
    perimetrePartiel: false,
  },
  {
    code: 'lp',
    id: 'lepen',
    nom: 'Marine Le Pen',
    nomFamille: 'Le Pen',
    parti: 'Rassemblement national',
    couleurAccent: '#2563eb',
    perimetrePartiel: false,
  },
  {
    code: 'li',
    id: 'lisnard',
    nom: 'David Lisnard',
    nomFamille: 'Lisnard',
    parti: 'Nouvelle Énergie',
    couleurAccent: '#a78bfa',
    perimetrePartiel: false,
  },
  {
    code: 'me',
    id: 'melenchon',
    nom: 'Jean-Luc Mélenchon',
    nomFamille: 'Mélenchon',
    parti: 'La France insoumise · Les Écologistes · Génération·s',
    couleurAccent: '#ff3b1f',
    perimetrePartiel: false,
  },
  {
    code: 'ph',
    id: 'philippe',
    nom: 'Édouard Philippe',
    nomFamille: 'Philippe',
    parti: 'Horizons',
    couleurAccent: '#facc15',
    perimetrePartiel: false,
  },
  {
    code: 'po',
    id: 'polony',
    nom: 'Natacha Polony',
    nomFamille: 'Polony',
    parti: 'Nous sommes la France',
    couleurAccent: '#2dd4bf',
    perimetrePartiel: true,
  },
  {
    code: 're',
    id: 'retailleau',
    nom: 'Bruno Retailleau',
    nomFamille: 'Retailleau',
    parti: 'Les Républicains',
    couleurAccent: '#3b82f6',
    perimetrePartiel: false,
  },
]

export const CATEGORIES_PODIUM_META: readonly MetaCategoriePodium[] = [
  { code: 'ec', id: 'economie', labelCourt: 'Économie' },
  { code: 'em', id: 'emploi', labelCourt: 'Emploi' },
  { code: 'el', id: 'ecologie', labelCourt: 'Écologie' },
  { code: 'ed', id: 'education', labelCourt: 'Éducation' },
  { code: 'sa', id: 'sante', labelCourt: 'Santé' },
  { code: 'rt', id: 'retraite', labelCourt: 'Retraite' },
  { code: 'dm', id: 'democratie', labelCourt: 'Démocratie' },
  { code: 'fp', id: 'finances_publiques', labelCourt: 'Finances pub.' },
  { code: 'cu', id: 'culture', labelCourt: 'Culture' },
  { code: 'df', id: 'defense', labelCourt: 'Défense' },
  { code: 'se', id: 'securite', labelCourt: 'Sécurité' },
  { code: 'ju', id: 'justice', labelCourt: 'Justice' },
  { code: 'im', id: 'immigration', labelCourt: 'Immigration' },
  { code: 'fa', id: 'famille', labelCourt: 'Famille' },
  { code: 'so', id: 'societe', labelCourt: 'Société' },
  { code: 'lo', id: 'logement', labelCourt: 'Logement' },
  { code: 'te', id: 'territoires', labelCourt: 'Territoires' },
  { code: 'ae', id: 'affaires_etrangeres', labelCourt: 'Affaires étrangères' },
]

export const LABELS_SCENARIO_PODIUM: Readonly<Record<ScenarioPodium, string>> = {
  median: 'Scénario médian',
  rupture: 'Rupture / Révision des traités',
  '100': 'Programme à 100 %',
}

const CANDIDAT_PAR_ID = new Map<string, MetaCandidatPodium>(
  CANDIDATS_PODIUM_META.map((c) => [c.id, c]),
)
const CANDIDAT_PAR_CODE = new Map<string, MetaCandidatPodium>(
  CANDIDATS_PODIUM_META.map((c) => [c.code, c]),
)
const CATEGORIE_PAR_ID = new Map<string, MetaCategoriePodium>(
  CATEGORIES_PODIUM_META.map((c) => [c.id, c]),
)
const CATEGORIE_PAR_CODE = new Map<string, MetaCategoriePodium>(
  CATEGORIES_PODIUM_META.map((c) => [c.code, c]),
)

const CODE_PAR_SCENARIO: Readonly<Record<ScenarioPodium, string>> = {
  median: 'm',
  rupture: 'r',
  '100': '1',
}
const SCENARIO_PAR_CODE: Readonly<Record<string, ScenarioPodium>> = {
  m: 'median',
  r: 'rupture',
  '1': '100',
}

const CODE_PAR_HORIZON: Readonly<Record<HorizonPodium, string>> = {
  2028: '28',
  2032: '32',
  2035: '35',
}
const HORIZON_PAR_CODE: Readonly<Record<string, HorizonPodium>> = {
  '28': 2028,
  '32': 2032,
  '35': 2035,
}

const MIN_DIXIEMES = -1500
const MAX_DIXIEMES = 1500

export interface EntreePodiumEncodage {
  readonly id: string
  readonly scoreGlobal: number
}

export interface DonneesPodiumPartage {
  readonly podium: readonly EntreePodiumEncodage[]
  readonly scenario: ScenarioPodium
  readonly horizon: HorizonPodium
  readonly prioritesTop5: readonly string[]
}

export interface EntreePodiumDecodee {
  readonly rang: number
  readonly meta: MetaCandidatPodium
  readonly scoreGlobal: number
  readonly scoreValeur: string
  readonly scoreTexte: string
}

export interface PodiumDecode {
  readonly token: string
  readonly podium: readonly EntreePodiumDecodee[]
  readonly scenario: ScenarioPodium
  readonly horizon: HorizonPodium
  readonly prioritesTop5: readonly MetaCategoriePodium[]
}

export function formaterScorePodium(score: number): string {
  return score.toFixed(1).replace('.', ',')
}

/**
 * Encode un podium (2 ou 3 candidats), un scénario, un horizon et jusqu'à 5 priorités
 * en un jeton compact URL-safe (`[a-z0-9-]+`).
 * Exemple : `me684-gl612-ph587-m32-edsaecfael`
 */
export function encoderTokenPodium(donnees: DonneesPodiumPartage): string {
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

  const prioCodes = donnees.prioritesTop5
    .slice(0, 5)
    .map((id) => CATEGORIE_PAR_ID.get(id)?.code)
    .filter((code): code is string => code !== undefined)
    .join('')

  return prioCodes
    ? `${podiumEncode.join('-')}-${sc}${hh}-${prioCodes}`
    : `${podiumEncode.join('-')}-${sc}${hh}`
}

/**
 * Décode et valide strictement un jeton podium.
 * Retourne `null` en cas de format invalide, code inconnu, doublon de candidat ou score hors bornes.
 */
export function decoderTokenPodium(tokenBrut: string | null | undefined): PodiumDecode | null {
  if (!tokenBrut || typeof tokenBrut !== 'string') return null
  const token = tokenBrut.trim()
  if (token.length < 8 || token.length > 64) return null
  if (!/^[a-z0-9-]+$/.test(token)) return null

  const segments = token.split('-')
  if (segments.length < 3 || segments.length > 5) return null

  // Repère le segment scénario+horizon (format `[mr1](28|32|35)`)
  const idxMeta = segments.findIndex((seg) => /^[mr1](28|32|35)$/.test(seg))
  if (idxMeta !== 2 && idxMeta !== 3) return null

  const segsPodium = segments.slice(0, idxMeta)
  const segMeta = segments[idxMeta]
  const segsApres = segments.slice(idxMeta + 1)
  if (segsApres.length > 1) return null

  const scenario = SCENARIO_PAR_CODE[segMeta[0]]
  const horizon = HORIZON_PAR_CODE[segMeta.slice(1)]
  if (!scenario || !horizon) return null

  const vusCandidats = new Set<string>()
  const podium: EntreePodiumDecodee[] = []
  for (let i = 0; i < segsPodium.length; i++) {
    const m = /^([a-z]{2})(n?\d{1,4})$/.exec(segsPodium[i])
    if (!m) return null
    const meta = CANDIDAT_PAR_CODE.get(m[1])
    if (!meta || vusCandidats.has(meta.id)) return null
    vusCandidats.add(meta.id)

    const brutScore = m[2]
    const negatif = brutScore.startsWith('n')
    const absDixiemes = Number(negatif ? brutScore.slice(1) : brutScore)
    if (!Number.isInteger(absDixiemes)) return null
    const dixiemes = negatif ? -absDixiemes : absDixiemes
    if (dixiemes < MIN_DIXIEMES || dixiemes > MAX_DIXIEMES) return null

    const scoreGlobal = dixiemes / 10
    const scoreValeur = formaterScorePodium(scoreGlobal)
    podium.push({
      rang: i + 1,
      meta,
      scoreGlobal,
      scoreValeur,
      scoreTexte: `${scoreValeur} / 100`,
    })
  }

  const prioritesTop5: MetaCategoriePodium[] = []
  if (segsApres.length === 1) {
    const segPrio = segsApres[0]
    if (segPrio.length === 0 || segPrio.length > 10 || segPrio.length % 2 !== 0) return null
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
    prioritesTop5,
  }
}

export function construireUrlPodiumPartage(siteUrl: string, token: string): string {
  const base = siteUrl.trim().replace(/\/+$/, '')
  return `${base}/p/${encodeURIComponent(token)}`
}
