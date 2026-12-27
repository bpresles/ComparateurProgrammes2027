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
    shareNativeFile: async ({ blob, fileName, title, text }) => {
      if (
        typeof navigator === 'undefined' ||
        typeof File === 'undefined' ||
        typeof navigator.share !== 'function' ||
        typeof navigator.canShare !== 'function'
      ) {
        return 'unsupported'
      }
      const file = new File([blob], fileName, { type: blob.type || 'image/png' })
      if (!navigator.canShare({ files: [file] })) {
        return 'unsupported'
      }
      try {
        await navigator.share({ files: [file], title, text })
        return 'shared'
      } catch (err) {
        if ((err instanceof Error || err instanceof DOMException) && err.name === 'AbortError') {
          return 'cancelled'
        }
        return 'unsupported'
      }
    },
  }
}
