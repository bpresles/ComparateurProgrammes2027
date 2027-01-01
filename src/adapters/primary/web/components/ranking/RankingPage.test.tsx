import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { createWebTestContainer, createTestModules } from '../../../../../composition/testHelper'
import { formatNumber } from '../../formatting/format'
import { RankingPage } from './RankingPage'

const rien = () => {}

describe('PageClassement : sous-notes hors repères', () => {
  const { wrap } = createWebTestContainer()
  const { computeComparison, ranking } = createTestModules()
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
    const lisnard = ranking.computeRanking(comparaison, 'global').rows.find((l) => l.id === 'lisnard')!
    expect(lisnard.subScores.deficit).toBeLessThan(0)
    expect(html).toContain(`${formatNumber(lisnard.subScores.deficit, 0)}/100`)
    expect(html).toContain('au-delà du repère 0</span>')
  })

  it('explique les repères et la limite sur les aides financées par la dette', () => {
    expect(html).toContain('Les notes 0 et 100 sont des repères, pas des limites')
    expect(html).toContain('même financée par la dette')
  })

  it('affiche les 4 profils de pondération, la fourchette de sensibilité et le panneau Analyse de sensibilité en macro Global', () => {
    expect(html).toContain('3 piliers')
    expect(html).toContain('Parts égales')
    expect(html).toContain('Finances publiques')
    expect(html).toContain('Emploi &amp; niveau de vie')
    expect(html).toContain('Fourchette de sensibilité :')
    expect(html).toContain('Analyse de sensibilité (trajectoires de référence &amp; paramètres)')
    expect(html).toContain('Écart dans la marge d’incertitude')
    expect(html).toContain('groupe 3')
  })

  it('bascule le classement macro selon le profil de pondération sélectionné', () => {
    const htmlDefaut = renderToStaticMarkup(
      wrap(
        <RankingPage
          comparison={computeComparison('rupture')}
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
    expect(htmlDefaut).toContain('aria-pressed="true"')
    expect(htmlDefaut).toContain('1/3 activité et emploi (croissance 1/6, chômage 1/6)')
  })

  it('affiche la couverture documentaire, le badge Périmètre partiel sur Polony et Qualité formelle et crédibilité en Global domaines', () => {
    const htmlGlobal = renderToStaticMarkup(
      wrap(
        <RankingPage
          comparison={comparaison}
          domain="global-domaines"
          criterion="programme"
          horizon="2027-2035"
          onChangeHorizon={rien}
          evaluationMode="fond"
          onChangeEvaluationMode={rien}
          onOpenProfile={rien}
          onNavigate={rien}
        />,
      ),
    )
    expect(htmlGlobal).toContain('Qualité formelle et crédibilité')
    expect(htmlGlobal).toContain('% des axes documentés')
    expect(htmlGlobal).toContain('Périmètre partiel')
  })
})
