import { createHash } from 'node:crypto'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, resolve } from 'node:path'

export type TypeSourceVeille = 'sitemap' | 'html' | 'pdf'

export interface SourceVeille {
  id: string
  candidatId: string
  candidatNom: string
  libelle: string
  type: TypeSourceVeille
  url: string
  filtreUrl?: string
  ignorerLastmod?: boolean
  inaccessibleAttendu?: boolean
}

export interface ManifesteSourcesVeille {
  description: string
  sources: SourceVeille[]
}

export interface EntreeSitemap {
  loc: string
  lastmod?: string
}

export interface SnapshotSource {
  id: string
  url: string
  type: TypeSourceVeille
  empreinte: string
  verifieLe: string
  titre?: string
  entreesSitemap?: EntreeSitemap[]
  lignesHtml?: string[]
  liensProgrammes?: string[]
  tailleOctets?: number
  lastModified?: string
  etag?: string
}

export interface FichierSnapshots {
  version: 1
  misAJourLe: string
  snapshots: Record<string, SnapshotSource>
}

export interface DiffSitemap {
  ajoutees: EntreeSitemap[]
  supprimees: EntreeSitemap[]
  modifiees: { loc: string; ancienLastmod?: string; nouveauLastmod?: string }[]
}

export interface DiffHtml {
  nouveauxLiens: string[]
  liensSupprimes: string[]
  lignesAjoutees: string[]
  lignesSupprimees: string[]
}

export interface DiffPdf {
  ancienneTaille?: number
  nouvelleTaille?: number
  ancienLastModified?: string
  nouveauLastModified?: string
  ancienneEmpreinte: string
  nouvelleEmpreinte: string
}

export type StatutVerification = 'inchange' | 'modifie' | 'nouveau' | 'inaccessible'

export interface ResultatSourceVeille {
  source: SourceVeille
  statut: StatutVerification
  codeHttp?: number
  raisonInaccessible?: string
  snapshotActuel?: SnapshotSource
  diffSitemap?: DiffSitemap
  diffHtml?: DiffHtml
  diffPdf?: DiffPdf
}

export interface ResultatVeille {
  dateIso: string
  resultats: ResultatSourceVeille[]
  modifies: ResultatSourceVeille[]
  nouveaux: ResultatSourceVeille[]
  inaccessiblesInattendus: ResultatSourceVeille[]
  inaccessiblesAttendus: ResultatSourceVeille[]
  inchanges: ResultatSourceVeille[]
  changementsDetectes: boolean
  empreinteChangements: string
}

const USER_AGENT =
  'ComparateurProgrammes2027-Veille/1.0 (+https://github.com/bpresles/ComparateurProgrammes2027)'

const ENTITES_HTML: Record<string, string> = {
  nbsp: ' ',
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  rsquo: '’',
  lsquo: '‘',
  rdquo: '”',
  ldquo: '“',
  laquo: '«',
  raquo: '»',
  ndash: '–',
  mdash: '—',
  hellip: '…',
  euro: '€',
  eacute: 'é',
  egrave: 'è',
  ecirc: 'ê',
  euml: 'ë',
  agrave: 'à',
  acirc: 'â',
  ccedil: 'ç',
  ocirc: 'ô',
  ucirc: 'û',
  ugrave: 'ù',
  icirc: 'î',
  iuml: 'ï',
  oelig: 'œ',
  Eacute: 'É',
  Agrave: 'À',
  Ccedil: 'Ç',
}

export function sha256(contenu: string | Uint8Array): string {
  return createHash('sha256').update(contenu).digest('hex')
}

export function decoderEntitesHtml(texte: string): string {
  return texte.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (correspondance, code: string) => {
    if (code.startsWith('#x') || code.startsWith('#X')) {
      const point = Number.parseInt(code.slice(2), 16)
      return Number.isFinite(point) ? String.fromCodePoint(point) : correspondance
    }
    if (code.startsWith('#')) {
      const point = Number.parseInt(code.slice(1), 10)
      return Number.isFinite(point) ? String.fromCodePoint(point) : correspondance
    }
    return ENTITES_HTML[code] ?? correspondance
  })
}

