/** Ports sortants de partage anonyme, presse-papiers, téléchargement et rendu d’image. */
import type { ShareCardContent } from '../../domain/sharing/shareCard'
import type { PdfHandwritingFonts } from '../../domain/programs/reportCardPdf'

export interface ClipboardPort {
  copyText(text: string): Promise<boolean>
  copyImage(blob: Blob): Promise<boolean>
}

export interface FileExportPort {
  downloadText(name: string, content: string, mime?: string): void
  downloadBlob(name: string, blob: Blob): void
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
  }): Promise<'shared' | 'cancelled' | 'unsupported'>
}

export interface ClientCardImageRendererPort {
  generatePng(content: ShareCardContent): Promise<Blob | null>
}

export interface PdfFontLoaderPort {
  loadHandwritingFonts(): Promise<PdfHandwritingFonts | null>
  loadLogoJpeg(): Promise<Uint8Array | null>
}
