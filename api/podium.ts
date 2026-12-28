import { createPodiumPageContainer } from '../src/composition/serverlessPodium.js'

const { preparerPagePodium } = createPodiumPageContainer()

/**
 * Fonction serverless Vercel servant une page HTML légère dédiée aux crawlers Open Graph
 * (X, Bluesky, LinkedIn, Discord, WhatsApp…) et affichant directement la carte image du podium
 * accompagnée d'un lien vers `/qui-veut-etre-mon-president`.
 * La limitation de débit (Vercel Firewall, règle `podium-page-rate-limit`) répond 429.
 */
export async function GET(request: Request): Promise<Response> {
  const { body, headers, status } = await preparerPagePodium.execute(request)
  return new Response(body, { status, headers })
}

/**
 * Support explicite de HEAD pour les crawlers sociaux (ex. Twitterbot/X) qui testent
 * la page avant d'en extraire les balises Open Graph / Twitter Card.
 */
export async function HEAD(request: Request): Promise<Response> {
  const res = await GET(request)
  return new Response(null, {
    status: res.status,
    headers: res.headers,
  })
}
