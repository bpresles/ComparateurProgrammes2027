/** Ports sortants pour les adaptateurs CLI / scripts (système de fichiers et HTTP). */

export interface FileSystemPort {
  list(dir: string): Promise<string[]>
  read(path: string): Promise<string>
  write(path: string, content: string): Promise<void>
  empty(dir: string): Promise<void>
}

export interface HttpRequestOptions {
  readonly timeoutMs?: number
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
