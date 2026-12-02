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

export type AnneeSynthese = (typeof ANNEES_SYNTHESE)[number]
export type VueApplication = 'comparateur' | 'classement' | 'programmes' | 'mentions-legales' | 'appreciation'

const IDS_CANDIDATS = new Set<CandidatId>(CANDIDATS.map((c) => c.id))
const ANNEES_VALIDES = new Set<number>(ANNEES_SYNTHESE)
const CRITERES_VALIDES = new Set<CritereClassement>(CRITERES_CLASSEMENT.map((c) => c.id))
const HORIZONS_VALIDES = new Set<string>(HORIZONS_CLASSEMENT.map((h) => String(h.id)))
const CATEGORIES_PROGRAMMES_VALIDES = new Set<CategorieProgrammeId>(
  CATEGORIES_PROGRAMMES.map((c) => c.id),
)
const SERIES_PAR_DEFAUT: SerieId[] = [...CANDIDATS.map((c) => c.id), 'baseline']
export const MAX_CANDIDATS_COMPARES = 6
export const CANDIDATS_COMPARES_DEFAUT: readonly CandidatId[] = [...ORDRE_ECHIQUIER_GAUCHE_DROITE]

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
  const utiliseLeMode = vue === 'programmes' || vue === 'appreciation' || (vue === 'classement' && !vueMacro)
  const verrouille = modeEvaluation === 'forme' && utiliseLeMode
  return { scenario: verrouille ? '100' : scenario, verrouille }
}

export function lireUrlComparateur(search: string): EtatComparateurUrl {
  const q = new URLSearchParams(search)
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
            : vueParam === 'programmes'
              ? 'programmes'
              : q.has('candidats') || q.has('annee') || q.has('reference')
                ? 'comparateur'
                : 'programmes'
  const sc = q.get('scenario')
  const scenario: ScenarioExecution =
    sc === '100' ? '100' : sc === 'rupture' ? 'rupture' : 'median'
  const me = q.get('modeEval')
  const modeEvaluation: ModeEvaluation = me === 'forme' ? 'forme' : 'fond'

  const an = Number(q.get('annee'))
  const anneeTableau: AnneeSynthese = ANNEES_VALIDES.has(an) ? (an as AnneeSynthese) : 2032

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

  const horizonClassement: HorizonClassement =
    horParam && HORIZONS_VALIDES.has(horParam)
      ? horParam === '2027-2035'
        ? '2027-2035'
        : (Number(horParam) as Exclude<HorizonClassement, '2027-2035'>)
      : '2027-2035'

  const catParam = q.get('categorie')
  const categorieProgramme: CategorieProgrammeId =
    catParam && CATEGORIES_PROGRAMMES_VALIDES.has(catParam as CategorieProgrammeId)
      ? (catParam as CategorieProgrammeId)
      : 'economie'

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

  const appParam = q.get('candidat')
  const candidatAppreciation: CandidatId =
    appParam && IDS_CANDIDATS.has(appParam as CandidatId)
      ? (appParam as CandidatId)
      : CANDIDATS_COMPARES_DEFAUT[0]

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
  }
}

export function ecrireUrlComparateur(etat: EtatComparateurUrl): string {
  const q = new URLSearchParams()
  if (etat.vue === 'mentions-legales') {
    q.set('vue', 'mentions-legales')
    return q.toString()
  }
  if (etat.vue === 'comparateur') {
    q.set('vue', 'comparateur')
  } else if (etat.vue === 'classement') {
    q.set('vue', 'classement')
  }
  if (etat.vue === 'appreciation') {
    q.set('vue', 'appreciation')
    q.set('candidat', etat.candidatAppreciation)
    q.set('scenario', etat.scenario)
    if (etat.modeEvaluation === 'forme') {
      q.set('modeEval', 'forme')
    }
    return q.toString()
  }
  q.set('scenario', etat.scenario)

  if (etat.vue === 'programmes') {
    q.set('categorie', etat.categorieProgramme)
    q.set('compare', etat.candidatsCompares.slice(0, MAX_CANDIDATS_COMPARES).join(','))
    if (etat.modeEvaluation === 'forme') {
      q.set('modeEval', 'forme')
    }
    return q.toString()
  }

  if (etat.vue === 'classement') {
    q.set('domaine', etat.domaineClassement)
    if (etat.domaineClassement === 'economie' && etat.critereClassement !== 'programme') {
      q.set('critere', etat.critereClassement)
      q.set('horizon', String(etat.horizonClassement))
    }
    if (etat.modeEvaluation === 'forme') {
      q.set('modeEval', 'forme')
    }
    return q.toString()
  }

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
  q.set('annee', String(etat.anneeTableau))
  return q.toString()
}

export function useComparateurState() {
  const initial = useMemo(() => lireUrlComparateur(window.location.search), [])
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
  const [methodeOuverte, setMethodeOuverte] = useState(false)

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

  const ouvrirAppreciation = useCallback((id: CandidatId) => {
    setCandidatAppreciation(id)
    setVue('appreciation')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [])

  const minuteur = useRef<number | undefined>(undefined)
  useEffect(() => {
    window.clearTimeout(minuteur.current)
    minuteur.current = window.setTimeout(() => {
      const qs = ecrireUrlComparateur({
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
      })
      try {
        window.history.replaceState(null, '', `${window.location.pathname}?${qs}`)
      } catch {
        /* environnement restreint */
      }
    }, 200)
    return () => window.clearTimeout(minuteur.current)
  }, [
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
  ])

  return {
    vue,
    setVue,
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
    methodeOuverte,
    setMethodeOuverte,
    comparaison,
  }
}
