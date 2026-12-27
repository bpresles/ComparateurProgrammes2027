/** Adaptateur secondaire HTTP basé sur `fetch` standard. */
import type {
  HttpClientPort,
  HttpRequestOptions,
  HttpResponse,
} from '../../../application/ports/cli'

function isAbortError(err: unknown): boolean {
  if (typeof DOMException !== 'undefined' && err instanceof DOMException) {
    return err.name === 'AbortError'
  }
  return err instanceof Error && (err.name === 'AbortError' || err.message.includes('AbortError'))
}

function wrapBodyWithDeadline<T>(
  readFn: () => Promise<T>,
  controller: AbortController,
  deadline: number,
  timeoutMs: number,
): Promise<T> {
  const remaining = Math.max(0, deadline - Date.now())
  if (remaining === 0) {
    controller.abort()
    return Promise.reject(new Error(`Timeout (${timeoutMs} ms)`))
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      reject(new Error(`Timeout (${timeoutMs} ms)`))
    }, remaining)
  })

  return Promise.race([
    readFn().catch((err: unknown) => {
      if (isAbortError(err)) {
        throw new Error(`Timeout (${timeoutMs} ms)`, { cause: err })
      }
      throw err
    }),
    timeoutPromise,
  ]).finally(() => {
    if (timer !== undefined) clearTimeout(timer)
  })
}

export function createFetchHttpClient(
  fetchImpl: (input: string | URL | Request, init?: RequestInit) => Promise<Response> = fetch,
): HttpClientPort {
  return {
    execute: async (url: string | URL, options?: HttpRequestOptions): Promise<HttpResponse> => {
      const timeoutMs = options?.timeoutMs
      const deadline = timeoutMs !== undefined ? Date.now() + timeoutMs : undefined
      const controller = timeoutMs !== undefined ? new AbortController() : undefined
      const timer =
        controller !== undefined && timeoutMs !== undefined
          ? setTimeout(() => controller.abort(), timeoutMs)
          : undefined
      try {
        const init: RequestInit = {
          ...(options?.method !== undefined ? { method: options.method } : {}),
          ...(options?.headers !== undefined ? { headers: options.headers } : {}),
          ...(options?.body !== undefined ? { body: options.body } : {}),
          ...(options?.redirect !== undefined ? { redirect: options.redirect } : {}),
          ...(controller !== undefined ? { signal: controller.signal } : {}),
        }
        const response = await fetchImpl(url, init)
        if (controller === undefined || deadline === undefined || timeoutMs === undefined) {
          return response
        }
        return {
          ok: response.ok,
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          headers: response.headers,
          text: () =>
            wrapBodyWithDeadline(() => response.text(), controller, deadline, timeoutMs),
          arrayBuffer: () =>
            wrapBodyWithDeadline(() => response.arrayBuffer(), controller, deadline, timeoutMs),
        }
      } catch (err) {
        if (timeoutMs !== undefined && isAbortError(err)) {
          throw new Error(`Timeout (${timeoutMs} ms)`, { cause: err })
        }
        throw err
      } finally {
        if (timer !== undefined) clearTimeout(timer)
      }
    },
  }
}
