/** Adaptateur secondaire de limitation de débit via le SDK Vercel Firewall (`@vercel/firewall`). */
import { checkRateLimit } from '@vercel/firewall'
import type { ServerRateLimitPort } from '../../../application/ports/serverSharing.js'

type CheckRateLimitFn = typeof checkRateLimit

const DEFAULT_TIMEOUT_MS = 1500

export interface VercelFirewallRateLimiterOptions {
  /** Fonction de vérification injectable pour les tests (par défaut `checkRateLimit`). */
  check?: CheckRateLimitFn
  /** Indique si l’exécution a lieu sur Vercel (`VERCEL=1`) ; hors Vercel la limite est réputée inactive. */
  isVercel?: () => boolean
  timeoutMs?: number
}

function defaultIsVercel(): boolean {
  const runtime = globalThis as { process?: { env?: Record<string, string | undefined> } }
  return runtime.process?.env?.VERCEL === '1'
}

/**
 * Encode la vérification `@vercel/firewall` derrière `ServerRateLimitPort`.
 *
 * - La règle doit exister dans Vercel Firewall avec le même identifiant (`rateLimitId`),
 *   sinon le SDK retourne `error: 'not-found'` et la requête passe (fail-open).
 * - En local/test (hors Vercel), aucun appel réseau n’est effectué.
 * - Toute erreur ou timeout échoue ouvert : une panne de la limitation ne casse jamais le rendu OG.
 */
export function createVercelFirewallRateLimiter(
  options: VercelFirewallRateLimiterOptions = {},
): ServerRateLimitPort {
  const check = options.check ?? checkRateLimit
  const isVercel = options.isVercel ?? defaultIsVercel
  const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS

  return {
    async isRateLimited(rateLimitId, request) {
      if (!isVercel()) return false
      try {
        const result = await check(rateLimitId, { request, timeout: timeoutMs })
        return result.rateLimited
      } catch {
        return false
      }
    },
  }
}
