import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { TAX_SCHEDULES } from '../../../../secondary/static/data/taxBrackets'
import { createWebTestContainer } from '../../../../../composition/testHelper'
import * as modele from '../../../../../domain/macroeconomics/taxBrackets'
import { TaxBracketTable } from './TaxBracketTable'

afterEach(() => mock.restore())

describe('TaxBracketTable', () => {
  const { wrap } = createWebTestContainer()

  it('n’affiche rien et ne calcule rien pour un candidat sans barème publié', () => {
    const tranches = spyOn(modele, 'scheduleBrackets')
    expect(renderToStaticMarkup(wrap(<TaxBracketTable candidateId="lepen" headingLevel="h3" />))).toBe('')
    expect(tranches).toHaveBeenCalledTimes(0)
  })

  it('affiche les deux barèmes avec leur origine propre et rappelle l’ancien', () => {
    const tranches = spyOn(modele, 'scheduleBrackets').mockReturnValue([
      { from: 0, to: 7200, rate: 6.5 },
      { from: 7200, to: null, rate: 70 },
    ])
    const html = renderToStaticMarkup(wrap(<TaxBracketTable candidateId="melenchon" headingLevel="h4" />))
    const bareme = TAX_SCHEDULES.melenchon!
    expect(tranches.mock.calls).toEqual([[bareme.incomeTax], [bareme.csg]])
    expect(html).toContain('<h4')
    expect(html).toContain(bareme.notice)
    expect(html).toContain(bareme.incomeTax.origin)
    expect(html).toContain(bareme.csg.origin)
    expect(html).toContain(bareme.previous)
    expect(html).toMatch(/De 0 € à 7\s200 €/u)
    expect(html).toMatch(/Au-delà de 7\s200 €/u)
    expect(html).toContain('6,5 %')
    expect(html).toContain('web.archive.org')
    expect(html).toContain('assemblee-nationale.fr')
  })
})
