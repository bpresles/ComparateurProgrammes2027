/** Racine de composition ultra-légère pour Vercel Edge (`middleware.ts`). */
import { NegotiateMarkdownContent } from '../application/use-cases/publication/negotiateMarkdownContent.js'

export function createEdgeContainer() {
  return {
    negocierContenuMarkdown: new NegotiateMarkdownContent(),
  }
}
