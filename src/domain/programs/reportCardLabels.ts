/**
 * Constantes et libellés éditoriaux partagés entre la vue imprimée (`PrintableReportCard`)
 * et le générateur PDF vectoriel (`reportCardPdf`), pour un rendu strictement identique.
 */
import type { CandidateId } from '../shared/types'

export const CONCOURS_SESSION = 'SESSION 2027'
export const CONCOURS_TITLE = 'CONCOURS DES PRÉSIDENTIELLES 2027'
export const CONCOURS_FILIERE_FOND = 'ÉPREUVE · IMPACT SUR LE FOND'
export const CONCOURS_FILIERE_FORME = 'ÉPREUVE · QUALITÉ FORMELLE ET CRÉDIBILITÉ'
export const CONCOURS_METHOD_FORME =
  'Complétude, rigueur du chiffrage et faisabilité · évalués à droit et traités constants'
export const REPORT_CARD_VISA =
  'Visa du jury — Épreuve nationale de Balivernologie · Barème méthodologique, ne constitue pas une recommandation de vote.'

export function concoursMethodFond(themesCount: number): string {
  return `Effets substantiels sur ${themesCount} thèmes · chiffrage crédible hors verrous juridiques`
}

export function isFeminineCandidate(candidateId: CandidateId): boolean {
  return candidateId === 'lepen' || candidateId === 'polony'
}

export function candidateRoleLabel(candidateId: CandidateId): 'Candidate' | 'Candidat' {
  return isFeminineCandidate(candidateId) ? 'Candidate' : 'Candidat'
}

export function formatRankOrdinal(rank: number, candidateId: CandidateId): string {
  if (rank === 1) return isFeminineCandidate(candidateId) ? '1re' : '1er'
  return `${rank}e`
}
