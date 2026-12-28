import * as React from 'react'
import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { DataTable, type DataTableContent } from './DataTable'

afterEach(() => mock.restore())

type ReactElementNode = ReactElement<Record<string, unknown> & { children?: ReactNode }>

const contenu: DataTableContent = {
  columns: ['Année', 'Référence'],
  rows: [
    ['2026', '1,0'],
    ['2027', '1,2'],
  ],
}

/** Exécute le composant hors rendu avec l’état d’ouverture injecté. */
function rendre(open: boolean) {
  const setOpen = mock<(ouvert: boolean) => void>(() => {})
  const content = mock(() => contenu)
  spyOn(React, 'useState').mockImplementation((() => [open, setOpen]) as never)
  const element = DataTable({ legend: 'Test', content })
  if (!isValidElement(element)) throw new Error('DataTable doit rendre un élément details')
  return {
    element: element as ReactElementNode,
    html: renderToStaticMarkup(element),
    content,
    setOpen,
  }
}

describe('DataTable', () => {
  it('ne construit ni ne rend le tableau tant que le panneau est replié', () => {
    const { html, content } = rendre(false)
    expect(content).not.toHaveBeenCalled()
    expect(html).toContain('<details')
    expect(html).toContain('Afficher les chiffres du graphique')
    expect(html).not.toContain('<table')
  })

  it('construit et rend le tableau accessible quand le panneau est ouvert', () => {
    const { html, content } = rendre(true)
    expect(content).toHaveBeenCalledTimes(1)
    expect(html).toContain('<caption class="sr-only">Test</caption>')
    expect(html).toContain('<th scope="col"')
    expect(html).toContain('<th scope="row"')
    expect(html).toContain('>1,2</td>')
  })

  it('synchronise l’état interne avec l’ouverture native du details', () => {
    const { element, setOpen } = rendre(false)
    const onToggle = element.props.onToggle as (event: { currentTarget: { open: boolean } }) => void
    onToggle({ currentTarget: { open: true } })
    expect(setOpen.mock.calls).toEqual([[true]])
  })
})
