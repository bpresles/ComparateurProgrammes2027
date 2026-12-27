import { createPodiumCardContainer } from '../src/composition/serverlessOgPodium.js'

const { preparerCartePodium } = createPodiumCardContainer()

/**
 * Fonction serverless Vercel générant dynamiquement l'image PNG Open Graph (1200 × 630)
 * d'un podium 2027 via `@vercel/og` (Satori + resvg).
 */
export async function GET(request: Request): Promise<Response> {
  const { body, headers, status } = await preparerCartePodium.execute(request.url)
  return new Response(body, { status, headers })
}

/**
 * Support explicite et instantané de HEAD (sans rendu Satori/WASM) pour les crawlers sociaux
 * (ex. Twitterbot/X) qui vérifient l'URL de l'image avant de la télécharger.
 */
export function HEAD(): Response {
  return new Response(null, {
    status: 200,
    headers: preparerCartePodium.headHeaders(),
  })
}
