/**
 * Publie le recensement des mesures dans `public/registre/`.
 * Usage : bun run registre:export <dossier-données> (ou variable REGISTRE_DIR).
 * Le dossier contient `registre/<candidat>.json` et `axes/affectation-finale.json`.
 */
import { mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { CATEGORIES_PROGRAMMES } from '../src/data/programmesThematiques'
import { preparerExport, type EntreeExport } from '../src/model/registreExport'
import { synchroniserDictionnairePropositions } from './sync-propositions-societe'

export interface Fichiers {
  lister(dossier: string): Promise<string[]>
  lire(chemin: string): Promise<string>
  vider(dossier: string): Promise<void>
  ecrire(chemin: string, contenu: string): Promise<void>
}

export const fichiersDisque: Fichiers = {
  lister: (dossier) => readdir(dossier),
  lire: (chemin) => readFile(chemin, 'utf8'),
  vider: (dossier) => rm(dossier, { recursive: true, force: true }),
  ecrire: async (chemin, contenu) => {
    await mkdir(dirname(chemin), { recursive: true })
    await writeFile(chemin, contenu)
  },
}

async function lireRegistres(dossier: string, fichiers: Fichiers): Promise<EntreeExport['registres']> {
  const noms = (await fichiers.lister(dossier)).filter((n) => n.endsWith('.json')).sort()
  const entrees = await Promise.all(
    noms.map(async (nom) => [nom.slice(0, -'.json'.length), JSON.parse(await fichiers.lire(join(dossier, nom)))]),
  )
  return Object.fromEntries(entrees)
}

export async function exporter({
  source,
  destination,
  fichiers,
}: {
  source: string | undefined
  destination: string
  fichiers: Fichiers
}): Promise<{ publiees: number; ecartees: number }> {
  if (!source) throw new Error('Indiquez le dossier des données (argument ou variable REGISTRE_DIR).')

  const resultat = preparerExport({
    registres: await lireRegistres(join(source, 'registre'), fichiers),
    affectation: JSON.parse(await fichiers.lire(join(source, 'axes', 'affectation-finale.json'))),
    domaines: CATEGORIES_PROGRAMMES,
  })

  // La destination n’est vidée qu’après validation complète des données.
  await fichiers.vider(destination)
  const sorties = { ...resultat.fichiers, index: resultat.index }
  for (const [nom, contenu] of Object.entries(sorties)) {
    await fichiers.ecrire(join(destination, `${nom}.json`), JSON.stringify(contenu))
  }

  const publiees = Object.values(resultat.index)
    .flatMap((comptes) => Object.values(comptes))
    .reduce((total, n) => total + n, 0)
  return { publiees, ecartees: resultat.ecartees }
}

if (import.meta.main) {
  const destination = join(import.meta.dirname, '..', 'public', 'registre')
  const bilan = await exporter({
    source: process.argv[2] ?? process.env.REGISTRE_DIR,
    destination,
    fichiers: fichiersDisque,
  })
  console.log(`${bilan.publiees} mesures publiées, ${bilan.ecartees} écartées.`)
  const bilanSync = await synchroniserDictionnairePropositions({ registreDir: destination })
  console.log(
    `Dictionnaire Pilier C synchronisé : ${bilanSync.totalEligibles} / ${bilanSync.totalCatalogue} propositions éligibles.`,
  )
}
