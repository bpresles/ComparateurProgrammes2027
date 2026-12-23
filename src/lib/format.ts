const NBSP = '\u00A0'

const cache = new Map<string, Intl.NumberFormat>()

function nf(decimales: number, signe: boolean): Intl.NumberFormat {
  const cle = `${decimales}|${signe}`
  let f = cache.get(cle)
  if (!f) {
    f = new Intl.NumberFormat('fr-FR', {
      minimumFractionDigits: decimales,
      maximumFractionDigits: decimales,
      signDisplay: signe ? 'exceptZero' : 'auto',
    })
    cache.set(cle, f)
  }
  return f
}

/** Évite l'affichage « -0,0 » après arrondi. */
const net = (v: number, d: number) => (Math.abs(v) < 0.5 * Math.pow(10, -d) ? 0 : v)

export function fmtNombre(v: number, decimales = 1, signe = false): string {
  return nf(decimales, signe).format(net(v, decimales))
}

export function fmtPct(v: number, decimales = 1, signe = false): string {
  return `${fmtNombre(v, decimales, signe)}${NBSP}%`
}

export function fmtPts(v: number, decimales = 1, signe = true): string {
  const abs = Math.abs(net(v, decimales))
  const mot = abs >= 2 ? 'pts' : 'pt'
  return `${fmtNombre(v, decimales, signe)}${NBSP}${mot}`
}

export function fmtMd(
  v: number,
  opts: { decimales?: number; signe?: boolean; unite?: boolean } = {},
): string {
  const { decimales = 1, signe = false, unite = true } = opts
  const s = fmtNombre(v, decimales, signe)
  return unite ? `${s}${NBSP}Md€` : s
}

export type NiveauMention =
  | 'felicitations'
  | 'tres-bien'
  | 'bien'
  | 'assez-bien'
  | 'passable'
  | 'insuffisant'
  | 'tres-insuffisant'

export interface MentionBac {
  niveau: NiveauMention
  label: string
  /** Libellé court, adapté à une légende sous un pictogramme. */
  court: string
  couleur: 'vert' | 'orange' | 'rouge'
}

/** Retourne la mention (barème du Baccalauréat) ou l'appréciation associée à une note sur 100. */
export function mentionBaccalaureat(noteSur100: number): MentionBac {
  const sur20 = noteSur100 / 5
  if (sur20 >= 18)
    return { niveau: 'felicitations', label: 'Très bien · Félicitations du jury', court: 'Félicitations', couleur: 'vert' }
  if (sur20 >= 16) return { niveau: 'tres-bien', label: 'Mention Très bien', court: 'Très bien', couleur: 'vert' }
  if (sur20 >= 14) return { niveau: 'bien', label: 'Mention Bien', court: 'Bien', couleur: 'vert' }
  if (sur20 >= 12) return { niveau: 'assez-bien', label: 'Mention Assez bien', court: 'Assez bien', couleur: 'orange' }
  if (sur20 >= 10) return { niveau: 'passable', label: 'Passable', court: 'Passable', couleur: 'orange' }
  if (sur20 >= 5) return { niveau: 'insuffisant', label: 'Insuffisant', court: 'Insuffisant', couleur: 'rouge' }
  return { niveau: 'tres-insuffisant', label: 'Très insuffisant', court: 'Très insuffisant', couleur: 'rouge' }
}

export type ResultatExamen = 'admis' | 'admis-mention' | 'admis-felicitations' | 'recale'

const NIVEAUX_AVEC_MENTION: ReadonlySet<NiveauMention> = new Set(['assez-bien', 'bien', 'tres-bien'])

/**
 * « Admis » dès 10/20 ; « Admis avec mention » dès la mention « Assez bien » (12/20) ;
 * « Admis avec félicitations » dès 18/20 ; « Recalé » en dessous de 10/20.
 */
export function resultatExamen(noteSur100: number): ResultatExamen {
  const { niveau } = mentionBaccalaureat(noteSur100)
  if (niveau === 'felicitations') return 'admis-felicitations'
  if (NIVEAUX_AVEC_MENTION.has(niveau)) return 'admis-mention'
  return niveau === 'passable' ? 'admis' : 'recale'
}

/** Libellé d’une note sortie de sa graduation (les repères 0 et 100 ne sont pas des bornes). */
export function libelleHorsRepere(note: number, max = 100): string | null {
  if (note < 0) return 'au-delà du repère 0'
  return note > max ? 'au-delà du repère 100' : null
}

/** Largeur (%) d’une barre de note : seul l’affichage est borné, jamais la note. */
export function largeurBarreNote(note: number): number {
  return Math.max(4, Math.min(100, note))
}