export function normaliserDateLastmod(brut?: string): string | undefined {
  if (!brut) return undefined
  const propre = brut.trim()
  const match = propre.match(/^(\d{4}-\d{2}-\d{2})/)
  return match ? match[1] : propre || undefined
}

export function extraireEntreesSitemap(
  xml: string,
  filtreUrl?: string,
  ignorerLastmod = false,
): EntreeSitemap[] {
  const regexFiltre = filtreUrl ? new RegExp(filtreUrl, 'i') : null
  const blocs = xml.match(/<(url|sitemap)\b[^>]*>[\s\S]*?<\/\1>/gi) ?? []
  const parLoc = new Map<string, EntreeSitemap>()

  for (const bloc of blocs) {
    const mLoc = bloc.match(/<loc>\s*(?:<!\[CDATA\[)?([^<\]]+?)(?:\]\]>)?\s*<\/loc>/i)
    if (!mLoc) continue
    const loc = decoderEntitesHtml(mLoc[1].trim())
    if (!loc) continue
    if (regexFiltre && !regexFiltre.test(loc)) continue

    let lastmod: string | undefined
    if (!ignorerLastmod) {
      const mMod = bloc.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/i)
      lastmod = normaliserDateLastmod(mMod?.[1])
    }

    const existant = parLoc.get(loc)
    if (!existant || (lastmod && (!existant.lastmod || lastmod > existant.lastmod))) {
      parLoc.set(loc, lastmod ? { loc, lastmod } : { loc })
    }
  }

  return Array.from(parLoc.values()).sort((a, b) => a.loc.localeCompare(b.loc))
}

export function calculerEmpreinteSitemap(entrees: readonly EntreeSitemap[]): string {
  const canonique = entrees.map((e) => (e.lastmod ? `${e.loc}\t${e.lastmod}` : e.loc)).join('\n')
  return sha256(canonique)
}

export function calculerDiffSitemap(
  precedentes: readonly EntreeSitemap[],
  actuelles: readonly EntreeSitemap[],
): DiffSitemap {
  const mapPrec = new Map(precedentes.map((e) => [e.loc, e]))
  const mapAct = new Map(actuelles.map((e) => [e.loc, e]))

  const ajoutees: EntreeSitemap[] = []
  const supprimees: EntreeSitemap[] = []
  const modifiees: { loc: string; ancienLastmod?: string; nouveauLastmod?: string }[] = []

  for (const [loc, entree] of mapAct) {
    const prec = mapPrec.get(loc)
    if (!prec) {
      ajoutees.push(entree)
    } else if (prec.lastmod !== entree.lastmod) {
      modifiees.push({
        loc,
        ancienLastmod: prec.lastmod,
        nouveauLastmod: entree.lastmod,
      })
    }
  }

  for (const [loc, entree] of mapPrec) {
    if (!mapAct.has(loc)) {
      supprimees.push(entree)
    }
  }

  return { ajoutees, supprimees, modifiees }
}

