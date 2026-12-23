import { describe, expect, it } from 'bun:test'
import { CATEGORIES_PROGRAMMES } from '../data/programmesThematiques'
import { calculerClassement, CRITERES_CLASSEMENT, HORIZONS_CLASSEMENT } from './classement'
import {
  calculerClassementDomaine,
  calculerClassementGlobalDomaines,
} from './classementDomaines'
import { calculerComparaison } from './comparateur'
import { calculerEvaluationCategorie } from './evaluationProgrammes'

describe('Classement des programmes économiques', () => {
  it('classe les 7 candidats (rangs 1 à 7) et positionne la référence Sans réforme sans rang', () => {
    const cmp = calculerComparaison('median')
    for (const critere of CRITERES_CLASSEMENT) {
      const res = calculerClassement(cmp, critere.id, '2027-2035')
      expect(res.lignes).toHaveLength(8)

      const candidats = res.lignes.filter((l) => !l.estReference)
      const refs = res.lignes.filter((l) => l.estReference)
      expect(candidats).toHaveLength(7)
      expect(refs).toHaveLength(1)
      expect(refs[0].rang).toBeNull()
      expect(refs[0].id).toBe('baseline')

      // Rangs candidats compris entre 1 et 7 et non décroissants
      for (let i = 0; i < candidats.length; i++) {
        expect(candidats[i].rang).toBeGreaterThanOrEqual(1)
        expect(candidats[i].rang).toBeLessThanOrEqual(7)
        if (i > 0) {
          expect(candidats[i].rang!).toBeGreaterThanOrEqual(candidats[i - 1].rang!)
        }
      }
    }
  })

  it('respecte le sens de tri exact de chaque critère (plus haut pour global/croissance/pouvoir d’achat, plus bas pour chômage/déficit/dette/Gini/pauvreté)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = calculerComparaison(sc)
      for (const horizon of HORIZONS_CLASSEMENT) {
        for (const crit of CRITERES_CLASSEMENT) {
          const res = calculerClassement(cmp, crit.id, horizon.id)
          for (let i = 1; i < res.lignes.length; i++) {
            const prec = res.lignes[i - 1].valeurPrincipale
            const cour = res.lignes[i].valeurPrincipale
            if (crit.plusHautEstMieux) {
              expect(prec).toBeGreaterThanOrEqual(cour - 1e-6)
            } else {
              expect(prec).toBeLessThanOrEqual(cour + 1e-6)
            }
          }
        }
      }
    }
  })

  it('calcule un indice Global objectif (moyenne à parts égales des 7 sous-scores sur repères fixes, sans 0 ni 100 artificiel)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = calculerComparaison(sc)
      for (const horizon of HORIZONS_CLASSEMENT) {
        const res = calculerClassement(cmp, 'global', horizon.id)
        for (const ligne of res.lignes) {
          const {
            croissance,
            chomage,
            deficit,
            dette,
            gini,
            pauvrete,
            pouvoirAchat,
            global,
          } = ligne.sousScores
          for (const s of [
            croissance,
            chomage,
            deficit,
            dette,
            gini,
            pauvrete,
            pouvoirAchat,
            global,
          ]) {
            expect(s).toBeGreaterThanOrEqual(0)
            expect(s).toBeLessThanOrEqual(100)
          }
          expect(global).toBeCloseTo(
            (croissance + chomage + deficit + dette + gini + pauvrete + pouvoirAchat) / 7,
            8,
          )
          expect(ligne.valeurPrincipale).toBeCloseTo(global, 8)
          // Aucun programme ni la référence n'obtient artificiellement 100/100 ou 0/100
          expect(global).toBeGreaterThan(5)
          expect(global).toBeLessThan(95)
        }
      }
    }
  })

  it('calcule correctement les écarts à la trajectoire Sans réforme', () => {
    const cmp = calculerComparaison('100')
    const res = calculerClassement(cmp, 'dette', 2035)
    expect(res.reference.ecartBaseline).toBeCloseTo(0, 8)
    expect(res.reference.meilleurQueBaseline).toBeNull()

    for (const l of res.lignes) {
      if (l.estReference) continue
      expect(l.ecartBaseline).toBeCloseTo(l.metriques.dette - res.reference.metriques.dette, 8)
      if (l.metriques.dette < res.reference.metriques.dette - 1e-4) {
        expect(l.meilleurQueBaseline).toBe(true)
      }
    }
  })

  it('classe les 7 candidats par domaine thématique et sur la moyenne globale des 10 domaines (modes fond et forme)', () => {
    for (const sc of ['median', 'rupture', '100'] as const) {
      const cmp = calculerComparaison(sc)

      for (const mode of ['fond', 'forme'] as const) {
        for (const cat of CATEGORIES_PROGRAMMES) {
          const resDom = calculerClassementDomaine(cmp, cat.id, mode)
          expect(resDom.mode).toBe(mode)
          expect(resDom.lignes).toHaveLength(7)
          for (let i = 0; i < resDom.lignes.length; i++) {
            const l = resDom.lignes[i]
            expect(l.scoreExact).toBeGreaterThan(0)
            expect(l.scoreExact).toBeLessThan(100)
            expect(l.scoreFondExact).toBeGreaterThan(0)
            expect(l.scoreFormeExact).toBeGreaterThan(0)
            expect(l.rang).toBeGreaterThanOrEqual(1)
            expect(l.rang).toBeLessThanOrEqual(7)
            if (i > 0) {
              expect(resDom.lignes[i - 1].scoreExact).toBeGreaterThanOrEqual(l.scoreExact - 1e-6)
            }
          }
        }

        const resGlob = calculerClassementGlobalDomaines(cmp, mode)
        expect(resGlob.mode).toBe(mode)
        expect(resGlob.lignes).toHaveLength(7)
        for (let i = 0; i < resGlob.lignes.length; i++) {
          const l = resGlob.lignes[i]
          const moyenneAttendue =
            CATEGORIES_PROGRAMMES.reduce(
              (s, c) =>
                s +
                (mode === 'fond'
                  ? l.parCategorie[c.id].evaluationFond.sommeExacte
                  : l.parCategorie[c.id].evaluationFormelle.sommeExacte),
              0,
            ) / CATEGORIES_PROGRAMMES.length
          expect(l.scoreExact).toBeCloseTo(moyenneAttendue, 8)
          expect(l.scoreExact).toBeGreaterThan(0)
          expect(l.scoreExact).toBeLessThan(100)
          if (i > 0) {
            expect(resGlob.lignes[i - 1].scoreExact).toBeGreaterThanOrEqual(l.scoreExact - 1e-6)
          }
        }
      }
    }
  })

  it('intègre Gini, pauvreté et pouvoir d’achat au global et au détail Économie', () => {
    const cmp = calculerComparaison('median')
    for (const critere of ['gini', 'pauvrete', 'pouvoirAchat'] as const) {
      const res = calculerClassement(cmp, critere, '2027-2035')
      expect(res.lignes).toHaveLength(8)
      expect(Number.isFinite(res.reference.metriques[critere])).toBe(true)
      expect(res.metaCritere.plusHautEstMieux).toBe(critere === 'pouvoirAchat')
    }

    const evaluation = calculerEvaluationCategorie('economie', 'melenchon', cmp)
    const dimension = evaluation.evaluationFond.dimensions.find((d) => d.dimensionId === 'eco-d1')!
    const details = dimension.detailMacro ?? []
    expect(details.map((d) => d.id)).toEqual([
      'eco-f-m1',
      'eco-f-m2',
      'eco-f-m3',
      'eco-f-m4',
      'eco-f-m5',
      'eco-f-m6',
      'eco-f-m7',
    ])
    expect(details.reduce((s, d) => s + d.score, 0)).toBeCloseTo(dimension.score, 8)
    expect(details.reduce((s, d) => s + d.max, 0)).toBeCloseTo(dimension.max, 8)
    expect(details.slice(-2).map((d) => d.libelle).join(' ')).toContain('Gini')
    expect(details.slice(-2).map((d) => d.libelle).join(' ')).toContain('Pauvreté')
  })

  it('note le pouvoir d’achat simulé dans eco-d3 (10 points) et plus dans eco-d1, poids inchangés', () => {
    const cmp = calculerComparaison('median')
    const dims = (comparaison: typeof cmp) =>
      calculerEvaluationCategorie('economie', 'melenchon', comparaison).evaluationFond.dimensions
    const [d1, , d3] = dims(cmp)

    expect(dims(cmp).map((d) => d.max)).toEqual([35, 25, 20, 20])
    expect((d1.detailMacro ?? []).some((c) => c.libelle.includes('Pouvoir d’achat'))).toBe(false)
    expect(d3.detailMacro).toHaveLength(1)
    expect(d3.detailMacro![0].max).toBe(10)
    expect(d3.detailMacro![0].libelle).toContain('Pouvoir d’achat')
    expect(d3.impactsAppliques.length).toBeGreaterThan(0)

    // Monotonie : seul l’indice final de pouvoir d’achat du candidat est relevé.
    const points = cmp.candidats.find((c) => c.id === 'melenchon')!.points
    const dernier = points[points.length - 1]
    const avec = (indice: number) =>
      dims({
        ...cmp,
        candidats: cmp.candidats.map((c) =>
          c.id === 'melenchon'
            ? { ...c, points: [...points.slice(0, -1), { ...dernier, pouvoirAchatMedian: indice }] }
            : c,
        ),
      })[2].score
    expect(avec(105)).toBeGreaterThan(avec(95))
    expect(avec(105) - avec(95)).toBeCloseTo(5, 8)
  })
})
