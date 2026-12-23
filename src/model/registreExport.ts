/** Transformation pure du recensement brut en données publiables. */
import type { IndexRegistre, MesureRecensee, MesuresParAxe } from './registre'
import type { CandidatId } from './types'

export interface MesureBrute {
  id: string
  mesure: string
  citation: string
  source: string
  date?: string | null
  page_ou_section?: string | null
  autresSources?: readonly { source: string }[]
  aussiDans?: readonly { source: string }[]
}

export interface EntreeExport {
  registres: Partial<Record<CandidatId, readonly MesureBrute[]>>
  /** Identifiant de mesure vers identifiant d’axe, ou `hors:<motif>` pour une mesure écartée. */
  affectation: Readonly<Record<string, string>>
  domaines: readonly { id: string; axes: readonly { id: string }[] }[]
}

export interface ResultatExport {
  index: IndexRegistre
  /** Clé `<candidat>/<domaine>`. */
  fichiers: Record<string, MesuresParAxe>
  ecartees: number
}

const URL_PUBLIQUE = /^https?:\/\//

/** Retire les repères internes du recensement (numéro de ligne du texte extrait, nom technique de page). */
export function nettoyerEmplacement(brut: string): string {
  return brut
    .replace(/\s*\((?:lignes?|l\.)\s*\d+[^)]*\)/gi, '')
    .replace(/\s+—\s+[a-z0-9]+(?:-[a-z0-9]+){2,}$/, '')
    .trim()
}

function sourcesSecondaires(brute: MesureBrute): readonly string[] {
  const autres = [...(brute.autresSources ?? []), ...(brute.aussiDans ?? [])].map((s) => s.source)
  return [...new Set(autres)].filter((url) => url !== brute.source && URL_PUBLIQUE.test(url))
}

export function publierMesure(brute: MesureBrute): MesureRecensee {
  if (!URL_PUBLIQUE.test(brute.source)) {
    throw new Error(`Mesure sans source publique : ${brute.id}`)
  }
  return {
    mesure: brute.mesure,
    citation: brute.citation,
    source: brute.source,
    date: brute.date ?? '',
    emplacement: nettoyerEmplacement(brute.page_ou_section ?? ''),
    autresSources: sourcesSecondaires(brute),
  }
}

/** Axe d’une mesure, ou `null` si elle est écartée. */
function axeAffecte(
  id: string,
  affectation: EntreeExport['affectation'],
  domaineParAxe: ReadonlyMap<string, string>,
): string | null {
  const axe = affectation[id]
  if (axe?.startsWith('hors:')) return null
  if (!domaineParAxe.has(axe)) {
    throw new Error(`Mesure sans axe connu : ${id} (${axe ?? 'non affectée'})`)
  }
  return axe
}

export function preparerExport({ registres, affectation, domaines }: EntreeExport): ResultatExport {
  const domaineParAxe = new Map(domaines.flatMap((d) => d.axes.map((a) => [a.id, d.id] as const)))
  const resultat: ResultatExport = { index: {}, fichiers: {}, ecartees: 0 }

  for (const [candidat, mesures] of Object.entries(registres)) {
    const comptes: Record<string, number> = {}
    const parDomaine: Record<string, Record<string, MesureRecensee[]>> = Object.fromEntries(
      domaines.map((d) => [d.id, {}]),
    )
    for (const brute of mesures) {
      const axe = axeAffecte(brute.id, affectation, domaineParAxe)
      if (axe === null) {
        resultat.ecartees += 1
        continue
      }
      comptes[axe] = (comptes[axe] ?? 0) + 1
      const domaine = parDomaine[domaineParAxe.get(axe)!]
      domaine[axe] = [...(domaine[axe] ?? []), publierMesure(brute)]
    }
    resultat.index[candidat as CandidatId] = comptes
    for (const [domaine, parAxe] of Object.entries(parDomaine)) {
      resultat.fichiers[`${candidat}/${domaine}`] = parAxe
    }
  }
  return resultat
}