function extraireZonePrincipaleHtml(html: string): string {
  const sansBruit = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|svg|template|iframe|form)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')

  const mMain = sansBruit.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
  if (mMain && mMain[1].replace(/<[^>]+>/g, '').trim().length >= 200) {
    return mMain[1]
  }

  const mArticle = sansBruit.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)
  if (mArticle && mArticle[1].replace(/<[^>]+>/g, '').trim().length >= 200) {
    return mArticle[1]
  }

  const mBody = sansBruit.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)
  const corps = mBody ? mBody[1] : sansBruit
  return corps.replace(/<(header|footer|nav|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
}

function extraireLiensProgrammes(html: string, baseUrl: string): string[] {
  const trouves = new Set<string>()
  const regexHref = /href\s*=\s*(?:"([^"]+)"|'([^']+)')/gi
  let match: RegExpExecArray | null

  while ((match = regexHref.exec(html)) !== null) {
    const brut = (match[1] ?? match[2] ?? '').trim()
    if (!brut || brut.startsWith('#') || brut.startsWith('mailto:') || brut.startsWith('tel:')) {
      continue
    }
    let absolu: string
    try {
      const u = new URL(brut, baseUrl)
      u.hash = ''
      absolu = u.toString()
    } catch {
      continue
    }
    if (/\.pdf(\?.*)?$/i.test(absolu) || /\/(programme|projet|plans-thematiques|livret)/i.test(absolu)) {
      trouves.add(absolu)
    }
  }

  return Array.from(trouves).sort((a, b) => a.localeCompare(b))
}

export function normaliserContenuHtml(
  html: string,
  baseUrl: string,
): {
  titre: string
  lignes: string[]
  liensProgrammes: string[]
  empreinte: string
} {
  const mTitle = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
  const titre = mTitle ? decoderEntitesHtml(mTitle[1].replace(/\s+/g, ' ').trim()) : ''

  const zone = extraireZonePrincipaleHtml(html)
  const texteAvecSauts = zone
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|h[1-6]|li|tr|div|section|article|blockquote|dd|dt)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')

  const decodes = decoderEntitesHtml(texteAvecSauts)
  const lignes: string[] = []
  let derniereLigne = ''

  for (const brute of decodes.split('\n')) {
    const propre = brute.replace(/\s+/g, ' ').trim()
    if (propre.length < 4) continue
    if (propre === derniereLigne) continue
    lignes.push(propre)
    derniereLigne = propre
  }

  const liensProgrammes = extraireLiensProgrammes(zone, baseUrl)
  const canonique = [
    `TITLE:${titre}`,
    '---TEXT---',
    ...lignes,
    '---LINKS---',
    ...liensProgrammes,
  ].join('\n')

  return {
    titre,
    lignes,
    liensProgrammes,
    empreinte: sha256(canonique),
  }
}

export function calculerDiffHtml(
  precedent: { lignes: readonly string[]; liensProgrammes: readonly string[] },
  actuel: { lignes: readonly string[]; liensProgrammes: readonly string[] },
): DiffHtml {
  const setPrecLignes = new Set(precedent.lignes)
  const setActLignes = new Set(actuel.lignes)
  const setPrecLiens = new Set(precedent.liensProgrammes)
  const setActLiens = new Set(actuel.liensProgrammes)

  const nouveauxLiens = actuel.liensProgrammes.filter((l) => !setPrecLiens.has(l))
  const liensSupprimes = precedent.liensProgrammes.filter((l) => !setActLiens.has(l))
  const lignesAjoutees = actuel.lignes.filter((l) => !setPrecLignes.has(l))
  const lignesSupprimees = precedent.lignes.filter((l) => !setActLignes.has(l))

  return { nouveauxLiens, liensSupprimes, lignesAjoutees, lignesSupprimees }
}

function tronquer(texte: string, max = 160): string {
  return texte.length <= max ? texte : `${texte.slice(0, max - 1).trimEnd()}…`
}

export function calculerEmpreinteChangements(
  modifies: readonly ResultatSourceVeille[],
  nouveaux: readonly ResultatSourceVeille[],
  inaccessiblesInattendus: readonly ResultatSourceVeille[],
): string {
  const morceaux: string[] = []
  for (const r of [...modifies, ...nouveaux]) {
    morceaux.push(`${r.statut}:${r.source.id}:${r.snapshotActuel?.empreinte ?? ''}`)
  }
  for (const r of inaccessiblesInattendus) {
    morceaux.push(`inaccessible:${r.source.id}:${r.codeHttp ?? r.raisonInaccessible ?? ''}`)
  }
  morceaux.sort((a, b) => a.localeCompare(b))
  return sha256(morceaux.join('\n')).slice(0, 16)
}

