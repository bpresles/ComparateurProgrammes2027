import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'bun:test'

interface HeaderEntry {
  key: string
  value: string
}

interface VercelConfig {
  headers: Array<{ source: string; headers: HeaderEntry[] }>
}
// Le parse lit le fichier réellement déployé : toute régression de vercel.json fait échouer ce test.

const racine = process.cwd()

function enTetesGlobaux(): Map<string, string> {
  const config = JSON.parse(
    readFileSync(path.join(racine, 'vercel.json'), 'utf8'),
  ) as VercelConfig
  const global = config.headers.find((bloc) => bloc.source === '/(.*)')
  expect(global).toBeDefined()
  return new Map(global!.headers.map((h) => [h.key, h.value]))
}

describe('En-têtes de sécurité déployés (vercel.json / index.html)', () => {
  it('applique une CSP en enforcing (plus de Report-Only) sans aucun unsafe-inline', () => {
    const entetes = enTetesGlobaux()
    expect(entetes.has('Content-Security-Policy-Report-Only')).toBe(false)

    const csp = entetes.get('Content-Security-Policy')
    expect(csp).toBeDefined()
    const directives = new Map(
      csp!
        .split(';')
        .map((d) => d.trim())
        .filter(Boolean)
        .map((d) => {
          const [nom, ...valeurs] = d.split(/\s+/)
          return [nom!, valeurs.join(' ')] as const
        }),
    )
    expect(directives.get('default-src')).toBe("'self'")
    expect(directives.get('script-src')).toBe("'self'")
    expect(directives.get('style-src')).toBe("'self'")
    expect(directives.has('style-src-elem')).toBe(false)
    expect(directives.has('style-src-attr')).toBe(false)
    expect(csp).not.toContain('unsafe-inline')
    expect(directives.get('object-src')).toBe("'none'")
    expect(directives.get('base-uri')).toBe("'self'")
    expect(directives.get('frame-ancestors')).toBe("'none'")
    expect(directives.get('connect-src')).toBe("'self'")
    expect(directives.get('font-src')).toContain("'self'")
    expect(directives.get('font-src')).toContain('data:')
    expect(directives.get('img-src')).toContain("'self'")
    expect(directives.get('img-src')).toContain('data:')
    expect(csp).not.toContain('unsafe-eval')
  })

  it('active un HSTS d’au moins un an avec includeSubDomains (sans preload : sous-domaine refusé)', () => {
    const hsts = enTetesGlobaux().get('Strict-Transport-Security')
    expect(hsts).toBeDefined()
    const maxAge = /max-age=(\d+)/.exec(hsts!)
    expect(maxAge).not.toBeNull()
    expect(Number(maxAge![1])).toBeGreaterThanOrEqual(31_536_000)
    expect(hsts).toContain('includeSubDomains')
    expect(hsts).not.toContain('preload')
  })

  it('ne contient aucun script inline exécutable dans le gabarit index.html', () => {
    const html = readFileSync(path.join(racine, 'index.html'), 'utf8')
    const scripts = [...html.matchAll(/<script\b([^>]*)>/gi)]
    expect(scripts.length).toBeGreaterThan(0)
    for (const [, attributs] of scripts) {
      expect(attributs).toContain('src=')
    }
  })
})
