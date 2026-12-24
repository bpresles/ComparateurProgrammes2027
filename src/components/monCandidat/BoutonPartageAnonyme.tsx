import { Check, Copy, Download, Share2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import {
  construireUrlPartageSocial,
  formaterResumeAnonyme,
  formaterTextePartageSocial,
  genererPngCartePartage,
  obtenirUrlSitePartage,
  type PlateformePartageSocial,
} from '../../lib/cartePartage'
import type { ResultatMonCandidat } from '../../model/monCandidat'

interface Props {
  resultat: ResultatMonCandidat
}

const PLATEFORMES: readonly { id: PlateformePartageSocial; label: string }[] = [
  { id: 'x', label: 'X' },
  { id: 'bluesky', label: 'Bluesky' },
  { id: 'instagram', label: 'Instagram' },
  { id: 'tiktok', label: 'TikTok' },
]

const CHEMINS_LOGOS_RESEAUX: Readonly<Record<PlateformePartageSocial, string>> = {
  x: 'M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z',
  bluesky:
    'M5.202 2.857C7.954 4.922 10.913 9.11 12 11.358c1.087-2.247 4.046-6.436 6.798-8.501C20.783 1.366 24 .213 24 3.883c0 .732-.42 6.156-.667 7.037-.856 3.061-3.978 3.842-6.755 3.37 4.854.826 6.089 3.562 3.422 6.299-5.065 5.196-7.28-1.304-7.847-2.97-.104-.305-.152-.448-.153-.327 0-.121-.05.022-.153.327-.568 1.666-2.782 8.166-7.847 2.97-2.667-2.737-1.432-5.473 3.422-6.3-2.777.473-5.899-.308-6.755-3.369C.42 10.04 0 4.615 0 3.883c0-3.67 3.217-2.517 5.202-1.026',
  instagram:
    'M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z',
  tiktok:
    'M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z',
}

function IconeReseauSocial({ plateforme }: { plateforme: PlateformePartageSocial }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d={CHEMINS_LOGOS_RESEAUX[plateforme]} />
    </svg>
  )
}

export function BoutonPartageAnonyme({ resultat }: Props) {
  const [copie, setCopie] = useState(false)
  const [telechargement, setTelechargement] = useState(false)
  const [partageEnCours, setPartageEnCours] = useState<PlateformePartageSocial | null>(null)
  const [messagePartage, setMessagePartage] = useState('')
  const timerCopieRef = useRef<number | undefined>(undefined)
  const timerRevokeRef = useRef<number | undefined>(undefined)
  const timerMessageRef = useRef<number | undefined>(undefined)

  useEffect(() => {
    return () => {
      if (typeof window !== 'undefined') {
        window.clearTimeout(timerCopieRef.current)
        window.clearTimeout(timerRevokeRef.current)
        window.clearTimeout(timerMessageRef.current)
      }
    }
  }, [])

  const afficherMessageTemporaire = (msg: string) => {
    setMessagePartage(msg)
    if (typeof window !== 'undefined') {
      window.clearTimeout(timerMessageRef.current)
      timerMessageRef.current = window.setTimeout(() => setMessagePartage(''), 6000)
    }
  }

  const declencherTelechargementPng = (blob: Blob) => {
    if (typeof document === 'undefined' || typeof URL === 'undefined') return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'mon-candidat-2027-anonyme.png'
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    if (typeof window !== 'undefined') {
      window.clearTimeout(timerRevokeRef.current)
      timerRevokeRef.current = window.setTimeout(() => URL.revokeObjectURL(url), 1000)
    }
  }

  const tenterCopieImage = async (blob: Blob): Promise<boolean> => {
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
  }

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
      declencherTelechargementPng(blob)
    } finally {
      setTelechargement(false)
    }
  }

  const partagerSurReseau = async (plateforme: PlateformePartageSocial) => {
    if (typeof window === 'undefined') return
    setPartageEnCours(plateforme)
    try {
      const blob = await genererPngCartePartage(resultat)
      if (!blob) return

      const fichier = new File([blob], 'mon-candidat-2027-anonyme.png', { type: 'image/png' })
      const texte = formaterTextePartageSocial(resultat)
      const url = obtenirUrlSitePartage()
      const titre = 'Qui veut être mon président ? — 2027'
      const peutPartagerFichiers =
        typeof navigator !== 'undefined' &&
        typeof navigator.share === 'function' &&
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [fichier] })

      const nomPlateforme =
        PLATEFORMES.find((item) => item.id === plateforme)?.label ?? plateforme

      if (plateforme === 'instagram' || plateforme === 'tiktok') {
        if (peutPartagerFichiers) {
          try {
            await navigator.share({ files: [fichier], title: titre, text: `${texte}\n${url}` })
            return
          } catch (err) {
            if (err instanceof Error && err.name === 'AbortError') return
          }
        }
        await tenterCopieImage(blob)
        declencherTelechargementPng(blob)
        window.open(
          construireUrlPartageSocial(plateforme, resultat),
          '_blank',
          'noopener,noreferrer',
        )
        afficherMessageTemporaire(`Image PNG téléchargée — importez-la sur ${nomPlateforme}.`)
        return
      }

      const estTactile = window.matchMedia?.('(pointer: coarse)').matches ?? false
      if (estTactile && peutPartagerFichiers) {
        try {
          await navigator.share({ files: [fichier], title: titre, text: `${texte}\n${url}` })
          return
        } catch (err) {
          if (err instanceof Error && err.name === 'AbortError') return
        }
      }

      const imageCopiee = await tenterCopieImage(blob)
      if (!imageCopiee) {
        declencherTelechargementPng(blob)
      }
      window.open(
        construireUrlPartageSocial(plateforme, resultat),
        '_blank',
        'noopener,noreferrer',
      )
      afficherMessageTemporaire(
        imageCopiee
          ? `Image PNG copiée — collez-la (Ctrl+V / ⌘V) dans votre post ${nomPlateforme}.`
          : `Image PNG téléchargée — joignez-la à votre post ${nomPlateforme}.`,
      )
    } finally {
      setPartageEnCours(null)
    }
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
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
            <span>Télécharger le résultat</span>
          </button>

          <span className="text-[11px] text-ink-soft">
            sans aucune donnée fiscale ou personnelle
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-ink-soft">
            <Share2 aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Partager le résultat :</span>
          </span>
          {PLATEFORMES.map((p) => (
            <button
              key={p.id}
              type="button"
              disabled={partageEnCours !== null}
              aria-label={`Partager le résultat sur ${p.label}`}
              onClick={() => partagerSurReseau(p.id)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-brand/60 hover:bg-brand-soft/60 disabled:opacity-50"
            >
              <IconeReseauSocial plateforme={p.id} />
              <span>{p.label}</span>
            </button>
          ))}
        </div>
      </div>

      {messagePartage && (
        <p aria-live="polite" className="text-[11px] font-medium text-brand">
          {messagePartage}
        </p>
      )}
    </div>
  )
}
