import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { calculerClassement } from '../../model/classement'
import { calculerComparaison } from '../../model/comparateur'
import { fmtNombre } from '../../lib/format'
import { PageClassement } from './PageClassement'

const rien = () => {}

describe('PageClassement : sous-notes hors repères', () => {
  const comparaison = calculerComparaison('median')
  const html = renderToStaticMarkup(
    <PageClassement
      comparaison={comparaison}
      domaine="economie"
      critere="global"
      horizon="2027-2035"
      onChangerHorizon={rien}
      modeEvaluation="fond"
      onChangerModeEvaluation={rien}
      onOuvrirFiche={rien}
      onNaviguer={rien}
    />,
  )

  it('affiche la valeur négative et sa mention', () => {
    const lisnard = calculerClassement(comparaison, 'global').lignes.find((l) => l.id === 'lisnard')!
    expect(lisnard.sousScores.deficit).toBeLessThan(0)
    expect(html).toContain(`${fmtNombre(lisnard.sousScores.deficit, 0)}/100`)
    expect(html).toContain('au-delà du repère 0</span>')
  })

  it('explique les repères et la limite sur les aides financées par la dette', () => {
    expect(html).toContain('Les notes 0 et 100 sont des repères, pas des limites')
    expect(html).toContain('même financée par la dette')
  })
})
