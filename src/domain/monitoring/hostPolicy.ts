/** Politique pure de cadence et de coupe-circuit par hôte pour la veille. */
import type { FetchOutcome, MonitoringSource } from './types'

export const SAME_HOST_DELAY_MS = 60_000

function hostKey(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

/**
 * Récupère les sources d’un même hôte l’une après l’autre, avec une pause entre deux requêtes ;
 * les hôtes différents restent traités en parallèle. Dès un 403 ou un 429, plus aucune requête
 * n’est envoyée à l’hôte concerné. Les résultats suivent l’ordre des sources.
 */
export async function fetchByHost(
  sources: readonly MonitoringSource[],
  recuperer: (source: MonitoringSource) => Promise<FetchOutcome>,
  attendre: (ms: number) => Promise<void>,
  pauseMs = SAME_HOST_DELAY_MS,
): Promise<FetchOutcome[]> {
  const parHote = new Map<string, number[]>()
  sources.forEach((source, index) => {
    const hote = hostKey(source.url)
    const indices = parHote.get(hote)
    if (indices) indices.push(index)
    else parHote.set(hote, [index])
  })

  const resultats: FetchOutcome[] = new Array(sources.length)
  await Promise.all(
    Array.from(parHote, async ([hote, indices]) => {
      let blocage: number | undefined
      for (const [rang, index] of indices.entries()) {
        if (blocage !== undefined) {
          resultats[index] = {
            ok: false,
            reason: `Non interrogée : HTTP ${blocage} reçu sur ${hote}`,
          }
          continue
        }
        if (rang > 0) await attendre(pauseMs)
        const res = await recuperer(sources[index]!)
        resultats[index] = res
        if (!res.ok && (res.httpStatus === 403 || res.httpStatus === 429)) blocage = res.httpStatus
      }
    }),
  )
  return resultats
}
