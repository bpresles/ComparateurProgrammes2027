import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { BadgesPrecedents } from './BadgesPrecedents'

describe('BadgesPrecedents', () => {
  it('désigne le précédent par son nom, sans identifiant interne', () => {
    const html = renderToStaticMarkup(<BadgesPrecedents ids={['P-FAM-3']} className="bg-surface" />)
    expect(html).toContain('Précédent : Intermédiation des pensions alimentaires')
    expect(html).toContain('2022-2024')
    expect(html).toContain('bg-surface')
    expect(html).not.toContain('P-FAM-3')
  })

  it.each([[undefined], [[]], [['P-INCONNU-1']]])('n’affiche rien pour %p', (ids) => {
    expect(renderToStaticMarkup(<BadgesPrecedents ids={ids} className="" />)).toBe('')
  })
})