export function genererRapportMarkdown(resultat: ResultatVeille): string {
  const lignes: string[] = []
  const dateJour = resultat.dateIso.slice(0, 10)

  lignes.push(`## Veille automatique des programmes 2027 — ${dateJour}`)
  lignes.push('')
  lignes.push(
    `- **Sources modifiées** : ${resultat.modifies.length}` +
      ` · **Nouvelles sources** : ${resultat.nouveaux.length}` +
      ` · **Inchangées** : ${resultat.inchanges.length}` +
      ` · **Erreurs inattendues** : ${resultat.inaccessiblesInattendus.length}` +
      ` · **Contrôle manuel attendu** : ${resultat.inaccessiblesAttendus.length}`,
  )
  lignes.push(`- **Empreinte du lot de changements** : \`${resultat.empreinteChangements}\``)
  lignes.push('')

  if (resultat.modifies.length > 0) {
    lignes.push('### Changements détectés sur les sites officiels')
    lignes.push('')

    for (const r of resultat.modifies) {
      lignes.push(
        `#### ${r.source.candidatNom} — ${r.source.libelle} (\`${r.source.id}\`)`,
      )
      lignes.push(`- Source : ${r.source.url}`)

      if (r.diffSitemap) {
        const { ajoutees, supprimees, modifiees } = r.diffSitemap
        if (ajoutees.length > 0) {
          lignes.push(`- **Nouvelles pages (${ajoutees.length})** :`)
          for (const e of ajoutees.slice(0, 15)) {
            lignes.push(`  - \`+\` ${e.loc}${e.lastmod ? ` *(${e.lastmod})*` : ''}`)
          }
          if (ajoutees.length > 15) lignes.push(`  - … et ${ajoutees.length - 15} autres`)
        }
        if (modifiees.length > 0) {
          lignes.push(`- **Pages mises à jour (${modifiees.length})** :`)
          for (const e of modifiees.slice(0, 15)) {
            lignes.push(
              `  - \`~\` ${e.loc} (${e.ancienLastmod ?? 'n/a'} → ${e.nouveauLastmod ?? 'n/a'})`,
            )
          }
          if (modifiees.length > 15) lignes.push(`  - … et ${modifiees.length - 15} autres`)
        }
        if (supprimees.length > 0) {
          lignes.push(`- **Pages retirées (${supprimees.length})** :`)
          for (const e of supprimees.slice(0, 10)) {
            lignes.push(`  - \`-\` ${e.loc}`)
          }
          if (supprimees.length > 10) lignes.push(`  - … et ${supprimees.length - 10} autres`)
        }
      }

      if (r.diffHtml) {
        const { nouveauxLiens, liensSupprimes, lignesAjoutees, lignesSupprimees } = r.diffHtml
        if (nouveauxLiens.length > 0) {
          lignes.push(`- **Nouveaux liens programme / PDF (${nouveauxLiens.length})** :`)
          for (const lien of nouveauxLiens.slice(0, 10)) {
            lignes.push(`  - \`+\` ${lien}`)
          }
        }
        if (liensSupprimes.length > 0) {
          lignes.push(`- **Liens retirés (${liensSupprimes.length})** :`)
          for (const lien of liensSupprimes.slice(0, 5)) {
            lignes.push(`  - \`-\` ${lien}`)
          }
        }
        if (lignesAjoutees.length > 0) {
          lignes.push(`- **Extraits ajoutés (${lignesAjoutees.length} lignes)** :`)
          for (const txt of lignesAjoutees.slice(0, 8)) {
            lignes.push(`  - \`+\` ${tronquer(txt)}`)
          }
          if (lignesAjoutees.length > 8) {
            lignes.push(`  - … et ${lignesAjoutees.length - 8} autres lignes`)
          }
        }
        if (lignesSupprimees.length > 0) {
          lignes.push(`- **Extraits retirés (${lignesSupprimees.length} lignes)** :`)
          for (const txt of lignesSupprimees.slice(0, 5)) {
            lignes.push(`  - \`-\` ${tronquer(txt)}`)
          }
          if (lignesSupprimees.length > 5) {
            lignes.push(`  - … et ${lignesSupprimees.length - 5} autres lignes`)
          }
        }
      }

      if (r.diffPdf) {
        lignes.push(
          `- **Document PDF mis à jour** : taille ${r.diffPdf.ancienneTaille ?? '?'} → ${r.diffPdf.nouvelleTaille ?? '?'} octets` +
            ` · Last-Modified : \`${r.diffPdf.ancienLastModified ?? 'n/a'}\` → \`${r.diffPdf.nouveauLastModified ?? 'n/a'}\`` +
            ` · SHA-256 : \`${r.diffPdf.ancienneEmpreinte.slice(0, 12)}\` → \`${r.diffPdf.nouvelleEmpreinte.slice(0, 12)}\``,
        )
      }

      lignes.push('')
    }
  }

  if (resultat.nouveaux.length > 0) {
    lignes.push('### Nouvelles sources sans snapshot de référence')
    lignes.push('')
    for (const r of resultat.nouveaux) {
      lignes.push(`- **${r.source.candidatNom}** — ${r.source.libelle} : ${r.source.url}`)
    }
    lignes.push('')
  }

  if (resultat.inaccessiblesInattendus.length > 0) {
    lignes.push('### Sources habituellement accessibles en erreur (vérification requise)')
    lignes.push('')
    for (const r of resultat.inaccessiblesInattendus) {
      lignes.push(
        `- **${r.source.candidatNom}** — ${r.source.libelle} (${r.source.url}) : ${r.raisonInaccessible ?? 'erreur inconnue'}`,
      )
    }
    lignes.push('')
  }

  if (resultat.inaccessiblesAttendus.length > 0) {
    lignes.push('### Sources protégées à vérifier manuellement')
    lignes.push('')
    for (const r of resultat.inaccessiblesAttendus) {
      lignes.push(
        `- **${r.source.candidatNom}** — ${r.source.libelle} (${r.source.url}) : ${r.raisonInaccessible ?? 'accès protégé'}`,
      )
    }
    lignes.push('')
  }

  lignes.push('### Checklist d’intégration')
  lignes.push('')
  lignes.push('- [ ] Vérifier si les changements correspondent à de vraies nouvelles mesures ou chiffrages')
  lignes.push('- [ ] Mettre à jour `src/data/programmesThematiques/*.ts`, `src/data/candidats/*.ts` et `src/data/sources.ts` (`DATE_VERIFICATION`) si nécessaire')
  lignes.push('- [ ] Lancer `bun run veille:update` pour rafraîchir `veille/snapshots.json`')
  lignes.push('- [ ] Valider `bun run lint && bun run typecheck && bun test && bun run build` puis pousser sur `main`')
  lignes.push('')
  lignes.push(`<!-- veille-empreinte:${resultat.empreinteChangements} -->`)

  return lignes.join('\n')
}

