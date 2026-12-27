/** Adaptateur secondaire navigateur pour l’ouverture de fenêtres sociales et Web Share API. */
import type { SocialSharePort } from '../../../application/ports/sharing'

export function createNavigatorSocialShare(): SocialSharePort {
  return {
    openExternalUrl: (url) => {
      if (typeof window === 'undefined') return
      window.open(url, '_blank', 'noopener,noreferrer')
    },
    isMobile: () => {
      if (typeof navigator === 'undefined') return false
      return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent ?? '')
    },
    shareNativeFile: async ({ blob, fileName: nomFichier, title: titre, text: texte }) => {
      if (
        typeof navigator === 'undefined' ||
        typeof File === 'undefined' ||
        typeof navigator.share !== 'function' ||
        typeof navigator.canShare !== 'function'
      ) {
        return 'non-supporte'
      }
      const fichier = new File([blob], nomFichier, { type: blob.type || 'image/png' })
      if (!navigator.canShare({ files: [fichier] })) {
        return 'non-supporte'
      }
      try {
        await navigator.share({ files: [fichier], title: titre, text: texte })
        return 'partage'
      } catch (err) {
        if ((err instanceof Error || err instanceof DOMException) && err.name === 'AbortError') {
          return 'annule'
        }
        return 'non-supporte'
      }
    },
  }
}
