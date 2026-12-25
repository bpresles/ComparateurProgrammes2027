import type { EtapeMonCandidat } from '../components/monCandidat/CheminDeFer'
import type { SaisieFoyer } from '../components/monCandidat/FormulaireFoyer'
import {
  OPTIONS_LIKERT,
  type ReponseLikert,
} from '../data/choixSociete'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques/categories'
import {
  genererTirageChoixSociete,
  type GrainesParDomaine,
  type ReponsesChoixSociete,
} from '../model/choixSociete'
import type {
  ExpositionPatrimoine,
  LogementFoyer,
  SituationFamiliale,
  StatutPro,
} from '../model/fiscaliteFoyer'
import { HORIZONS_DISPONIBLES, type HorizonImpact } from '../model/impactFoyer'
import { estPrioritesCompletes, type SnapshotAvantRetraite } from '../model/monCandidat'
import type { CategorieProgrammeId } from '../model/programmesTypes'

export const CLE_STOCKAGE_MON_CANDIDAT = 'comparateur2027:mon-candidat:v1'

export interface EtatMonCandidatPersiste {
  readonly version: 4
  readonly etape: EtapeMonCandidat
  readonly profilActifId: string | null
  readonly saisieFoyer: SaisieFoyer
  readonly priorites: readonly CategorieProgrammeId[]
  readonly etape2Confirmee: boolean
  readonly graineTirage: number
  readonly grainesParDomaine?: GrainesParDomaine
  readonly reponsesSociete: ReponsesChoixSociete
  readonly horizon: HorizonImpact
  readonly masquerPerimetrePartiel: boolean
  readonly snapshotAvantRetraite: SnapshotAvantRetraite | null
}

const ETAPES_VALIDES = new Set<number>([1, 2, 3, 4])
const SITUATIONS_VALIDES = new Set<SituationFamiliale>([
  'celibataire',
  'couple',
  'parent_isole',
  'veuf',
])
const STATUTS_PRO_VALIDES = new Set<StatutPro>([
  'salarie_prive',
  'fonctionnaire',
  'independant',
  'retraite',
  'etudiant_jeune',
  'sans_emploi',
])
const LOGEMENTS_VALIDES = new Set<LogementFoyer>([
  'non_precise',
  'locataire_prive',
  'locataire_hlm',
  'proprietaire',
])
const PATRIMOINES_VALIDES = new Set<ExpositionPatrimoine>([
  'standard',
  'patrimoine_sup_1_3m',
  'patrimoine_sup_100m',
  'succession_en_vue',
])
const LIKERT_VALIDES = new Set<ReponseLikert>(OPTIONS_LIKERT.map((o) => o.id))
const HORIZONS_VALIDES = new Set<number>(HORIZONS_DISPONIBLES)
const DOMAINES_VALIDES = new Set<string>(CATEGORIES_PROGRAMMES.map((c) => c.id))

function estObjetPlain(val: unknown): val is Record<string, unknown> {
  return typeof val === 'object' && val !== null && !Array.isArray(val)
}

function estNombreFiniBorne(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isFinite(val) && val >= min && val <= max
}

function estEntierBorne(val: unknown, min: number, max: number): val is number {
  return typeof val === 'number' && Number.isInteger(val) && val >= min && val <= max
}