export type Recuperation =
  | { ok: true; snapshot: SnapshotSource }
  | { ok: false; codeHttp?: number; raison: string }

export const PAUSE_MEME_HOTE_MS = 60_000

function cleHote(url: string): string {
  return new URL(url).hostname.replace(/^www\./, '')
}

/**
 * Récupère les sources d’un même hôte l’une après l’autre, avec une pause entre deux requêtes ;
 * les hôtes différents restent traités en parallèle. Dès un 403 ou un 429, plus aucune requête
 * n’est envoyée à l’hôte concerné. Les résultats suivent l’ordre des sources.
 */
export async function recupererParHote(
  sources: readonly SourceVeille[],
  recuperer: (source: SourceVeille) => Promise<Recuperation>,
  attendre: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
  pauseMs = PAUSE_MEME_HOTE_MS,
): Promise<Recuperation[]> {
  const parHote = new Map<string, number[]>()
  sources.forEach((source, index) => {
    const hote = cleHote(source.url)
    const indices = parHote.get(hote)
    if (indices) indices.push(index)
    else parHote.set(hote, [index])
  })

  const resultats: Recuperation[] = new Array(sources.length)
  await Promise.all(
    Array.from(parHote, async ([hote, indices]) => {
      let blocage: number | undefined
      for (const [rang, index] of indices.entries()) {
        if (blocage !== undefined) {
          resultats[index] = {
            ok: false,
            raison: `Non interrogée : HTTP ${blocage} reçu sur ${hote}`,
          }
          continue
        }
        if (rang > 0) await attendre(pauseMs)
        const res = await recuperer(sources[index])
        resultats[index] = res
        if (!res.ok && (res.codeHttp === 403 || res.codeHttp === 429)) blocage = res.codeHttp
      }
    }),
  )
  return resultats
}

