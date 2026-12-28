import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../src/adapters/secondary/static/data/candidates'
import { PROGRAM_CATEGORIES } from '../src/adapters/secondary/static/data/thematicPrograms/categories'
import {
  PODIUM_CANDIDATES_META,
  PODIUM_CATEGORIES_META,
} from '../src/domain/sharing/lightweightCatalog'
import {
  buildSharedPodiumUrl,
  decodePodiumToken,
  encodePodiumToken,
} from '../src/domain/sharing/podiumCodec'
import { GET as getOgPodium, HEAD as headOgPodium } from './og-podium'
import { GET as getPodium, HEAD as headPodium } from './podium'

describe('Open Graph dynamique du podium (/api/podium & /api/og-podium)', () => {
  it('garde les métadonnées de podium strictement alignées avec CANDIDATS et CATEGORIES_PROGRAMMES', () => {
    expect(PODIUM_CANDIDATES_META.length).toBe(CANDIDATES.length)
    for (const c of CANDIDATES) {
      const meta = PODIUM_CANDIDATES_META.find((m) => m.id === c.id)
      expect(meta).toBeDefined()
      expect(meta!.name).toBe(c.name)
      expect(meta!.lastName).toBe(c.lastName)
      expect(meta!.party).toBe(c.party)
      expect(meta!.accentColor).toBe(c.darkColor)
      expect(meta!.partialScope).toBe(c.id === 'polony')
    }

    expect(PODIUM_CATEGORIES_META.length).toBe(PROGRAM_CATEGORIES.length)
    for (const cat of PROGRAM_CATEGORIES) {
      const meta = PODIUM_CATEGORIES_META.find((m) => m.id === cat.id)
      expect(meta).toBeDefined()
      expect(meta!.shortLabel).toBe(cat.shortLabel)
    }
  })

  it('encode et décode proprement les tokens (y compris scores négatifs, 3 scénarios et 3 horizons) et rejette les entrées invalides', () => {
    const token = encodePodiumToken({
      podium: [
        { id: 'melenchon', scoreGlobal: 68.4 },
        { id: 'glucksmann', scoreGlobal: 61.2 },
        { id: 'polony', scoreGlobal: -4.5 },
      ],
      scenario: 'rupture',
      horizon: 2035,
      top5Priorities: ['education', 'sante', 'economie', 'famille', 'ecologie'],
    })

    expect(token).toBe('me684-gl612-pon45-r35-edsaecfael')
    const decoded = decodePodiumToken(token)
    expect(decoded).not.toBeNull()
    expect(decoded!.scenario).toBe('rupture')
    expect(decoded!.horizon).toBe(2035)
    expect(decoded!.podium.map((p) => p.meta.id)).toEqual(['melenchon', 'glucksmann', 'polony'])
    expect(decoded!.podium[0]!.scoreText).toBe('68,4 %')
    expect(decoded!.podium[2]!.scoreGlobal).toBe(-4.5)
    expect(decoded!.podium[2]!.scoreText).toBe('-4,5 %')
    expect(decoded!.top5Priorities.map((c) => c.id)).toEqual([
      'education',
      'sante',
      'economie',
      'famille',
      'ecologie',
    ])

    // URL publique sans donnée personnelle
    expect(buildSharedPodiumUrl('https://exemple.fr/', token)).toBe(
      `https://exemple.fr/p/${token}`,
    )

    // Rejets stricts
    expect(decodePodiumToken('')).toBeNull()
    expect(decodePodiumToken(null)).toBeNull()
    expect(decodePodiumToken('me684-me612-ph500-m32')).toBeNull() // doublon candidat
    expect(decodePodiumToken('zz684-gl612-ph500-m32')).toBeNull() // code inconnu
    expect(decodePodiumToken('me9999-gl612-ph500-m32')).toBeNull() // score hors bornes
    expect(decodePodiumToken('me684-gl612-m32-edz')).toBeNull() // priorités impaires
    expect(decodePodiumToken('me684-gl612-x32')).toBeNull() // scénario inconnu
  })

  it('sert une page HTML Open Graph valide sans meta refresh sur /api/podium (token valide et invalide)', async () => {
    const token = encodePodiumToken({
      podium: [
        { id: 'melenchon', scoreGlobal: 68.4 },
        { id: 'glucksmann', scoreGlobal: 61.2 },
        { id: 'philippe', scoreGlobal: 58.7 },
      ],
      scenario: 'median',
      horizon: 2032,
      top5Priorities: ['education', 'sante', 'economie', 'famille', 'ecologie'],
    })

    const res = await getPodium(
      new Request(`https://comparateur-programmes-2027.balivernologie.info/api/podium?r=${token}`),
    )
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toContain('text/html')
    expect(res.headers.get('X-Robots-Tag')).toBe('noindex, follow')

    const html = await res.text()
    expect(html).toContain(
      '<link rel="canonical" href="https://comparateur-programmes-2027.balivernologie.info/qui-veut-etre-mon-president" />',
    )
    expect(html).toContain('name="googlebot" content="noindex, follow"')
    expect(html).toContain('name="bingbot" content="noindex, follow"')
    expect(html).toContain('name="GPTBot" content="noindex, follow"')
    expect(html).toContain('name="OAI-SearchBot" content="noindex, follow"')
    expect(html).toContain('name="ClaudeBot" content="noindex, follow"')
    expect(html).toContain('name="PerplexityBot" content="noindex, follow"')
    expect(html).toContain('name="robots" content="noindex, follow"')
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
    expect(html).toContain(
      `property="og:image" content="https://comparateur-programmes-2027.balivernologie.info/og/podium/${token}/card.png"`,
    )
    expect(html).toContain(
      `name="twitter:image" content="https://comparateur-programmes-2027.balivernologie.info/og/podium/${token}/card.png"`,
    )
    expect(html).toContain('Jean-Luc Mélenchon')
    expect(html).toContain('68,4 %')
    expect(html).not.toContain('http-equiv="refresh"')
    expect(html).not.toContain('window.location.replace')
    expect(html).toContain(
      `property="og:url" content="https://comparateur-programmes-2027.balivernologie.info/p/${token}"`,
    )
    expect(html).toContain(
      `<img src="https://comparateur-programmes-2027.balivernologie.info/og/podium/${token}/card.png"`,
    )
    expect(html).toContain('href="/qui-veut-etre-mon-president"')
    expect(Number(res.headers.get('Content-Length'))).toBeGreaterThan(500)

    const resHead = await headPodium(
      new Request(`https://comparateur-programmes-2027.balivernologie.info/api/podium?r=${token}`, {
        method: 'HEAD',
      }),
    )
    expect(resHead.status).toBe(200)
    expect(resHead.headers.get('Content-Type')).toContain('text/html')
    expect(resHead.headers.get('X-Robots-Tag')).toBe('noindex, follow')
    expect(Number(resHead.headers.get('Content-Length'))).toBeGreaterThan(500)
    expect((await resHead.arrayBuffer()).byteLength).toBe(0)

    // Fallback propre si token invalide
    const resInvalide = await getPodium(
      new Request('https://comparateur-programmes-2027.balivernologie.info/api/podium?r=invalide'),
    )
    expect(resInvalide.status).toBe(200)
    const htmlInvalide = await resInvalide.text()
    expect(htmlInvalide).toContain('/og-image.png')
    expect(htmlInvalide).not.toContain('http-equiv="refresh"')
    expect(htmlInvalide).not.toContain('window.location.replace')
  })

  it('gère le jeton utilisateur exact en localhost en affichant directement la carte image', async () => {
    const token = 'me577-gl556-ph523-m32-eldmsaedem'
    const decoded = decodePodiumToken(token)
    expect(decoded).not.toBeNull()
    expect(decoded!.scenario).toBe('median')
    expect(decoded!.horizon).toBe(2032)
    expect(decoded!.podium.map((p) => [p.meta.id, p.scoreGlobal])).toEqual([
      ['melenchon', 57.7],
      ['glucksmann', 55.6],
      ['philippe', 52.3],
    ])
    expect(decoded!.top5Priorities.map((c) => c.id)).toEqual([
      'ecologie',
      'democratie',
      'sante',
      'education',
      'emploi',
    ])

    const res = await getPodium(new Request(`http://localhost:5173/api/podium?r=${token}`))
    expect(res.status).toBe(200)
    expect(res.headers.get('Cache-Control')).toBe(
      'public, s-maxage=86400, stale-while-revalidate=604800',
    )
    const html = await res.text()
    expect(html).toContain(
      `property="og:image" content="http://localhost:5173/og/podium/${token}/card.png"`,
    )
    expect(html).toContain(
      `property="og:url" content="http://localhost:5173/p/${token}"`,
    )
    expect(html).toContain(
      `<img src="http://localhost:5173/og/podium/${token}/card.png"`,
    )
    expect(html).toContain('href="/qui-veut-etre-mon-president"')
    expect(html).not.toContain('window.location.replace')
  })

  it('génère un PNG valide 1200×630 via @vercel/og sur /api/og-podium (token valide et fallback)', async () => {
    const token = encodePodiumToken({
      podium: [
        { id: 'melenchon', scoreGlobal: 68.4 },
        { id: 'polony', scoreGlobal: 61.2 },
        { id: 'retailleau', scoreGlobal: 54.1 },
      ],
      scenario: 'median',
      horizon: 2032,
      top5Priorities: ['education', 'sante', 'economie', 'famille', 'ecologie'],
    })

    const res = await getOgPodium(
      new Request(`https://comparateur-programmes-2027.balivernologie.info/api/og-podium?r=${token}`),
    )
    expect(res.status).toBe(200)
    expect(res.headers.get('Content-Type')).toContain('image/png')
    expect(res.headers.get('Cache-Control')).toBe(
      'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
    )
    const bytes = new Uint8Array(await res.arrayBuffer())
    expect(bytes.length).toBeGreaterThan(10_000)
    expect(Number(res.headers.get('Content-Length'))).toBe(bytes.length)
    // Signature magique PNG : 0x89 0x50 0x4E 0x47
    expect(Array.from(bytes.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47])

    const validOgUrl = `https://comparateur-programmes-2027.balivernologie.info/api/og-podium?r=${token}`
    const resHeadOg = await headOgPodium(new Request(validOgUrl, { method: 'HEAD' }))
    expect(resHeadOg.status).toBe(200)
    expect(resHeadOg.headers.get('Content-Type')).toContain('image/png')
    expect(resHeadOg.headers.get('Access-Control-Allow-Origin')).toBe('*')
    expect(resHeadOg.headers.get('Cache-Control')).toBe(
      'public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000',
    )
    expect((await resHeadOg.arrayBuffer()).byteLength).toBe(0)

    // Jeton absent, malformé ou invalide : redirection immédiate vers l'image statique,
    // sans rendu Satori/WASM, et HEAD aligné sur GET.
    for (const query of [
      'https://comparateur-programmes-2027.balivernologie.info/api/og-podium',
      'https://comparateur-programmes-2027.balivernologie.info/api/og-podium?r=',
      'https://comparateur-programmes-2027.balivernologie.info/api/og-podium?r=invalide',
    ]) {
      const resFallback = await getOgPodium(new Request(query))
      expect(resFallback.status).toBe(302)
      expect(resFallback.headers.get('Location')).toBe('/og-image.png')
      expect(resFallback.headers.get('Access-Control-Allow-Origin')).toBe('*')
      expect(resFallback.headers.get('Cache-Control')).toBe(
        'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
      )
      expect((await resFallback.arrayBuffer()).byteLength).toBe(0)

      const resHeadFallback = await headOgPodium(new Request(query, { method: 'HEAD' }))
      expect(resHeadFallback.status).toBe(302)
      expect(resHeadFallback.headers.get('Location')).toBe('/og-image.png')
      expect(resHeadFallback.headers.get('Cache-Control')).toBe(
        'public, max-age=3600, s-maxage=86400, stale-while-revalidate=86400',
      )
      expect((await resHeadFallback.arrayBuffer()).byteLength).toBe(0)
    }
  })
})
