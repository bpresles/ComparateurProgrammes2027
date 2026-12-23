import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { BAREMES } from '../../data/baremes'
import * as modele from '../../model/bareme'
import { BaremeImpot } from './BaremeImpot'

afterEach(() => mock.restore())

describe('BaremeImpot', () => {
  it('n’affiche rien et ne calcule rien pour un candidat sans barème publié', () => {
    const tranches = spyOn(modele, 'tranchesBareme')
    expect(renderToStaticMarkup(<BaremeImpot candidatId="lepen" niveauTitre="h3" />)).toBe('')
    expect(tranches).toHaveBeenCalledTimes(0)
  })

  it('affiche les deux barèmes avec leur origine propre et rappelle l’ancien', () => {
    const tranches = spyOn(modele, 'tranchesBareme').mockReturnValue([
      { de: 0, a: 7200, taux: 6.5 },
      { de: 7200, a: null, taux: 70 },
    ])
    const html = renderToStaticMarkup(<BaremeImpot candidatId="melenchon" niveauTitre="h4" />)
    const bareme = BAREMES.melenchon!
    expect(tranches.mock.calls).toEqual([[bareme.impotRevenu], [bareme.csg]])
    expect(html).toContain('<h4')
    expect(html).toContain(bareme.mention)
    expect(html).toContain(bareme.impotRevenu.origine)
    expect(html).toContain(bareme.csg.origine)
    expect(html).toContain(bareme.ancien)
    expect(html).toMatch(/De 0 € à 7\s200 €/u)
    expect(html).toMatch(/Au-delà de 7\s200 €/u)
    expect(html).toContain('6,5 %')
    expect(html).toContain('web.archive.org')
    expect(html).toContain('assemblee-nationale.fr')
  })
})