function validerSaisieFoyer(raw: unknown): SaisieFoyer | null {
  if (!estObjetPlain(raw)) return null

  const {
    revenuNetImposable,
    situationFamiliale,
    nbEnfants,
    age,
    statutPro,
    aEnfantMoins3Ans,
    nbEnfants14Plus,
    caseL,
    aEuTroisEnfantsOuPlus,
    logement,
    expositionPatrimoine,
    forteDepenseEnergie,
  } = raw

  if (
    revenuNetImposable !== null &&
    !estNombreFiniBorne(revenuNetImposable, 0, 1_000_000)
  ) {
    return null
  }
  if (
    situationFamiliale !== null &&
    (typeof situationFamiliale !== 'string' ||
      !SITUATIONS_VALIDES.has(situationFamiliale as SituationFamiliale))
  ) {
    return null
  }
  if (nbEnfants !== null && !estEntierBorne(nbEnfants, 0, 8)) {
    return null
  }
  if (age !== null && !estEntierBorne(age, 18, 95)) {
    return null
  }
  if (
    statutPro !== undefined &&
    (typeof statutPro !== 'string' || !STATUTS_PRO_VALIDES.has(statutPro as StatutPro))
  ) {
    return null
  }
  if (aEnfantMoins3Ans !== undefined && typeof aEnfantMoins3Ans !== 'boolean') {
    return null
  }
  if (nbEnfants14Plus !== undefined && !estEntierBorne(nbEnfants14Plus, 0, 8)) {
    return null
  }
  if (caseL !== undefined && typeof caseL !== 'boolean') {
    return null
  }
  if (aEuTroisEnfantsOuPlus !== undefined && typeof aEuTroisEnfantsOuPlus !== 'boolean') {
    return null
  }
  if (
    logement !== undefined &&
    (typeof logement !== 'string' || !LOGEMENTS_VALIDES.has(logement as LogementFoyer))
  ) {
    return null
  }
  if (
    expositionPatrimoine !== undefined &&
    (typeof expositionPatrimoine !== 'string' ||
      !PATRIMOINES_VALIDES.has(expositionPatrimoine as ExpositionPatrimoine))
  ) {
    return null
  }
  if (forteDepenseEnergie !== undefined && typeof forteDepenseEnergie !== 'boolean') {
    return null
  }

  return {
    revenuNetImposable: revenuNetImposable as number | null,
    situationFamiliale: situationFamiliale as SituationFamiliale | null,
    nbEnfants: nbEnfants as number | null,
    age: age as number | null,
    ...(statutPro !== undefined ? { statutPro: statutPro as StatutPro } : {}),
    ...(aEnfantMoins3Ans !== undefined ? { aEnfantMoins3Ans } : {}),
    ...(nbEnfants14Plus !== undefined ? { nbEnfants14Plus } : {}),
    ...(caseL !== undefined ? { caseL } : {}),
    ...(aEuTroisEnfantsOuPlus !== undefined ? { aEuTroisEnfantsOuPlus } : {}),
    ...(logement !== undefined ? { logement: logement as LogementFoyer } : {}),
    ...(expositionPatrimoine !== undefined
      ? { expositionPatrimoine: expositionPatrimoine as ExpositionPatrimoine }
      : {}),
    ...(forteDepenseEnergie !== undefined ? { forteDepenseEnergie } : {}),
  }
}

function validerGrainesParDomaine(raw: unknown): GrainesParDomaine | null {
  if (raw === undefined) return {}
  if (!estObjetPlain(raw)) return null
  const propre: GrainesParDomaine = {}
  for (const [k, v] of Object.entries(raw)) {
    if (!DOMAINES_VALIDES.has(k)) return null
    if (!estEntierBorne(v, 1, 0xffffffff)) return null
    propre[k as CategorieProgrammeId] = v
  }
  return propre
}

function validerReponsesSociete(
  raw: unknown,
  idsValides: ReadonlySet<string>,
): ReponsesChoixSociete | null {
  if (!estObjetPlain(raw)) return null
  const propre: ReponsesChoixSociete = {}
  for (const [k, v] of Object.entries(raw)) {
    if (!idsValides.has(k)) return null
    if (typeof v !== 'string' || !LIKERT_VALIDES.has(v as ReponseLikert)) return null
    propre[k] = v as ReponseLikert
  }
  return propre
}

function validerSnapshotRetraite(raw: unknown): SnapshotAvantRetraite | null | undefined {
  if (raw === null) return null
  if (!estObjetPlain(raw)) return undefined
  const { statutPro, age, revenuAvant, revenuApres } = raw
  if (
    statutPro !== undefined &&
    (typeof statutPro !== 'string' || !STATUTS_PRO_VALIDES.has(statutPro as StatutPro))
  ) {
    return undefined
  }
  if (!estEntierBorne(age, 18, 95)) return undefined
  if (!estNombreFiniBorne(revenuAvant, 0, 1_000_000)) return undefined
  if (!estNombreFiniBorne(revenuApres, 0, 1_000_000)) return undefined
  return {
    ...(statutPro !== undefined ? { statutPro: statutPro as StatutPro } : {}),
    age,
    revenuAvant,
    revenuApres,
  }
}

