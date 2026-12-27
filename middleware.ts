import { next, rewrite } from '@vercel/functions'
import { createEdgeContainer } from './src/composition/edge.js'

export {
  prefersMarkdown,
  resolveCanonicalFromMarkdown,
  resolveMarkdownMirror,
} from './src/domain/navigation/contentNegotiation.js'

const { negocierContenuMarkdown } = createEdgeContainer()

export default function middleware(request: Request): Response {
  const decision = negocierContenuMarkdown.execute({
    method: request.method,
    url: request.url,
    acceptHeader: request.headers.get('accept'),
  })

  if (decision.type === 'rewrite') {
    return rewrite(new URL(decision.destinationPath, request.url), {
      headers: decision.headers,
    })
  }

  return decision.headers ? next({ headers: decision.headers }) : next()
}

export const config = {
  matcher: [
    '/',
    '/programmes/:slug',
    '/candidats/:slug',
    '/classement',
    '/classement/:path*',
    '/comparateur',
    '/methode',
    '/sources',
    '/qui-veut-etre-mon-president',
    '/llms/:path*',
  ],
}
