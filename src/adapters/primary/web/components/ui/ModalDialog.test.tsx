import { describe, expect, it } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import { ModalDialog } from './ModalDialog'

describe('ModalDialog', () => {
  it('ne rend rien côté serveur : le portail reste côté navigateur', () => {
    const html = renderToStaticMarkup(
      <ModalDialog label="Fermer" onClose={() => {}}>
        <button type="button">Fermer</button>
      </ModalDialog>,
    )
    expect(html).toBe('')
  })
})
