/** Adaptateur secondaire serveur pour la lecture des variables d’environnement Vercel/Node. */
export function readServerSiteUrl(): string | undefined {
  const runtime = globalThis as { process?: { env?: Record<string, string | undefined> } }
  return runtime.process?.env?.SITE_URL
}
