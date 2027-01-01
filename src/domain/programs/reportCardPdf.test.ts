import { readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'bun:test'
import { CANDIDATES } from '../../adapters/secondary/static/data/candidates'
import { createTestModules } from '../../composition/testHelper'
import { formatNumber } from '../shared/formatting'
import { SLUG_BY_CANDIDATE } from '../navigation/slugs'
import type { ProgramCategoryId } from './types'
import { buildReportCardPdf, type PdfHandwritingFonts } from './reportCardPdf'

const kalamRegular = new Uint8Array(
  readFileSync(path.join(process.cwd(), 'src/assets/fonts/kalam-regular.ttf')),
)
const kalamBold = new Uint8Array(
  readFileSync(path.join(process.cwd(), 'src/assets/fonts/kalam-bold.ttf')),
)
const logoJpeg = new Uint8Array(
  readFileSync(path.join(process.cwd(), 'src/assets/balivernologie-logo.jpg')),
)
const KALAM_FONTS: PdfHandwritingFonts = {
  regular: kalamRegular,
  bold: kalamBold,
}

function decodeLatin1(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('latin1')
}

/** Décode les séquences octales PDF (`\351`, `\234`…) hors flux binaires `/FontFile2` pour vérifier le texte. */
function unescapePdfTextStreams(rawLatin1: string): string {
  const streams: string[] = []
  for (const m of rawLatin1.matchAll(/<< \/Length \d+ >>\nstream\n([\s\S]*?)\nendstream/g)) {
    streams.push(m[1]!)
  }
  const combined = streams.join('\n')
  const literals = [...combined.matchAll(/\((?:\\.|[^\\()])*\)/g)].map((m) => m[0]!.slice(1, -1))
  return literals
    .map((lit) =>
      lit
        .replace(/\\([0-7]{3})/g, (_, oct: string) => {
          const code = Number.parseInt(oct, 8)
          if (code === 0x80) return '€'
          if (code === 0x8c) return 'Œ'
          if (code === 0x92) return '’'
          if (code === 0x93) return '“'
          if (code === 0x94) return '”'
          if (code === 0x96) return '–'
          if (code === 0x97) return '—'
          if (code === 0x9c) return 'œ'
          return String.fromCharCode(code)
        })
        .replace(/\\([\\()])/g, '$1'),
    )
    .join(' ')
}

function assertValidXref(bytes: Uint8Array): string {
  const raw = decodeLatin1(bytes)
  expect(raw.startsWith('%PDF-1.4\n')).toBe(true)
  expect(raw.endsWith('%%EOF\n')).toBe(true)

  const startXrefMatch = raw.match(/startxref\n(\d+)\n%%EOF\n$/)
  expect(startXrefMatch).not.toBeNull()
  const xrefOffset = Number.parseInt(startXrefMatch![1]!, 10)
  expect(raw.slice(xrefOffset, xrefOffset + 5)).toBe('xref\n')

  const xrefSection = raw.slice(xrefOffset, raw.indexOf('\ntrailer\n', xrefOffset))
  const xrefLines = xrefSection.split('\n')
  const headerMatch = xrefLines[1]!.match(/^0 (\d+)$/)
  expect(headerMatch).not.toBeNull()
  const size = Number.parseInt(headerMatch![1]!, 10)
  expect(xrefLines[2]).toBe('0000000000 65535 f ')

  for (let objId = 1; objId < size; objId++) {
    const line = xrefLines[2 + objId]!
    expect(line).toMatch(/^\d{10} 00000 n $/)
    const offset = Number.parseInt(line.slice(0, 10), 10)
    expect(raw.slice(offset, offset + `${objId} 0 obj\n`.length)).toBe(`${objId} 0 obj\n`)
  }
  return raw
}

describe('Générateur PDF 1.4 vectoriel des bulletins avec Kalam embarqué (buildReportCardPdf)', () => {
  const { computeComparison, reportCard, programs } = createTestModules()
  const cmpRupture = computeComparison('rupture')
  const cmpMedian = computeComparison('median')
  const categories = programs.listCategories()
  const byId = programs.getCategoriesById()
  const axesCountByCategory = Object.fromEntries(
    (Object.keys(byId) as ProgramCategoryId[]).map((id) => [id, byId[id].axes.length]),
  ) as Record<ProgramCategoryId, number>

  it('génère un PDF 1.4 valide avec Kalam /FontFile2, logo JPEG /DCTDecode, xref exacte et libellés concours pour les 7 candidats', () => {
    for (const cand of CANDIDATES) {
      const fond = reportCard.buildReportCard(cmpRupture, cand.id, 'fond')
      const forme = reportCard.buildReportCard(cmpMedian, cand.id, 'forme')
      const slug = SLUG_BY_CANDIDATE[cand.id]

      const file = buildReportCardPdf({
        fondReportCard: fond,
        formeReportCard: forme,
        candidateSlug: slug,
        candidateColorHex: cand.lightColor,
        totalCandidates: CANDIDATES.length,
        axesCountByCategory,
        handwritingFonts: KALAM_FONTS,
        logoJpeg,
      })

      expect(file.fileName).toBe(`bulletin-${slug}-2027.pdf`)
      expect(file.bytes).toBeInstanceOf(Uint8Array)
      expect(file.bytes.buffer).toBeInstanceOf(ArrayBuffer)

      const raw = assertValidXref(file.bytes)

      // Polices TrueType Kalam + logo JPEG DCTDecode embarqués
      expect(raw).toContain('/Subtype /TrueType')
      expect(raw).toContain('/BaseFont /Kalam-Regular')
      expect(raw).toContain('/BaseFont /Kalam-Bold')
      expect(raw).toContain('/FontFile2 ')
      expect(raw).toContain(`/Length1 ${kalamRegular.byteLength}`)
      expect(raw).toContain(`/Length1 ${kalamBold.byteLength}`)
      expect(raw).toContain('/Type /XObject /Subtype /Image /Width 300 /Height 300')
      expect(raw).toContain('/Filter /DCTDecode')
      expect(raw).toContain(`/Length ${logoJpeg.byteLength}`)
      expect(raw).toContain('/Im1 Do')

      // Catalogue, Info et nombre de pages >= 2
      expect(raw).toContain('/Root 1 0 R')
      expect(raw).toContain('/Info 3 0 R')
      expect(raw).toContain('/Type /Pages')
      const countMatch = raw.match(/\/Type \/Pages \/Kids \[[^\]]+\] \/Count (\d+)/)
      expect(countMatch).not.toBeNull()
      expect(Number.parseInt(countMatch![1]!, 10)).toBeGreaterThanOrEqual(2)

      // Vérification encodage WinAnsi dans les flux texte (é, ’)
      expect(raw).toContain('\\351')
      expect(raw).toContain('\\222')

      const decoded = unescapePdfTextStreams(raw)
      expect(decoded).not.toContain('ÉPREUVE NATIONALE')
      expect(decoded).toContain('SESSION 2027')
      expect(decoded).toContain('CONCOURS DES PRÉSIDENTIELLES 2027')
      expect(decoded).toContain('ÉPREUVE · IMPACT SUR LE FOND')
      expect(decoded).toContain('ÉPREUVE · QUALITÉ FORMELLE ET CRÉDIBILITÉ')
      expect(decoded).toContain('Volet 1 / 2')
      expect(decoded).toContain('Volet 2 / 2')
      expect(decoded).toContain('Formation :')
      expect(decoded).toContain('Classement :')
      expect(decoded).toContain('Mention :')

      const estFeminin = cand.id === 'lepen' || cand.id === 'polony'
      expect(decoded).toContain(estFeminin ? 'Candidate :' : 'Candidat :')
      if (fond.rank === 1) {
        expect(decoded).toContain(estFeminin ? '1re sur 7' : '1er sur 7')
      }

      expect(decoded).toContain(`${formatNumber(fond.scoreOutOf20, 1)}`)
      expect(decoded).toContain(`${formatNumber(fond.scoreOutOf100, 1)} / 100`)
      expect(decoded).toContain(`${formatNumber(forme.scoreOutOf20, 1)}`)
      expect(decoded).toContain(`${formatNumber(forme.scoreOutOf100, 1)} / 100`)

      for (const cat of categories) {
        const occurrences = decoded.split(cat.label).length - 1
        expect(occurrences).toBeGreaterThanOrEqual(2)
      }

      // Exclusions strictes
      expect(decoded).not.toContain('Chiffrage budgétaire et sources')
      expect(decoded).not.toContain('Comparer les autres candidats')
      expect(decoded).not.toContain('Navigation principale')
      expect(decoded).not.toContain('Plan du site')
    }
  })

  it('encode € (\\200) et œ (\\234), distingue RECALÉ / ADMIS pour Marine Le Pen et gère le repli sans handwritingFonts', () => {
    const melFond = reportCard.buildReportCard(cmpRupture, 'melenchon', 'fond')
    const melForme = reportCard.buildReportCard(cmpMedian, 'melenchon', 'forme')
    const melPdf = buildReportCardPdf({
      fondReportCard: melFond,
      formeReportCard: melForme,
      candidateSlug: SLUG_BY_CANDIDATE.melenchon,
      candidateColorHex: '#ff2800',
      totalCandidates: CANDIDATES.length,
      axesCountByCategory,
      handwritingFonts: KALAM_FONTS,
      logoJpeg,
    })
    const melRaw = decodeLatin1(melPdf.bytes)
    expect(melRaw).toContain('\\200') // €
    expect(melRaw).toContain('\\234') // œ

    const lepenFond = reportCard.buildReportCard(cmpRupture, 'lepen', 'fond')
    const lepenForme = reportCard.buildReportCard(cmpMedian, 'lepen', 'forme')
    const lepenPdf = buildReportCardPdf({
      fondReportCard: lepenFond,
      formeReportCard: lepenForme,
      candidateSlug: SLUG_BY_CANDIDATE.lepen,
      candidateColorHex: '#070d24',
      totalCandidates: CANDIDATES.length,
      axesCountByCategory,
      handwritingFonts: KALAM_FONTS,
      logoJpeg,
    })
    const lepenDecoded = unescapePdfTextStreams(decodeLatin1(lepenPdf.bytes))
    expect(lepenDecoded).toContain('RECALÉ')
    expect(lepenDecoded).toContain('ADMIS')
    expect(lepenDecoded).toContain('Candidate :')

    // Repli gracieux sur Times-Italic / Times-BoldItalic et sans image si handwritingFonts et logoJpeg sont absents
    const fallbackPdf = buildReportCardPdf({
      fondReportCard: melFond,
      formeReportCard: melForme,
      candidateSlug: SLUG_BY_CANDIDATE.melenchon,
      candidateColorHex: '#ff2800',
      totalCandidates: CANDIDATES.length,
      axesCountByCategory,
    })
    const fallbackRaw = assertValidXref(fallbackPdf.bytes)
    expect(fallbackRaw).toContain('/BaseFont /Times-Italic')
    expect(fallbackRaw).toContain('/BaseFont /Times-BoldItalic')
    expect(fallbackRaw).not.toContain('/FontFile2')
    expect(fallbackRaw).not.toContain('/Subtype /Image')
    expect(fallbackRaw).not.toContain('/Im1 Do')
  })
})
