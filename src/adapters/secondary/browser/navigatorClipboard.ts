/** Adaptateur secondaire navigateur pour le presse-papiers (texte et image PNG). */
import type { ClipboardPort } from '../../../application/ports/sharing'

export function createNavigatorClipboard(): ClipboardPort {
  return {
    copyText: async (texte) => {
      if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) return false
      try {
        await navigator.clipboard.writeText(texte)
        return true
      } catch {
        return false
      }
    },
    copyImage: async (blob) => {
      if (
        typeof ClipboardItem === 'undefined' ||
        typeof navigator === 'undefined' ||
        typeof navigator.clipboard?.write !== 'function'
      ) {
        return false
      }
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
        return true
      } catch {
        return false
      }
    },
  }
}
