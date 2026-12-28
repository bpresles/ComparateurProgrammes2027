/** Pure analysis of sitemaps, HTML pages, diffs and Markdown monitoring reports (injected hash). */
import type {
  HtmlDiff,
  SitemapDiff,
  SitemapEntry,
  MonitoringSourceResult,
  MonitoringResult,
  SourceSnapshot,
  MonitoringSource,
} from './types'

export function createMonitoringAnalyzer(sha256: (content: string | Uint8Array) => string) {
  const HTML_ENTITIES: Record<string, string> = {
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

  function decodeHtmlEntities(text: string): string {
    return text.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (match, code: string) => {
      if (code.startsWith('#x') || code.startsWith('#X')) {
        const point = Number.parseInt(code.slice(2), 16)
        return Number.isFinite(point) ? String.fromCodePoint(point) : match
      }
      if (code.startsWith('#')) {
        const point = Number.parseInt(code.slice(1), 10)
        return Number.isFinite(point) ? String.fromCodePoint(point) : match
      }
      return HTML_ENTITIES[code] ?? match
    })
  }

  function normalizeLastmodDate(raw?: string): string | undefined {
    if (!raw) return undefined
    const clean = raw.trim()
    const match = clean.match(/^(\d{4}-\d{2}-\d{2})/)
    return match ? match[1] : clean || undefined
  }

  function extractSitemapEntries(
    xml: string,
    urlFilter?: string,
    ignoreLastmod = false,
  ): SitemapEntry[] {
    const filterRegex = urlFilter ? new RegExp(urlFilter, 'i') : null
    const blocks = xml.match(/<(url|sitemap)\b[^>]*>[\s\S]*?<\/\1>/gi) ?? []
    const byLoc = new Map<string, SitemapEntry>()

    for (const block of blocks) {
      const mLoc = block.match(/<loc>\s*(?:<!\[CDATA\[)?([^<\]]+?)(?:\]\]>)?\s*<\/loc>/i)
      if (!mLoc) continue
      const loc = decodeHtmlEntities(mLoc[1]!.trim())
      if (!loc) continue
      if (filterRegex && !filterRegex.test(loc)) continue

      let lastmod: string | undefined
      if (!ignoreLastmod) {
        const mMod = block.match(/<lastmod>\s*([^<]+?)\s*<\/lastmod>/i)
        lastmod = normalizeLastmodDate(mMod?.[1])
      }

      const existing = byLoc.get(loc)
      if (!existing || (lastmod && (!existing.lastmod || lastmod > existing.lastmod))) {
        byLoc.set(loc, lastmod ? { loc, lastmod } : { loc })
      }
    }

    return Array.from(byLoc.values()).sort((a, b) => a.loc.localeCompare(b.loc))
  }

  function computeSitemapFingerprint(entries: readonly SitemapEntry[]): string {
    const canonical = entries.map((e) => (e.lastmod ? `${e.loc}\t${e.lastmod}` : e.loc)).join('\n')
    return sha256(canonical)
  }

  function computeSitemapDiff(
    previous: readonly SitemapEntry[],
    current: readonly SitemapEntry[],
  ): SitemapDiff {
    const prevMap = new Map(previous.map((e) => [e.loc, e]))
    const currMap = new Map(current.map((e) => [e.loc, e]))

    const added: SitemapEntry[] = []
    const removed: SitemapEntry[] = []
    const modified: { loc: string; previousLastmod?: string; newLastmod?: string }[] = []

    for (const [loc, entry] of currMap) {
      const prev = prevMap.get(loc)
      if (!prev) {
        added.push(entry)
      } else if (prev.lastmod !== entry.lastmod) {
        modified.push({
          loc,
          previousLastmod: prev.lastmod,
          newLastmod: entry.lastmod,
        })
      }
    }

    for (const [loc, entry] of prevMap) {
      if (!currMap.has(loc)) {
        removed.push(entry)
      }
    }

    return { added, removed, modified }
  }

  function extractMainHtmlArea(html: string): string {
    const cleaned = html
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/<(script|style|noscript|svg|template|iframe|form)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')

    const mMain = cleaned.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)
    const mainContent = mMain?.[1]
    if (mainContent && mainContent.replace(/<[^>]+>/g, '').trim().length >= 200) {
      return mainContent
    }

    const mArticle = cleaned.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)
    const articleContent = mArticle?.[1]
    if (articleContent && articleContent.replace(/<[^>]+>/g, '').trim().length >= 200) {
      return articleContent
    }

    const mBody = cleaned.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)
    const body = mBody?.[1] ?? cleaned
    return body.replace(/<(header|footer|nav|aside)\b[^>]*>[\s\S]*?<\/\1>/gi, ' ')
  }

  function extractProgramLinks(html: string, baseUrl: string): string[] {
    const found = new Set<string>()
    const hrefRegex = /href\s*=\s*(?:"([^"]+)"|'([^']+)')/gi
    let match: RegExpExecArray | null

    while ((match = hrefRegex.exec(html)) !== null) {
      const raw = (match[1] ?? match[2] ?? '').trim()
      if (!raw || raw.startsWith('#') || raw.startsWith('mailto:') || raw.startsWith('tel:')) {
        continue
      }
      let absolute: string
      try {
        const u = new URL(raw, baseUrl)
        u.hash = ''
        absolute = u.toString()
      } catch {
        continue
      }
      if (/\.pdf(\?.*)?$/i.test(absolute) || /\/(programme|projet|plans-thematiques|livret)/i.test(absolute)) {
        found.add(absolute)
      }
    }

    return Array.from(found).sort((a, b) => a.localeCompare(b))
  }

  function normalizeHtmlContent(
    html: string,
    baseUrl: string,
  ): {
    title: string
    lines: string[]
    programLinks: string[]
    fingerprint: string
  } {
    const mTitle = html.match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)
    const rawTitle = mTitle?.[1]
    const title = rawTitle ? decodeHtmlEntities(rawTitle.replace(/\s+/g, ' ').trim()) : ''

    const area = extractMainHtmlArea(html)
    const textWithBreaks = area
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(p|h[1-6]|li|tr|div|section|article|blockquote|dd|dt)>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')

    const decoded = decodeHtmlEntities(textWithBreaks)
    const lines: string[] = []
    let lastLine = ''

    for (const raw of decoded.split('\n')) {
      const clean = raw.replace(/\s+/g, ' ').trim()
      if (clean.length < 4) continue
      if (clean === lastLine) continue
      lines.push(clean)
      lastLine = clean
    }

    const programLinks = extractProgramLinks(area, baseUrl)
    const canonical = [
      `TITLE:${title}`,
      '---TEXT---',
      ...lines,
      '---LINKS---',
      ...programLinks,
    ].join('\n')

    return {
      title,
      lines,
      programLinks,
      fingerprint: sha256(canonical),
    }
  }

  function computeHtmlDiff(
    previous: { lines: readonly string[]; programLinks: readonly string[] },
    current: { lines: readonly string[]; programLinks: readonly string[] },
  ): HtmlDiff {
    const prevLines = new Set(previous.lines)
    const currLines = new Set(current.lines)
    const prevLinks = new Set(previous.programLinks)
    const currLinks = new Set(current.programLinks)

    const newLinks = current.programLinks.filter((l) => !prevLinks.has(l))
    const removedLinks = previous.programLinks.filter((l) => !currLinks.has(l))
    const addedLines = current.lines.filter((l) => !prevLines.has(l))
    const removedLines = previous.lines.filter((l) => !currLines.has(l))

    return { newLinks, removedLinks, addedLines, removedLines }
  }

  function truncate(text: string, max = 160): string {
    return text.length <= max ? text : `${text.slice(0, max - 1).trimEnd()}…`
  }

  function computeChangesFingerprint(
    modifiedItems: readonly MonitoringSourceResult[],
    newItems: readonly MonitoringSourceResult[],
    unexpectedUnreachables: readonly MonitoringSourceResult[],
  ): string {
    const parts: string[] = []
    for (const r of [...modifiedItems, ...newItems]) {
      parts.push(`${r.status}:${r.source.id}:${r.currentSnapshot?.fingerprint ?? ''}`)
    }
    for (const r of unexpectedUnreachables) {
      parts.push(`inaccessible:${r.source.id}:${r.httpStatus ?? r.unreachableReason ?? ''}`)
    }
    parts.sort((a, b) => a.localeCompare(b))
    return sha256(parts.join('\n')).slice(0, 16)
  }

  function generateMarkdownReport(result: MonitoringResult): string {
    const lines: string[] = []
    const dateDay = result.dateIso.slice(0, 10)

    lines.push(`## Veille automatique des programmes 2027 — ${dateDay}`)
    lines.push('')
    lines.push(
      `- **Sources modifiées** : ${result.modifiedItems.length}` +
        ` · **Nouvelles sources** : ${result.newItems.length}` +
        ` · **Inchangées** : ${result.unchanged.length}` +
        ` · **Erreurs inattendues** : ${result.unexpectedUnreachables.length}` +
        ` · **Contrôle manuel attendu** : ${result.expectedUnreachables.length}`,
    )
    lines.push(`- **Empreinte du lot de changements** : \`${result.changesFingerprint}\``)
    lines.push('')

    if (result.modifiedItems.length > 0) {
      lines.push('### Changements détectés sur les sites officiels')
      lines.push('')

      for (const r of result.modifiedItems) {
        lines.push(
          `#### ${r.source.candidateName} — ${r.source.label} (\`${r.source.id}\`)`,
        )
        lines.push(`- Source : ${r.source.url}`)

        if (r.sitemapDiff) {
          const { added, removed, modified } = r.sitemapDiff
          if (added.length > 0) {
            lines.push(`- **Nouvelles pages (${added.length})** :`)
            for (const e of added.slice(0, 15)) {
              lines.push(`  - \`+\` ${e.loc}${e.lastmod ? ` *(${e.lastmod})*` : ''}`)
            }
            if (added.length > 15) lines.push(`  - … et ${added.length - 15} autres`)
          }
          if (modified.length > 0) {
            lines.push(`- **Pages mises à jour (${modified.length})** :`)
            for (const e of modified.slice(0, 15)) {
              lines.push(
                `  - \`~\` ${e.loc} (${e.previousLastmod ?? 'n/a'} → ${e.newLastmod ?? 'n/a'})`,
              )
            }
            if (modified.length > 15) lines.push(`  - … et ${modified.length - 15} autres`)
          }
          if (removed.length > 0) {
            lines.push(`- **Pages retirées (${removed.length})** :`)
            for (const e of removed.slice(0, 10)) {
              lines.push(`  - \`-\` ${e.loc}`)
            }
            if (removed.length > 10) lines.push(`  - … et ${removed.length - 10} autres`)
          }
        }

        if (r.htmlDiff) {
          const { newLinks, removedLinks, addedLines, removedLines } = r.htmlDiff
          if (newLinks.length > 0) {
            lines.push(`- **Nouveaux liens programme / PDF (${newLinks.length})** :`)
            for (const link of newLinks.slice(0, 10)) {
              lines.push(`  - \`+\` ${link}`)
            }
          }
          if (removedLinks.length > 0) {
            lines.push(`- **Liens retirés (${removedLinks.length})** :`)
            for (const link of removedLinks.slice(0, 5)) {
              lines.push(`  - \`-\` ${link}`)
            }
          }
          if (addedLines.length > 0) {
            lines.push(`- **Extraits ajoutés (${addedLines.length} lignes)** :`)
            for (const txt of addedLines.slice(0, 8)) {
              lines.push(`  - \`+\` ${truncate(txt)}`)
            }
            if (addedLines.length > 8) {
              lines.push(`  - … et ${addedLines.length - 8} autres lignes`)
            }
          }
          if (removedLines.length > 0) {
            lines.push(`- **Extraits retirés (${removedLines.length} lignes)** :`)
            for (const txt of removedLines.slice(0, 5)) {
              lines.push(`  - \`-\` ${truncate(txt)}`)
            }
            if (removedLines.length > 5) {
              lines.push(`  - … et ${removedLines.length - 5} autres lignes`)
            }
          }
        }

        if (r.pdfDiff) {
          lines.push(
            `- **Document PDF mis à jour** : taille ${r.pdfDiff.previousSize ?? '?'} → ${r.pdfDiff.newSize ?? '?'} octets` +
              ` · Last-Modified : \`${r.pdfDiff.previousLastModified ?? 'n/a'}\` → \`${r.pdfDiff.newLastModified ?? 'n/a'}\`` +
              ` · SHA-256 : \`${r.pdfDiff.previousFingerprint.slice(0, 12)}\` → \`${r.pdfDiff.newFingerprint.slice(0, 12)}\``,
          )
        }

        lines.push('')
      }
    }

    if (result.newItems.length > 0) {
      lines.push('### Nouvelles sources sans snapshot de référence')
      lines.push('')
      for (const r of result.newItems) {
        lines.push(`- **${r.source.candidateName}** — ${r.source.label} : ${r.source.url}`)
      }
      lines.push('')
    }

    if (result.unexpectedUnreachables.length > 0) {
      lines.push('### Sources habituellement accessibles en erreur (vérification requise)')
      lines.push('')
      for (const r of result.unexpectedUnreachables) {
        lines.push(
          `- **${r.source.candidateName}** — ${r.source.label} (${r.source.url}) : ${r.unreachableReason ?? 'erreur inconnue'}`,
        )
      }
      lines.push('')
    }

    if (result.expectedUnreachables.length > 0) {
      lines.push('### Sources protégées à vérifier manuellement')
      lines.push('')
      for (const r of result.expectedUnreachables) {
        lines.push(
          `- **${r.source.candidateName}** — ${r.source.label} (${r.source.url}) : ${r.unreachableReason ?? 'accès protégé'}`,
        )
      }
      lines.push('')
    }

    lines.push('### Checklist d’intégration')
    lines.push('')
    lines.push('- [ ] Vérifier si les changements correspondent à de vraies nouvelles mesures ou chiffrages')
    lines.push('- [ ] Mettre à jour `src/adapters/secondary/static/data/thematicPrograms/*.ts`, `src/adapters/secondary/static/data/candidates/*.ts` et `src/adapters/secondary/static/data/sources.ts` (`VERIFICATION_DATE`) si nécessaire')
    lines.push('- [ ] Lancer `bun run watch:update` pour rafraîchir `veille/snapshots.json`')
    lines.push('- [ ] Valider `bun run lint && bun run typecheck && bun test && bun run build` puis pousser sur `main`')
    lines.push('')
    lines.push(`<!-- veille-empreinte:${result.changesFingerprint} -->`)

    return lines.join('\n')
  }

  function compareWithSnapshot(
    source: MonitoringSource,
    previous: SourceSnapshot | undefined,
    current: SourceSnapshot,
  ): MonitoringSourceResult {
    if (!previous) {
      return { source, status: 'new', currentSnapshot: current }
    }

    if (previous.fingerprint === current.fingerprint) {
      return { source, status: 'unchanged', currentSnapshot: current }
    }

    if (source.type === 'sitemap') {
      return {
        source,
        status: 'modified',
        currentSnapshot: current,
        sitemapDiff: computeSitemapDiff(
          previous.sitemapEntries ?? [],
          current.sitemapEntries ?? [],
        ),
      }
    }

    if (source.type === 'html') {
      return {
        source,
        status: 'modified',
        currentSnapshot: current,
        htmlDiff: computeHtmlDiff(
          {
            lines: previous.htmlLines ?? [],
            programLinks: previous.programLinks ?? [],
          },
          {
            lines: current.htmlLines ?? [],
            programLinks: current.programLinks ?? [],
          },
        ),
      }
    }

    return {
      source,
      status: 'modified',
      currentSnapshot: current,
      pdfDiff: {
        previousSize: previous.sizeBytes,
        newSize: current.sizeBytes,
        previousLastModified: previous.lastModified,
        newLastModified: current.lastModified,
        previousFingerprint: previous.fingerprint,
        newFingerprint: current.fingerprint,
      },
    }
  }

  return {
    decodeHtmlEntities,
    normalizeLastmodDate,
    extractSitemapEntries,
    computeSitemapFingerprint,
    computeSitemapDiff,
    normalizeHtmlContent,
    computeHtmlDiff,
    computeChangesFingerprint,
    generateMarkdownReport,
    compareWithSnapshot,
  }
}

export type MonitoringAnalyzer = ReturnType<typeof createMonitoringAnalyzer>
