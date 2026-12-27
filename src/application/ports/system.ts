/** Ports sortants système (entropie, configuration d’environnement, horloge, empreinte). */

export interface EntropyGeneratorPort {
  generateUint32Seed(): number
}

export interface SiteConfigPort {
  getSiteUrl(): string
  getModificationDateIso(): string
  getIndexNowKey(): string
}

export interface ClockPort {
  nowIso(): string
  wait(ms: number): Promise<void>
}

export interface CryptoHashPort {
  sha256(content: string | Uint8Array): string
}
