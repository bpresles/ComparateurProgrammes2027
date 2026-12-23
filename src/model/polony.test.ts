import { describe, expect, it } from 'bun:test'
import { PROGRAMME_POLONY } from '../data/candidats/polony'
import {
  MESURES_POLONY_EDUCATION,
  REFERENTIEL_POLONY_EDUCATION,
} from '../data/programmesThematiques/polony/education'
import { MESURES_POLONY_RETRAITE } from '../data/programmesThematiques/polony/retraite'
import { MESURES_POLONY_SANTE } from '../data/programmesThematiques/polony/sante'

describe('Intégration documentaire de Natacha Polony', () => {
  it('garde le programme partiel et les hypothèses de chiffrage explicites', () => {
    expect(PROGRAMME_POLONY.resumePoints.join(' ')).toContain('Simulation partielle non bouclée')

    const niches = PROGRAMME_POLONY.mesures.find((m) => m.id === 'polony-niches')!
    const patrimoine = PROGRAMME_POLONY.mesures.find((m) => m.id === 'polony-patrimoine')!
    expect(niches.montantAnneePleine).toBe(30)
    expect(patrimoine.montantAnneePleine).toBe(5)
    expect(niches.statut).toBe('hypothese-modelisation')
    expect(patrimoine.statut).toBe('hypothese-modelisation')
    expect(niches.note).toContain('hypothèse de modélisation')
    expect(patrimoine.note).toContain('hypothèses de modélisation')

    const internes = PROGRAMME_POLONY.mesures.find((m) => m.id === 'polony-internes')!
    expect(internes.montantAnneePleine).toBeCloseTo(0.234, 12)
    expect(internes.note).toContain('39 000 internes')
    expect(internes.note).toContain('docteurs juniors')

    const rail = PROGRAMME_POLONY.mesures.find((m) => m.id === 'polony-rail')!
    const totalRail = rail.montantAnneePleine * rail.profil.reduce((s, p) => s + p, 0)
    expect(totalRail).toBeCloseTo(2, 12)
    expect(rail.montantAnneePleine).toBe(1)
    expect(rail.profil.slice(0, 2)).toEqual([1, 1])
  })

  it('aligne les justifications du référentiel Éducation et la dimension de financement des retraites', () => {
    const criteres = Object.fromEntries(
      REFERENTIEL_POLONY_EDUCATION.criteres.map((c) => [c.critereId, c.justification]),
    )
    expect(criteres['edu-c2']).toContain('lecture syllabique')
    expect(criteres['edu-c3']).toContain('AESH')
    expect(criteres['edu-c5']).toContain('Filières professionnelles')
    expect(criteres['edu-c6']).toContain('bâti scolaire')

    const ret9 = MESURES_POLONY_RETRAITE.find((m) => m.axeId === 'ret-9')!
    expect(ret9.impactsFond?.[0].dimensionId).toBe('ret-d1')
  })

  it('retient les cibles officielles sans les transformer en coûts acquis', () => {
    const san3 = MESURES_POLONY_SANTE.find((m) => m.axeId === 'san-3')!
    const san1 = MESURES_POLONY_SANTE.find((m) => m.axeId === 'san-1')!
    expect(san1.resume).toContain('500 maisons de santé')
    expect(san3.titre).toContain('pratique avancée')
    expect(san3.resume).toContain('sous six mois')
    expect(san3.niveauPrecision).toBe('mesure-concrete')
    expect(san3.niveauChiffrage).toBe('chiffre-partiel')

    const edu11 = MESURES_POLONY_EDUCATION.find((m) => m.axeId === 'edu-11')!
    expect(edu11.resume).toContain('voies technologiques du bac')
    expect(edu11.resume).toContain('15 ans')
  })
})
