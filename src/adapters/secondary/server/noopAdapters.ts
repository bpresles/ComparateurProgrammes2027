/** Adaptateurs secondaires neutres (no-op) pour le rendu SSR / pré-rendu statique. */
import type { ThemePort } from '../../../application/ports/browser'
import type { RegistrySourcePort } from '../../../application/ports/registry'
import type { FileExportPort, PdfFontLoaderPort } from '../../../application/ports/sharing'

export function createStaticLightTheme(): ThemePort {
  return {
    readClientSnapshot: () => 'light',
    readServerSnapshot: () => 'light',
    apply: () => {},
    toggle: () => {},
    subscribe: () => () => {},
  }
}

export function createNoopRegistry(): RegistrySourcePort {
  return {
    readIndex: async () => ({}),
    readMeasures: async () => ({}),
  }
}

export function createNoopFileExport(): FileExportPort {
  return {
    downloadText: () => {},
    downloadBlob: () => {},
  }
}

export function createNoopPdfFontLoader(): PdfFontLoaderPort {
  return {
    loadHandwritingFonts: async () => null,
    loadLogoJpeg: async () => null,
  }
}
