import { describe, expect, it } from 'bun:test'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  calculerDiffHtml,
  calculerDiffSitemap,
  calculerEmpreinteChangements,
  calculerEmpreinteSitemap,
  comparerAvecSnapshot,
  decoderEntitesHtml,
  extraireEntreesSitemap,
  genererRapportMarkdown,
  normaliserContenuHtml,
  PAUSE_MEME_HOTE_MS,
  recupererParHote,
  type ManifesteSourcesVeille,
  type ResultatVeille,
  type SourceVeille,
} from './veille-programmes'

describe('Veille automatique des programmes', () => {
  it('valide le manifeste veille/sources.json (7 candidats couverts, IDs uniques, URLs et regex valides)', () => {
    const brut = readFileSync(resolve(process.cwd(), 'veille/sources.json'), 'utf8')
    const manifeste = JSON.parse(brut) as ManifesteSourcesVeille

    expect(manifeste.sources.length).toBeGreaterThanOrEqual(10)

    const ids = new Set<string>()
    const candidats = new Set<string>()
    for (const s of manifeste.sources) {
      expect(ids.has(s.id)).toBe(false)
      ids.add(s.id)
      candidats.add(s.candidatId)
      expect(() => new URL(s.url)).not.toThrow()
      expect(['sitemap', 'html', 'pdf']).toContain(s.type)
      if (s.filtreUrl) {
        expect(() => new RegExp(s.filtreUrl!, 'i')).not.toThrow()
      }
    }

    expect(Array.from(candidats).sort()).toEqual([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
    ])
  })

  it('extrait, filtre et compare proprement les entrées d’un sitemap XML', () => {
    const xml1 = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://exemple.fr/mentions-legales</loc><lastmod>2026-10-01T10:00:00Z</lastmod></url>
        <url><loc>https://exemple.fr/programme/economie</loc><lastmod>2026-10-15T12:30:00+00:00</lastmod></url>
        <url><loc>https://exemple.fr/programme/sante</loc><lastmod>2026-10-20T08:00:00Z</lastmod></url>
      </urlset>`

    const xml2 = `<?xml version="1.0" encoding="UTF-8"?>
      <urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
        <url><loc>https://exemple.fr/programme/economie</loc><lastmod>2026-11-28T09:00:00Z</lastmod></url>
        <url><loc>https://exemple.fr/programme/ecologie</loc><lastmod>2026-11-28T09:00:00Z</lastmod></url>
      </urlset>`

    const e1 = extraireEntreesSitemap(xml1, '/programme/')
    const e2 = extraireEntreesSitemap(xml2, '/programme/')

    expect(e1).toEqual([
      { loc: 'https://exemple.fr/programme/economie', lastmod: '2026-10-15' },
      { loc: 'https://exemple.fr/programme/sante', lastmod: '2026-10-20' },
    ])
    expect(calculerEmpreinteSitemap(e1)).not.toBe(calculerEmpreinteSitemap(e2))

    const diff = calculerDiffSitemap(e1, e2)
    expect(diff.ajoutees).toEqual([
      { loc: 'https://exemple.fr/programme/ecologie', lastmod: '2026-11-28' },
    ])
    expect(diff.supprimees).toEqual([
      { loc: 'https://exemple.fr/programme/sante', lastmod: '2026-10-20' },
    ])
    expect(diff.modifiees).toEqual([
      {
        loc: 'https://exemple.fr/programme/economie',
        ancienLastmod: '2026-10-15',
        nouveauLastmod: '2026-11-28',
      },
    ])
  })

  it('normalise le HTML en ignorant le bruit dynamique (scripts, commentaires, header/footer) tout en captant les vrais changements et PDF', () => {
    const htmlBase = `<!doctype html>
      <html>
        <head>
          <title>Programme &eacute;conomique 2027</title>
          <script>window.__NONCE__ = "aaa-111";</script>
          <style>.hero { color: red; }</style>
        </head>
        <body>
          <header><nav>Compteur donateurs : 12 345</nav></header>
          <main>
            <!-- build 2026-11-27T10:00 -->
            <h1>Notre plan d&#8217;investissement</h1>
            <p>Objectif : 20 milliards d&rsquo;euros sur cinq ans pour la r&eacute;industrialisation, l&rsquo;innovation et la formation des jeunes en France.</p>
            <p>Ce plan d&eacute;taille les mesures budg&eacute;taires, fiscales et sociales applicables d&egrave;s le premier semestre du quinquennat.</p>
            <a href="/docs/plan-eco-2027.pdf">Télécharger le PDF</a>
          </main>
          <footer>Mis à jour il y a 3 minutes</footer>
        </body>
      </html>`

    const htmlBruitSeulement = htmlBase
      .replace('aaa-111', 'zzz-999')
      .replace('12 345', '99 888')
      .replace('2026-11-27T10:00', '2026-11-28T23:59')
      .replace('3 minutes', '42 minutes')

    const htmlVraiChangement = htmlBase.replace(
      'Télécharger le PDF</a>',
      'Télécharger le PDF</a><p>Nouvelle mesure : création d’un fonds souverain de 15 Md€.</p><a href="/docs/plan-sante-2027.pdf">Plan santé</a>',
    )

    const n1 = normaliserContenuHtml(htmlBase, 'https://exemple.fr/programme')
    const nBruit = normaliserContenuHtml(htmlBruitSeulement, 'https://exemple.fr/programme')
    const nChange = normaliserContenuHtml(htmlVraiChangement, 'https://exemple.fr/programme')

    expect(n1.titre).toBe('Programme économique 2027')
    expect(n1.empreinte).toBe(nBruit.empreinte)
    expect(n1.empreinte).not.toBe(nChange.empreinte)
    expect(n1.liensProgrammes).toEqual(['https://exemple.fr/docs/plan-eco-2027.pdf'])

    const diff = calculerDiffHtml(
      { lignes: n1.lignes, liensProgrammes: n1.liensProgrammes },
      { lignes: nChange.lignes, liensProgrammes: nChange.liensProgrammes },
    )
    expect(diff.nouveauxLiens).toEqual(['https://exemple.fr/docs/plan-sante-2027.pdf'])
    expect(diff.lignesAjoutees.some((l) => l.includes('fonds souverain de 15 Md€'))).toBe(true)
    expect(decoderEntitesHtml('L&rsquo;avenir &amp; l&#x27;emploi')).toBe("L’avenir & l'emploi")
  })

  it('génère un rapport Markdown lisible et une empreinte déterministe de lot', () => {
    const source: SourceVeille = {
      id: 'test-pdf',
      candidatId: 'glucksmann',
      candidatNom: 'Raphaël Glucksmann',
      libelle: 'PDF Programme',
      type: 'pdf',
      url: 'https://exemple.fr/programme.pdf',
    }

    const rMod = comparerAvecSnapshot(
      source,
      {
        id: 'test-pdf',
        url: source.url,
        type: 'pdf',
        empreinte: 'aaaa111122223333',
        verifieLe: '2026-11-27T00:00:00Z',
        tailleOctets: 1000,
        lastModified: 'Wed, 25 Nov 2026 08:00:00 GMT',
      },
      {
        id: 'test-pdf',
        url: source.url,
        type: 'pdf',
        empreinte: 'bbbb444455556666',
        verifieLe: '2026-12-01T00:00:00Z',
        tailleOctets: 1500,
        lastModified: 'Tue, 01 Dec 2026 09:00:00 GMT',
      },
    )

    expect(rMod.statut).toBe('modifie')
    const empreinte = calculerEmpreinteChangements([rMod], [], [])
    const rapport = genererRapportMarkdown({
      dateIso: '2026-12-01T07:00:00Z',
      resultats: [rMod],
      modifies: [rMod],
      nouveaux: [],
      inaccessiblesInattendus: [],
      inaccessiblesAttendus: [],
      inchanges: [],
      changementsDetectes: true,
      empreinteChangements: empreinte,
    } satisfies ResultatVeille)

    expect(rapport).toContain('Veille automatique des programmes 2027 — 2026-12-01')
    expect(rapport).toContain('Raphaël Glucksmann')
    expect(rapport).toContain('1000 → 1500 octets')
    expect(rapport).toContain(`<!-- veille-empreinte:${empreinte} -->`)
  })

  const source = (id: string, url: string): SourceVeille => ({
    id,
    candidatId: 'x',
    candidatNom: 'X',
    libelle: id,
    type: 'html',
    url,
  })

  it('espace les requêtes d’un même hôte et garde les hôtes différents en parallèle', async () => {
    const journal: string[] = []
    let enCoursA = 0
    const resultats = await recupererParHote(
      [
        source('a1', 'https://a.fr/1'),
        source('b1', 'https://b.fr/1'),
        source('a2', 'https://www.a.fr/2'),
      ],
      async (s) => {
        journal.push(`debut:${s.id}`)
        if (s.id.startsWith('a')) expect(++enCoursA).toBe(1)
        await Promise.resolve()
        if (s.id.startsWith('a')) enCoursA--
        return { ok: false, raison: s.id }
      },
      async (ms) => {
        journal.push(`pause:${ms}`)
      },
    )

    expect(journal).toEqual(['debut:a1', 'debut:b1', `pause:${PAUSE_MEME_HOTE_MS}`, 'debut:a2'])
    expect(resultats.map((r) => (r.ok ? '' : r.raison))).toEqual(['a1', 'b1', 'a2'])
  })

  it('n’interroge plus un hôte après un 403 ou un 429', async () => {
    for (const codeHttp of [403, 429]) {
      const appels: string[] = []
      const resultats = await recupererParHote(
        [
          source('a1', 'https://a.fr/1'),
          source('a2', 'https://a.fr/2'),
          source('a3', 'https://a.fr/3'),
          source('b1', 'https://b.fr/1'),
        ],
        async (s) => {
          appels.push(s.id)
          return s.id === 'a1'
            ? { ok: false, codeHttp, raison: `HTTP ${codeHttp}` }
            : { ok: false, raison: 'autre' }
        },
        async () => {},
      )

      expect(appels).toEqual(['a1', 'b1'])
      expect(resultats[2]).toEqual({
        ok: false,
        raison: `Non interrogée : HTTP ${codeHttp} reçu sur a.fr`,
      })
    }
  })
})
