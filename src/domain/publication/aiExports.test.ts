import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { PROGRAM_CATEGORIES } from '../../adapters/secondary/static/data/thematicPrograms'
import { createTestModules } from '../../composition/testHelper'
import { SLUG_BY_CANDIDATE, SLUG_BY_CATEGORY } from '../navigation/routes'
import { DEFAULT_SITE_URL, LICENSE_URL, PARENT_SITE_URL } from './siteConstants'
import type { ComparisonsByScenario } from './aiExports'

const _t = createTestModules()
const { computeComparison } = _t
const {
  buildJsonData,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildMarkdownPages,
} = _t.aiExports

describe('Exports IA & Open Data (aiExports)', () => {
  const comparaisons: ComparisonsByScenario = {
    median: computeComparison('median'),
    rupture: computeComparison('rupture'),
    '100': computeComparison('100'),
  }

  it('génère un llms.txt complet sans NaN/undefined ni balises HTML', () => {
    const txt = buildLlmsTxt(comparaisons.median, DEFAULT_SITE_URL)
    expect(txt).not.toMatch(/\bNaN\b/)
    expect(txt).not.toMatch(/\bundefined\b/)
    expect(txt).not.toMatch(/<(svg|div|span|script)\b/i)

    for (const c of CANDIDATES) {
      expect(txt).toContain(c.id)
      expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/candidats/${SLUG_BY_CANDIDATE[c.id]}.md`)
    }
    for (const cat of PROGRAM_CATEGORIES) {
      expect(txt).toContain(cat.id)
      expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/programmes/${SLUG_BY_CATEGORY[cat.id]}.md`)
    }
    expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/classement.md`)
    expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/comparateur.md`)
    expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/methode.md`)
    expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/sources.md`)
    expect(txt).toContain(`${DEFAULT_SITE_URL}/llms/qui-veut-etre-mon-president.md`)
  })

  it('génère un llms-full.txt couvrant les 3 scénarios, la matrice 18×7, la limite Polony et le chiffrage', () => {
    const full = buildLlmsFullTxt(comparaisons, DEFAULT_SITE_URL)
    expect(full.length).toBeGreaterThan(20_000)
    expect(full).not.toMatch(/\bNaN\b/)
    expect(full).not.toMatch(/\bundefined\b/)
    expect(full).not.toMatch(/<(svg|div|span|script)\b/i)

    expect(full).toContain('Scénario : À traités et droit constants (`median`)')
    expect(full).toContain('Scénario : Chiffrage crédible (hors verrous juridiques) (`rupture`)')
    expect(full).toContain('Scénario : Chiffrage annoncé brut (100 %) (`100`)')
    expect(full).toContain('Natacha Polony')
    expect(full).toContain('périmètre documentaire partiel')
    expect(full).toContain('Sans réforme')
    expect(full).toContain(`${DEFAULT_SITE_URL}/data/comparateur-2027.json`)
    expect(full).toContain(`${DEFAULT_SITE_URL}/registre/{candidatId}/{domaineId}.json`)
  })

  it('génère les 30 miroirs Markdown (/llms/candidats/*.md, /llms/programmes/*.md, classement, comparateur, methode, sources, simulateur)', () => {
    const pages = buildMarkdownPages(comparaisons, DEFAULT_SITE_URL)
    const cles = Object.keys(pages)
    expect(cles.length).toBe(7 + 18 + 5)

    for (const c of CANDIDATES) {
      const cle = `candidats/${SLUG_BY_CANDIDATE[c.id]}.md`
      expect(pages[cle]).toBeDefined()
      expect(pages[cle]).toContain(c.name)
      expect(pages[cle]).toContain(`${DEFAULT_SITE_URL}/registre/${c.id}/`)
    }

    for (const cat of PROGRAM_CATEGORIES) {
      const cle = `programmes/${SLUG_BY_CATEGORY[cat.id]}.md`
      expect(pages[cle]).toBeDefined()
      expect(pages[cle]).toContain(cat.label)
      for (const axe of cat.axes) {
        expect(pages[cle]).toContain(axe.label)
      }
    }

    expect(pages['classement.md']).toContain(`${DEFAULT_SITE_URL}/classement/economie/pouvoir-achat`)
    expect(pages['classement.md']).not.toContain('/classement/economie/pouvoirAchat')
    expect(pages['comparateur.md']).toContain('Scénario : À traités et droit constants (`median`)')
    expect(pages['comparateur.md']).toContain(
      'Scénario : Chiffrage crédible (hors verrous juridiques) (`rupture`)',
    )
    expect(pages['comparateur.md']).toContain('Scénario : Chiffrage annoncé brut (100 %) (`100`)')
    expect(pages['methode.md']).toContain('H1 — Relance Mauroy')
    expect(pages['sources.md']).toContain('Registre complet des sources')
    expect(pages['qui-veut-etre-mon-president.md']).toContain('Pilier A')
    expect(pages['qui-veut-etre-mon-president.md']).toContain('Pilier B')
    expect(pages['qui-veut-etre-mon-president.md']).toContain('Pilier C')

    for (const [cle, md] of Object.entries(pages)) {
      expect(md, `NaN détecté dans ${cle}`).not.toMatch(/\bNaN\b/)
      expect(md, `undefined détecté dans ${cle}`).not.toMatch(/\bundefined\b/)
      expect(md, `Balise HTML détectée dans ${cle}`).not.toMatch(/<(svg|div|span|script)\b/i)
    }
  })

  it('génère un JSON auto-documenté valide avec les 7 candidats, 18 domaines et 3 scénarios', () => {
    const json = buildJsonData(comparaisons, DEFAULT_SITE_URL)
    const str = JSON.stringify(json)
    expect(str).not.toMatch(/\bNaN\b/)

    expect(json.schemaVersion).toBe('1.0.0')
    expect(json.siteUrl).toBe(DEFAULT_SITE_URL)
    expect(json.parentSiteUrl).toBe(PARENT_SITE_URL)
    expect(json.license).toBe(LICENSE_URL)
    expect(json.scenarios.length).toBe(3)
    expect(json.candidats.length).toBe(7)
    expect(json.domaines.length).toBe(18)
    expect(Object.keys(json.classementsParDomaine).length).toBe(18)
    expect(Object.keys(json.trajectoiresMacro).sort()).toEqual(['100', 'median', 'rupture'])
    for (const sc of ['median', 'rupture', '100'] as const) {
      expect(Object.keys(json.trajectoiresMacro[sc]).length).toBe(8)
      for (const s of Object.values(json.trajectoiresMacro[sc])) {
        expect(s.points.length).toBe(10)
      }
    }
  })
})
