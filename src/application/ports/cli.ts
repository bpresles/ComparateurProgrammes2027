/** Ports sortants pour les adaptateurs CLI / scripts (système de fichiers et HTTP). */

export interface FileSystemPort {
  list(dossier: string): Promise<string[]>
  read(chemin: string): Promise<string>
  write(chemin: string, contenu: string): Promise<void>
  empty(dossier: string): Promise<void>
}

export interface HttpClientPort {
  execute(input: string | URL, init?: RequestInit): Promise<Response>
}
