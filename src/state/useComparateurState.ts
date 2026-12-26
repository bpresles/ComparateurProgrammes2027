import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ANNEES_SYNTHESE } from '../data/baseline'
import {
  CANDIDATS,
  ORDRE_ECHIQUIER_GAUCHE_DROITE,
  trierCandidatsGaucheADroite,
} from '../data/candidats'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques'
import {
  CRITERES_CLASSEMENT,
  HORIZONS_CLASSEMENT,
  type CritereClassement,
  type HorizonClassement,
} from '../model/classement'
import type {
  DomaineClassement,
  SousVueEconomieClassement,
} from '../model/classementDomaines'
import { calculerComparaison } from '../model/comparateur'
import type { CategorieProgrammeId, ModeEvaluation } from '../model/programmesTypes'
import type { CandidatId, ScenarioExecution, SerieId } from '../model/types'
import {
  normaliserPathname,
  resoudreCandidatSlug,
  resoudreCategorieSlug,
  resoudreCritereSlug,
  urlCandidat,
  urlCategorieProgramme,
  urlClassementDomaine,
  urlClassementMacro,
  urlComparateur,
  urlMentionsLegales,
  urlMethode,
  urlMonCandidat,
  urlSources,
} from '../seo/routes'

export type AnneeSynthese = (typeof ANNEES_SYNTHESE)[number]
export type VueApplication =
  | 'comparateur'
  | 'classement'
  | 'programmes'
  | 'mon-candidat'
  | 'mentions-legales'
  | 'appreciation'
  | 'methode'
  | 'sources'
  | 'introuvable'

const IDS_CANDIDATS = new Set<CandidatId>(CANDIDATS.map((c) => c.id))
const ANNEES_VALIDES = new Set<number>(ANNEES_SYNTHESE)
const CRITERES_VALIDES = new Set<CritereClassement>(CRITERES_CLASSEMENT.map((c) => c.id))
const HORIZONS_VALIDES = new Set<string>(HORIZONS_CLASSEMENT.map((h) => String(h.id)))
const CATEGORIES_PROGRAMMES_VALIDES = new Set<CategorieProgrammeId>(
  CATEGORIES_PROGRAMMES.map((c) => c.id),
)
const SERIES_PAR_DEFAUT: SerieId[] = [...CANDIDATS.map((c) => c.id), 'baseline']
export const MAX_CANDIDATS_COMPARES = CANDIDATS.length
export const CANDIDATS_COMPARES_DEFAUT: readonly CandidatId[] = [...ORDRE_ECHIQUIER_GAUCHE_DROITE]
const ANNEE_TABLEAU_DEFAUT: AnneeSynthese = 2032
const HORIZON_CLASSEMENT_DEFAUT: HorizonClassement = '2027-2035'

export interface EtatComparateurUrl {
  vue: VueApplication
  scenario: ScenarioExecution
  modeEvaluation: ModeEvaluation
  seriesActives: SerieId[]
  anneeTableau: AnneeSynthese
  domaineClassement: DomaineClassement
  critereClassement: SousVueEconomieClassement
  horizonClassement: HorizonClassement
  categorieProgramme: CategorieProgrammeId
  candidatsCompares: CandidatId[]
  candidatAppreciation: CandidatId
}

/**
 * Hypothèse d'exécution réellement appliquée. En mode « Qualité formelle », l'hypothèse « programme à 100 % »
 * est imposée (la note juge le programme, pas son exécution) sur les vues qui utilisent ce mode : comparateur
 * de programmes, classement (hors critères macro-économiques de l'onglet Économie) et bulletin.
 */
export function resoudreScenario(
  scenario: ScenarioExecution,
  modeEvaluation: ModeEvaluation,
  vue: VueApplication,
  domaineClassement: DomaineClassement,
  critereClassement: SousVueEconomieClassement,
): { scenario: ScenarioExecution; verrouille: boolean } {
  const vueMacro =
    vue === 'classement' && domaineClassement === 'economie' && critereClassement !== 'programme'
  const utiliseLeMode =
    vue === 'programmes' || vue === 'appreciation' || (vue === 'classement' && !vueMacro)
  const verrouille = modeEvaluation === 'forme' && utiliseLeMode
  return { scenario: verrouille ? '100' : scenario, verrouille }
}

