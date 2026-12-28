/** Moteur pur du Pilier C « Vos souhaits & choix » (tirage stratifié déterministe + Likert). */
import type { ProgramCategoryId } from '../programs/types'
import type { CandidateId } from '../shared/types'
import type {
  SocietyChoicesConfig,
  ProposalDictionary,
  ProposalDictionaryEntry,
  ProposalsByCandidate,
  LikertResponse,
} from './contracts'

export type { LikertResponse }

export type SocietyChoiceResponses = Partial<Record<string, LikertResponse>>

export type SeedsByDomain = Partial<Record<ProgramCategoryId, number>>

export interface SocietyChoiceProposal {
  readonly id: string
  readonly domain: ProgramCategoryId
  readonly candidateId: CandidateId
  readonly axisId: string
  readonly statement: string
  readonly explanation: string
  readonly originalMeasure: string
  readonly sourceUrl?: string
}

export interface SocietyChoiceDomainStep {
  readonly domain: ProgramCategoryId
  readonly proposals: readonly SocietyChoiceProposal[]
}

export interface SocietyChoiceDraw {
  readonly seed: number
  readonly byDomain: Readonly<Record<ProgramCategoryId, readonly SocietyChoiceProposal[]>>
  readonly proposals: readonly SocietyChoiceProposal[]
}

export interface SocietyChoiceScoreResult {
  readonly responseCount: number
  readonly responseCountByCandidate: Readonly<Record<CandidateId, number>>
  readonly scores: Readonly<Record<CandidateId, number>>
}

export const CANDIDATE_STABILIZATION_THRESHOLD = 3

export const JACCARD_SIMILARITY_THRESHOLD = 0.45

