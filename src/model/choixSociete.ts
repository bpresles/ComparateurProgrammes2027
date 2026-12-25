import {
  GRAINE_TIRAGE_DEFAUT,
  MOTS_VIDES_JACCARD,
  NB_PROPOSITIONS_PAR_DOMAINE,
  type ReponseLikert,
} from '../data/choixSociete'
import {
  DICTIONNAIRE_PROPOSITIONS,
  type DictionnairePropositions,
  type EntreeDictionnaireProposition,
  type PropositionsParCandidat,
} from '../data/dictionnairePropositions'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques/categories'
import type { CategorieProgrammeId } from './programmesTypes'
import type { CandidatId } from './types'

/**
 * Moteur pur du Pilier C « Vos souhaits & choix » :
 * - tirage aléatoire stratifié déterministe (18 domaines × 7 propositions réelles pré-reformulées)
 * - 1 proposition par candidat dans chaque domaine (126 au total, exactement 18 par candidat)
 * - sélection hiérarchique MRV + axe-d'abord + déduplication lexicale Jaccard < 0.45
 * - score d'accord Likert pondéré avec stabilisation à 3 avis par candidat.
 * Zéro dépendance DOM/React, zéro reformulation dynamique au runtime.
 */

export type ReponsesChoixSociete = Partial<Record<string, ReponseLikert>>
export type GrainesParDomaine = Partial<Record<CategorieProgrammeId, number>>

export interface PropositionChoixSociete {
  readonly id: string
  readonly domaine: CategorieProgrammeId
  readonly candidatId: CandidatId
  readonly axeId: string
  readonly affirmation: string
  readonly explication: string
  readonly mesureOriginale: string
  readonly sourceUrl?: string
}

export interface EtapeDomaineChoixSociete {
  readonly domaine: CategorieProgrammeId
  readonly propositions: readonly PropositionChoixSociete[]
}

export interface TirageChoixSociete {
  readonly graine: number
  readonly parDomaine: Readonly<Record<CategorieProgrammeId, readonly PropositionChoixSociete[]>>
  readonly propositions: readonly PropositionChoixSociete[]
}

export interface ResultatScoreChoixSociete {
  readonly nbReponses: number
  readonly nbReponsesParCandidat: Readonly<Record<CandidatId, number>>
  readonly scores: Readonly<Record<CandidatId, number>>
}

export const SEUIL_STABILISATION_CANDIDAT = 3
export const SEUIL_SIMILARITE_JACCARD = 0.45

const CANDIDATS_IDS: readonly CandidatId[] = [
  'glucksmann',
  'lepen',
  'lisnard',
  'melenchon',
  'philippe',
  'polony',
  'retailleau',
]

const DOMAINES_CANONIQUES: readonly CategorieProgrammeId[] = CATEGORIES_PROGRAMMES.map((c) => c.id)

function normaliserGraineUint32(graine: number): number {
  const uint = graine >>> 0
  return uint === 0 ? 1 : uint
}

