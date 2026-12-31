import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { PROGRAM_CATEGORIES, THEMATIC_PROGRAMS } from '../../adapters/secondary/static/data/thematicPrograms'
import type { SubstanceDimensionSubScore } from './types'
import { createTestModules } from '../../composition/testHelper'

const _t = createTestModules()
const { computeComparison } = _t
const { buildReportCard, estBasseParChiffresSimules: isLoweredBySimulatedNumbers } = _t.reportCard
const { computeGlobalDomainRanking } = _t.domainRanking

describe('Bulletin de notes par candidat', () => {
  const cmp = computeComparison('median')

  it('reprend la note globale et le rang du classement, avec un paragraphe d’appréciation', () => {
    const classement = computeGlobalDomainRanking(cmp, 'fond')
    for (const cand of CANDIDATES) {
      const b = buildReportCard(cmp, cand.id, 'fond')
      const ligne = classement.rows.find((l) => l.id === cand.id)!
      expect(b.scoreOutOf100).toBeCloseTo(ligne.exactScore, 9)
      expect(b.scoreOutOf20).toBeCloseTo(ligne.exactScore / 5, 9)
      expect(b.rank).toBe(ligne.rank)
      expect(b.reportCard.length).toBeGreaterThan(40)
    }
  })

  it('fournit les 10 domaines avec note sur 20, appréciation et listes bornées', () => {
    for (const mode of ['fond', 'forme'] as const) {
      const b = buildReportCard(cmp, 'melenchon', mode)
      expect(b.domains.map((d) => d.id)).toEqual(PROGRAM_CATEGORIES.map((c) => c.id))
      for (const d of b.domains) {
        expect(d.scoreOutOf20).toBeGreaterThanOrEqual(0)
        expect(d.scoreOutOf20).toBeLessThanOrEqual(20)
        expect(d.positives.length).toBeLessThanOrEqual(6)
        expect(d.negative.length).toBeLessThanOrEqual(6)
        expect(d.reportCard.length).toBeGreaterThan(0)
        expect(d.reportCard).not.toContain(`${d.label} —`)
      }
    }
  })

  it('moyenne des notes de domaine = note globale', () => {
    const b = buildReportCard(cmp, 'philippe', 'fond')
    const moyenne = b.domains.reduce((a, d) => a + d.scoreOutOf100, 0) / b.domains.length
    expect(moyenne).toBeCloseTo(b.scoreOutOf100, 9)
  })

  it('Mélenchon : l’exit tax atténue l’érosion d’assiette (point négatif) et apparaît en point positif', () => {
    const eco = buildReportCard(cmp, 'melenchon', 'fond').domains.find((d) => d.id === 'economie')!
    const isf = eco.negative.find((p) => p.title.startsWith('ISF climatique'))
    expect(isf?.detail).toContain('Atténué par')
    expect(isf?.detail).toContain('exit tax')
    expect(eco.positives.some((p) => p.title.includes('Exit tax'))).toBe(true)
  })

  it('« attenuePar » n’est renseigné que sur des impacts négatifs, avec un texte non vide', () => {
    let nb = 0
    for (const donnees of Object.values(THEMATIC_PROGRAMS)) {
      for (const mesures of Object.values(donnees.measuresByCandidate)) {
        for (const m of mesures) {
          for (const imp of m.substanceImpacts ?? []) {
            if (imp.mitigatedBy === undefined) continue
            nb += 1
            expect(imp.amplitude).toBeLessThan(0)
            expect(imp.mitigatedBy.trim().length).toBeGreaterThan(15)
          }
        }
      }
    }
    expect(nb).toBeGreaterThan(0)
  })

  it('n’affiche aucune référence d’axe dans les textes du bulletin', () => {
    const RE = /\b(?:ecol|eco|cul|def|dem|edu|emp|fin|ret|san)-\d{1,2}\b/
    for (const cand of CANDIDATES) {
      for (const mode of ['fond', 'forme'] as const) {
        const b = buildReportCard(cmp, cand.id, mode)
        expect(b.reportCard).not.toMatch(RE)
        for (const d of b.domains) {
          expect(d.reportCard).not.toMatch(RE)
          for (const pt of [...d.positives, ...d.negative]) {
            expect(pt.title).not.toMatch(RE)
            expect(pt.detail ?? '').not.toMatch(RE)
          }
        }
      }
    }
  })
})

describe('Ouverture d’un domaine très insuffisant', () => {
  const OUVERTURE_CHIFFRES_SIMULES_ATTENDUE =
    'Chapitre très insuffisant : la trajectoire simulée à partir des mesures proposées conduit à des résultats très éloignés du niveau attendu.'

  const dim = (score: number, max: number, simulee = false) =>
    ({ score, max, macroDetail: simulee ? [] : undefined }) as unknown as SubstanceDimensionSubScore

  it.each([
    ['aucune dimension simulée', [dim(5, 50), dim(5, 50)], false],
    ['mesures à 25/100 (limite) et simulation basse', [dim(-10, 50, true), dim(12.5, 50)], true],
    ['mesures sous 25/100', [dim(-10, 50, true), dim(12, 50)], false],
    ['domaine entièrement simulé', [dim(-10, 100, true)], true],
  ] as const)('%s : %#', (_, dimensions, attendu) => {
    expect(isLoweredBySimulatedNumbers(dimensions)).toBe(attendu)
  })

  it('attribue la note de finances publiques de D. Lisnard aux chiffres simulés', () => {
    const cmp = computeComparison('median')
    const domaine = buildReportCard(cmp, 'lisnard').domains.find((d) => d.id === 'finances_publiques')!
    expect(domaine.notice.level).toBe('tres-insuffisant')
    expect(domaine.reportCard).toStartWith(OUVERTURE_CHIFFRES_SIMULES_ATTENDUE)
    expect(domaine.reportCard).not.toContain('quasiment pas traité')
  })
})
