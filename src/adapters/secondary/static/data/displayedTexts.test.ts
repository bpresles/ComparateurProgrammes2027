import { describe, expect, it } from 'bun:test'
import { TAX_SCHEDULES } from './taxBrackets'
import { CANDIDATES } from './candidates'
import { PROPOSAL_DICTIONARY } from './proposalDictionary'
import { SAMPLE_PROFILES } from './referenceTaxation'
import { PROGRAM_CATEGORIES, THEMATIC_PROGRAMS } from './thematicPrograms'
import { SOURCES } from './sources'

/** Clés dont la valeur est un identifiant technique (jamais affiché tel quel). */
const CLES_TECHNIQUES = new Set([
  'id',
  'axisId',
  'axisIds',
  'measureId',
  'dimensionId',
  'refs',
  'primaryRefs',
  'institutionalFrameworks',
])

/** Références internes : identifiants d'axes (« eco-4 ») et noms de fichiers du code (« engine.ts »). */
const REFERENCE_INTERNE =
  /\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san)-\d{1,2}\b|\b[\w-]+\.(?:ts|tsx|json)\b/

function collectTexts(valeur: unknown, chemin: string, sortie: [string, string][]): void {
  if (typeof valeur === 'string') {
    // Un texte affiché contient au moins un espace ; les chaînes sans espace sont des identifiants.
    if (valeur.includes(' ')) sortie.push([chemin, valeur])
  } else if (Array.isArray(valeur)) {
    valeur.forEach((v, i) => collectTexts(v, `${chemin}[${i}]`, sortie))
  } else if (valeur && typeof valeur === 'object') {
    for (const [cle, v] of Object.entries(valeur)) {
      if (!CLES_TECHNIQUES.has(cle)) collectTexts(v, `${chemin}.${cle}`, sortie)
    }
  }
}

describe('Textes affichés sur le front', () => {
  it('ne contiennent aucune référence visible à des identifiants ou fichiers internes', () => {
    const textes: [string, string][] = []
    collectTexts(THEMATIC_PROGRAMS, 'thematicPrograms', textes)
    collectTexts(PROGRAM_CATEGORIES, 'programCategories', textes)
    collectTexts(SOURCES, 'sources', textes)
    collectTexts(CANDIDATES, 'candidates', textes)
    collectTexts(TAX_SCHEDULES, 'taxSchedules', textes)
    collectTexts(
      Object.values(PROPOSAL_DICTIONARY.byDomain)
        .flatMap((parCand) => Object.values(parCand).flat())
        .flatMap((e) => [e.statement, e.explanation]),
      'proposalDictionary',
      textes,
    )
    collectTexts(SAMPLE_PROFILES, 'sampleProfiles', textes)
    expect(textes.length).toBeGreaterThan(1000)
    const fautifs = textes.filter(([, t]) => REFERENCE_INTERNE.test(t)).map(([c, t]) => `${c} : ${t}`)
    expect(fautifs).toEqual([])
  })
})
