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

  it('rejette via Content-Length avant de lire le corps quand la réponse dépasse maxBytes', async () => {
    let bodyRead = false
    const fetchMock = mock(async () => ({
      ok: true,
      status: 200,
      statusText: 'OK',
      url: 'https://exemple.fr/huge',
      headers: new Headers({ 'content-length': '1000' }),
      body: null,
      text: async () => {
        bodyRead = true
        return 'x'
      },
      arrayBuffer: async () => {
        bodyRead = true
        return new ArrayBuffer(0)
      },
    }) as unknown as Response)

    const client = createFetchHttpClient(fetchMock)
    await expect(
      client.execute('https://exemple.fr/huge', { maxBytes: 100 }),
    ).rejects.toThrow('limite 100 octets, reçus 1000 octets')
    expect(bodyRead).toBe(false)
  })

  it('compte le flux et interrompt la lecture dès dépassement de maxBytes sans Content-Length', async () => {
    let pulls = 0
    const stream = new ReadableStream<Uint8Array>(
      {
        pull(controller) {
          pulls += 1
          controller.enqueue(new TextEncoder().encode('123456'))
          if (pulls >= 5) controller.close()
        },
      },
      { highWaterMark: 0 },
    )
    const fetchMock = mock(
      async () => new Response(stream, { status: 200, headers: new Headers() }),
    )
    const client = createFetchHttpClient(fetchMock)
    const res = await client.execute('https://exemple.fr/stream', { maxBytes: 10 })
    await expect(res.text()).rejects.toThrow('limite 10 octets')
    expect(pulls).toBe(2)
  })

  it('lit le corps dans la limite maxBytes (text et arrayBuffer)', async () => {
    const client = createFetchHttpClient(async () => new Response('bonjour', { status: 200 }))
    const textRes = await client.execute('https://exemple.fr/text', { maxBytes: 7 })
    expect(await textRes.text()).toBe('bonjour')

    const binaryClient = createFetchHttpClient(
      async () => new Response(new Uint8Array([1, 2, 3]), { status: 200 }),
    )
    const binaryRes = await binaryClient.execute('https://exemple.fr/pdf', { maxBytes: 3 })
    const buffer = await binaryRes.arrayBuffer()
    expect(new Uint8Array(buffer)).toEqual(new Uint8Array([1, 2, 3]))
  })
})
