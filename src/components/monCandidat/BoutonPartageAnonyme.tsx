import { Check, Copy, Download } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { formaterResumeAnonyme, genererPngCartePartage } from '../../lib/cartePartage'
import type { ResultatMonCandidat } from '../../model/monCandidat'

interface Props {
  resultat: ResultatMonCandidat
}

export function BoutonPartageAnonyme({ resultat }: Props) {
  const [copie, setCopie] = useState(false)
  const [telechargement, setTelechargement] = useState(false)
  const timerCopieRef = useRef<number | undefined>(undefined)
  const timerRevokeRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.clearTimeout(timerCopieRef.current)
        window.clearTimeout(timerRevokeRef.current)
      }
    }
  }, [])

  const copierTexte = async () => {
    if (typeof navigator === 'undefined' || !navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(formaterResumeAnonyme(resultat))
      setCopie(true)
      window.clearTimeout(timerCopieRef.current)
      timerCopieRef.current = window.setTimeout(() => setCopie(false), 2000)
    } catch {
      /* presse-papiers indisponible */
    }
  }

  const telechargerPng = async () => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') return
    setTelechargement(true)
    try {
      const blob = await genererPngCartePartage(resultat)
      if (!blob) return
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'mon-candidat-2027-anonyme.png'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.clearTimeout(timerRevokeRef.current)
      timerRevokeRef.current = window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    } finally {
      setTelechargement(false)
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={copierTexte}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand/60 hover:bg-brand-soft/60"
      >
        {copie ? (
          <>
            <Check aria-hidden="true" className="h-3.5 w-3.5 text-mention-vert" />
            <span>Résumé copié</span>
          </>
        ) : (
          <>
            <Copy aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Copier mon résumé</span>
          </>
        )}
      </button>

      <button
        type="button"
        onClick={telechargerPng}
        disabled={telechargement}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand/60 hover:bg-brand-soft/60 disabled:opacity-50"
      >
        <Download aria-hidden="true" className="h-3.5 w-3.5" />
        <span>Télécharger carte PNG</span>
      </button>

      <span className="text-[11px] text-ink-soft">
        sans aucune donnée fiscale ou personnelle
      </span>
    </div>
  )
}