async function recupererSource(
  source: SourceVeille,
  dateIso: string,
  timeoutMs: number,
): Promise<Recuperation> {
  const controleur = new AbortController()
  const minuteur = setTimeout(() => controleur.abort(), timeoutMs)

  try {
    const reponse = await fetch(source.url, {
      signal: controleur.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': USER_AGENT,
        Accept:
          source.type === 'sitemap'
            ? 'application/xml,text/xml;q=0.9,*/*;q=0.5'
            : source.type === 'pdf'
              ? 'application/pdf,*/*;q=0.5'
              : 'text/html,application/xhtml+xml;q=0.9,*/*;q=0.5',
      },
    })

    if (!reponse.ok) {
      const detail =
        reponse.status === 307 || reponse.status === 403 || reponse.status === 429
          ? `HTTP ${reponse.status} (protection anti-bot ou redirection)`
          : `HTTP ${reponse.status}`
      return { ok: false, codeHttp: reponse.status, raison: detail }
    }

    if (source.type === 'pdf') {
      const octets = new Uint8Array(await reponse.arrayBuffer())
      if (octets.byteLength === 0) {
        return { ok: false, codeHttp: reponse.status, raison: 'PDF vide' }
      }
      const snapshot: SnapshotSource = {
        id: source.id,
        url: source.url,
        type: 'pdf',
        empreinte: sha256(octets),
        verifieLe: dateIso,
        tailleOctets: octets.byteLength,
        lastModified: reponse.headers.get('last-modified') ?? undefined,
        etag: reponse.headers.get('etag') ?? undefined,
      }
      return { ok: true, snapshot }
    }

    const texte = await reponse.text()

    if (source.type === 'sitemap') {
      const entrees = extraireEntreesSitemap(texte, source.filtreUrl, source.ignorerLastmod)
      if (entrees.length === 0 && !/<(urlset|sitemapindex)\b/i.test(texte)) {
        return { ok: false, codeHttp: reponse.status, raison: 'Réponse non XML (sitemap invalide)' }
      }
      const snapshot: SnapshotSource = {
        id: source.id,
        url: source.url,
        type: 'sitemap',
        empreinte: calculerEmpreinteSitemap(entrees),
        verifieLe: dateIso,
        entreesSitemap: entrees,
      }
      return { ok: true, snapshot }
    }

    const normalise = normaliserContenuHtml(texte, reponse.url || source.url)
    const snapshot: SnapshotSource = {
      id: source.id,
      url: source.url,
      type: 'html',
      empreinte: normalise.empreinte,
      verifieLe: dateIso,
      titre: normalise.titre,
      lignesHtml: normalise.lignes,
      liensProgrammes: normalise.liensProgrammes,
    }
    return { ok: true, snapshot }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err)
    return { ok: false, raison: msg.includes('AbortError') ? `Timeout (${timeoutMs} ms)` : msg }
  } finally {
    clearTimeout(minuteur)
  }
}