function parserOptionsQuery(q: URLSearchParams) {
  const sc = q.get('scenario')
  const scenario: ScenarioExecution =
    sc === '100' ? '100' : sc === 'rupture' ? 'rupture' : 'median'
  const me = q.get('modeEval')
  const modeEvaluation: ModeEvaluation = me === 'forme' ? 'forme' : 'fond'

  const an = Number(q.get('annee'))
  const anneeTableau: AnneeSynthese = ANNEES_VALIDES.has(an)
    ? (an as AnneeSynthese)
    : ANNEE_TABLEAU_DEFAUT

  const horParam = q.get('horizon')
  const horizonClassement: HorizonClassement =
    horParam && HORIZONS_VALIDES.has(horParam)
      ? horParam === '2027-2035'
        ? '2027-2035'
        : (Number(horParam) as Exclude<HorizonClassement, '2027-2035'>)
      : HORIZON_CLASSEMENT_DEFAUT

  const compareParam = q.get('compare')
  let candidatsCompares: CandidatId[] = [...CANDIDATS_COMPARES_DEFAUT]
  if (compareParam !== null) {
    const valides = compareParam
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is CandidatId => IDS_CANDIDATS.has(s as CandidatId))
    const uniques = Array.from(new Set(valides)).slice(0, MAX_CANDIDATS_COMPARES)
    if (uniques.length >= 1) {
      candidatsCompares = trierCandidatsGaucheADroite(uniques)
    }
  }

  const candParam = q.get('candidats')
  const refParam = q.get('reference')
  let seriesActives: SerieId[]
  if (candParam === null) {
    seriesActives =
      refParam === '0'
        ? SERIES_PAR_DEFAUT.filter((id) => id !== 'baseline')
        : [...SERIES_PAR_DEFAUT]
  } else if (candParam === 'aucun') {
    seriesActives = refParam === '0' ? [] : ['baseline']
  } else {
    const valides = candParam
      .split(',')
      .map((s) => s.trim())
      .filter((s): s is CandidatId => IDS_CANDIDATS.has(s as CandidatId))
    const uniques = Array.from(new Set(valides))
    seriesActives = refParam === '0' ? uniques : [...uniques, 'baseline']
  }

  return {
    scenario,
    modeEvaluation,
    anneeTableau,
    horizonClassement,
    candidatsCompares,
    seriesActives,
  }
}

function lireEtatLegacyQuery(q: URLSearchParams): EtatComparateurUrl {
  const opts = parserOptionsQuery(q)
  const vueParam = q.get('vue')
  const vue: VueApplication =
    vueParam === 'comparateur'
      ? 'comparateur'
      : vueParam === 'classement'
        ? 'classement'
        : vueParam === 'mentions-legales'
          ? 'mentions-legales'
          : vueParam === 'appreciation'
            ? 'appreciation'
            : vueParam === 'methode'
              ? 'methode'
              : vueParam === 'sources'
                ? 'sources'
                : vueParam === 'programmes'
                ? 'programmes'
                : q.has('candidats') || q.has('annee') || q.has('reference')
                  ? 'comparateur'
                  : 'programmes'

  const domParam = q.get('domaine')
  const critParam = q.get('critere')
  const horParam = q.get('horizon')

  let domaineClassement: DomaineClassement = 'global-domaines'
  const estAncienLienMacro =
    domParam === 'macro' || (domParam === null && (critParam !== null || horParam !== null))

  if (domParam === 'global-domaines') {
    domaineClassement = 'global-domaines'
  } else if (estAncienLienMacro) {
    domaineClassement = 'economie'
  } else if (domParam && CATEGORIES_PROGRAMMES_VALIDES.has(domParam as CategorieProgrammeId)) {
    domaineClassement = domParam as CategorieProgrammeId
  }

  let critereClassement: SousVueEconomieClassement = 'programme'
  if (critParam === 'programme') {
    critereClassement = 'programme'
  } else if (critParam && CRITERES_VALIDES.has(critParam as CritereClassement)) {
    critereClassement = critParam as CritereClassement
  } else if (estAncienLienMacro) {
    critereClassement = 'global'
  }

  const catParam = q.get('categorie')
  const categorieProgramme: CategorieProgrammeId =
    catParam && CATEGORIES_PROGRAMMES_VALIDES.has(catParam as CategorieProgrammeId)
      ? (catParam as CategorieProgrammeId)
      : 'economie'

  const appParam = q.get('candidat')
  const candidatAppreciation: CandidatId =
    appParam && IDS_CANDIDATS.has(appParam as CandidatId)
      ? (appParam as CandidatId)
      : CANDIDATS_COMPARES_DEFAUT[0]

  return {
    vue,
    ...opts,
    domaineClassement,
    critereClassement,
    categorieProgramme,
    candidatAppreciation,
  }
}

