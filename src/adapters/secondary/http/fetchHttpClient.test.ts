import { describe, expect, it, mock } from 'bun:test'
import { createFetchHttpClient } from './fetchHttpClient'

describe('fetchHttpClient', () => {
  it('transmet méthode, en-têtes, corps et redirect à fetchImpl sans timeout', async () => {
    const fetchMock = mock(async (_input: string | URL | Request, init?: RequestInit) => {
      expect(init?.method).toBe('POST')
      expect(init?.headers).toEqual({ 'Content-Type': 'application/json' })
      expect(init?.body).toBe('{"ok":true}')
      expect(init?.redirect).toBe('follow')
      expect(init?.signal).toBeUndefined()
      return new Response('ok', { status: 200 })
    })

    const client = createFetchHttpClient(fetchMock)
    const res = await client.execute('https://exemple.fr/api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"ok":true}',
      redirect: 'follow',
    })
    expect(res.status).toBe(200)
    expect(await res.text()).toBe('ok')
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('annule la requête via AbortController lorsque timeoutMs expire', async () => {
    const fetchMock = mock(
      (_input: string | URL | Request, init?: RequestInit) =>
        new Promise<Response>((_resolve, reject) => {
          expect(init?.signal).toBeDefined()
          init?.signal?.addEventListener('abort', () => {
            reject(new DOMException('The operation was aborted.', 'AbortError'))
          })
        }),
    )

    const client = createFetchHttpClient(fetchMock)
    await expect(
      client.execute('https://exemple.fr/slow', { timeoutMs: 15 }),
    ).rejects.toThrow('Timeout (15 ms)')
  })

  it('annule également la lecture du corps (text / arrayBuffer) lorsque le délai expire après les en-têtes', async () => {
    let aborted = false
    const fetchMock = mock(async (_input: string | URL | Request, init?: RequestInit) => {
      init?.signal?.addEventListener('abort', () => {
        aborted = true
      })
      return {
        ok: true,
        status: 200,
        statusText: 'OK',
        url: 'https://exemple.fr/slow-body',
        headers: new Headers(),
        text: () => new Promise<string>(() => {}),
        arrayBuffer: () => new Promise<ArrayBuffer>(() => {}),
      } as unknown as Response
    })

    const client = createFetchHttpClient(fetchMock)
    const res = await client.execute('https://exemple.fr/slow-body', { timeoutMs: 20 })
    await expect(res.text()).rejects.toThrow('Timeout (20 ms)')
    expect(aborted).toBe(true)
  })

  it('propage une erreur réseau non liée au timeout sans la masquer', async () => {
    const fetchMock = mock(async () => {
      throw new Error('Network down')
    })

    const client = createFetchHttpClient(fetchMock)
    await expect(
      client.execute('https://exemple.fr/down', { timeoutMs: 1000 }),
    ).rejects.toThrow('Network down')
  })
})
