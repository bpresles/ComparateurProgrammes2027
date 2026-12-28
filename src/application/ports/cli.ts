/** Ports sortants pour les adaptateurs CLI / scripts (système de fichiers et HTTP). */

export class FileNotFoundError extends Error {
  readonly path: string

  constructor(path: string) {
    super(`Fichier introuvable : ${path}`)
    this.name = 'FileNotFoundError'
    this.path = path
  }
}

export class HttpTimeoutError extends Error {
  readonly timeoutMs: number

  constructor(timeoutMs: number, options?: { cause?: unknown }) {
    super(`Timeout (${timeoutMs} ms)`, options)
    this.name = 'HttpTimeoutError'
    this.timeoutMs = timeoutMs
  }
}

export class ResponseTooLargeError extends Error {
  readonly url: string
  readonly limitBytes: number
  readonly sizeBytes?: number

  constructor(params: { url: string; limitBytes: number; sizeBytes?: number }) {
    const received = params.sizeBytes !== undefined ? `, reçus ${params.sizeBytes} octets` : ''
    super(
      `Réponse trop volumineuse pour ${params.url} (limite ${params.limitBytes} octets${received})`,
    )
    this.name = 'ResponseTooLargeError'
    this.url = params.url
    this.limitBytes = params.limitBytes
    this.sizeBytes = params.sizeBytes
  }
}

export interface FileSystemPort {
  list(dir: string): Promise<string[]>
  read(path: string): Promise<string>
  write(path: string, content: string): Promise<void>
  empty(dir: string): Promise<void>
}

export interface HttpRequestOptions {
  readonly timeoutMs?: number
  readonly maxBytes?: number
  readonly method?: string
  readonly headers?: Readonly<Record<string, string>>
  readonly body?: string
  readonly redirect?: 'follow' | 'error' | 'manual'
}

export interface HttpResponse {
  readonly ok: boolean
  readonly status: number
  readonly statusText: string
  readonly url: string
  readonly headers: { get(name: string): string | null }
  text(): Promise<string>
  arrayBuffer(): Promise<ArrayBuffer>
}

export interface HttpClientPort {
  execute(url: string | URL, options?: HttpRequestOptions): Promise<HttpResponse>
}