/** Lit l'état complet depuis un pathname propre et sa query string (compatible liens legacy ?vue=...). */
export function lireRouteComparateur(pathname: string, search = ''): EtatComparateurUrl {
  const path = normaliserPathname(pathname)
  const q = new URLSearchParams(search)
  const opts = parserOptionsQuery(q)

  const base: EtatComparateurUrl = {
    vue: 'programmes',
    ...opts,
    domaineClassement: 'global-domaines',
    critereClassement: 'programme',
    categorieProgramme: 'economie',
    candidatAppreciation: CANDIDATS_COMPARES_DEFAUT[0],
  }

  if (path === '/') {
    const aParametresLegacy =
      q.has('vue') ||
      q.has('candidats') ||
      q.has('annee') ||
      q.has('reference') ||
      q.has('domaine') ||
      q.has('critere') ||
      q.has('horizon') ||
      q.has('categorie') ||
      q.has('candidat')
    if (aParametresLegacy) {
      return lireEtatLegacyQuery(q)
    }
    return base
  }

  if (path === '/programmes') {
    return base
  }

  if (path.startsWith('/programmes/')) {
    const slug = path.slice('/programmes/'.length)
    const cat = !slug.includes('/') ? resoudreCategorieSlug(slug) : null
    if (!cat) return { ...base, vue: 'introuvable' }
    return { ...base, vue: 'programmes', categorieProgramme: cat }
  }

  if (path === '/comparateur') {
    return { ...base, vue: 'comparateur' }
  }

  if (
    path === '/qui-veut-etre-mon-president' ||
    path.startsWith('/qui-veut-etre-mon-president/') ||
    path === '/mon-candidat' ||
    path === '/p' ||
    path.startsWith('/p/')
  ) {
    return { ...base, vue: 'mon-candidat' }
  }

  if (path === '/classement') {
    return { ...base, vue: 'classement', domaineClassement: 'global-domaines' }
  }

  if (path.startsWith('/classement/economie/')) {
    const slug = path.slice('/classement/economie/'.length)
    const crit = !slug.includes('/') ? resoudreCritereSlug(slug) : null
    if (crit) {
      return {
        ...base,
        vue: 'classement',
        domaineClassement: 'economie',
        critereClassement: crit,
      }
    }
    return { ...base, vue: 'introuvable' }
  }

  if (path.startsWith('/classement/')) {
    const slug = path.slice('/classement/'.length)
    const dom = !slug.includes('/') ? resoudreCategorieSlug(slug) : null
    if (!dom) return { ...base, vue: 'introuvable' }
    return {
      ...base,
      vue: 'classement',
      domaineClassement: dom,
      critereClassement: 'programme',
    }
  }

  if (path === '/candidats') {
    return { ...base, vue: 'classement', domaineClassement: 'global-domaines' }
  }

  if (path.startsWith('/candidats/')) {
    const slug = path.slice('/candidats/'.length)
    const cand = !slug.includes('/') ? resoudreCandidatSlug(slug) : null
    if (!cand) return { ...base, vue: 'introuvable' }
    return { ...base, vue: 'appreciation', candidatAppreciation: cand }
  }

  if (path === '/methode') {
    return { ...base, vue: 'methode' }
  }

  if (path === '/sources') {
    return { ...base, vue: 'sources' }
  }

  if (path === '/mentions-legales') {
    return { ...base, vue: 'mentions-legales' }
  }

  return { ...base, vue: 'introuvable' }
}

/** Rétro-compatibilité : lit les paramètres de requête sur la racine `/`. */
export function lireUrlComparateur(search: string): EtatComparateurUrl {
  return lireRouteComparateur('/', search)
}

/**
 * Construit le chemin canonique (plus query string uniquement pour les options non par défaut).
 * Les états par défaut produisent des URLs propres sans aucun `?`.
 */
