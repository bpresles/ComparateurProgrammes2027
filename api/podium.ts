import { createPodiumPageContainer } from '../src/composition/serverlessPodium.js'

const { preparerPagePodium } = createPodiumPageContainer()

/**
 * Fonction serverless Vercel servant une page HTML légère dédiée aux crawlers Open Graph
 * (X, Bluesky, LinkedIn, Discord, WhatsApp…) et affichant directement la carte image du podium
 * accompagnée d'un lien vers `/qui-veut-etre-mon-president`.
 */
export function GET(request: Request): Response {
  const { body, headers, status } = preparerPagePodium.execute(request.url)
  return new Response(body, { status, headers })
}

/**
 * Support explicite de HEAD pour les crawlers sociaux (ex. Twitterbot/X) qui testent
 * la page avant d'en extraire les balises Open Graph / Twitter Card.
 */
export function HEAD(request: Request): Response {
  const res = GET(request)
  return new Response(null, {
    status: res.status,
    headers: res.headers,
  })
}
