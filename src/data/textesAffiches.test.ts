import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'bun:test'
import { BAREMES } from './baremes'
import { CANDIDATS } from './candidats'
import { DICTIONNAIRE_PROPOSITIONS } from './dictionnairePropositions'
import { PROFILS_TYPES } from './fiscaliteReference'
import { CATEGORIES_PROGRAMMES, PROGRAMMES_THEMATIQUES } from './programmesThematiques'
import { SOURCES } from './sources'

/** Clés dont la valeur est un identifiant technique (jamais affiché tel quel). */
const CLES_TECHNIQUES = new Set([
  'id',
  'axeId',
  'axeIds',
  'mesureId',
  'dimensionId',
  'refs',
  'refsPrincipales',
  'referentielsInstitutionnels',
])

/** Références internes : identifiants d'axes (« eco-4 ») et noms de fichiers du code (« moteur.ts »). */
const REFERENCE_INTERNE =
  /\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san)-\d{1,2}\b|\b[\w-]+\.(?:ts|tsx|json)\b/

function collecterTextes(valeur: unknown, chemin: string, sortie: [string, string][]): void {
  if (typeof valeur === 'string') {
    // Un texte affiché contient au moins un espace ; les chaînes sans espace sont des identifiants.
    if (valeur.includes(' ')) sortie.push([chemin, valeur])
  } else if (Array.isArray(valeur)) {
    valeur.forEach((v, i) => collecterTextes(v, `${chemin}[${i}]`, sortie))
  } else if (valeur && typeof valeur === 'object') {
    for (const [cle, v] of Object.entries(valeur)) {
      if (!CLES_TECHNIQUES.has(cle)) collecterTextes(v, `${chemin}.${cle}`, sortie)
    }
  }
}

describe('Textes affichés sur le front', () => {
  it('ne contiennent aucune référence visible à des identifiants ou fichiers internes', () => {
    const textes: [string, string][] = []
    collecterTextes(PROGRAMMES_THEMATIQUES, 'programmes', textes)
    collecterTextes(CATEGORIES_PROGRAMMES, 'categories', textes)
    collecterTextes(SOURCES, 'sources', textes)
    collecterTextes(CANDIDATS, 'candidats', textes)
    collecterTextes(BAREMES, 'baremes', textes)
    collecterTextes(
      Object.values(DICTIONNAIRE_PROPOSITIONS.parDomaine)
        .flatMap((parCand) => Object.values(parCand).flat())
        .flatMap((e) => [e.affirmation, e.explication]),
      'dictionnairePropositions',
      textes,
    )
    collecterTextes(PROFILS_TYPES, 'profilsTypes', textes)
    expect(textes.length).toBeGreaterThan(1000)
    const fautifs = textes.filter(([, t]) => REFERENCE_INTERNE.test(t)).map(([c, t]) => `${c} : ${t}`)
    expect(fautifs).toEqual([])
  })

  it('aligne la page Méthode et le README sur le socle baseline sans anciens chiffres obsolètes', () => {
    const methode = readFileSync(
      resolve(import.meta.dir, '../components/methodologie/PageMethode.tsx'),
      'utf8',
    )
    const readme = readFileSync(resolve(import.meta.dir, '../../README.md'), 'utf8')
    // PageMethode dérive dynamiquement ses jalons chiffrés du socle et de la trajectoire tendancielle
    expect(methode).toContain("from '../../data/baseline'")
    expect(methode).toContain("from '../../model/moteur'")

    const chiffresObsoletes =
      /119[,.]8|133[,.]3|139[,.]7|140[,.]3|5[,.]7\s*%\s*dès\s*2028|0[,.]4\s*%\s*en\s*2027|0[,.]45\s*%|0[,.]7\s*%\s*en\s*2028|0[,.]75\s*%|dépenses\s*57[,.]6/i
    expect(chiffresObsoletes.test(methode)).toBe(false)
    expect(chiffresObsoletes.test(readme)).toBe(false)
  })
})
