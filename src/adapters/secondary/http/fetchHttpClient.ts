/** Adaptateur secondaire HTTP basé sur `fetch` standard. */
import type { HttpClientPort } from '../../../application/ports/cli'

export function createFetchHttpClient(
  fetchImpl: (input: string | URL | Request, init?: RequestInit) => Promise<Response> = fetch,
): HttpClientPort {
  return {
    execute: (input, init) => fetchImpl(input, init),
  }
}
