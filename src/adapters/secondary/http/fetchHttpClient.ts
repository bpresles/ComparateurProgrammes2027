/** Adaptateur secondaire HTTP basé sur `fetch` standard. */
import {
  HttpTimeoutError,
  ResponseTooLargeError,
  type HttpClientPort,
  type HttpRequestOptions,
  type HttpResponse,
} from '../../../application/ports/cli'

function isAbortError(err: unknown): boolean {
  if (typeof DOMException !== 'undefined' && err instanceof DOMException) {
    return err.name === 'AbortError'
  }
  return err instanceof Error && (err.name === 'AbortError' || err.message.includes('AbortError'))
}

function parseContentLength(raw: string | null): number | undefined {
  if (raw === null) return undefined
  const trimmed = raw.trim()
  if (!/^\d+$/.test(trimmed)) return undefined
  const value = Number(trimmed)
  return Number.isSafeInteger(value) ? value : undefined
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
    return Promise.reject(new HttpTimeoutError(timeoutMs))
  }

  let timer: ReturnType<typeof setTimeout> | undefined
  const timeoutPromise = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => {
      controller.abort()
      reject(new HttpTimeoutError(timeoutMs))
    }, remaining)
  })

  return Promise.race([
    readFn().catch((err: unknown) => {
      if (isAbortError(err)) {
        throw new HttpTimeoutError(timeoutMs, { cause: err })
      }
      throw err
    }),
    timeoutPromise,
  ]).finally(() => {
    if (timer !== undefined) clearTimeout(timer)
  })
}

async function readBoundedStream(
  body: ReadableStream<Uint8Array>,
  maxBytes: number,
  url: string,
): Promise<Uint8Array> {
  const reader = body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  let cancelled = false
  const cancel = async (): Promise<void> => {
    if (cancelled) return
    cancelled = true
    await reader.cancel().catch(() => undefined)
  }

  try {
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      if (value.byteLength === 0) continue
      total += value.byteLength
      if (total > maxBytes) {
        await cancel()
        throw new ResponseTooLargeError({ url, limitBytes: maxBytes, sizeBytes: total })
      }
      chunks.push(value)
    }
  } catch (err) {
    if (!(err instanceof ResponseTooLargeError)) await cancel()
    throw err
  }

  const merged = new Uint8Array(total)
  let offset = 0
  for (const chunk of chunks) {
    merged.set(chunk, offset)
    offset += chunk.byteLength
  }
  return merged
}

function bytesToArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new Uint8Array(bytes.byteLength)
  copy.set(bytes)
  return copy.buffer
}

export function createFetchHttpClient(
  fetchImpl: (input: string | URL | Request, init?: RequestInit) => Promise<Response> = fetch,
): HttpClientPort {
  return {
    execute: async (url: string | URL, options?: HttpRequestOptions): Promise<HttpResponse> => {
      const timeoutMs = options?.timeoutMs
      const maxBytes = options?.maxBytes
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
        const targetUrl = response.url || String(url)

        if (maxBytes !== undefined) {
          const declared = parseContentLength(response.headers.get('content-length'))
          if (declared !== undefined && declared > maxBytes) {
            await response.body?.cancel().catch(() => undefined)
            throw new ResponseTooLargeError({
              url: targetUrl,
              limitBytes: maxBytes,
              sizeBytes: declared,
            })
          }
        }

        const activeTimeout =
          timeoutMs !== undefined && controller !== undefined && deadline !== undefined
            ? { controller, deadline, timeoutMs }
            : undefined

        if (activeTimeout === undefined && maxBytes === undefined) {
          return response
        }

        const readText = async (): Promise<string> => {
          if (maxBytes === undefined) return response.text()
          if (response.body == null) {
            const text = await response.text()
            const size = new TextEncoder().encode(text).byteLength
            if (size > maxBytes) {
              throw new ResponseTooLargeError({ url: targetUrl, limitBytes: maxBytes, sizeBytes: size })
            }
            return text
          }
          const bytes = await readBoundedStream(response.body, maxBytes, targetUrl)
          return new TextDecoder().decode(bytes)
        }
        const readArrayBuffer = async (): Promise<ArrayBuffer> => {
          if (maxBytes === undefined) return response.arrayBuffer()
          if (response.body == null) {
            const buffer = await response.arrayBuffer()
            if (buffer.byteLength > maxBytes) {
              throw new ResponseTooLargeError({
                url: targetUrl,
                limitBytes: maxBytes,
                sizeBytes: buffer.byteLength,
              })
            }
            return buffer
          }
          const bytes = await readBoundedStream(response.body, maxBytes, targetUrl)
          return bytesToArrayBuffer(bytes)
        }
        const wrapBody = <T>(read: () => Promise<T>): Promise<T> =>
          activeTimeout === undefined
            ? read()
            : wrapBodyWithDeadline(
                read,
                activeTimeout.controller,
                activeTimeout.deadline,
                activeTimeout.timeoutMs,
              )

        return {
          ok: response.ok,
          status: response.status,
          statusText: response.statusText,
          url: response.url,
          headers: response.headers,
          text: () => wrapBody(readText),
          arrayBuffer: () => wrapBody(readArrayBuffer),
        }
      } catch (err) {
        if (err instanceof ResponseTooLargeError) throw err
        if (timeoutMs !== undefined && isAbortError(err)) {
          throw new HttpTimeoutError(timeoutMs, { cause: err })
        }
        throw err
      } finally {
        if (timer !== undefined) clearTimeout(timer)
      }
    },
  }
}
