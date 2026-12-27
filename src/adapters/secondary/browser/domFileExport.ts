/** Adaptateur secondaire DOM pour déclencher le téléchargement de fichiers texte ou binaires. */
import type { FileExportPort } from '../../../application/ports/sharing'

function triggerDownload(nom: string, blob: Blob, differe: boolean): void {
  if (typeof document === 'undefined' || typeof URL === 'undefined') return
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = nom
  document.body.appendChild(a)
  a.click()
  a.remove()
  if (differe && typeof window !== 'undefined') {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  } else {
    URL.revokeObjectURL(url)
  }
}

export function createDomFileExport(): FileExportPort {
  return {
    downloadText: (nom, contenu, mime = 'text/csv;charset=utf-8') => {
      triggerDownload(nom, new Blob([contenu], { type: mime }), false)
    },
    downloadBlob: (nom, blob) => {
      triggerDownload(nom, blob, true)
    },
  }
}
