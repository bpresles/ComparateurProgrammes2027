import { describe, expect, it } from 'bun:test'
import { POLONY_PROGRAM } from '../../adapters/secondary/static/data/candidates/polony'
import {
  POLONY_EDUCATION_MEASURES,
  POLONY_EDUCATION_FRAMEWORK,
} from '../../adapters/secondary/static/data/thematicPrograms/polony/education'
import { POLONY_PENSIONS_MEASURES } from '../../adapters/secondary/static/data/thematicPrograms/polony/pensions'
import { POLONY_HEALTH_MEASURES } from '../../adapters/secondary/static/data/thematicPrograms/polony/health'

describe('Intégration documentaire de Natacha Polony', () => {
  it('garde le programme partiel et les hypothèses de chiffrage explicites', () => {
    expect(POLONY_PROGRAM.summaryPoints.join(' ')).toContain('Simulation partielle non bouclée')

    const niches = POLONY_PROGRAM.measures.find((m) => m.id === 'polony-niches')!
    const patrimoine = POLONY_PROGRAM.measures.find((m) => m.id === 'polony-patrimoine')!
    expect(niches.fullYearAmount).toBe(30)
    expect(patrimoine.fullYearAmount).toBe(5)
    expect(niches.status).toBe('hypothese-modelisation')
    expect(patrimoine.status).toBe('hypothese-modelisation')
    expect(niches.note).toContain('hypothèse de modélisation')
    expect(patrimoine.note).toContain('hypothèses de modélisation')

    const internes = POLONY_PROGRAM.measures.find((m) => m.id === 'polony-internes')!
    expect(internes.fullYearAmount).toBeCloseTo(0.234, 12)
    expect(internes.note).toContain('39 000 internes')
    expect(internes.note).toContain('docteurs juniors')

    const rail = POLONY_PROGRAM.measures.find((m) => m.id === 'polony-rail')!
    const totalRail = rail.fullYearAmount * rail.profile.reduce((s, p) => s + p, 0)
    expect(totalRail).toBeCloseTo(2, 12)
    expect(rail.fullYearAmount).toBe(1)
    expect(rail.profile.slice(0, 2)).toEqual([1, 1])
  })

  it('aligne les justifications du référentiel Éducation et la dimension de financement des retraites', () => {
    const criteres = Object.fromEntries(
      POLONY_EDUCATION_FRAMEWORK.criteria.map((c) => [c.criterionId, c.justification]),
    )
    expect(criteres['edu-c2']).toContain('lecture syllabique')
    expect(criteres['edu-c3']).toContain('AESH')
    expect(criteres['edu-c5']).toContain('Filières professionnelles')
    expect(criteres['edu-c6']).toContain('bâti scolaire')

    const ret9 = POLONY_PENSIONS_MEASURES.find((m) => m.axisId === 'ret-9')!
    expect(ret9.substanceImpacts?.[0].dimensionId).toBe('ret-d1')
  })

  it('retient les cibles officielles sans les transformer en coûts acquis', () => {
    const san3 = POLONY_HEALTH_MEASURES.find((m) => m.axisId === 'san-3')!
    const san1 = POLONY_HEALTH_MEASURES.find((m) => m.axisId === 'san-1')!
    expect(san1.summary).toContain('500 maisons de santé')
    expect(san3.title).toContain('pratique avancée')
    expect(san3.summary).toContain('sous six mois')
    expect(san3.precisionLevel).toBe('mesure-concrete')
    expect(san3.costingLevel).toBe('chiffre-partiel')

    const edu11 = POLONY_EDUCATION_MEASURES.find((m) => m.axisId === 'edu-11')!
    expect(edu11.summary).toContain('voies technologiques du bac')
    expect(edu11.summary).toContain('15 ans')
  })
})
