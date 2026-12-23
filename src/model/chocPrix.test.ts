import { describe, expect, it } from 'bun:test'
import { simulerProgramme } from './moteur'
import type { MesureProgramme, PointAnnuel } from './types'

const CONSTANT = [1, 1, 1, 1, 1, 1, 1, 1, 1]

function points(ajout: Partial<MesureProgramme>): readonly PointAnnuel[] {
  const mesure: MesureProgramme = {
    id: 'test-prix',
    libelle: 'Taxe de test',
    categorie: 'recettes_conso_ecolo_fraude',
    montantAnneePleine: 10,
    profil: CONSTANT,
    statut: 'hypothese-modelisation',
    refs: [],
    ...ajout,
  }
  return simulerProgramme({ id: 'test', nom: 'Test', mesures: [mesure], leviers: {} }, '100').points
}

/** Écart de l’indice des prix dû à la seule répercussion (tout le reste identique). */
function ecartsPrix(ajout: Partial<MesureProgramme>): number[] {
  const avec = points(ajout)
  const sans = points({ ...ajout, transmissionPrixConso: 0 })
  return avec.slice(1).map((p, i) => p.indicePrixConso / sans[i + 1].indicePrixConso - 1)
}

describe('Choc de prix d’une taxe à la consommation : un effet de niveau, jamais cumulé', () => {
  it.each([10, -10])('montant constant %p : même écart de prix chaque année', (montant) => {
    const ecarts = ecartsPrix({ montantAnneePleine: montant })
    expect(ecarts).toHaveLength(9)
    expect(Math.sign(ecarts[0])).toBe(Math.sign(montant))
    for (const ecart of ecarts) expect(ecart).toBeCloseTo(ecarts[0], 10)
  })

  it('montée en charge : seule la variation s’ajoute, puis l’écart reste stable', () => {
    const [premier, ...suite] = ecartsPrix({ profil: [0.5, 1, 1, 1, 1, 1, 1, 1, 1] })
    // Double à la précision près de l’inflation de l’année, qui diffère entre 2027 et 2028.
    expect(suite[0] / premier).toBeCloseTo(2, 1)
    for (const ecart of suite) expect(ecart).toBeCloseTo(suite[0], 10)
  })

  it('l’indice énergie ne cumule pas non plus : effet distributif stable', () => {
    const energie = points({ taxeEnergie: true })
    const commune = points({ taxeEnergie: true, chocPrixEnergie: false })
    const ecart = (i: number) => energie[i].giniNiveauVie - commune[i].giniNiveauVie
    expect(ecart(1)).toBeGreaterThan(0)
    expect(ecart(9) / ecart(1)).toBeCloseTo(1, 1)
  })
})
