import { describe, expect, it } from 'bun:test'
import { createVercelFirewallRateLimiter } from './vercelFirewallRateLimiter'

describe('createVercelFirewallRateLimiter', () => {
  const request = new Request('https://exemple.fr/api/og-podium?r=invalide')

  it('ne contacte pas le Firewall hors Vercel (dev/test)', async () => {
    let appels = 0
    const limiteur = createVercelFirewallRateLimiter({
      isVercel: () => false,
      check: async () => {
        appels += 1
        return { rateLimited: true }
      },
    })
    expect(await limiteur.isRateLimited('og-podium-rate-limit', request)).toBe(false)
    expect(appels).toBe(0)
  })

  it('transmet l’identifiant, la requête et le timeout au SDK et relaie rateLimited', async () => {
    const appels: Array<{ id: string; timeout: number | undefined; url: string }> = []
    const limiteur = createVercelFirewallRateLimiter({
      isVercel: () => true,
      timeoutMs: 900,
      check: async (id, options) => {
        appels.push({ id, timeout: options?.timeout, url: options?.request?.url ?? '' })
        return { rateLimited: true }
      },
    })
    expect(await limiteur.isRateLimited('podium-page-rate-limit', request)).toBe(true)
    expect(appels).toEqual([
      { id: 'podium-page-rate-limit', timeout: 900, url: request.url },
    ])
  })

  it('retourne false quand la règle n’existe pas ou ne limite pas', async () => {
    const limiteur = createVercelFirewallRateLimiter({
      isVercel: () => true,
      check: async () => ({ rateLimited: false, error: 'not-found' }),
    })
    expect(await limiteur.isRateLimited('og-podium-rate-limit', request)).toBe(false)
  })

  it('échoue ouvert (false) si le SDK lève une erreur ou dépasse le timeout', async () => {
    const limiteur = createVercelFirewallRateLimiter({
      isVercel: () => true,
      check: async () => {
        throw new Error('timeout')
      },
    })
    expect(await limiteur.isRateLimited('og-podium-rate-limit', request)).toBe(false)
  })
})
