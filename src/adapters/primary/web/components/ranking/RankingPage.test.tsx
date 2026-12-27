import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { createWebTestContainer, createTestModules } from '../../../../../composition/testHelper'
import { formatNumber } from '../../formatting/format'
import { RankingPage } from './RankingPage'

const rien = () => {}

describe('PageClassement : sous-notes hors repères', () => {
  const { wrap } = createWebTestContainer()
  const { computeComparison: computeComparison, ranking: classement } = createTestModules()
  const comparaison = computeComparison('median')
  const html = renderToStaticMarkup(
    wrap(
      <RankingPage
        comparison={comparaison}
        domain="economie"
        criterion="global"
        horizon="2027-2035"
        onChangeHorizon={rien}
        evaluationMode="fond"
        onChangeEvaluationMode={rien}
        onOpenProfile={rien}
        onNavigate={rien}
      />,
    ),
  )

  it('affiche la valeur négative et sa mention', () => {
    const lisnard = classement.computeRanking(comparaison, 'global').rows.find((l) => l.id === 'lisnard')!
    expect(lisnard.subScores.deficit).toBeLessThan(0)
    expect(html).toContain(`${formatNumber(lisnard.subScores.deficit, 0)}/100`)
    expect(html).toContain('au-delà du repère 0</span>')
  })

  it('explique les repères et la limite sur les aides financées par la dette', () => {
    expect(html).toContain('Les notes 0 et 100 sont des repères, pas des limites')
    expect(html).toContain('même financée par la dette')
  })
})
