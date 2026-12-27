/** Ports sortants de partage anonyme, presse-papiers, téléchargement et rendu d’image. */
import type { ShareCardContent } from '../../domain/sharing/shareCard'
import type { DecodedPodium } from '../../domain/sharing/podiumCodec'

export interface ClipboardPort {
  copyText(texte: string): Promise<boolean>
  copyImage(blob: Blob): Promise<boolean>
}

export interface FileExportPort {
  downloadText(nom: string, contenu: string, mime?: string): void
  downloadBlob(nom: string, blob: Blob): void
}

export interface SocialSharePort {
  openExternalUrl(url: string): void
  isMobile(): boolean
  shareNativeFile(params: {
    blob: Blob
    fileName: string
    title: string
    text: string
    url: string
  }): Promise<'partage' | 'annule' | 'non-supporte'>
}

export interface ClientCardImageRendererPort {
  generatePng(contenu: ShareCardContent): Promise<Blob | null>
}

export interface ServerPodiumImageRendererPort {
  generatePng(decoded: DecodedPodium | null): Promise<ArrayBuffer>
}