export function parserEtatMonCandidat(brut: string | null): EtatMonCandidatPersiste | null {
  if (!brut) return null
  let parsed: unknown
  try {
    parsed = JSON.parse(brut)
  } catch {
    return null
  }
  if (!estObjetPlain(parsed)) return null
  if (parsed.version !== 4) return null
  if (typeof parsed.etape !== 'number' || !ETAPES_VALIDES.has(parsed.etape)) return null
  if (parsed.profilActifId !== null && typeof parsed.profilActifId !== 'string') return null

  const saisieFoyer = validerSaisieFoyer(parsed.saisieFoyer)
  if (!saisieFoyer) return null

  if (!Array.isArray(parsed.priorites)) return null
  const priorites = parsed.priorites as CategorieProgrammeId[]
  if (!estPrioritesCompletes(priorites)) return null

  if (typeof parsed.etape2Confirmee !== 'boolean') return null

  if (!estEntierBorne(parsed.graineTirage, 1, 0xffffffff)) return null
  const graineTirage = parsed.graineTirage
  const grainesParDomaine = validerGrainesParDomaine(parsed.grainesParDomaine)
  if (!grainesParDomaine) return null
  const tirageValide = genererTirageChoixSociete(graineTirage, grainesParDomaine)
  const idsValides = new Set(tirageValide.propositions.map((p) => p.id))

  const reponsesSociete = validerReponsesSociete(parsed.reponsesSociete, idsValides)
  if (!reponsesSociete) return null

  if (typeof parsed.horizon !== 'number' || !HORIZONS_VALIDES.has(parsed.horizon)) return null
  if (typeof parsed.masquerPerimetrePartiel !== 'boolean') return null

  const snapshotAvantRetraite = validerSnapshotRetraite(parsed.snapshotAvantRetraite)
  if (snapshotAvantRetraite === undefined) return null

  return {
    version: 4,
    etape: parsed.etape as EtapeMonCandidat,
    profilActifId: parsed.profilActifId,
    saisieFoyer,
    priorites: [...priorites],
    etape2Confirmee: parsed.etape2Confirmee,
    graineTirage,
    ...(Object.keys(grainesParDomaine).length > 0 ? { grainesParDomaine } : {}),
    reponsesSociete,
    horizon: parsed.horizon as HorizonImpact,
    masquerPerimetrePartiel: parsed.masquerPerimetrePartiel,
    snapshotAvantRetraite,
  }
}

function obtenirStorageClient(): Storage | null {
  if (typeof window === 'undefined') return null
  try {
    return window.localStorage
  } catch {
    return null
  }
}

const ecouteurs = new Set<() => void>()
let dernierBrutCache: string | null | undefined
let dernierEtatCache: EtatMonCandidatPersiste | null = null

function notifierEcouteurs(): void {
  for (const cb of ecouteurs) cb()
}

export function chargerEtatMonCandidat(storage?: Storage): EtatMonCandidatPersiste | null {
  const cible = storage ?? obtenirStorageClient()
  if (!cible) return null
  try {
    return parserEtatMonCandidat(cible.getItem(CLE_STOCKAGE_MON_CANDIDAT))
  } catch {
    return null
  }
}

export function sauvegarderEtatMonCandidat(
  etat: EtatMonCandidatPersiste,
  storage?: Storage,
): void {
  const cible = storage ?? obtenirStorageClient()
  if (!cible) return
  try {
    const brut = JSON.stringify(etat)
    cible.setItem(CLE_STOCKAGE_MON_CANDIDAT, brut)
    if (!storage) {
      dernierBrutCache = brut
      dernierEtatCache = etat
      notifierEcouteurs()
    }
  } catch {
    /* stockage indisponible ou quota dépassé */
  }
}

export function effacerEtatMonCandidat(storage?: Storage): void {
  const cible = storage ?? obtenirStorageClient()
  if (!cible) return
  try {
    cible.removeItem(CLE_STOCKAGE_MON_CANDIDAT)
    if (!storage) {
      dernierBrutCache = null
      dernierEtatCache = null
      notifierEcouteurs()
    }
  } catch {
    /* stockage indisponible */
  }
}

export function lireSnapshotMonCandidatServeur(): EtatMonCandidatPersiste | null {
  return null
}

export function lireSnapshotMonCandidatClient(): EtatMonCandidatPersiste | null {
  const storage = obtenirStorageClient()
  if (!storage) return null
  let brut: string | null
  try {
    brut = storage.getItem(CLE_STOCKAGE_MON_CANDIDAT)
  } catch {
    return null
  }
  if (brut === dernierBrutCache) {
    return dernierEtatCache
  }
  dernierBrutCache = brut
  dernierEtatCache = parserEtatMonCandidat(brut)
  return dernierEtatCache
}

export function sabonnerStockageMonCandidat(cb: () => void): () => void {
  ecouteurs.add(cb)
  const gererStorage = (e: StorageEvent) => {
    if (e.key === null || e.key === CLE_STOCKAGE_MON_CANDIDAT) {
      dernierBrutCache = undefined
      cb()
    }
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', gererStorage)
  }
  return () => {
    ecouteurs.delete(cb)
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', gererStorage)
    }
  }
}
