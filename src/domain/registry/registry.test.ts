import { describe, expect, it } from 'bun:test'
import type { ProgramCategoryData, PrecisionLevel } from '../programs/types'
import {
  UnknownAxisError,
  computeCoverage,
  candidateEntries,
  parseWireMeasuresByAxis,
  serializeWireRecordedMeasure,
} from './registry'

const entry = (axisId: string, precisionLevel: PrecisionLevel) => ({ axisId, precisionLevel })

describe('computeCoverage', () => {
  it.each([
    ['aucune fiche', [], {}, 0, 0, 0],
    ['fiche non précisée exclue même avec une mesure', [entry('a', 'non-precise')], { a: 2 }, 0, 0, 0],
    ['fiche documentée sans mesure', [entry('a', 'orientation')], {}, 1, 0, 0],
    ['compte nul', [entry('a', 'orientation')], { a: 0 }, 1, 0, 0],
    ['toutes adossées', [entry('a', 'mesure-concrete')], { a: 9 }, 1, 1, 100],
    [
      'arrondi à l’entier',
      [entry('a', 'orientation'), entry('b', 'chiffre-calendrier'), entry('c', 'orientation')],
      { a: 1, b: 40 },
      3,
      2,
      67,
    ],
  ])('%s', (_, entries, counts, documentedEntries, backedEntries, rate) => {
    expect(computeCoverage(entries, counts)).toEqual({ documentedEntries, backedEntries, rate })
  })
})

describe('candidateEntries', () => {
  it('réunit les fiches du seul candidat demandé, tous domaines confondus', () => {
    const domain = (axisId: string) =>
      ({ measuresByCandidate: { lepen: [{ axisId }], polony: [{ axisId: 'autre' }] } }) as unknown as ProgramCategoryData
    expect(candidateEntries({ x: domain('a'), y: domain('b') }, 'lepen').map((f) => f.axisId)).toEqual(['a', 'b'])
  })
})

describe('wire mappers', () => {
  it('convertit fidèlement entre le format JSON sur disque et le modèle anglais', () => {
    const wire = {
      'san-1': [
        {
          mesure: 'Mesure A',
          citation: 'Citation A',
          source: 'https://exemple.fr/a',
          date: '01/12/2026',
          emplacement: 'p.2',
          autresSources: ['https://exemple.fr/b'],
        },
      ],
    }
    const parsed = parseWireMeasuresByAxis(wire)
    expect(parsed).toEqual({
      'san-1': [
        {
          measure: 'Mesure A',
          quote: 'Citation A',
          source: 'https://exemple.fr/a',
          date: '01/12/2026',
          location: 'p.2',
          otherSources: ['https://exemple.fr/b'],
        },
      ],
    })
    expect(serializeWireRecordedMeasure(parsed['san-1']![0]!)).toEqual(wire['san-1']![0]!)
  })
})

describe('UnknownAxisError', () => {
  it('nomme l’erreur et précise le domaine', () => {
    const error = new UnknownAxisError('z', 'sante')
    expect([error.name, error.message]).toEqual(['UnknownAxisError', 'Axe inconnu dans le domaine sante : z'])
  })
})