export function comparerAvecSnapshot(
  source: SourceVeille,
  precedent: SnapshotSource | undefined,
  actuel: SnapshotSource,
): ResultatSourceVeille {
  if (!precedent) {
    return { source, statut: 'nouveau', snapshotActuel: actuel }
  }

  if (precedent.empreinte === actuel.empreinte) {
    return { source, statut: 'inchange', snapshotActuel: actuel }
  }

  if (source.type === 'sitemap') {
    return {
      source,
      statut: 'modifie',
      snapshotActuel: actuel,
      diffSitemap: calculerDiffSitemap(
        precedent.entreesSitemap ?? [],
        actuel.entreesSitemap ?? [],
      ),
    }
  }

  if (source.type === 'html') {
    return {
      source,
      statut: 'modifie',
      snapshotActuel: actuel,
      diffHtml: calculerDiffHtml(
        {
          lignes: precedent.lignesHtml ?? [],
          liensProgrammes: precedent.liensProgrammes ?? [],
        },
        {
          lignes: actuel.lignesHtml ?? [],
          liensProgrammes: actuel.liensProgrammes ?? [],
        },
      ),
    }
  }

  return {
    source,
    statut: 'modifie',
    snapshotActuel: actuel,
    diffPdf: {
      ancienneTaille: precedent.tailleOctets,
      nouvelleTaille: actuel.tailleOctets,
      ancienLastModified: precedent.lastModified,
      nouveauLastModified: actuel.lastModified,
      ancienneEmpreinte: precedent.empreinte,
      nouvelleEmpreinte: actuel.empreinte,
    },
  }
}

async function lireSnapshots(chemin: string): Promise<FichierSnapshots> {
  try {
    const brut = await readFile(chemin, 'utf8')
    return JSON.parse(brut) as FichierSnapshots
  } catch {
    return { version: 1, misAJourLe: '', snapshots: {} }
  }
}

interface OptionsCli {
  updateSnapshots: boolean
  rapportPath?: string
  jsonPath?: string
  candidatFiltre?: string
  timeoutMs: number
}

function parserArgs(argv: readonly string[]): OptionsCli {
  const opts: OptionsCli = { updateSnapshots: false, timeoutMs: 15000 }
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i]
    if (arg === '--update-snapshots' || arg === '--init') {
      opts.updateSnapshots = true
    } else if (arg === '--rapport' && argv[i + 1]) {
      opts.rapportPath = argv[++i]
    } else if (arg === '--json' && argv[i + 1]) {
      opts.jsonPath = argv[++i]
    } else if (arg === '--candidat' && argv[i + 1]) {
      opts.candidatFiltre = argv[++i]
    } else if (arg === '--timeout' && argv[i + 1]) {
      const n = Number(argv[++i])
      if (Number.isFinite(n) && n >= 1000) opts.timeoutMs = n
    }
  }
  return opts
}

