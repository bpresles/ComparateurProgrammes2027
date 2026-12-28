import { readdirSync, readFileSync, statSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'bun:test'
import ts from 'typescript'
import { CANDIDATES } from './adapters/secondary/static/data/candidates'
import { DOCUMENTED_AXIS_IDS_BY_CANDIDATE } from './adapters/secondary/static/data/coverageEntries'
import { SOURCE_COUNT } from './adapters/secondary/static/data/sourceMetadata'
import { SOURCE_SUMMARIES } from './adapters/secondary/static/data/sourceSummaries'
import { SOURCES } from './adapters/secondary/static/data/sources'
import { TAX_SCHEDULES } from './adapters/secondary/static/data/taxBrackets'
import { PROGRAM_CATEGORIES } from './adapters/secondary/static/data/thematicPrograms/categories'
import { THEMATIC_PROGRAMS } from './adapters/secondary/static/data/thematicPrograms'
import type { SourceId } from './domain/shared/types'
import { CANDIDATE_SLUGS_SET, PROGRAM_SLUGS_SET } from './domain/navigation/slugs'
import { PODIUM_CANDIDATES_META, PODIUM_CATEGORIES_META } from './domain/sharing/lightweightCatalog'

const RACINE = process.cwd()

type Couche = 'domain' | 'application' | 'primary' | 'secondary' | 'composition' | 'autre'

function listProductionFiles(dir: string, acc: string[] = []): string[] {
  for (const entree of readdirSync(dir)) {
    const plein = path.join(dir, entree)
    const st = statSync(plein)
    if (st.isDirectory()) {
      if (entree === 'node_modules' || entree === 'dist' || entree === '.git') continue
      listProductionFiles(plein, acc)
    } else if (
      /\.(ts|tsx)$/.test(entree) &&
      !entree.includes('.test.') &&
      !entree.endsWith('.d.ts')
    ) {
      acc.push(plein)
    }
  }
  return acc
}

function layerOf(relPath: string): Couche {
  const n = relPath.replaceAll('\\', '/')
  if (n.startsWith('src/domain/')) return 'domain'
  if (n.startsWith('src/application/')) return 'application'
  if (n.startsWith('src/adapters/primary/')) return 'primary'
  if (n.startsWith('src/adapters/secondary/')) return 'secondary'
  if (n.startsWith('src/composition/')) return 'composition'
  return 'autre'
}

interface ExtractedImports {
  readonly all: string[]
  readonly runtime: string[]
}

function isTypeOnlyImportDeclaration(node: ts.ImportDeclaration): boolean {
  const clause = node.importClause
  if (!clause) return false
  if (clause.isTypeOnly) return true
  if (
    !clause.name &&
    clause.namedBindings &&
    ts.isNamedImports(clause.namedBindings) &&
    clause.namedBindings.elements.length > 0 &&
    clause.namedBindings.elements.every((el) => el.isTypeOnly)
  ) {
    return true
  }
  return false
}

function isTypeOnlyExportDeclaration(node: ts.ExportDeclaration): boolean {
  if (node.isTypeOnly) return true
  if (
    node.exportClause &&
    ts.isNamedExports(node.exportClause) &&
    node.exportClause.elements.length > 0 &&
    node.exportClause.elements.every((el) => el.isTypeOnly)
  ) {
    return true
  }
  return false
}

function extractImportsAst(filePath: string, source: string): ExtractedImports {
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true)
  const all: string[] = []
  const runtime: string[] = []

  function visit(node: ts.Node): void {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const spec = node.moduleSpecifier.text
      all.push(spec)
      if (!isTypeOnlyImportDeclaration(node)) {
        runtime.push(spec)
      }
    } else if (
      ts.isExportDeclaration(node) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      const spec = node.moduleSpecifier.text
      all.push(spec)
      if (!isTypeOnlyExportDeclaration(node)) {
        runtime.push(spec)
      }
    } else if (
      ts.isCallExpression(node) &&
      node.expression.kind === ts.SyntaxKind.ImportKeyword
    ) {
      const specNode = node.arguments[0]
      if (specNode !== undefined && ts.isStringLiteralLike(specNode)) {
        const spec = specNode.text
        all.push(spec)
        runtime.push(spec)
      }
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return { all, runtime }
}

function resolveRelative(fichierAbs: string, spec: string): string | null {
  if (!spec.startsWith('.')) return null
  const specSansQuery = spec.split('?')[0] ?? spec
  const specSansJs = specSansQuery.replace(/\.js$/, '')
  const base = path.resolve(path.dirname(fichierAbs), specSansQuery)
  const baseSansJs = path.resolve(path.dirname(fichierAbs), specSansJs)
  const candidats = [
    base,
    `${baseSansJs}.ts`,
    `${baseSansJs}.tsx`,
    `${base}.ts`,
    `${base}.tsx`,
    `${base}.json`,
    path.join(baseSansJs, 'index.ts'),
    path.join(baseSansJs, 'index.tsx'),
  ]
  for (const c of candidats) {
    try {
      if (statSync(c).isFile()) {
        return path.relative(RACINE, c).replaceAll('\\', '/')
      }
    } catch {
      /* essayer le candidat suivant */
    }
  }
  return path.relative(RACINE, base).replaceAll('\\', '/')
}

const FORBIDDEN_GLOBALS = new Set([
  'window',
  'document',
  'localStorage',
  'sessionStorage',
  'navigator',
  'fetch',
  'globalThis',
  'location',
  'history',
  'setTimeout',
  'clearTimeout',
  'AbortController',
  'RequestInit',
])

function isMemberOrPropertyName(node: ts.Identifier): boolean {
  const parent = node.parent
  if (!parent) return false
  if (ts.isPropertyAccessExpression(parent) && parent.name === node) return true
  if (ts.isPropertyAssignment(parent) && parent.name === node) return true
  if (ts.isPropertySignature(parent) && parent.name === node) return true
  if (ts.isPropertyDeclaration(parent) && parent.name === node) return true
  if (ts.isMethodSignature(parent) && parent.name === node) return true
  if (ts.isMethodDeclaration(parent) && parent.name === node) return true
  if (ts.isGetAccessorDeclaration(parent) && parent.name === node) return true
  if (ts.isSetAccessorDeclaration(parent) && parent.name === node) return true
  if (ts.isBindingElement(parent) && parent.propertyName === node) return true
  if (ts.isParameter(parent) && parent.name === node) return true
  if (ts.isQualifiedName(parent) && parent.right === node) return true
  return false
}

function findPurityViolations(filePath: string, source: string): string[] {
  const sourceFile = ts.createSourceFile(filePath, source, ts.ScriptTarget.Latest, true)
  const found: string[] = []

  function visit(node: ts.Node): void {
    if (ts.isIdentifier(node)) {
      if (FORBIDDEN_GLOBALS.has(node.text) && !isMemberOrPropertyName(node)) {
        found.push(`${filePath} contient ${node.text}`)
      }
    } else if (ts.isPropertyAccessExpression(node)) {
      if (ts.isIdentifier(node.expression)) {
        const obj = node.expression.text
        const prop = node.name.text
        if (obj === 'process' && prop === 'env') {
          found.push(`${filePath} contient process.env`)
        } else if (obj === 'crypto' && prop === 'getRandomValues') {
          found.push(`${filePath} contient crypto.getRandomValues`)
        } else if (obj === 'Math' && prop === 'random') {
          found.push(`${filePath} contient Math.random`)
        } else if (obj === 'Date' && prop === 'now') {
          found.push(`${filePath} contient Date.now`)
        } else if (obj === 'console') {
          found.push(`${filePath} contient console.${prop}`)
        }
      } else if (
        node.expression.kind === ts.SyntaxKind.MetaProperty &&
        node.name.text === 'env'
      ) {
        found.push(`${filePath} contient import.meta.env`)
      }
    } else if (
      ts.isNewExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === 'Date'
    ) {
      found.push(`${filePath} contient new Date`)
    }
    ts.forEachChild(node, visit)
  }

  visit(sourceFile)
  return found
}

function reachable(departRel: string, graphe: Map<string, string[]>): Set<string> {
  const vus = new Set<string>()
  const file = [departRel]
  while (file.length > 0) {
    const courant = file.shift()!
    if (vus.has(courant)) continue
    vus.add(courant)
    for (const voisin of graphe.get(courant) ?? []) {
      if (!vus.has(voisin)) file.push(voisin)
    }
  }
  return vus
}

describe('Garde-fous d’architecture hexagonale', () => {
  const fichiers = [
    ...listProductionFiles(path.join(RACINE, 'src')),
    ...listProductionFiles(path.join(RACINE, 'api')),
    ...listProductionFiles(path.join(RACINE, 'scripts')),
    path.join(RACINE, 'middleware.ts'),
  ]

  const grapheRel = new Map<string, string[]>()
  const grapheRuntime = new Map<string, string[]>()
  const grapheBrut = new Map<string, string[]>()

  for (const abs of fichiers) {
    const rel = path.relative(RACINE, abs).replaceAll('\\', '/')
    const contenu = readFileSync(abs, 'utf8')
    const { all: specs, runtime: specsRuntime } = extractImportsAst(rel, contenu)
    grapheBrut.set(rel, specs)
    const cibles: string[] = []
    for (const spec of specs) {
      const cible = resolveRelative(abs, spec)
      if (cible) cibles.push(cible)
    }
    grapheRel.set(rel, cibles)

    const ciblesRuntime: string[] = []
    for (const spec of specsRuntime) {
      // Les imports `?url` de Vite produisent uniquement une chaîne URL d'asset, pas un module JS/JSON embarqué
      if (spec.endsWith('?url')) continue
      const cible = resolveRelative(abs, spec)
      if (cible) ciblesRuntime.push(cible)
    }
    grapheRuntime.set(rel, ciblesRuntime)
  }

  it('respecte strictement le sens des dépendances entre couches', () => {
    const violations: string[] = []
    for (const [rel, specs] of grapheBrut.entries()) {
      const couche = layerOf(rel)
      const abs = path.join(RACINE, rel)

      for (const spec of specs) {
        if (couche === 'domain' || couche === 'application') {
          if (/^(react|react-dom|lucide-react|@vercel\/|node:)/.test(spec)) {
            violations.push(`${rel} -> ${spec} (dépendance externe interdite dans ${couche})`)
          }
        }
        const cible = resolveRelative(abs, spec)
        if (!cible) continue
        const coucheCible = layerOf(cible)

        if (couche === 'domain' && coucheCible !== 'domain') {
          violations.push(`${rel} -> ${cible} (domain ne peut importer que domain)`)
        } else if (
          couche === 'application' &&
          coucheCible !== 'domain' &&
          coucheCible !== 'application'
        ) {
          violations.push(`${rel} -> ${cible} (application ne peut importer que domain/application)`)
        } else if (
          couche === 'primary' &&
          (coucheCible === 'secondary' || coucheCible === 'composition')
        ) {
          violations.push(`${rel} -> ${cible} (primary ne peut importer ni secondary ni composition)`)
        } else if (
          couche === 'secondary' &&
          (coucheCible === 'primary' || coucheCible === 'composition')
        ) {
          violations.push(`${rel} -> ${cible} (secondary ne peut importer ni primary ni composition)`)
        }
      }
    }
    expect(violations).toEqual([])
  })

  function findCycles(graphe: Map<string, string[]>): string[][] {
    const etat = new Map<string, 0 | 1 | 2>()
    const pile: string[] = []
    const cycles: string[][] = []

    function dfs(noeud: string): void {
      etat.set(noeud, 1)
      pile.push(noeud)
      for (const voisin of graphe.get(noeud) ?? []) {
        if (!graphe.has(voisin)) continue
        const st = etat.get(voisin) ?? 0
        if (st === 1) {
          const idx = pile.indexOf(voisin)
          cycles.push(pile.slice(idx))
        } else if (st === 0) {
          dfs(voisin)
        }
      }
      pile.pop()
      etat.set(noeud, 2)
    }

    for (const noeud of graphe.keys()) {
      if ((etat.get(noeud) ?? 0) === 0) dfs(noeud)
    }
    return cycles
  }

  it('ne contient aucun cycle de dépendances traversant une frontière de couche', () => {
    const cyclesInterCouches = findCycles(grapheRel)
      .filter((cycle) => new Set(cycle.map(layerOf)).size > 1)
      .map((cycle) => [...cycle, cycle[0]].join(' -> '))
    expect(cyclesInterCouches).toEqual([])
  })

  it('ne contient aucun cycle de modules, y compris intra-couche (imports runtime)', () => {
    // Les imports de types (effacés à la compilation) sont exclus : certains contrats React
    // (props de pages ↔ contexte) et domaines forment des cycles de types légitimes.
    const cycles = findCycles(grapheRuntime)
      .map((cycle) => [...cycle, cycle[0]].join(' -> '))
      .sort()
    expect(cycles).toEqual([])
  })

  it('interdit les globaux navigateur/Node/env dans src/domain/ et src/application/', () => {
    const violations: string[] = []
    for (const abs of fichiers) {
      const rel = path.relative(RACINE, abs).replaceAll('\\', '/')
      if (!rel.startsWith('src/domain/') && !rel.startsWith('src/application/')) continue
      violations.push(...findPurityViolations(rel, readFileSync(abs, 'utf8')))
    }
    expect(violations).toEqual([])
  })

  it('préserve l’isolation des bundles (client principal, serverless, edge)', () => {
    // 1. Client principal & sous-composition navigateur : jamais proposalDictionary.json, ingestion/ ni monitoring/ à l'exécution
    for (const entree of ['src/main.tsx', 'src/composition/browser.ts', 'src/composition/myCandidate.ts']) {
      const atteints = reachable(entree, grapheRuntime)
      for (const f of atteints) {
        expect(f).not.toContain('proposalDictionary.json')
        expect(f).not.toContain('src/domain/ingestion/')
        expect(f).not.toContain('src/domain/monitoring/')
      }
    }

    // 2. Serverless & Edge : jamais static/data/, aiExports, programs/, ingestion/, monitoring/ ni myCandidate/
    for (const entree of ['api/podium.ts', 'api/og-podium.ts', 'middleware.ts']) {
      const atteints = reachable(entree, grapheRuntime)
      for (const f of atteints) {
        expect(f).not.toContain('src/adapters/secondary/static/data/')
        expect(f).not.toContain('src/domain/publication/aiExports.ts')
        expect(f).not.toContain('src/domain/programs/')
        expect(f).not.toContain('src/domain/ingestion/')
        expect(f).not.toContain('src/domain/monitoring/')
        expect(f).not.toContain('src/domain/myCandidate/')
      }
    }

    // 3. api/podium.ts : jamais @vercel/og ni satoriOgCardRenderer
    const podiumReach = reachable('api/podium.ts', grapheRuntime)
    for (const f of podiumReach) {
      expect(f).not.toContain('satoriOgCardRenderer')
      for (const spec of grapheBrut.get(f) ?? []) {
        expect(spec).not.toContain('@vercel/og')
      }
    }
  })

  it('impose les extensions .js explicites sur tous les imports ESM de Vercel (middleware et api/)', () => {
    const violations: string[] = []
    for (const entree of ['middleware.ts', 'api/podium.ts', 'api/og-podium.ts']) {
      const atteints = reachable(entree, grapheRel)
      for (const rel of atteints) {
        for (const spec of grapheBrut.get(rel) ?? []) {
          if (spec.startsWith('.') && !/\.(?:js|mjs|cjs|json)$/.test(spec)) {
            violations.push(`${rel} -> ${spec} (extension .js requise en ESM NodeNext/Vercel)`)
          }
        }
      }
    }
    expect(violations).toEqual([])
  })

  it('maintient la synchronisation des données légères avec les référentiels complets', () => {
    expect(SOURCE_COUNT).toBe(Object.keys(SOURCES).length)

    const referenced = new Set<SourceId>()
    for (const candidate of CANDIDATES) {
      for (const ref of candidate.primaryRefs) referenced.add(ref)
      for (const measure of candidate.measures) {
        for (const ref of measure.notice?.refs ?? []) referenced.add(ref)
        for (const ref of measure.dispute?.refs ?? []) referenced.add(ref)
      }
    }
    for (const schedule of Object.values(TAX_SCHEDULES)) {
      if (!schedule) continue
      referenced.add(schedule.incomeTax.sourceId)
      referenced.add(schedule.csg.sourceId)
    }
    for (const id of referenced) {
      const full = SOURCES[id]
      expect(full).toBeDefined()
      expect(SOURCE_SUMMARIES[id]).toEqual({
        id: full.id,
        author: full.author,
        title: full.title,
        date: full.date,
        url: full.url,
      })
    }

    for (const candidate of CANDIDATES) {
      const documented = Object.values(THEMATIC_PROGRAMS)
        .flatMap((category) => category.measuresByCandidate[candidate.id])
        .filter((measure) => measure.precisionLevel !== 'non-precise')
        .map((measure) => measure.axisId)
      expect(DOCUMENTED_AXIS_IDS_BY_CANDIDATE[candidate.id]).toEqual(documented)
    }
  })

  it('maintient une synchronisation 1-à-1 entre catalogue léger / slugs et référentiels complets', () => {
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

    expect(CANDIDATE_SLUGS_SET.size).toBe(CANDIDATES.length)
    expect(PROGRAM_SLUGS_SET.size).toBe(PROGRAM_CATEGORIES.length - 1) // economie est sur '/'
  })

  it('impose des noms de dossiers et de fichiers en anglais dans src/, api/ et scripts/', () => {
    const frenchTokens =
      /(?:^|[-_/A-Z])(?:macroeconomie|programmes|registre|moncandidat|partage|veille|statique|navigateur|serveur|methode|methodologie|classement|comparateur|mentions|appreciation|bulletin|bareme|foyer|propositions|dictionnaire|saisie|brouillon|etape|tiroir|ecart|cout|chiffrage|mesures|fiche|panneau|graphiques|composants|donnees|referentiel|conteneur|chargeur|partager|exporter|synchroniser|prerendre|soumettre)(?:$|[-_/A-Z.])/i
    const allowedCandidateNames = new Set([
      'glucksmann',
      'lepen',
      'lisnard',
      'melenchon',
      'philippe',
      'polony',
      'retailleau',
    ])
    const violations: string[] = []
    const checkTree = (dir: string) => {
      for (const entry of readdirSync(dir)) {
        if (entry === 'node_modules' || entry === 'dist' || entry === '.git') continue
        const full = path.join(dir, entry)
        const st = statSync(full)
        const base = entry.replace(/\.(?:test\.)?(?:tsx?|json)$/, '').toLowerCase()
        if (!allowedCandidateNames.has(base) && frenchTokens.test(entry)) {
          violations.push(path.relative(RACINE, full).replaceAll('\\', '/'))
        }
        if (st.isDirectory()) checkTree(full)
      }
    }
    checkTree(path.join(RACINE, 'src'))
    checkTree(path.join(RACINE, 'api'))
    checkTree(path.join(RACINE, 'scripts'))
    expect(violations).toEqual([])
  })
})
