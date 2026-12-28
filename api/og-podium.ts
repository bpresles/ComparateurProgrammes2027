import { createPodiumCardContainer } from '../src/composition/serverlessOgPodium.js'

const { preparerCartePodium } = createPodiumCardContainer()

/**
 * Fonction serverless Vercel générant dynamiquement l'image PNG Open Graph (1200 × 630)
 * d'un podium 2027 via `@vercel/og` (Satori + resvg). Un jeton absent ou invalide est
 * redirigé (302) vers l'image statique `/og-image.png` sans déclencher de rendu.
 * La limitation de débit (Vercel Firewall, règle `og-podium-rate-limit`) répond 429.
 */
export async function GET(request: Request): Promise<Response> {
  const { body, headers, status } = await preparerCartePodium.execute(request)
  return new Response(body, { status, headers })
}

/**
 * Support explicite et instantané de HEAD (sans rendu Satori/WASM) pour les crawlers sociaux
 * (ex. Twitterbot/X) qui vérifient l'URL de l'image avant de la télécharger. Le statut et les
 * en-têtes (200 PNG, 302 vers `/og-image.png` ou 429) reflètent exactement ceux de GET.
 */
export async function HEAD(request: Request): Promise<Response> {
  const { status, headers } = await preparerCartePodium.head(request)
  return new Response(null, { status, headers })
}
