import { describe, expect, it } from 'bun:test'
import { injectHtml } from './prerender'

const TEMPLATE =
  '<!doctype html><html><head><!--seo-head-start--><!--seo-head-end--></head><body><div id="root"><!--app-html--></div></body></html>'

describe('injectHtml', () => {
  it('injecte le head et l’application sans interpréter les motifs de remplacement', () => {
    const contenuPiege = "$& $` $' $$ $1"
    const headHtml = `<meta name="test" content="${contenuPiege}" />`
    const appHtml = `<main>${contenuPiege}</main>`

    const resultat = injectHtml(TEMPLATE, headHtml, appHtml, '/programmes/ecologie')

    expect(resultat).toBe(
      `<!doctype html><html><head>${headHtml}</head><body><div id="root" data-prerendered="/programmes/ecologie">${appHtml}</div></body></html>`,
    )
    expect(resultat).toContain(`content="${contenuPiege}"`)
    expect(resultat).toContain(`<main>${contenuPiege}</main>`)
  })
})