async function executerVeille(): Promise<void> {
  const opts = parserArgs(process.argv.slice(2))
  const racine = process.cwd()
  const cheminSources = resolve(racine, 'veille/sources.json')
  const cheminSnapshots = resolve(racine, 'veille/snapshots.json')

  const manifeste = JSON.parse(await readFile(cheminSources, 'utf8')) as ManifesteSourcesVeille
  const fichierSnapshots = await lireSnapshots(cheminSnapshots)
  const dateIso = new Date().toISOString()

  const sourcesCibles = opts.candidatFiltre
    ? manifeste.sources.filter((s) => s.candidatId === opts.candidatFiltre)
    : manifeste.sources

  const recuperations = await recupererParHote(sourcesCibles, (source) =>
    recupererSource(source, dateIso, opts.timeoutMs),
  )
  const resultats: ResultatSourceVeille[] = sourcesCibles.map((source, index) => {
    const res = recuperations[index]
    if (!res.ok) {
      return {
        source,
        statut: 'inaccessible' as const,
        codeHttp: res.codeHttp,
        raisonInaccessible: res.raison,
      }
    }
    return comparerAvecSnapshot(source, fichierSnapshots.snapshots[source.id], res.snapshot)
  })

  const modifies = resultats.filter((r) => r.statut === 'modifie')
  const nouveaux = resultats.filter((r) => r.statut === 'nouveau')
  const inchanges = resultats.filter((r) => r.statut === 'inchange')
  const inaccessiblesAttendus = resultats.filter(
    (r) => r.statut === 'inaccessible' && r.source.inaccessibleAttendu,
  )
  const inaccessiblesInattendus = resultats.filter(
    (r) => r.statut === 'inaccessible' && !r.source.inaccessibleAttendu,
  )

  const empreinteChangements = calculerEmpreinteChangements(
    modifies,
    nouveaux,
    inaccessiblesInattendus,
  )

  const resultatGlobal: ResultatVeille = {
    dateIso,
    resultats,
    modifies,
    nouveaux,
    inaccessiblesInattendus,
    inaccessiblesAttendus,
    inchanges,
    changementsDetectes:
      modifies.length > 0 || nouveaux.length > 0 || inaccessiblesInattendus.length > 0,
    empreinteChangements,
  }

  if (opts.updateSnapshots) {
    const misAJour: Record<string, SnapshotSource> = { ...fichierSnapshots.snapshots }
    for (const r of resultats) {
      if (r.snapshotActuel) {
        misAJour[r.source.id] = r.snapshotActuel
      }
    }
    const sortie: FichierSnapshots = {
      version: 1,
      misAJourLe: dateIso,
      snapshots: Object.fromEntries(
        Object.entries(misAJour).sort(([a], [b]) => a.localeCompare(b)),
      ),
    }
    await mkdir(dirname(cheminSnapshots), { recursive: true })
    await writeFile(cheminSnapshots, `${JSON.stringify(sortie, null, 2)}\n`, 'utf8')
    console.log(
      `Snapshots mis à jour dans veille/snapshots.json (${Object.keys(sortie.snapshots).length} sources enregistrées, ${inaccessiblesAttendus.length} protégées, ${inaccessiblesInattendus.length} en erreur).`,
    )
  }

  const rapport = genererRapportMarkdown(resultatGlobal)

  if (opts.rapportPath) {
    const dest = resolve(racine, opts.rapportPath)
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(dest, `${rapport}\n`, 'utf8')
  }

  if (opts.jsonPath) {
    const dest = resolve(racine, opts.jsonPath)
    await mkdir(dirname(dest), { recursive: true })
    await writeFile(
      dest,
      `${JSON.stringify(
        {
          dateIso: resultatGlobal.dateIso,
          changementsDetectes: resultatGlobal.changementsDetectes,
          empreinteChangements: resultatGlobal.empreinteChangements,
          nbModifies: modifies.length,
          nbNouveaux: nouveaux.length,
          nbInchanges: inchanges.length,
          nbInaccessiblesInattendus: inaccessiblesInattendus.length,
          nbInaccessiblesAttendus: inaccessiblesAttendus.length,
          candidatsTouches: Array.from(
            new Set(
              [...modifies, ...nouveaux, ...inaccessiblesInattendus].map(
                (r) => r.source.candidatNom,
              ),
            ),
          ),
        },
        null,
        2,
      )}\n`,
      'utf8',
    )
  }

  console.log(rapport)
}

if (import.meta.main) {
  executerVeille().catch((err) => {
    console.error('Erreur lors de la veille des programmes :', err)
    process.exit(1)
  })
}