/** PRNG Mulberry32 déterministe sur [0, 1). */
export function creerPrng(graine: number): () => number {
  let etat = normaliserGraineUint32(graine)
  return () => {
    etat = (etat + 0x6d2b79f5) | 0
    let t = Math.imul(etat ^ (etat >>> 15), 1 | etat)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Génère une graine uint32 non nulle `[1, 0xffffffff]` via `crypto.getRandomValues` (ou fallback). */
export function genererGraineAleatoire(): number {
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    const buf = new Uint32Array(1)
    globalThis.crypto.getRandomValues(buf)
    return normaliserGraineUint32(buf[0])
  }
  const mix = (Date.now() ^ Math.floor(Math.random() * 0xffffffff)) >>> 0
  return normaliserGraineUint32(mix)
}

function melangerFisherYates<T>(elements: readonly T[], rng: () => number): T[] {
  const copie = [...elements]
  for (let i = copie.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copie[i]
    copie[i] = copie[j]
    copie[j] = tmp
  }
  return copie
}

/** Tokenise un texte en mots significatifs normalisés (hors stopwords) pour le calcul de Jaccard. */
export function tokeniserPourJaccard(texte: string): Set<string> {
  const normalise = texte
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
  const tokens = normalise.split(/[^a-z0-9]+/)
  const resultat = new Set<string>()
  for (const t of tokens) {
    if (t.length >= 2 && !MOTS_VIDES_JACCARD.has(t)) {
      resultat.add(t)
    }
  }
  return resultat
}

/** Calcule l’indice de similarité de Jaccard entre deux ensembles de mots. */
export function calculerSimilariteJaccard(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
  if (a.size === 0 || b.size === 0) return 0
  let intersection = 0
  for (const mot of a) {
    if (b.has(mot)) intersection += 1
  }
  const union = a.size + b.size - intersection
  return union === 0 ? 0 : intersection / union
}

function extraireAmorce(affirmation: string): string {
  return affirmation.split(/\s+/).slice(0, 2).join(' ').toLowerCase()
}

interface CandidatPiochable {
  readonly candidatId: CandidatId
  readonly entrees: readonly EntreeDictionnaireProposition[]
  readonly nbAxes: number
}

function selectionnerDansDomaine(
  domaine: CategorieProgrammeId,
  parCandidat: PropositionsParCandidat,
  sources: readonly string[],
  rng: () => number,
): PropositionChoixSociete[] {
  // Vérification de la présence d'au moins 1 proposition éligible sur les 7 candidats du domaine
  for (const c of CANDIDATS_IDS) {
    if ((parCandidat[c]?.length ?? 0) === 0) {
      throw new Error(`Couple (${domaine}, ${c}) sans proposition éligible dans le dictionnaire.`)
    }
  }

  const candidatsPiochables: CandidatPiochable[] = CANDIDATS_IDS.map((candidatId) => {
    const entrees = parCandidat[candidatId]
    const axesUniques = new Set(entrees.map((e) => e.axeId))
    return { candidatId, entrees, nbAxes: axesUniques.size }
  })

  // Tri MRV (plus petit nombre d'axes en premier, départage aléatoire)
  const ordonnesMrv = melangerFisherYates(candidatsPiochables, rng).sort(
    (a, b) => a.nbAxes - b.nbAxes,
  )

  const axesUtilises = new Set<string>()
  const amorcesUtilisees = new Set<string>()
  const motsPris: Set<string>[] = []
  const choisies: PropositionChoixSociete[] = []

  const tokensCache = new Map<string, Set<string>>()
  const obtenirTokens = (entree: EntreeDictionnaireProposition): Set<string> => {
    let t = tokensCache.get(entree.id)
    if (!t) {
      t = tokeniserPourJaccard(entree.affirmation)
      tokensCache.set(entree.id, t)
    }
    return t
  }

  const simMaxAvecPris = (entree: EntreeDictionnaireProposition): number => {
    if (motsPris.length === 0) return 0
    const tokens = obtenirTokens(entree)
    let maxSim = 0
    for (const pris of motsPris) {
      const sim = calculerSimilariteJaccard(tokens, pris)
      if (sim > maxSim) maxSim = sim
    }
    return maxSim
  }

  for (const cand of ordonnesMrv) {
    // Palier 1 : axe inédit + Jaccard < 0.45
    let pool = cand.entrees.filter(
      (e) => !axesUtilises.has(e.axeId) && simMaxAvecPris(e) < SEUIL_SIMILARITE_JACCARD,
    )
    // Palier 2 : axe déjà utilisé + Jaccard < 0.45
    if (pool.length === 0) {
      pool = cand.entrees.filter((e) => simMaxAvecPris(e) < SEUIL_SIMILARITE_JACCARD)
    }
    // Palier 3 (filet de sécurité) : minimiser la similarité max
    if (pool.length === 0) {
      const evalues = cand.entrees.map((e) => ({ entree: e, sim: simMaxAvecPris(e) }))
      let minSim = Infinity
      for (const item of evalues) {
        if (item.sim < minSim) minSim = item.sim
      }
      pool = evalues.filter((item) => item.sim <= minSim + 1e-9).map((item) => item.entree)
    }

    // Varier naturellement les amorces de 1re personne quand plusieurs options s'offrent
    const amorcesInedites = pool.filter((e) => !amorcesUtilisees.has(extraireAmorce(e.affirmation)))
    const poolFinal = amorcesInedites.length > 0 ? amorcesInedites : pool
    const choisie = poolFinal[Math.floor(rng() * poolFinal.length)]

    axesUtilises.add(choisie.axeId)
    amorcesUtilisees.add(extraireAmorce(choisie.affirmation))
    motsPris.push(obtenirTokens(choisie))

    choisies.push({
      id: choisie.id,
      domaine,
      candidatId: cand.candidatId,
      axeId: choisie.axeId,
      affirmation: choisie.affirmation,
      explication: choisie.explication,
      mesureOriginale: choisie.mesureOriginale,
      sourceUrl: sources[choisie.sourceIdx],
    })
  }

  return melangerFisherYates(choisies, rng)
}

/** Dérive une graine uint32 non nulle indépendante par domaine (hash FNV-1a 32 bits). */
export function deriverGraineDomaine(graineBase: number, domaine: CategorieProgrammeId): number {
  let h = 2166136261 ^ normaliserGraineUint32(graineBase)
  for (let i = 0; i < domaine.length; i++) {
    h ^= domaine.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return normaliserGraineUint32(h)
}

/**
 * Tire au sort les 7 propositions d'un seul domaine (1 par candidat) de façon déterministe
 * à partir de la graine dédiée à ce domaine.
 */
export function genererTirageDomaine(
  domaine: CategorieProgrammeId,
  graineDomaine: number,
  dictionnaire: DictionnairePropositions = DICTIONNAIRE_PROPOSITIONS,
): readonly PropositionChoixSociete[] {
  const rng = creerPrng(normaliserGraineUint32(graineDomaine))
  const selection = selectionnerDansDomaine(
    domaine,
    dictionnaire.parDomaine[domaine],
    dictionnaire.sources,
    rng,
  )
  if (selection.length !== NB_PROPOSITIONS_PAR_DOMAINE) {
    throw new Error(`Nombre de propositions invalide pour ${domaine} : ${selection.length}`)
  }
  return selection
}

/**
 * Génère un tirage stratifié déterministe de 126 propositions (18 domaines × 7 candidats,
 * soit 1 proposition par candidat dans chaque domaine et 18 par candidat au total)
 * directement depuis le dictionnaire pré-reformulé `DICTIONNAIRE_PROPOSITIONS`.
 * Chaque domaine utilise une graine indépendante (dérivée de `graine` ou surchargée via `grainesParDomaine`).
 * Indépendant de l'ordre des priorités utilisateur.
 */
export function genererTirageChoixSociete(
  graine: number = GRAINE_TIRAGE_DEFAUT,
  grainesParDomaine: GrainesParDomaine = {},
  dictionnaire: DictionnairePropositions = DICTIONNAIRE_PROPOSITIONS,
): TirageChoixSociete {
  const graineNorm = normaliserGraineUint32(graine)

  const parDomaine = {} as Record<CategorieProgrammeId, readonly PropositionChoixSociete[]>
  const propositions: PropositionChoixSociete[] = []

  for (const domaine of DOMAINES_CANONIQUES) {
    const graineDomaine =
      grainesParDomaine[domaine] !== undefined
        ? normaliserGraineUint32(grainesParDomaine[domaine]!)
        : deriverGraineDomaine(graineNorm, domaine)
    const selection = genererTirageDomaine(domaine, graineDomaine, dictionnaire)
    parDomaine[domaine] = selection
    propositions.push(...selection)
  }

  return {
    graine: graineNorm,
    parDomaine,
    propositions,
  }
}

/**
 * Ordonne les 18 étapes-domaines selon `priorites` (complété par l'ordre canonique si besoin)
 * sans jamais modifier les propositions tirées dans chaque domaine.
 */
export function ordonnerEtapesDomaines(
  tirage: TirageChoixSociete,
  priorites: readonly CategorieProgrammeId[],
): EtapeDomaineChoixSociete[] {
  const vus = new Set<CategorieProgrammeId>()
  const ordre: CategorieProgrammeId[] = []

  for (const d of priorites) {
    if (d in tirage.parDomaine && !vus.has(d)) {
      vus.add(d)
      ordre.push(d)
    }
  }
  for (const d of DOMAINES_CANONIQUES) {
    if (!vus.has(d)) {
      vus.add(d)
      ordre.push(d)
    }
  }

  return ordre.map((domaine) => ({
    domaine,
    propositions: tirage.parDomaine[domaine],
  }))
}

export function estSituationExploree(reponse: ReponseLikert | undefined): boolean {
  return reponse !== undefined
}

export function estReponseActive(reponse: ReponseLikert | undefined): boolean {
  return reponse !== undefined && reponse !== 'pas_d_avis'
}

export function scoreAccordLikert(reponse: ReponseLikert): number | null {
  switch (reponse) {
    case 'totalement_d_accord':
      return 100
    case 'plutot_d_accord':
      return 75
    case 'plutot_pas_d_accord':
      return 25
    case 'pas_du_tout_d_accord':
      return 0
    case 'pas_d_avis':
      return null
  }
}

/**
 * Calcule le score Pilier C (échelle Likert 0–100) à partir des réponses aux propositions réelles tirées.
 * Applique un plancher de stabilisation bayésienne à `SEUIL_STABILISATION_CANDIDAT = 3` avis par candidat
 * (complété vers 50 si `n_c < 3`). Retourne `null` si aucune réponse active n'a été exprimée.
 */
export function calculerScoreChoixSociete(
  reponses: ReponsesChoixSociete,
  propositions: readonly PropositionChoixSociete[],
): ResultatScoreChoixSociete | null {
  const sommes: Record<CandidatId, number> = {
    glucksmann: 0,
    lepen: 0,
    lisnard: 0,
    melenchon: 0,
    philippe: 0,
    polony: 0,
    retailleau: 0,
  }
  const nbReponsesParCandidat: Record<CandidatId, number> = {
    glucksmann: 0,
    lepen: 0,
    lisnard: 0,
    melenchon: 0,
    philippe: 0,
    polony: 0,
    retailleau: 0,
  }

  let nbReponses = 0

  for (const prop of propositions) {
    const rep = reponses[prop.id]
    if (!rep || rep === 'pas_d_avis') continue
    const score = scoreAccordLikert(rep)
    if (score === null) continue
    nbReponses += 1
    nbReponsesParCandidat[prop.candidatId] += 1
    sommes[prop.candidatId] += score
  }

  if (nbReponses === 0) return null

  const scores = {} as Record<CandidatId, number>
  for (const c of CANDIDATS_IDS) {
    const n = nbReponsesParCandidat[c]
    const s = sommes[c]
    if (n >= SEUIL_STABILISATION_CANDIDAT) {
      scores[c] = s / n
    } else if (n > 0) {
      scores[c] = (s + (SEUIL_STABILISATION_CANDIDAT - n) * 50) / SEUIL_STABILISATION_CANDIDAT
    } else {
      scores[c] = 50
    }
  }

  return {
    nbReponses,
    nbReponsesParCandidat,
    scores,
  }
}
