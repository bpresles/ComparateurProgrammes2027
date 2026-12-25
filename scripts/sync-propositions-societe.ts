/**
 * Synchronise le dictionnaire pré-reformulé des propositions du Pilier C
 * depuis `public/registre/` vers `src/data/dictionnairePropositions.json`.
 * Usage : bun scripts/sync-propositions-societe.ts (ou `bun run propositions:sync`).
 */
import { readFile, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { CATEGORIES_PROGRAMMES } from '../src/data/programmesThematiques/categories'
import type { CategorieProgrammeId } from '../src/model/programmesTypes'
import {
  estExplicationSansFuite,
  estTexteSansFuite,
  reformulerProposition,
} from '../src/model/reformulationProposition'
import type { MesuresParAxe } from '../src/model/registre'
import type { CandidatId } from '../src/model/types'

export const CANDIDATS_REGISTRE_IDS: readonly CandidatId[] = [
  'glucksmann',
  'lepen',
  'lisnard',
  'melenchon',
  'philippe',
  'polony',
  'retailleau',
]

export interface EntreeDictionnaireJson {
  readonly id: string
  readonly axeId: string
  readonly affirmation: string
  readonly explication: string
  readonly mesureOriginale: string
  readonly sourceIdx: number
}

export interface DictionnairePropositionsJson {
  readonly sources: readonly string[]
  readonly parDomaine: Record<CategorieProgrammeId, Record<CandidatId, EntreeDictionnaireJson[]>>
}

export type DonneesRegistreParCouple = Partial<
  Record<CandidatId, Partial<Record<CategorieProgrammeId, MesuresParAxe>>>
>

export interface ParametresConstructionDictionnaire {
  readonly domaines: readonly CategorieProgrammeId[]
  readonly candidats: readonly CandidatId[]
  readonly donnees: DonneesRegistreParCouple
  readonly affirmations?: Readonly<Record<string, string>>
  readonly explications?: Readonly<Record<string, string>>
}

/** Hash FNV-1a 32 bits déterministe pour répartir les variantes d’amorce à la 1re personne. */
function hashStableIndexVariante(cle: string): number {
  let h = 2166136261
  for (let i = 0; i < cle.length; i++) {
    h ^= cle.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return (h >>> 0) % 6
}

function estUrlHttpValide(url: string): boolean {
  try {
    const parsed = new URL(url)
    return parsed.protocol === 'http:' || parsed.protocol === 'https:'
  } catch {
    return false
  }
}

/**
 * Construit le dictionnaire pré-anonymisé et pré-reformulé à la 1re personne
 * à partir des fichiers `public/registre/` chargés.
 * Lève une erreur explicite si un couple (domaine, candidatId) n’a aucune proposition éligible.
 */
export function construireDictionnairePropositions({
  domaines,
  candidats,
  donnees,
  affirmations,
  explications,
}: ParametresConstructionDictionnaire): DictionnairePropositionsJson {
  const candidatsTries = [...candidats].sort((a, b) => a.localeCompare(b, 'en'))
  const indexSources = new Map<string, number>()
  const sources: string[] = []

  const obtenirIndexSource = (url: string): number => {
    if (!estUrlHttpValide(url)) {
      throw new Error(`URL de source invalide dans le registre : "${url}"`)
    }
    const existant = indexSources.get(url)
    if (existant !== undefined) return existant
    const idx = sources.length
    sources.push(url)
    indexSources.set(url, idx)
    return idx
  }

  const parDomaine = {} as Record<
    CategorieProgrammeId,
    Record<CandidatId, EntreeDictionnaireJson[]>
  >

  for (const domaine of domaines) {
    const parCandidat = {} as Record<CandidatId, EntreeDictionnaireJson[]>

    for (const candidatId of candidatsTries) {
      const mesuresParAxe = donnees[candidatId]?.[domaine] ?? {}
      const axesTries = Object.keys(mesuresParAxe).sort((a, b) => a.localeCompare(b, 'en'))
      const entreesCouple: EntreeDictionnaireJson[] = []

      for (const axeId of axesTries) {
        const mesures = mesuresParAxe[axeId] ?? []
        mesures.forEach((entree, idx) => {
          const id = `prop-${domaine}-${candidatId}-${axeId}-${idx}`
          const indexVariante = hashStableIndexVariante(id)
          const baseAffirmation = reformulerProposition(
            { mesure: entree.mesure, domaine },
            indexVariante,
          )
          if (baseAffirmation === null) return

          const polie = affirmations?.[id]
          if (affirmations !== undefined) {
            if (!polie || !estTexteSansFuite(polie, domaine)) {
              throw new Error(
                `Affirmation polie manquante ou invalide pour ${id} : "${polie ?? ''}"`,
              )
            }
          }
          const affirmation = polie ?? baseAffirmation

          const explication = explications?.[id] ?? ''
          if (explications !== undefined) {
            if (!explication || !estExplicationSansFuite(explication, domaine)) {
              throw new Error(
                `Explication manquante ou invalide pour ${id} : "${explication}"`,
              )
            }
          }

          entreesCouple.push({
            id,
            axeId,
            affirmation,
            explication,
            mesureOriginale: entree.mesure,
            sourceIdx: obtenirIndexSource(entree.source),
          })
        })
      }

      if (entreesCouple.length === 0) {
        throw new Error(
          `Aucune proposition éligible pour le couple (${domaine}, ${candidatId}).`,
        )
      }
      parCandidat[candidatId] = entreesCouple
    }

    parDomaine[domaine] = parCandidat
  }

  return { sources, parDomaine }
}

export interface BilanSyncDictionnaire {
  readonly totalCatalogue: number
  readonly totalEligibles: number
  readonly totalSources: number
  readonly minCouple: number
  readonly maxCouple: number
}

export async function synchroniserDictionnairePropositions({
  registreDir = join(import.meta.dirname, '..', 'public', 'registre'),
  affirmationsPath = join(import.meta.dirname, '..', 'src', 'data', 'affirmationsPropositions.json'),
  explicationsPath = join(import.meta.dirname, '..', 'src', 'data', 'explicationsPropositions.json'),
  sortiePath = join(import.meta.dirname, '..', 'src', 'data', 'dictionnairePropositions.json'),
}: {
  registreDir?: string
  affirmationsPath?: string
  explicationsPath?: string
  sortiePath?: string
} = {}): Promise<BilanSyncDictionnaire> {
  const domaines = CATEGORIES_PROGRAMMES.map((c) => c.id)
  const donnees: DonneesRegistreParCouple = {}
  let totalCatalogue = 0

  for (const candidatId of CANDIDATS_REGISTRE_IDS) {
    const parDomaine: Partial<Record<CategorieProgrammeId, MesuresParAxe>> = {}
    for (const domaine of domaines) {
      const chemin = join(registreDir, candidatId, `${domaine}.json`)
      const brut = await readFile(chemin, 'utf8')
      const parsed = JSON.parse(brut) as MesuresParAxe
      parDomaine[domaine] = parsed
      for (const arr of Object.values(parsed)) {
        totalCatalogue += arr.length
      }
    }
    donnees[candidatId] = parDomaine
  }

  const affirmations = JSON.parse(
    await readFile(affirmationsPath, 'utf8'),
  ) as Record<string, string>

  const explications = JSON.parse(
    await readFile(explicationsPath, 'utf8'),
  ) as Record<string, string>

  const dictionnaire = construireDictionnairePropositions({
    domaines,
    candidats: CANDIDATS_REGISTRE_IDS,
    donnees,
    affirmations,
    explications,
  })

  await writeFile(sortiePath, `${JSON.stringify(dictionnaire, null, 2)}\n`, 'utf8')

  let totalEligibles = 0
  let minCouple = Infinity
  let maxCouple = 0
  for (const domaine of domaines) {
    for (const candidatId of CANDIDATS_REGISTRE_IDS) {
      const count = dictionnaire.parDomaine[domaine][candidatId].length
      totalEligibles += count
      if (count < minCouple) minCouple = count
      if (count > maxCouple) maxCouple = count
    }
  }

  return {
    totalCatalogue,
    totalEligibles,
    totalSources: dictionnaire.sources.length,
    minCouple,
    maxCouple,
  }
}

if (import.meta.main) {
  const bilan = await synchroniserDictionnairePropositions()
  console.log(
    `Dictionnaire Pilier C synchronisé : ${bilan.totalEligibles} / ${bilan.totalCatalogue} propositions éligibles (${bilan.totalSources} sources uniques, couple min=${bilan.minCouple}, max=${bilan.maxCouple}).`,
  )
}
