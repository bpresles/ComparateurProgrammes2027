/** Lazy HTTP adapter for the published static JSON measures registry. */
import type { RegistrySourcePort } from '../../../application/ports/registry'
import {
  parseWireMeasuresByAxis,
  type RegistryIndex,
  type WireMeasuresByAxis,
} from '../../../domain/registry/registry'

export function createHttpRegistry({
  base,
  requestFn,
}: {
  base: string
  requestFn: (url: string) => Promise<Pick<Response, 'ok' | 'status' | 'json'>>
}): RegistrySourcePort {
  const cache = new Map<string, Promise<unknown>>()

  async function download(url: string): Promise<unknown> {
    const response = await requestFn(url)
    if (!response.ok) throw new Error(`Registre indisponible (${response.status}) : ${url}`)
    return response.json()
  }

  function read<T>(path: string): Promise<T> {
    const url = `${base}registre/${path}.json`
    let inFlight = cache.get(url)
    if (!inFlight) {
      // Do not cache failures so subsequent reads retry.
      inFlight = download(url).catch((err: unknown) => {
        cache.delete(url)
        throw err
      })
      cache.set(url, inFlight)
    }
    return inFlight as Promise<T>
  }

  return {
    readIndex: () => read<RegistryIndex>('index'),
    readMeasures: async (candidateId, categoryId) =>
      parseWireMeasuresByAxis(await read<WireMeasuresByAxis>(`${candidateId}/${categoryId}`)),
  }
}
