/** Lecture différée du registre publié en fichiers JSON statiques. */
import type { SourceRegistre } from '../application/consulterRegistre'
import type { IndexRegistre, MesuresParAxe } from '../model/registre'

export function creerRegistreHttp({
  base,
  requete,
}: {
  base: string
  requete: (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>
}): SourceRegistre {
  const cache = new Map<string, Promise<unknown>>()

  async function telecharger(url: string): Promise<unknown> {
    const reponse = await requete(url)
    if (!reponse.ok) throw new Error(`Registre indisponible (${reponse.status}) : ${url}`)
    return reponse.json()
  }

  function lire<T>(chemin: string): Promise<T> {
    const url = `${base}registre/${chemin}.json`
    let enCours = cache.get(url)
    if (!enCours) {
      // Un échec n’est pas mis en cache : la lecture suivante réessaie.
      enCours = telecharger(url).catch((erreur: unknown) => {
        cache.delete(url)
        throw erreur
      })
      cache.set(url, enCours)
    }
    return enCours as Promise<T>
  }

  return {
    lireIndex: () => lire<IndexRegistre>('index'),
    lireMesures: (candidatId, categorieId) => lire<MesuresParAxe>(`${candidatId}/${categorieId}`),
  }
}