export function createSocietyChoicesModule(deps: {
  config: SocietyChoicesConfig
  dictionary: ProposalDictionary
  domains: readonly ProgramCategoryId[]
}) {
  const {
    defaultDrawSeed: DEFAULT_DRAW_SEED,
    jaccardStopWords: JACCARD_STOP_WORDS,
    proposalsPerDomainCount: PROPOSALS_PER_DOMAIN_COUNT,
  } = deps.config
  const PROPOSAL_DICTIONARY = deps.dictionary
  const DOMAINES_CANONIQUES = deps.domains















  const CANDIDATS_IDS: readonly CandidateId[] = [
    'glucksmann',
    'lepen',
    'lisnard',
    'melenchon',
    'philippe',
    'polony',
    'retailleau',
  ]

  // DOMAINES_CANONIQUES injecté via deps.domaines

  function normalizeUint32Seed(graine: number): number {
    const uint = graine >>> 0
    return uint === 0 ? 1 : uint
  }

  /** PRNG Mulberry32 déterministe sur [0, 1). */
  function createPrng(graine: number): () => number {
    let etat = normalizeUint32Seed(graine)
    return () => {
      etat = (etat + 0x6d2b79f5) | 0
      let t = Math.imul(etat ^ (etat >>> 15), 1 | etat)
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296
    }
  }

  function fisherYatesShuffle<T>(elements: readonly T[], rng: () => number): T[] {
    const copie = [...elements]
    for (let i = copie.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1))
      const tmp = copie[i]!
      copie[i] = copie[j]!
      copie[j] = tmp
    }
    return copie
  }

  /** Tokenise un texte en mots significatifs normalisés (hors stopwords) pour le calcul de Jaccard. */
  function tokenizeForJaccard(texte: string): Set<string> {
    const normalise = texte
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
    const tokens = normalise.split(/[^a-z0-9]+/)
    const resultat = new Set<string>()
    for (const t of tokens) {
      if (t.length >= 2 && !JACCARD_STOP_WORDS.has(t)) {
        resultat.add(t)
      }
    }
    return resultat
  }

  /** Calcule l’indice de similarité de Jaccard entre deux ensembles de mots. */
  function computeJaccardSimilarity(a: ReadonlySet<string>, b: ReadonlySet<string>): number {
    if (a.size === 0 || b.size === 0) return 0
    let intersection = 0
    for (const mot of a) {
      if (b.has(mot)) intersection += 1
    }
    const union = a.size + b.size - intersection
    return union === 0 ? 0 : intersection / union
  }

  function extractLead(affirmation: string): string {
    return affirmation.split(/\s+/).slice(0, 2).join(' ').toLowerCase()
  }

  interface CandidatPiochable {
    readonly candidateId: CandidateId
    readonly entries: readonly ProposalDictionaryEntry[]
    readonly axesCount: number
  }

  function selectInDomain(
    domaine: ProgramCategoryId,
    parCandidat: ProposalsByCandidate,
    sources: readonly string[],
    rng: () => number,
  ): SocietyChoiceProposal[] {
    // Vérification de la présence d'au moins 1 proposition éligible sur les 7 candidats du domaine
    for (const c of CANDIDATS_IDS) {
      if ((parCandidat[c]?.length ?? 0) === 0) {
        throw new Error(`Couple (${domaine}, ${c}) sans proposition éligible dans le dictionnaire.`)
      }
    }

    const candidatsPiochables: CandidatPiochable[] = CANDIDATS_IDS.map((candidatId) => {
      const entrees = parCandidat[candidatId]
      const axesUniques = new Set(entrees.map((e) => e.axisId))
      return { candidateId: candidatId, entries: entrees, axesCount: axesUniques.size }
    })

    // Tri MRV (plus petit nombre d'axes en premier, départage aléatoire)
    const ordonnesMrv = fisherYatesShuffle(candidatsPiochables, rng).sort(
      (a, b) => a.axesCount - b.axesCount,
    )

    const axesUtilises = new Set<string>()
    const amorcesUtilisees = new Set<string>()
    const motsPris: Set<string>[] = []
    const choisies: SocietyChoiceProposal[] = []

    const tokensCache = new Map<string, Set<string>>()
    const obtenirTokens = (entree: ProposalDictionaryEntry): Set<string> => {
      let t = tokensCache.get(entree.id)
      if (!t) {
        t = tokenizeForJaccard(entree.statement)
        tokensCache.set(entree.id, t)
      }
      return t
    }

    const simMaxAvecPris = (entree: ProposalDictionaryEntry): number => {
      if (motsPris.length === 0) return 0
      const tokens = obtenirTokens(entree)
      let maxSim = 0
      for (const pris of motsPris) {
        const sim = computeJaccardSimilarity(tokens, pris)
        if (sim > maxSim) maxSim = sim
      }
      return maxSim
    }

    for (const cand of ordonnesMrv) {
      // Palier 1 : axe inédit + Jaccard < 0.45
      let pool = cand.entries.filter(
        (e) => !axesUtilises.has(e.axisId) && simMaxAvecPris(e) < JACCARD_SIMILARITY_THRESHOLD,
      )
      // Palier 2 : axe déjà utilisé + Jaccard < 0.45
      if (pool.length === 0) {
        pool = cand.entries.filter((e) => simMaxAvecPris(e) < JACCARD_SIMILARITY_THRESHOLD)
      }
      // Palier 3 (filet de sécurité) : minimiser la similarité max
      if (pool.length === 0) {
        const evalues = cand.entries.map((e) => ({ entree: e, sim: simMaxAvecPris(e) }))
        let minSim = Infinity
        for (const item of evalues) {
          if (item.sim < minSim) minSim = item.sim
        }
        pool = evalues.filter((item) => item.sim <= minSim + 1e-9).map((item) => item.entree)
      }

      // Varier naturellement les amorces de 1re personne quand plusieurs options s'offrent
      const amorcesInedites = pool.filter((e) => !amorcesUtilisees.has(extractLead(e.statement)))
      const poolFinal = amorcesInedites.length > 0 ? amorcesInedites : pool
      const choisie = poolFinal[Math.floor(rng() * poolFinal.length)]
      if (choisie === undefined) continue

      axesUtilises.add(choisie.axisId)
      amorcesUtilisees.add(extractLead(choisie.statement))
      motsPris.push(obtenirTokens(choisie))

      choisies.push({
        id: choisie.id,
        domain: domaine,
        candidateId: cand.candidateId,
        axisId: choisie.axisId,
        statement: choisie.statement,
        explanation: choisie.explanation,
        originalMeasure: choisie.originalMeasure,
        sourceUrl: sources[choisie.sourceIdx],
      })
    }

    return fisherYatesShuffle(choisies, rng)
  }

  /** Dérive une graine uint32 non nulle indépendante par domaine (hash FNV-1a 32 bits). */
  function deriveDomainSeed(graineBase: number, domaine: ProgramCategoryId): number {
    let h = 2166136261 ^ normalizeUint32Seed(graineBase)
    for (let i = 0; i < domaine.length; i++) {
      h ^= domaine.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    return normalizeUint32Seed(h)
  }

  /**
   * Tire au sort les 7 propositions d'un seul domaine (1 par candidat) de façon déterministe
   * à partir de la graine dédiée à ce domaine.
   */
  function generateDomainDraw(
    domaine: ProgramCategoryId,
    graineDomaine: number,
    dictionnaire: ProposalDictionary = PROPOSAL_DICTIONARY,
  ): readonly SocietyChoiceProposal[] {
    const rng = createPrng(normalizeUint32Seed(graineDomaine))
    const selection = selectInDomain(
      domaine,
      dictionnaire.byDomain[domaine],
      dictionnaire.sources,
      rng,
    )
    if (selection.length !== PROPOSALS_PER_DOMAIN_COUNT) {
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
  function generateSocietyDraw(
    graine: number = DEFAULT_DRAW_SEED,
    grainesParDomaine: SeedsByDomain = {},
    dictionnaire: ProposalDictionary = PROPOSAL_DICTIONARY,
  ): SocietyChoiceDraw {
    const graineNorm = normalizeUint32Seed(graine)

    const parDomaine = {} as Record<ProgramCategoryId, readonly SocietyChoiceProposal[]>
    const propositions: SocietyChoiceProposal[] = []

    for (const domaine of DOMAINES_CANONIQUES) {
      const graineDomaine =
        grainesParDomaine[domaine] !== undefined
          ? normalizeUint32Seed(grainesParDomaine[domaine]!)
          : deriveDomainSeed(graineNorm, domaine)
      const selection = generateDomainDraw(domaine, graineDomaine, dictionnaire)
      parDomaine[domaine] = selection
      propositions.push(...selection)
    }

    return {
      seed: graineNorm,
      byDomain: parDomaine,
      proposals: propositions,
    }
  }

  /**
   * Ordonne les 18 étapes-domaines selon `priorites` (complété par l'ordre canonique si besoin)
   * sans jamais modifier les propositions tirées dans chaque domaine.
   */
  function orderDomainSteps(
    tirage: SocietyChoiceDraw,
    priorites: readonly ProgramCategoryId[],
  ): SocietyChoiceDomainStep[] {
    const vus = new Set<ProgramCategoryId>()
    const ordre: ProgramCategoryId[] = []

    for (const d of priorites) {
      if (d in tirage.byDomain && !vus.has(d)) {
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
      domain: domaine,
      proposals: tirage.byDomain[domaine],
    }))
  }

  function isSituationExplored(reponse: LikertResponse | undefined): boolean {
    return reponse !== undefined
  }

  function isActiveResponse(reponse: LikertResponse | undefined): boolean {
    return reponse !== undefined && reponse !== 'pas_d_avis'
  }

  function likertAgreementScore(reponse: LikertResponse): number | null {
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
  function computeSocietyChoiceScore(
    reponses: SocietyChoiceResponses,
    propositions: readonly SocietyChoiceProposal[],
  ): SocietyChoiceScoreResult | null {
    const sommes: Record<CandidateId, number> = {
      glucksmann: 0,
      lepen: 0,
      lisnard: 0,
      melenchon: 0,
      philippe: 0,
      polony: 0,
      retailleau: 0,
    }
    const nbReponsesParCandidat: Record<CandidateId, number> = {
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
      const score = likertAgreementScore(rep)
      if (score === null) continue
      nbReponses += 1
      nbReponsesParCandidat[prop.candidateId] += 1
      sommes[prop.candidateId] += score
    }

    if (nbReponses === 0) return null

    const scores = {} as Record<CandidateId, number>
    for (const c of CANDIDATS_IDS) {
      const n = nbReponsesParCandidat[c]
      const s = sommes[c]
      if (n >= CANDIDATE_STABILIZATION_THRESHOLD) {
        scores[c] = s / n
      } else if (n > 0) {
        scores[c] = (s + (CANDIDATE_STABILIZATION_THRESHOLD - n) * 50) / CANDIDATE_STABILIZATION_THRESHOLD
      } else {
        scores[c] = 50
      }
    }

    return {
      responseCount: nbReponses,
      responseCountByCandidate: nbReponsesParCandidat,
      scores,
    }
  }

  return {
    createPrng: createPrng,
    tokenizeForJaccard: tokenizeForJaccard,
    computeJaccardSimilarity: computeJaccardSimilarity,
    deriveDomainSeed,
    generateDomainDraw: generateDomainDraw,
    generateSocietyDraw: generateSocietyDraw,
    orderDomainSteps: orderDomainSteps,
    isSituationExplored,
    isActiveResponse: isActiveResponse,
    likertAgreementScore: likertAgreementScore,
    computeSocietyChoiceScore: computeSocietyChoiceScore
  }
}

export type SocietyChoicesModule = ReturnType<typeof createSocietyChoicesModule>
