/**
 * Catalogue léger et strictement typé pour le partage anonyme Open Graph (Edge / Serverless / Client).
 * Zéro import de données lourdes : synchronisé par test d’invariance avec les référentiels complets.
 */
import type { ProgramCategoryId } from '../programs/types.js'
import type { CandidateId, ExecutionScenario } from '../shared/types.js'

export type PodiumCandidateId = CandidateId
export type PodiumCategoryId = ProgramCategoryId
export type PodiumScenario = ExecutionScenario
export type PodiumHorizon = 2028 | 2032 | 2035

export interface PodiumCandidateMeta {
  readonly code: string
  readonly id: PodiumCandidateId
  readonly name: string
  readonly lastName: string
  readonly party: string
  readonly accentColor: string
  readonly partialScope: boolean
}

export interface PodiumCategoryMeta {
  readonly code: string
  readonly id: PodiumCategoryId
  readonly shortLabel: string
}

export const PODIUM_CANDIDATES_META: readonly PodiumCandidateMeta[] = [
  {
    code: 'gl',
    id: 'glucksmann',
    name: 'Raphaël Glucksmann',
    lastName: 'Glucksmann',
    party: 'Place Publique',
    accentColor: '#f472b6',
    partialScope: false,
  },
  {
    code: 'lp',
    id: 'lepen',
    name: 'Marine Le Pen',
    lastName: 'Le Pen',
    party: 'Rassemblement national',
    accentColor: '#2563eb',
    partialScope: false,
  },
  {
    code: 'li',
    id: 'lisnard',
    name: 'David Lisnard',
    lastName: 'Lisnard',
    party: 'Nouvelle Énergie',
    accentColor: '#a78bfa',
    partialScope: false,
  },
  {
    code: 'me',
    id: 'melenchon',
    name: 'Jean-Luc Mélenchon',
    lastName: 'Mélenchon',
    party: 'La France insoumise · Les Écologistes · Génération·s',
    accentColor: '#ff3b1f',
    partialScope: false,
  },
  {
    code: 'ph',
    id: 'philippe',
    name: 'Édouard Philippe',
    lastName: 'Philippe',
    party: 'Horizons',
    accentColor: '#facc15',
    partialScope: false,
  },
  {
    code: 'po',
    id: 'polony',
    name: 'Natacha Polony',
    lastName: 'Polony',
    party: 'Nous sommes la France',
    accentColor: '#2dd4bf',
    partialScope: true,
  },
  {
    code: 're',
    id: 'retailleau',
    name: 'Bruno Retailleau',
    lastName: 'Retailleau',
    party: 'Les Républicains',
    accentColor: '#3b82f6',
    partialScope: false,
  },
]

export const PODIUM_CATEGORIES_META: readonly PodiumCategoryMeta[] = [
  { code: 'ec', id: 'economie', shortLabel: 'Économie' },
  { code: 'em', id: 'emploi', shortLabel: 'Emploi' },
  { code: 'el', id: 'ecologie', shortLabel: 'Écologie' },
  { code: 'ed', id: 'education', shortLabel: 'Éducation' },
  { code: 'sa', id: 'sante', shortLabel: 'Santé' },
  { code: 'rt', id: 'retraite', shortLabel: 'Retraite' },
  { code: 'dm', id: 'democratie', shortLabel: 'Démocratie' },
  { code: 'fp', id: 'finances_publiques', shortLabel: 'Finances pub.' },
  { code: 'cu', id: 'culture', shortLabel: 'Culture' },
  { code: 'df', id: 'defense', shortLabel: 'Défense' },
  { code: 'se', id: 'securite', shortLabel: 'Sécurité' },
  { code: 'ju', id: 'justice', shortLabel: 'Justice' },
  { code: 'im', id: 'immigration', shortLabel: 'Immigration' },
  { code: 'fa', id: 'famille', shortLabel: 'Famille' },
  { code: 'so', id: 'societe', shortLabel: 'Société' },
  { code: 'lo', id: 'logement', shortLabel: 'Logement' },
  { code: 'te', id: 'territoires', shortLabel: 'Territoires' },
  { code: 'ae', id: 'affaires_etrangeres', shortLabel: 'Affaires étrangères' },
]

export const PODIUM_SCENARIO_LABELS: Readonly<Record<PodiumScenario, string>> = {
  median: 'À traités et droit constants',
  rupture: 'Chiffrage crédible (hors verrous juridiques)',
  '100': 'Chiffrage annoncé brut (100 %)',
}
