import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { MentionHorsRepere } from './MentionHorsRepere'

describe('MentionHorsRepere', () => {
  it.each([
    [-24, 100, 'au-delà du repère 0'],
    [31, 30, 'au-delà du repère 100'],
  ])('affiche la mention en texte pour %p sur %p', (note, max, libelle) => {
    expect(renderToStaticMarkup(<MentionHorsRepere note={note} max={max} />)).toContain(`>${libelle}</span>`)
  })

  it('n’affiche rien entre les repères', () => {
    expect(renderToStaticMarkup(<MentionHorsRepere note={14} />)).toBe('')
  })
})
