import { describe, expect, it } from 'bun:test'
import { decodePodiumToken, encodePodiumToken, PODIUM_CANDIDATES_META } from './podiumCodec'
import { buildOgPodiumDocument } from './podiumHtmlPage'

const ORIGIN = 'https://comparateur-programmes-2027.balivernologie.info'

describe('buildOgPodiumDocument', () => {
  it('marque la page partagée en noindex, follow générique et par bot', () => {
    const token = encodePodiumToken({
      podium: PODIUM_CANDIDATES_META.slice(0, 3).map((candidat, index) => ({
        id: candidat.id,
        scoreGlobal: 48 - index,
      })),
      scenario: 'median',
      horizon: 2035,
      top5Priorities: [],
    })
    const decoded = decodePodiumToken(token)
    if (!decoded) throw new Error('Jeton de podium invalide')

    const html = buildOgPodiumDocument({ decoded, origin: ORIGIN, siteName: 'Balivernologie' })

    expect(html).toContain('<meta name="robots" content="noindex, follow" />')
    expect(html).toContain('<meta name="googlebot" content="noindex, follow" />')
    expect(html).toContain('<meta name="bingbot" content="noindex, follow" />')
    expect(html).toContain('<meta name="GPTBot" content="noindex, follow" />')
    expect(html).toContain('🥇')
    expect(html).toContain('<link rel="stylesheet" href="/podium.css" />')
    expect(html).not.toMatch(/\sstyle=/)
  })

  it('conserve noindex, follow générique et par bot sans podium décodé', () => {
    const html = buildOgPodiumDocument({ decoded: null, origin: ORIGIN, siteName: 'Balivernologie' })

    expect(html).toContain('<meta name="robots" content="noindex, follow" />')
    expect(html).toContain('<meta name="googlebot" content="noindex, follow" />')
    expect(html).toContain('<meta name="ClaudeBot" content="noindex, follow" />')
    expect(html).toContain(`${ORIGIN}/og-image.png`)
    expect(html).not.toMatch(/\sstyle=/)
  })
})