export function construireUrlComparateur(etat: EtatComparateurUrl): string {
  const q = new URLSearchParams()

  if (etat.vue === 'mentions-legales') {
    return urlMentionsLegales()
  }
  if (etat.vue === 'methode') {
    return urlMethode()
  }
  if (etat.vue === 'sources') {
    return urlSources()
  }
  if (etat.vue === 'introuvable') {
    return '/404'
  }

  if (etat.vue === 'mon-candidat') {
    const path = urlMonCandidat()
    if (etat.scenario !== 'median') q.set('scenario', etat.scenario)
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  if (etat.vue === 'appreciation') {
    const path = urlCandidat(etat.candidatAppreciation)
    if (etat.scenario !== 'median') q.set('scenario', etat.scenario)
    if (etat.modeEvaluation === 'forme') q.set('modeEval', 'forme')
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  if (etat.vue === 'programmes') {
    const path = urlCategorieProgramme(etat.categorieProgramme)
    if (etat.scenario !== 'median') q.set('scenario', etat.scenario)
    if (etat.modeEvaluation === 'forme') q.set('modeEval', 'forme')
    const estCompareDefaut =
      etat.candidatsCompares.length === CANDIDATS_COMPARES_DEFAUT.length &&
      etat.candidatsCompares.every((id, i) => id === CANDIDATS_COMPARES_DEFAUT[i])
    if (!estCompareDefaut) {
      q.set('compare', etat.candidatsCompares.slice(0, MAX_CANDIDATS_COMPARES).join(','))
    }
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  if (etat.vue === 'classement') {
    const estMacro =
      etat.domaineClassement === 'economie' && etat.critereClassement !== 'programme'
    const path = estMacro
      ? urlClassementMacro(etat.critereClassement as CritereClassement)
      : urlClassementDomaine(etat.domaineClassement)
    if (etat.scenario !== 'median') q.set('scenario', etat.scenario)
    if (estMacro && etat.horizonClassement !== HORIZON_CLASSEMENT_DEFAUT) {
      q.set('horizon', String(etat.horizonClassement))
    }
    if (!estMacro && etat.modeEvaluation === 'forme') {
      q.set('modeEval', 'forme')
    }
    const qs = q.toString()
    return qs ? `${path}?${qs}` : path
  }

  const path = urlComparateur()
  if (etat.scenario !== 'median') q.set('scenario', etat.scenario)
  const candidatsActifs = etat.seriesActives.filter((id): id is CandidatId => id !== 'baseline')
  const baselineActif = etat.seriesActives.includes('baseline')
  if (candidatsActifs.length === 0) {
    q.set('candidats', 'aucun')
  } else if (candidatsActifs.length < CANDIDATS.length) {
    q.set('candidats', candidatsActifs.join(','))
  }
  if (!baselineActif) {
    q.set('reference', '0')
  }
  if (etat.anneeTableau !== ANNEE_TABLEAU_DEFAUT) {
    q.set('annee', String(etat.anneeTableau))
  }
  const qs = q.toString()
  return qs ? `${path}?${qs}` : path
}

/** Conserve la signature historique (query string seule) pour les tests existants. */
export function ecrireUrlComparateur(etat: EtatComparateurUrl): string {
  const url = construireUrlComparateur(etat)
  const idx = url.indexOf('?')
  return idx === -1 ? '' : url.slice(idx + 1)
}

export interface UrlInitiale {
  pathname: string
  search: string
}

export function useComparateurState(urlInitiale?: UrlInitiale) {
  const initial = useMemo(() => {
    if (urlInitiale) {
      return lireRouteComparateur(urlInitiale.pathname, urlInitiale.search)
    }
    if (typeof window !== 'undefined') {
      return lireRouteComparateur(window.location.pathname, window.location.search)
    }
    return lireRouteComparateur('/', '')
  }, [urlInitiale])

  const [vue, setVue] = useState<VueApplication>(initial.vue)
  const [scenario, setScenario] = useState<ScenarioExecution>(initial.scenario)
  const [seriesActives, setSeriesActives] = useState<SerieId[]>(initial.seriesActives)
  const [anneeTableau, setAnneeTableau] = useState<AnneeSynthese>(initial.anneeTableau)
  const [domaineClassement, setDomaineClassement] = useState<DomaineClassement>(
    initial.domaineClassement,
  )
  const [critereClassement, setCritereClassement] = useState<SousVueEconomieClassement>(
    initial.critereClassement,
  )
  const [horizonClassement, setHorizonClassement] = useState<HorizonClassement>(
    initial.horizonClassement,
  )
  const [categorieProgramme, setCategorieProgramme] = useState<CategorieProgrammeId>(
    initial.categorieProgramme,
  )
  const [modeEvaluation, setModeEvaluation] = useState<ModeEvaluation>(initial.modeEvaluation)
  const [candidatsCompares, setCandidatsCompares] = useState<CandidatId[]>(
    initial.candidatsCompares,
  )
  const [candidatAppreciation, setCandidatAppreciation] = useState<CandidatId>(
    initial.candidatAppreciation,
  )
  const [anneeSurvolee, setAnneeSurvolee] = useState<number | null>(null)
  const [candidatFicheId, setCandidatFicheId] = useState<CandidatId | null>(null)

  const { scenario: scenarioEffectif, verrouille: scenarioVerrouille } = resoudreScenario(
    scenario,
    modeEvaluation,
    vue,
    domaineClassement,
    critereClassement,
  )
  const comparaison = useMemo(() => calculerComparaison(scenarioEffectif), [scenarioEffectif])

  const basculerSerie = useCallback((id: SerieId) => {
    setSeriesActives((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id],
    )
  }, [])

  const toutAfficher = useCallback(() => {
    setSeriesActives([...SERIES_PAR_DEFAUT])
  }, [])

  const afficherUniquementReference = useCallback(() => {
    setSeriesActives(['baseline'])
  }, [])

  const basculerCandidatCompare = useCallback(
    (id: CandidatId, maxColonnes = MAX_CANDIDATS_COMPARES) => {
      const limite = Math.max(1, Math.min(MAX_CANDIDATS_COMPARES, maxColonnes))
      setCandidatsCompares((prev) => {
        const visibles = prev.slice(0, limite)
        if (visibles.includes(id)) {
          return visibles.length > 1 ? visibles.filter((item) => item !== id) : visibles
        }
        if (visibles.length >= limite) return prev
        return trierCandidatsGaucheADroite([...visibles, id])
      })
    },
    [],
  )

  const remplacerCandidatCompare = useCallback((index: number, nouveauId: CandidatId) => {
    setCandidatsCompares((prev) => {
      if (index < 0 || index >= prev.length) return prev
      const copie = [...prev]
      const ancienId = copie[index]
      if (ancienId === nouveauId) return prev
      const idxExistant = copie.indexOf(nouveauId)
      if (idxExistant !== -1) {
        copie[idxExistant] = ancienId
      }
      copie[index] = nouveauId
      return trierCandidatsGaucheADroite(copie)
    })
  }, [])

  const ajouterCandidatCompare = useCallback((maxColonnes = MAX_CANDIDATS_COMPARES) => {
    const limite = Math.max(1, Math.min(MAX_CANDIDATS_COMPARES, maxColonnes))
    setCandidatsCompares((prev) => {
      const visibles = prev.slice(0, limite)
      if (visibles.length >= limite) return prev
      const suivant = ORDRE_ECHIQUIER_GAUCHE_DROITE.find((id) => !visibles.includes(id))
      return suivant ? trierCandidatsGaucheADroite([...visibles, suivant]) : prev
    })
  }, [])

  const afficherTousCandidatsCompares = useCallback((maxColonnes = MAX_CANDIDATS_COMPARES) => {
    const limite = Math.max(1, Math.min(MAX_CANDIDATS_COMPARES, maxColonnes))
    setCandidatsCompares(ORDRE_ECHIQUIER_GAUCHE_DROITE.slice(0, limite))
  }, [])

  const retirerCandidatCompare = useCallback((index: number) => {
    setCandidatsCompares((prev) => {
      if (prev.length <= 1 || index < 0 || index >= prev.length) return prev
      return prev.filter((_, i) => i !== index)
    })
  }, [])

  const naviguerVers = useCallback(
    (href: string, options?: { defilerHaut?: boolean }) => {
      const idxQuery = href.indexOf('?')
      const pathname = idxQuery === -1 ? href : href.slice(0, idxQuery)
      const search = idxQuery === -1 ? '' : href.slice(idxQuery)
      const cible = lireRouteComparateur(pathname, search)
      const q = new URLSearchParams(search)

      setVue(cible.vue)
      if (cible.vue === 'programmes') {
        setCategorieProgramme(cible.categorieProgramme)
      }
      if (cible.vue === 'classement') {
        setDomaineClassement(cible.domaineClassement)
        setCritereClassement(cible.critereClassement)
      }
      if (cible.vue === 'appreciation') {
        setCandidatAppreciation(cible.candidatAppreciation)
      }
      if (q.has('scenario')) setScenario(cible.scenario)
      if (q.has('modeEval')) setModeEvaluation(cible.modeEvaluation)
      if (q.has('horizon')) setHorizonClassement(cible.horizonClassement)
      if (q.has('compare')) setCandidatsCompares(cible.candidatsCompares)
      if (q.has('candidats') || q.has('reference')) setSeriesActives(cible.seriesActives)
      if (q.has('annee')) setAnneeTableau(cible.anneeTableau)

      if (options?.defilerHaut && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' })
      }
    },
    [],
  )

  const ouvrirAppreciation = useCallback((id: CandidatId) => {
    setCandidatAppreciation(id)
    setVue('appreciation')
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }, [])

  const depuisPopstateRef = useRef(false)
  const monteRef = useRef(false)
  const minuteur = useRef<number | undefined>(undefined)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const surPopstate = () => {
      depuisPopstateRef.current = true
      const prochain = lireRouteComparateur(window.location.pathname, window.location.search)
      setVue(prochain.vue)
      setScenario(prochain.scenario)
      setModeEvaluation(prochain.modeEvaluation)
      setSeriesActives(prochain.seriesActives)
      setAnneeTableau(prochain.anneeTableau)
      setDomaineClassement(prochain.domaineClassement)
      setCritereClassement(prochain.critereClassement)
      setHorizonClassement(prochain.horizonClassement)
      setCategorieProgramme(prochain.categorieProgramme)
      setCandidatsCompares(prochain.candidatsCompares)
      setCandidatAppreciation(prochain.candidatAppreciation)
    }
    window.addEventListener('popstate', surPopstate)
    return () => window.removeEventListener('popstate', surPopstate)
  }, [])

  const etatUrl = useMemo<EtatComparateurUrl>(
    () => ({
      vue,
      scenario,
      modeEvaluation,
      seriesActives,
      anneeTableau,
      domaineClassement,
      critereClassement,
      horizonClassement,
      categorieProgramme,
      candidatsCompares,
      candidatAppreciation,
    }),
    [
      vue,
      scenario,
      modeEvaluation,
      seriesActives,
      anneeTableau,
      domaineClassement,
      critereClassement,
      horizonClassement,
      categorieProgramme,
      candidatsCompares,
      candidatAppreciation,
    ],
  )

  useEffect(() => {
    if (typeof window === 'undefined') return
    if (etatUrl.vue === 'introuvable') {
      monteRef.current = true
      depuisPopstateRef.current = false
      return
    }

    const nouvelleUrl = construireUrlComparateur(etatUrl)
    const urlCourante = `${normaliserPathname(window.location.pathname)}${window.location.search}`

    if (depuisPopstateRef.current) {
      depuisPopstateRef.current = false
      monteRef.current = true
      return
    }

    if (!monteRef.current) {
      monteRef.current = true
      if (urlCourante !== nouvelleUrl) {
        try {
          window.history.replaceState(null, '', nouvelleUrl)
        } catch {
          /* environnement restreint */
        }
      }
      return
    }

    const pathCourant = normaliserPathname(window.location.pathname)
    const idxQ = nouvelleUrl.indexOf('?')
    const nouveauPath = idxQ === -1 ? nouvelleUrl : nouvelleUrl.slice(0, idxQ)

    window.clearTimeout(minuteur.current)
    if (pathCourant !== nouveauPath) {
      try {
        window.history.pushState(null, '', nouvelleUrl)
      } catch {
        /* environnement restreint */
      }
      return
    }

    minuteur.current = window.setTimeout(() => {
      try {
        window.history.replaceState(null, '', nouvelleUrl)
      } catch {
        /* environnement restreint */
      }
    }, 150)

    return () => window.clearTimeout(minuteur.current)
  }, [etatUrl])

  return {
    etatUrl,
    vue,
    setVue,
    naviguerVers,
    scenario,
    scenarioEffectif,
    scenarioVerrouille,
    setScenario,
    modeEvaluation,
    setModeEvaluation,
    seriesActives,
    basculerSerie,
    toutAfficher,
    afficherUniquementReference,
    anneeTableau,
    setAnneeTableau,
    domaineClassement,
    setDomaineClassement,
    critereClassement,
    setCritereClassement,
    horizonClassement,
    setHorizonClassement,
    categorieProgramme,
    setCategorieProgramme,
    candidatsCompares,
    basculerCandidatCompare,
    remplacerCandidatCompare,
    ajouterCandidatCompare,
    afficherTousCandidatsCompares,
    retirerCandidatCompare,
    anneeSurvolee,
    setAnneeSurvolee,
    candidatAppreciation,
    ouvrirAppreciation,
    candidatFicheId,
    setCandidatFicheId,
    comparaison,
  }
}
