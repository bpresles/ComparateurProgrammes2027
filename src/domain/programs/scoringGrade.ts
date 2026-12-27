/** Règles métier pures de mentions (barème du Baccalauréat) et repères de notation. */

export type GradeLevel =
  | 'felicitations'
  | 'tres-bien'
  | 'bien'
  | 'assez-bien'
  | 'passable'
  | 'insuffisant'
  | 'tres-insuffisant'

export interface DegreeGrade {
  level: GradeLevel
  label: string
  /** Libellé court, adapté à une légende sous un pictogramme. */
  short: string
  color: 'vert' | 'orange' | 'rouge'
}

/** Retourne la mention (barème du Baccalauréat) ou l'appréciation associée à une note sur 100. */
export function degreeGradeLabel(noteSur100: number): DegreeGrade {
  const sur20 = noteSur100 / 5
  if (sur20 >= 18) {
    return { level: 'felicitations', label: 'Très bien · Félicitations du jury', short: 'Félicitations', color: 'vert' }
  }
  if (sur20 >= 16) return { level: 'tres-bien', label: 'Mention Très bien', short: 'Très bien', color: 'vert' }
  if (sur20 >= 14) return { level: 'bien', label: 'Mention Bien', short: 'Bien', color: 'vert' }
  if (sur20 >= 12) return { level: 'assez-bien', label: 'Mention Assez bien', short: 'Assez bien', color: 'orange' }
  if (sur20 >= 10) return { level: 'passable', label: 'Passable', short: 'Passable', color: 'orange' }
  if (sur20 >= 5) return { level: 'insuffisant', label: 'Insuffisant', short: 'Insuffisant', color: 'rouge' }
  return { level: 'tres-insuffisant', label: 'Très insuffisant', short: 'Très insuffisant', color: 'rouge' }
}

export type ExamResult = 'admis' | 'admis-mention' | 'admis-felicitations' | 'recale'

const NIVEAUX_AVEC_MENTION: ReadonlySet<GradeLevel> = new Set(['assez-bien', 'bien', 'tres-bien'])

/**
 * « Admis » dès 10/20 ; « Admis avec mention » dès la mention « Assez bien » (12/20) ;
 * « Admis avec félicitations » dès 18/20 ; « Recalé » en dessous de 10/20.
 */
export function examResultLabel(noteSur100: number): ExamResult {
  const { level: niveau } = degreeGradeLabel(noteSur100)
  if (niveau === 'felicitations') return 'admis-felicitations'
  if (NIVEAUX_AVEC_MENTION.has(niveau)) return 'admis-mention'
  return niveau === 'passable' ? 'admis' : 'recale'
}

/** Libellé d’une note sortie de sa graduation (les repères 0 et 100 ne sont pas des bornes). */
export function outOfBoundsText(note: number, max = 100): string | null {
  if (note < 0) return 'au-delà du repère 0'
  return note > max ? 'au-delà du repère 100' : null
}
