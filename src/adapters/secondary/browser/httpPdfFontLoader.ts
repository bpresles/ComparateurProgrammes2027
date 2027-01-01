/**
 * Chargeur paresseux navigateur des polices TrueType Kalam et du logo JPEG Balivernologie
 * pour l’export PDF vectoriel. Utilise des URLs d’assets Vite (`?url`) servies en
 * `connect-src 'self'` (CSP stricte) et met en cache les promesses réussies en mémoire.
 */
import balivernologieLogoJpegUrl from '../../../assets/balivernologie-logo.jpg?url'
import kalamBoldUrl from '../../../assets/fonts/kalam-bold.ttf?url'
import kalamRegularUrl from '../../../assets/fonts/kalam-regular.ttf?url'
import type { PdfFontLoaderPort } from '../../../application/ports/sharing'
import type { PdfHandwritingFonts } from '../../../domain/programs/reportCardPdf'

async function fetchAssetBytes(url: string, label: string): Promise<Uint8Array> {
  const response = await fetch(url)
  if (!response.ok) {
    throw new Error(`Échec du chargement de ${label} (${response.status})`)
  }
  const buffer = await response.arrayBuffer()
  return new Uint8Array(buffer)
}

export function createHttpPdfFontLoader(): PdfFontLoaderPort {
  let cachedFonts: Promise<PdfHandwritingFonts> | null = null
  let cachedLogo: Promise<Uint8Array> | null = null

  return {
    async loadHandwritingFonts(): Promise<PdfHandwritingFonts | null> {
      if (!cachedFonts) {
        cachedFonts = Promise.all([
          fetchAssetBytes(kalamRegularUrl, 'la police Kalam Regular'),
          fetchAssetBytes(kalamBoldUrl, 'la police Kalam Bold'),
        ]).then(([regular, bold]) => ({ regular, bold }))
      }
      try {
        return await cachedFonts
      } catch {
        cachedFonts = null
        return null
      }
    },

    async loadLogoJpeg(): Promise<Uint8Array | null> {
      if (!cachedLogo) {
        cachedLogo = fetchAssetBytes(balivernologieLogoJpegUrl, 'du logo Balivernologie')
      }
      try {
        return await cachedLogo
      } catch {
        cachedLogo = null
        return null
      }
    },
  }
}
