/** Façades de formatage de la couche présentation Web. */
export { formatBn, formatNumber, formatPct, formatPts } from '../../../../domain/shared/formatting'
export {
  outOfBoundsText,
  degreeGradeLabel,
  examResultLabel,
  type DegreeGrade,
  type GradeLevel,
  type ExamResult,
} from '../../../../domain/programs/scoringGrade'

/** Largeur (%) d’une barre de note : seul l’affichage est borné, jamais la note. */
export function scoreBarWidth(note: number): number {
  return Math.max(4, Math.min(100, note))
}
