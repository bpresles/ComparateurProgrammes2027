/**
 * Générateur PDF 1.4 vectoriel pur pour les deux bulletins de notes d’un candidat
 * (Volet 1 / 2 — Impact sur le fond ; Volet 2 / 2 — Qualité formelle et crédibilité),
 * avec embarquement TrueType `/FontFile2` de la police manuscrite Kalam.
 * Zéro dépendance externe, zéro global navigateur, compatible CSP stricte.
 */
import { formatNumber } from '../shared/formatting'
import { degreeGradeLabel, examResultLabel, type DegreeGrade, type GradeLevel } from './scoringGrade'
import type { CandidateReportCard, ReportCardPoint } from './reportCard'
import {
  candidateRoleLabel,
  CONCOURS_FILIERE_FOND,
  CONCOURS_FILIERE_FORME,
  CONCOURS_METHOD_FORME,
  CONCOURS_SESSION,
  CONCOURS_TITLE,
  concoursMethodFond,
  formatRankOrdinal,
  REPORT_CARD_VISA,
} from './reportCardLabels'
import type { ProgramCategoryId } from './types'

export interface PdfHandwritingFonts {
  readonly regular: Uint8Array
  readonly bold: Uint8Array
}

export interface ReportCardPdfInput {
  readonly fondReportCard: CandidateReportCard
  readonly formeReportCard: CandidateReportCard
  readonly candidateSlug: string
  readonly candidateColorHex: string
  readonly totalCandidates: number
  readonly axesCountByCategory: Readonly<Record<ProgramCategoryId, number>>
  readonly handwritingFonts?: PdfHandwritingFonts
  readonly logoJpeg?: Uint8Array
}

export interface ReportCardPdfFile {
  readonly fileName: string
  readonly bytes: Uint8Array<ArrayBuffer>
}

// --- Constantes géométriques A4 portrait (en points PDF) -------------------------------------------------

const PAGE_W = 595.28
const PAGE_H = 841.89
const MARGIN_X = 31
const MARGIN_TOP = 31
const MARGIN_BOTTOM = 36
const CONTENT_W = PAGE_W - MARGIN_X * 2 // 533.28 pt

const COL1_W = 98
const COL2_W = 58
const COL3_W = CONTENT_W - COL1_W - COL2_W // 377.28 pt
const COL3_PAD_X = 6
const POINTS_COL_GAP = 9.28
const POINTS_COL_W = (COL3_W - COL3_PAD_X * 2 - POINTS_COL_GAP) / 2 // 178 pt

// --- Palette concours Balivernologie (papier clair) ------------------------------------------------------

type Rgb = readonly [number, number, number]

const COLOR_INK: Rgb = hexToRgb('#111827')
const COLOR_INK_SOFT: Rgb = hexToRgb('#374151')
const COLOR_SLATE: Rgb = hexToRgb('#475569')
const COLOR_MUTED: Rgb = hexToRgb('#64748B')
const COLOR_BRAND: Rgb = hexToRgb('#1E3A5F')
const COLOR_BRAND_LIGHT: Rgb = hexToRgb('#7FB0F0')
const COLOR_BRAND_SOFT: Rgb = hexToRgb('#EEF3F8')
const COLOR_BRAND_BORDER: Rgb = hexToRgb('#B8C7D9')
const COLOR_SLATE_BORDER: Rgb = hexToRgb('#CBD5E1')
const COLOR_LINE_LIGHT: Rgb = hexToRgb('#E2E8F0')
const COLOR_SURFACE: Rgb = hexToRgb('#FFFFFF')
const COLOR_CLOSING_BG: Rgb = hexToRgb('#F8FAFC')
const COLOR_VERT: Rgb = hexToRgb('#166534')
const COLOR_ORANGE: Rgb = hexToRgb('#B45309')
const COLOR_ROUGE: Rgb = hexToRgb('#991B1B')

function hexToRgb(hex: string): Rgb {
  const clean = hex.trim().replace(/^#/, '')
  const full =
    clean.length === 3
      ? `${clean[0]}${clean[0]}${clean[1]}${clean[1]}${clean[2]}${clean[2]}`
      : clean
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return COLOR_INK
  return [
    Number.parseInt(full.slice(0, 2), 16) / 255,
    Number.parseInt(full.slice(2, 4), 16) / 255,
    Number.parseInt(full.slice(4, 6), 16) / 255,
  ]
}

function mixWithWhite(rgb: Rgb, ratio: number): Rgb {
  return [
    1 - ratio * (1 - rgb[0]),
    1 - ratio * (1 - rgb[1]),
    1 - ratio * (1 - rgb[2]),
  ]
}

function mentionRgb(color: DegreeGrade['color']): Rgb {
  if (color === 'vert') return COLOR_VERT
  if (color === 'orange') return COLOR_ORANGE
  return COLOR_ROUGE
}

function gradeLabel(mention: DegreeGrade): string {
  return mention.level === 'felicitations' ? 'Très bien' : mention.short
}

function fmtColor(rgb: Rgb): string {
  return `${rgb[0].toFixed(3)} ${rgb[1].toFixed(3)} ${rgb[2].toFixed(3)}`
}

function fmtNum(n: number): string {
  return n.toFixed(2)
}

// --- Polices Standard-14, encodage CP1252 / WinAnsi & parseur TrueType pur -------------------------------

type PdfFontId = 'F1' | 'F2' | 'F3' | 'F4' | 'F5' | 'F6'

const CP1252_EXTRA: Readonly<Record<number, number>> = {
  0x20ac: 0x80, // €
  0x201a: 0x82, // ‚
  0x0192: 0x83, // ƒ
  0x201e: 0x84, // „
  0x2026: 0x85, // …
  0x2020: 0x86, // †
  0x2021: 0x87, // ‡
  0x02c6: 0x88, // ˆ
  0x2030: 0x89, // ‰
  0x0160: 0x8a, // Š
  0x2039: 0x8b, // ‹
  0x0152: 0x8c, // Œ
  0x017d: 0x8e, // Ž
  0x2018: 0x91, // ‘
  0x2019: 0x92, // ’
  0x201c: 0x93, // “
  0x201d: 0x94, // ”
  0x2022: 0x95, // •
  0x2013: 0x96, // –
  0x2014: 0x97, // —
  0x2212: 0x96, // − -> –
  0x02dc: 0x98, // ˜
  0x2122: 0x99, // ™
  0x0161: 0x9a, // š
  0x203a: 0x9b, // ›
  0x0153: 0x9c, // œ
  0x017e: 0x9e, // ž
  0x0178: 0x9f, // Ÿ
  0x202f: 0xa0, // espace fine insécable -> NBSP
  0x2009: 0xa0, // espace fine -> NBSP
}

const WINANSI_TO_UNICODE: readonly number[] = (() => {
  const arr = new Array<number>(256).fill(0x0020)
  for (let b = 0x20; b <= 0x7e; b++) arr[b] = b
  for (let b = 0xa0; b <= 0xff; b++) arr[b] = b
  for (const [unicodeStr, byteVal] of Object.entries(CP1252_EXTRA)) {
    const unicode = Number(unicodeStr)
    if (byteVal >= 0x80 && byteVal <= 0x9f && unicode !== 0x2212) {
      arr[byteVal] = unicode
    }
  }
  return arr
})()

function normalizeForPdf(text: string): string {
  return text.replace(/→/g, '->').replace(/\r\n/g, '\n').replace(/\r/g, '\n')
}

function charToWinAnsiByte(ch: string): number {
  const code = ch.codePointAt(0) ?? 0x3f
  if (code >= 0x20 && code <= 0x7e) return code
  if (code >= 0xa0 && code <= 0xff) return code
  const mapped = CP1252_EXTRA[code]
  if (mapped !== undefined) return mapped
  return 0x3f
}

function encodeWinAnsiLiteral(rawText: string): string {
  const text = normalizeForPdf(rawText)
  let out = '('
  for (const ch of text) {
    const b = charToWinAnsiByte(ch)
    if (b === 0x5c) out += '\\\\'
    else if (b === 0x28) out += '\\('
    else if (b === 0x29) out += '\\)'
    else if (b >= 0x20 && b <= 0x7e) out += String.fromCharCode(b)
    else out += `\\${b.toString(8).padStart(3, '0')}`
  }
  out += ')'
  return out
}

interface ParsedTrueTypeFont {
  readonly baseName: string
  readonly ttfBytes: Uint8Array
  readonly bbox: readonly [number, number, number, number]
  readonly ascent: number
  readonly descent: number
  readonly capHeight: number
  readonly italicAngle: number
  readonly stemV: number
  /** Largeurs en millièmes d’em pour les octets WinAnsi 32..255 (longueur 224). */
  readonly widths32to255: readonly number[]
}

function parseTrueTypeFont(
  ttfBytes: Uint8Array,
  baseName: string,
  stemV: number,
): ParsedTrueTypeFont {
  const dv = new DataView(ttfBytes.buffer, ttfBytes.byteOffset, ttfBytes.byteLength)
  const numTables = dv.getUint16(4, false)
  const tables = new Map<string, { offset: number; length: number }>()

  for (let i = 0; i < numTables; i++) {
    const entryOff = 12 + i * 16
    const tag = String.fromCharCode(
      ttfBytes[entryOff]!,
      ttfBytes[entryOff + 1]!,
      ttfBytes[entryOff + 2]!,
      ttfBytes[entryOff + 3]!,
    )
    tables.set(tag, {
      offset: dv.getUint32(entryOff + 8, false),
      length: dv.getUint32(entryOff + 12, false),
    })
  }

  const head = tables.get('head')!
  const hhea = tables.get('hhea')!
  const maxp = tables.get('maxp')!
  const hmtx = tables.get('hmtx')!
  const cmap = tables.get('cmap')!
  const post = tables.get('post')!
  const os2 = tables.get('OS/2')

  const unitsPerEm = dv.getUint16(head.offset + 18, false)
  const toEm = (v: number) => Math.round((v * 1000) / unitsPerEm)

  const xMin = toEm(dv.getInt16(head.offset + 36, false))
  const yMin = toEm(dv.getInt16(head.offset + 38, false))
  const xMax = toEm(dv.getInt16(head.offset + 40, false))
  const yMax = toEm(dv.getInt16(head.offset + 42, false))

  const ascent = toEm(dv.getInt16(hhea.offset + 4, false))
  const descent = toEm(dv.getInt16(hhea.offset + 6, false))
  const numHMetrics = dv.getUint16(hhea.offset + 34, false)
  void dv.getUint16(maxp.offset + 4, false)

  const italicAngle = Number((dv.getInt32(post.offset + 4, false) / 65536).toFixed(2))
  let capHeight = Math.round(ascent * 0.72)
  if (os2 && os2.length >= 90 && dv.getUint16(os2.offset, false) >= 2) {
    const rawCap = dv.getInt16(os2.offset + 88, false)
    if (rawCap > 0) capHeight = toEm(rawCap)
  }

  // Localiser subtable cmap format 4 (priorité platform 3 / encoding 1)
  const cmapTablesCount = dv.getUint16(cmap.offset + 2, false)
  let subOffset = -1
  for (let i = 0; i < cmapTablesCount; i++) {
    const recOff = cmap.offset + 4 + i * 8
    const platformId = dv.getUint16(recOff, false)
    const encodingId = dv.getUint16(recOff + 2, false)
    const relOffset = dv.getUint32(recOff + 4, false)
    const absOff = cmap.offset + relOffset
    const format = dv.getUint16(absOff, false)
    if (format === 4 && platformId === 3 && encodingId === 1) {
      subOffset = absOff
      break
    }
    if (format === 4 && subOffset === -1) subOffset = absOff
  }

  const glyphIdForUnicode = (codePoint: number): number => {
    if (subOffset === -1 || codePoint > 0xffff) return 0
    const segCount = dv.getUint16(subOffset + 6, false) / 2
    const endCodeBase = subOffset + 14
    const startCodeBase = endCodeBase + segCount * 2 + 2
    const idDeltaBase = startCodeBase + segCount * 2
    const idRangeOffsetBase = idDeltaBase + segCount * 2

    for (let i = 0; i < segCount; i++) {
      const endCode = dv.getUint16(endCodeBase + i * 2, false)
      if (codePoint > endCode) continue
      const startCode = dv.getUint16(startCodeBase + i * 2, false)
      if (codePoint < startCode) return 0
      const idDelta = dv.getInt16(idDeltaBase + i * 2, false)
      const rangeOffset = dv.getUint16(idRangeOffsetBase + i * 2, false)
      if (rangeOffset === 0) {
        return (codePoint + idDelta) & 0xffff
      }
      const glyphAddr = idRangeOffsetBase + i * 2 + rangeOffset + (codePoint - startCode) * 2
      const glyphId = dv.getUint16(glyphAddr, false)
      return glyphId === 0 ? 0 : (glyphId + idDelta) & 0xffff
    }
    return 0
  }

  const advanceWidthEm = (glyphId: number): number => {
    const idx = Math.min(glyphId, numHMetrics - 1)
    const rawAdv = dv.getUint16(hmtx.offset + idx * 4, false)
    return toEm(rawAdv)
  }

  const widths32to255: number[] = []
  for (let b = 32; b <= 255; b++) {
    const unicode = WINANSI_TO_UNICODE[b]!
    const gid = glyphIdForUnicode(unicode)
    widths32to255.push(advanceWidthEm(gid))
  }

  return {
    baseName,
    ttfBytes,
    bbox: [xMin, yMin, xMax, yMax],
    ascent,
    descent,
    capHeight,
    italicAngle,
    stemV,
    widths32to255,
  }
}

// Largeurs Adobe Standard-14 (millièmes d’em, codes ASCII 32..126)
const AFM_HELVETICA: readonly number[] = [
  278, 278, 355, 556, 556, 889, 667, 191, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 278, 278, 584, 584, 584, 556,
  1015, 667, 667, 722, 722, 667, 611, 778, 722, 278, 500, 667, 556, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 278, 278, 278, 469, 556,
  333, 556, 556, 500, 556, 556, 278, 556, 556, 222, 222, 500, 222, 833, 556, 556,
  556, 556, 333, 500, 278, 556, 500, 722, 500, 500, 500, 334, 260, 334, 584,
]

const AFM_HELVETICA_BOLD: readonly number[] = [
  278, 333, 474, 556, 556, 889, 722, 238, 333, 333, 389, 584, 278, 333, 278, 278,
  556, 556, 556, 556, 556, 556, 556, 556, 556, 556, 333, 333, 584, 584, 584, 611,
  975, 722, 722, 722, 722, 667, 611, 778, 722, 278, 556, 722, 611, 833, 722, 778,
  667, 778, 722, 667, 611, 722, 667, 944, 667, 667, 611, 333, 278, 333, 584, 556,
  333, 556, 611, 556, 611, 556, 333, 611, 611, 278, 278, 556, 278, 889, 611, 611,
  611, 611, 389, 556, 333, 611, 556, 778, 556, 556, 500, 389, 280, 389, 584,
]

const AFM_TIMES_ITALIC: readonly number[] = [
  250, 333, 420, 500, 500, 833, 778, 214, 333, 333, 500, 675, 250, 333, 250, 278,
  500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 333, 333, 675, 675, 675, 500,
  920, 611, 611, 667, 722, 611, 611, 722, 722, 333, 444, 667, 556, 833, 667, 722,
  611, 722, 611, 500, 556, 722, 611, 833, 611, 556, 556, 389, 278, 389, 422, 500,
  333, 500, 500, 444, 500, 444, 278, 500, 500, 278, 278, 444, 278, 722, 500, 500,
  500, 500, 389, 389, 278, 500, 444, 667, 444, 444, 389, 400, 275, 400, 541,
]

const AFM_TIMES_BOLD_ITALIC: readonly number[] = [
  250, 389, 555, 500, 500, 833, 778, 278, 333, 333, 500, 570, 250, 333, 250, 278,
  500, 500, 500, 500, 500, 500, 500, 500, 500, 500, 333, 333, 570, 570, 570, 500,
  832, 667, 667, 667, 722, 667, 667, 722, 778, 389, 500, 667, 611, 889, 722, 722,
  611, 722, 667, 556, 611, 722, 667, 889, 667, 611, 611, 333, 278, 333, 570, 500,
  333, 500, 500, 444, 500, 444, 333, 500, 556, 278, 278, 500, 278, 778, 556, 500,
  500, 500, 389, 389, 278, 556, 444, 667, 500, 444, 389, 348, 220, 348, 570,
]

const EXTRA_WIDTHS_HELVETICA: Readonly<Record<string, number>> = {
  '€': 556,
  '…': 1000,
  Œ: 1000,
  œ: 944,
  '‘': 222,
  '’': 222,
  '“': 333,
  '”': 333,
  '•': 350,
  '–': 556,
  '—': 1000,
  '−': 556,
  '«': 556,
  '»': 556,
  '·': 278,
  '°': 400,
  '\u00A0': 278,
  '\u202F': 278,
  '\u2009': 278,
}

const EXTRA_WIDTHS_HELVETICA_BOLD: Readonly<Record<string, number>> = {
  '€': 556,
  '…': 1000,
  Œ: 1000,
  œ: 944,
  '‘': 278,
  '’': 278,
  '“': 474,
  '”': 474,
  '•': 350,
  '–': 556,
  '—': 1000,
  '−': 556,
  '«': 556,
  '»': 556,
  '·': 333,
  '°': 400,
  '\u00A0': 278,
  '\u202F': 278,
  '\u2009': 278,
}

const EXTRA_WIDTHS_TIMES_ITALIC: Readonly<Record<string, number>> = {
  '€': 500,
  '…': 889,
  Œ: 944,
  œ: 722,
  '‘': 333,
  '’': 333,
  '“': 556,
  '”': 556,
  '•': 350,
  '–': 500,
  '—': 889,
  '−': 500,
  '«': 500,
  '»': 500,
  '·': 250,
  '°': 400,
  '\u00A0': 250,
  '\u202F': 250,
  '\u2009': 250,
}

const EXTRA_WIDTHS_TIMES_BOLD_ITALIC: Readonly<Record<string, number>> = {
  '€': 500,
  '…': 1000,
  Œ: 944,
  œ: 778,
  '‘': 333,
  '’': 333,
  '“': 555,
  '”': 555,
  '•': 350,
  '–': 500,
  '—': 1000,
  '−': 500,
  '«': 500,
  '»': 500,
  '·': 250,
  '°': 400,
  '\u00A0': 250,
  '\u202F': 250,
  '\u2009': 250,
}

interface FontMetricsLookup {
  readonly kalamRegular?: ParsedTrueTypeFont
  readonly kalamBold?: ParsedTrueTypeFont
}

function charWidthThousandths(
  ch: string,
  font: PdfFontId,
  metrics: FontMetricsLookup,
): number {
  if (font === 'F3' && metrics.kalamRegular) {
    const b = charToWinAnsiByte(ch)
    if (b >= 32 && b <= 255) return metrics.kalamRegular.widths32to255[b - 32]!
  }
  if (font === 'F4' && metrics.kalamBold) {
    const b = charToWinAnsiByte(ch)
    if (b >= 32 && b <= 255) return metrics.kalamBold.widths32to255[b - 32]!
  }
  if (font === 'F5') return 600

  const extraMap =
    font === 'F2'
      ? EXTRA_WIDTHS_HELVETICA_BOLD
      : font === 'F3'
        ? EXTRA_WIDTHS_TIMES_ITALIC
        : font === 'F4'
          ? EXTRA_WIDTHS_TIMES_BOLD_ITALIC
          : EXTRA_WIDTHS_HELVETICA
  const extra = extraMap[ch]
  if (extra !== undefined) return extra

  const table =
    font === 'F2'
      ? AFM_HELVETICA_BOLD
      : font === 'F3'
        ? AFM_TIMES_ITALIC
        : font === 'F4'
          ? AFM_TIMES_BOLD_ITALIC
          : AFM_HELVETICA

  let code = ch.charCodeAt(0)
  if (code < 32 || code > 126) {
    const base = ch.normalize('NFD').charAt(0)
    code = base.charCodeAt(0)
  }
  if (code >= 32 && code <= 126) {
    return table[code - 32]!
  }
  return 556
}

function measureWidth(
  rawText: string,
  font: PdfFontId,
  size: number,
  metrics: FontMetricsLookup,
): number {
  const text = normalizeForPdf(rawText)
  let sum = 0
  for (const ch of text) {
    sum += charWidthThousandths(ch, font, metrics)
  }
  return (sum * size) / 1000
}

function splitLongToken(
  token: string,
  font: PdfFontId,
  size: number,
  maxWidth: number,
  metrics: FontMetricsLookup,
): string[] {
  const parts: string[] = []
  let current = ''
  for (const ch of token) {
    const next = current + ch
    if (current.length > 0 && measureWidth(next, font, size, metrics) > maxWidth) {
      parts.push(current)
      current = ch
    } else {
      current = next
    }
  }
  if (current) parts.push(current)
  return parts
}

function wrapText(
  rawText: string,
  font: PdfFontId,
  size: number,
  maxWidth: number,
  metrics: FontMetricsLookup,
): string[] {
  const text = normalizeForPdf(rawText)
  if (!text) return []
  const lines: string[] = []
  const paragraphs = text.split('\n')

  for (const paragraph of paragraphs) {
    const trimmed = paragraph.trim()
    if (!trimmed) {
      lines.push('')
      continue
    }
    const words = trimmed.split(/ +/)
    let currentLine = ''

    for (const word of words) {
      if (!word) continue
      const candidate = currentLine ? `${currentLine} ${word}` : word
      if (measureWidth(candidate, font, size, metrics) <= maxWidth) {
        currentLine = candidate
      } else {
        if (currentLine) {
          lines.push(currentLine)
        }
        if (measureWidth(word, font, size, metrics) <= maxWidth) {
          currentLine = word
        } else {
          const chunks = splitLongToken(word, font, size, maxWidth, metrics)
          for (let i = 0; i < chunks.length - 1; i++) {
            lines.push(chunks[i]!)
          }
          currentLine = chunks[chunks.length - 1] ?? ''
        }
      }
    }
    if (currentLine) lines.push(currentLine)
  }

  return lines
}

// --- Constructeur de flux de contenu vectoriel PDF --------------------------------------------------------

class PdfPageCanvas {
  readonly commands: string[] = []
  private readonly metrics: FontMetricsLookup

  constructor(metrics: FontMetricsLookup) {
    this.metrics = metrics
  }

  fillRect(x: number, y: number, w: number, h: number, rgb: Rgb): void {
    this.commands.push(`${fmtColor(rgb)} rg ${fmtNum(x)} ${fmtNum(y)} ${fmtNum(w)} ${fmtNum(h)} re f`)
  }

  strokeRect(x: number, y: number, w: number, h: number, rgb: Rgb, lineWidth = 0.75): void {
    this.commands.push(
      `${fmtNum(lineWidth)} w ${fmtColor(rgb)} RG ${fmtNum(x)} ${fmtNum(y)} ${fmtNum(w)} ${fmtNum(h)} re S`,
    )
  }

  fillRoundedRect(x: number, y: number, w: number, h: number, r: number, rgb: Rgb): void {
    this.commands.push(`${fmtColor(rgb)} rg ${this.roundedRectPath(x, y, w, h, r)} f`)
  }

  strokeRoundedRect(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    rgb: Rgb,
    lineWidth = 0.75,
  ): void {
    this.commands.push(
      `${fmtNum(lineWidth)} w ${fmtColor(rgb)} RG ${this.roundedRectPath(x, y, w, h, r)} S`,
    )
  }

  private roundedRectPath(x: number, y: number, w: number, h: number, r: number): string {
    const k = 0.5522847498 * r
    return [
      `${fmtNum(x + r)} ${fmtNum(y)} m`,
      `${fmtNum(x + w - r)} ${fmtNum(y)} l`,
      `${fmtNum(x + w - r + k)} ${fmtNum(y)} ${fmtNum(x + w)} ${fmtNum(y + r - k)} ${fmtNum(x + w)} ${fmtNum(y + r)} c`,
      `${fmtNum(x + w)} ${fmtNum(y + h - r)} l`,
      `${fmtNum(x + w)} ${fmtNum(y + h - r + k)} ${fmtNum(x + w - r + k)} ${fmtNum(y + h)} ${fmtNum(x + w - r)} ${fmtNum(y + h)} c`,
      `${fmtNum(x + r)} ${fmtNum(y + h)} l`,
      `${fmtNum(x + r - k)} ${fmtNum(y + h)} ${fmtNum(x)} ${fmtNum(y + h - r + k)} ${fmtNum(x)} ${fmtNum(y + h - r)} c`,
      `${fmtNum(x)} ${fmtNum(y + r)} l`,
      `${fmtNum(x)} ${fmtNum(y + r - k)} ${fmtNum(x + r - k)} ${fmtNum(y)} ${fmtNum(x + r)} ${fmtNum(y)} c`,
    ].join(' ')
  }

  drawLine(x1: number, y1: number, x2: number, y2: number, rgb: Rgb, lineWidth = 0.6): void {
    this.commands.push(
      `${fmtNum(lineWidth)} w ${fmtColor(rgb)} RG ${fmtNum(x1)} ${fmtNum(y1)} m ${fmtNum(x2)} ${fmtNum(y2)} l S`,
    )
  }

  circlePath(cx: number, cy: number, r: number): string {
    const k = 0.5522847498 * r
    return [
      `${fmtNum(cx + r)} ${fmtNum(cy)} m`,
      `${fmtNum(cx + r)} ${fmtNum(cy + k)} ${fmtNum(cx + k)} ${fmtNum(cy + r)} ${fmtNum(cx)} ${fmtNum(cy + r)} c`,
      `${fmtNum(cx - k)} ${fmtNum(cy + r)} ${fmtNum(cx - r)} ${fmtNum(cy + k)} ${fmtNum(cx - r)} ${fmtNum(cy)} c`,
      `${fmtNum(cx - r)} ${fmtNum(cy - k)} ${fmtNum(cx - k)} ${fmtNum(cy - r)} ${fmtNum(cx)} ${fmtNum(cy - r)} c`,
      `${fmtNum(cx + k)} ${fmtNum(cy - r)} ${fmtNum(cx + r)} ${fmtNum(cy - k)} ${fmtNum(cx + r)} ${fmtNum(cy)} c`,
    ].join(' ')
  }

  fillCircle(cx: number, cy: number, r: number, rgb: Rgb): void {
    this.commands.push(`${fmtColor(rgb)} rg ${this.circlePath(cx, cy, r)} f`)
  }

  strokeCircle(cx: number, cy: number, r: number, rgb: Rgb, lineWidth = 1): void {
    this.commands.push(`${fmtNum(lineWidth)} w ${fmtColor(rgb)} RG ${this.circlePath(cx, cy, r)} S`)
  }

  fillStar(cx: number, cy: number, rOuter: number, rInner: number, rgb: Rgb): void {
    const pts: string[] = []
    for (let i = 0; i < 10; i++) {
      const angle = Math.PI / 2 + (i * Math.PI) / 5
      const r = i % 2 === 0 ? rOuter : rInner
      const px = cx + r * Math.cos(angle)
      const py = cy + r * Math.sin(angle)
      pts.push(`${fmtNum(px)} ${fmtNum(py)} ${i === 0 ? 'm' : 'l'}`)
    }
    this.commands.push(`${fmtColor(rgb)} rg ${pts.join(' ')} h f`)
  }

  drawText(text: string, x: number, y: number, font: PdfFontId, size: number, rgb: Rgb): void {
    if (!text) return
    this.commands.push(
      `BT /${font} ${fmtNum(size)} Tf ${fmtColor(rgb)} rg 1 0 0 1 ${fmtNum(x)} ${fmtNum(y)} Tm ${encodeWinAnsiLiteral(text)} Tj ET`,
    )
  }

  drawCenteredText(
    text: string,
    cx: number,
    y: number,
    font: PdfFontId,
    size: number,
    rgb: Rgb,
  ): void {
    const w = measureWidth(text, font, size, this.metrics)
    this.drawText(text, cx - w / 2, y, font, size, rgb)
  }

  drawRightText(
    text: string,
    rightX: number,
    y: number,
    font: PdfFontId,
    size: number,
    rgb: Rgb,
  ): void {
    const w = measureWidth(text, font, size, this.metrics)
    this.drawText(text, rightX - w, y, font, size, rgb)
  }

  drawLines(
    lines: readonly string[],
    x: number,
    startY: number,
    lineHeight: number,
    font: PdfFontId,
    size: number,
    rgb: Rgb,
  ): number {
    let y = startY
    for (const line of lines) {
      if (line) this.drawText(line, x, y, font, size, rgb)
      y -= lineHeight
    }
    return y
  }

  withRotation(cx: number, cy: number, deg: number, draw: () => void): void {
    const rad = (deg * Math.PI) / 180
    const cos = Math.cos(rad)
    const sin = Math.sin(rad)
    this.commands.push(
      `q ${cos.toFixed(5)} ${sin.toFixed(5)} ${(-sin).toFixed(5)} ${cos.toFixed(5)} ${fmtNum(cx)} ${fmtNum(cy)} cm`,
    )
    draw()
    this.commands.push('Q')
  }

  drawJpegImage(x: number, yBottom: number, w: number, h: number): void {
    this.commands.push(`q ${fmtNum(w)} 0 0 ${fmtNum(h)} ${fmtNum(x)} ${fmtNum(yBottom)} cm /Im1 Do Q`)
  }

  buildStream(): string {
    return this.commands.join('\n')
  }
}

// --- Parseur d’en-tête JPEG (SOF0..SOF3) & tampons vectoriels --------------------------------------------

interface ParsedJpegImage {
  readonly bytes: Uint8Array
  readonly width: number
  readonly height: number
}

function parseJpegDimensions(bytes: Uint8Array): ParsedJpegImage | null {
  if (bytes.byteLength < 4 || bytes[0] !== 0xff || bytes[1] !== 0xd8) return null
  let pos = 2
  while (pos + 1 < bytes.byteLength) {
    if (bytes[pos] !== 0xff) return null
    while (pos < bytes.byteLength && bytes[pos] === 0xff) pos++
    if (pos >= bytes.byteLength) return null
    const marker = bytes[pos++]!
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd8)) continue
    if (marker === 0xd9 || marker === 0xda) break
    if (pos + 1 >= bytes.byteLength) return null
    const segLen = (bytes[pos]! << 8) | bytes[pos + 1]!
    if (segLen < 2 || pos + segLen > bytes.byteLength) return null
    if (marker >= 0xc0 && marker <= 0xc3) {
      if (segLen < 7) return null
      const height = (bytes[pos + 3]! << 8) | bytes[pos + 4]!
      const width = (bytes[pos + 5]! << 8) | bytes[pos + 6]!
      return width > 0 && height > 0 ? { bytes, width, height } : null
    }
    pos += segLen
  }
  return null
}

const STAMP_TEXTS: Readonly<Record<GradeLevel, { high: string; center: readonly string[] }>> = {
  felicitations: { high: 'FÉLICITATIONS', center: ['TRÈS BIEN'] },
  'tres-bien': { high: 'ÉVALUATION', center: ['TRÈS BIEN'] },
  bien: { high: 'ÉVALUATION', center: ['BIEN'] },
  'assez-bien': { high: 'ÉVALUATION', center: ['ASSEZ', 'BIEN'] },
  passable: { high: 'ÉVALUATION', center: ['PASSABLE'] },
  insuffisant: { high: 'ÉVALUATION', center: ['INSUFFISANT'] },
  'tres-insuffisant': { high: 'ÉVALUATION', center: ['TRÈS', 'INSUFFISANT'] },
}

function drawArcText(
  canvas: PdfPageCanvas,
  text: string,
  radius: number,
  font: PdfFontId,
  size: number,
  rgb: Rgb,
  top: boolean,
  metrics: FontMetricsLookup,
): void {
  const chars = [...text]
  const widths = chars.map((ch) => Math.max(2.2, measureWidth(ch, font, size, metrics) + 0.55))
  const totalWidth = widths.reduce((a, b) => a + b, 0)
  let pos = -totalWidth / 2

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i]!
    const w = widths[i]!
    const arcCenter = pos + w / 2
    const theta = top ? Math.PI / 2 - arcCenter / radius : -Math.PI / 2 + arcCenter / radius
    const px = radius * Math.cos(theta)
    const py = radius * Math.sin(theta)
    const deg = top
      ? ((theta - Math.PI / 2) * 180) / Math.PI
      : ((theta + Math.PI / 2) * 180) / Math.PI
    canvas.withRotation(px, py, deg, () => {
      canvas.drawCenteredText(ch, 0, -size * 0.34, font, size, rgb)
    })
    pos += w
  }
}

function drawGradeStamp(
  canvas: PdfPageCanvas,
  cx: number,
  cy: number,
  scoreOutOf100: number,
  metrics: FontMetricsLookup,
): void {
  const mention = degreeGradeLabel(scoreOutOf100)
  const rgb = mentionRgb(mention.color)
  const fillRgb = mixWithWhite(rgb, 0.08)
  const { high, center } = STAMP_TEXTS[mention.level]

  canvas.withRotation(cx, cy, -10, () => {
    canvas.fillCircle(0, 0, 25.5, fillRgb)
    canvas.strokeCircle(0, 0, 25.5, rgb, 1.35)
    canvas.strokeCircle(0, 0, 23.6, rgb, 0.5)
    canvas.strokeCircle(0, 0, 15.2, rgb, 0.65)

    drawArcText(canvas, high, 19.2, 'F2', 3.9, rgb, true, metrics)
    drawArcText(canvas, 'BALIVERNOLOGIE', 19.6, 'F2', 3.4, rgb, false, metrics)

    canvas.fillStar(-19.5, 0, 1.9, 0.8, rgb)
    canvas.fillStar(19.5, 0, 1.9, 0.8, rgb)

    const maxCenterW = 25.5
    const baseSize = center.length === 1 ? 6.2 : 5.4
    const widest = Math.max(...center.map((l) => measureWidth(l, 'F2', baseSize, metrics)))
    const fontSize = widest > maxCenterW ? (baseSize * maxCenterW) / widest : baseSize
    const lineGap = fontSize * 1.18
    const startY = ((center.length - 1) * lineGap) / 2 - fontSize * 0.34
    for (let i = 0; i < center.length; i++) {
      canvas.drawCenteredText(center[i]!, 0, startY - i * lineGap, 'F2', fontSize, rgb)
    }
  })
}

function drawPassStamp(
  canvas: PdfPageCanvas,
  cx: number,
  cy: number,
  scoreOutOf100: number,
  metrics: FontMetricsLookup,
): void {
  const result = examResultLabel(scoreOutOf100)
  const recale = result === 'recale'
  const subTitle =
    result === 'admis-felicitations'
      ? 'AVEC FÉLICITATIONS'
      : result === 'admis-mention'
        ? 'AVEC MENTION'
        : null
  const mainWord = recale ? 'RECALÉ' : 'ADMIS'
  const bgRgb = mixWithWhite(COLOR_ROUGE, 0.05)

  canvas.withRotation(cx, cy, -6, () => {
    canvas.fillRect(-48, -22, 96, 44, bgRgb)
    canvas.drawLine(-23, 15, -44, 15, COLOR_ROUGE, 1.8)
    canvas.drawLine(-44, 15, -44, -11, COLOR_ROUGE, 1.8)
    canvas.drawLine(-44, -11, -23, -11, COLOR_ROUGE, 1.8)

    if (recale) {
      canvas.drawLine(-40, 10, -27, -6, COLOR_ROUGE, 2.8)
      canvas.drawLine(-27, 10, -40, -6, COLOR_ROUGE, 2.8)
    } else {
      canvas.drawLine(-40, 2, -35, -6, COLOR_ROUGE, 2.8)
      canvas.drawLine(-35, -6, -26, 10, COLOR_ROUGE, 2.8)
    }

    canvas.drawLine(-44, -17, 44, -17, COLOR_ROUGE, 1.9)

    if (subTitle) {
      const mainSize = Math.min(16, (16 * 61) / measureWidth(mainWord, 'F2', 16, metrics))
      canvas.drawText(mainWord, -18, -1, 'F2', mainSize, COLOR_ROUGE)
      const subSize = Math.min(6.4, (6.4 * 61) / measureWidth(subTitle, 'F2', 6.4, metrics))
      canvas.drawText(subTitle, -18, -10.5, 'F2', subSize, COLOR_ROUGE)
    } else {
      const mainSize = Math.min(19.5, (19.5 * 61) / measureWidth(mainWord, 'F2', 19.5, metrics))
      canvas.drawText(mainWord, -18, -6, 'F2', mainSize, COLOR_ROUGE)
    }
  })
}

function drawRedScore(
  canvas: PdfPageCanvas,
  cx: number,
  cy: number,
  scoreOutOf20: number,
  mainSize: number,
  suffixSize: number,
  maxWidth: number,
  metrics: FontMetricsLookup,
): void {
  const scoreStr = formatNumber(scoreOutOf20, 1)
  const suffixStr = '/20'
  const rawTotalW =
    measureWidth(scoreStr, 'F4', mainSize, metrics) +
    1 +
    measureWidth(suffixStr, 'F4', suffixSize, metrics)
  const scale = rawTotalW > maxWidth ? maxWidth / rawTotalW : 1
  const effMain = mainSize * scale
  const effSuffix = suffixSize * scale
  const wScore = measureWidth(scoreStr, 'F4', effMain, metrics)
  const wSuffix = measureWidth(suffixStr, 'F4', effSuffix, metrics)
  const totalW = wScore + 1 + wSuffix

  canvas.withRotation(cx, cy, -3, () => {
    const startX = -totalW / 2
    canvas.drawText(scoreStr, startX, -effMain * 0.28, 'F4', effMain, COLOR_ROUGE)
    canvas.drawText(
      suffixStr,
      startX + wScore + 1,
      -effMain * 0.28,
      'F4',
      effSuffix,
      COLOR_ROUGE,
    )
    canvas.drawLine(
      startX,
      -effMain * 0.4,
      startX + wScore,
      -effMain * 0.4,
      COLOR_ROUGE,
      effMain >= 20 ? 1.5 : 0.95,
    )
  })
}

// --- Mise en page d’un volet -----------------------------------------------------------------------------

interface PreparedPoint {
  readonly titleLines: readonly string[]
  readonly detailLines: readonly string[]
}

interface PreparedRow {
  readonly domainId: ProgramCategoryId
  readonly domainLabelLines: readonly string[]
  readonly mentionLabel: string
  readonly mentionColor: Rgb
  readonly axesCount: number
  readonly scoreOutOf20: number
  readonly scoreOutOf100: number
  readonly notice: DegreeGrade
  readonly appreciationLines: readonly string[]
  readonly positiveEmpty: boolean
  readonly negativeEmpty: boolean
  readonly positives: readonly PreparedPoint[]
  readonly negatives: readonly PreparedPoint[]
  readonly rowHeight: number
}

function preparePoints(
  points: readonly ReportCardPoint[],
  positive: boolean,
  metrics: FontMetricsLookup,
): { empty: boolean; items: readonly PreparedPoint[]; height: number } {
  const headerH = 10
  if (points.length === 0) {
    const emptyText = positive
      ? 'Aucun élément favorable identifié.'
      : 'Aucun élément défavorable identifié.'
    const lines = wrapText(emptyText, 'F6', 7.2, POINTS_COL_W, metrics)
    return {
      empty: true,
      items: [{ titleLines: lines, detailLines: [] }],
      height: headerH + lines.length * 9.2,
    }
  }

  let height = headerH
  const items: PreparedPoint[] = []
  for (let i = 0; i < points.length; i++) {
    const pt = points[i]!
    const titleLines = wrapText(pt.title, 'F2', 7.5, POINTS_COL_W, metrics)
    const detailLines = pt.detail ? wrapText(pt.detail, 'F1', 7.2, POINTS_COL_W, metrics) : []
    height += titleLines.length * 9.4 + detailLines.length * 9.0 + (i < points.length - 1 ? 3 : 0)
    items.push({ titleLines, detailLines })
  }
  return { empty: false, items, height }
}

function prepareDomainRow(
  domain: CandidateReportCard['domains'][number],
  axesCount: number,
  metrics: FontMetricsLookup,
  appreciationFontSize: number,
  appreciationLineHeight: number,
): PreparedRow {
  const domainLabelLines = wrapText(domain.label, 'F2', 8.5, COL1_W - 10, metrics)
  const col1H = 6 + domainLabelLines.length * 10.5 + 10 + 10 + 6

  const hasFelic = domain.notice.level === 'felicitations'
  const col2H = 6 + 24 + (hasFelic ? 10 : 0) + 11 + 6

  const appreciationLines = wrapText(
    domain.reportCard,
    'F3',
    appreciationFontSize,
    COL3_W - COL3_PAD_X * 2,
    metrics,
  )
  const pos = preparePoints(domain.positives, true, metrics)
  const neg = preparePoints(domain.negative, false, metrics)
  const pointsGridH = Math.max(pos.height, neg.height)
  const col3H = 6 + appreciationLines.length * appreciationLineHeight + 6 + pointsGridH + 6

  return {
    domainId: domain.id,
    domainLabelLines,
    mentionLabel: gradeLabel(domain.notice),
    mentionColor: mentionRgb(domain.notice.color),
    axesCount,
    scoreOutOf20: domain.scoreOutOf20,
    scoreOutOf100: domain.scoreOutOf100,
    notice: domain.notice,
    appreciationLines,
    positiveEmpty: pos.empty,
    negativeEmpty: neg.empty,
    positives: pos.items,
    negatives: neg.items,
    rowHeight: Math.max(col1H, col2H, col3H),
  }
}

interface BuiltPage {
  readonly canvas: PdfPageCanvas
  readonly voletNumber: 1 | 2
  readonly candidateName: string
}

function renderSheetPages(params: {
  bulletin: CandidateReportCard
  voletNumber: 1 | 2
  candidateColorRgb: Rgb
  totalCandidates: number
  axesCountByCategory: Readonly<Record<ProgramCategoryId, number>>
  metrics: FontMetricsLookup
  hasLogo: boolean
}): BuiltPage[] {
  const {
    bulletin,
    voletNumber,
    candidateColorRgb,
    totalCandidates,
    axesCountByCategory,
    metrics,
    hasLogo,
  } = params
  const pages: BuiltPage[] = []
  const hasKalam = Boolean(metrics.kalamRegular && metrics.kalamBold)
  const domainAppreciationSize = hasKalam ? 8.8 : 8.5
  const domainAppreciationLineH = hasKalam ? 11.4 : 10.6
  const domainScoreSize = hasKalam ? 13.5 : 12.5
  const domainSuffixSize = hasKalam ? 8.2 : 7.5
  const generalScoreSize = hasKalam ? 28 : 21
  const generalSuffixSize = hasKalam ? 14.5 : 11
  const closingTextSize = hasKalam ? 9.3 : 8.8
  const closingLineH = hasKalam ? 12.2 : 11.2

  const openNewPage = (): PdfPageCanvas => {
    const canvas = new PdfPageCanvas(metrics)
    pages.push({ canvas, voletNumber, candidateName: bulletin.name })
    return canvas
  }

  let canvas = openNewPage()
  let cursorY = PAGE_H - MARGIN_TOP

  const isFond = voletNumber === 1
  const filiereLabel = isFond ? CONCOURS_FILIERE_FOND : CONCOURS_FILIERE_FORME
  const methodSubtitle = isFond
    ? concoursMethodFond(bulletin.domains.length)
    : CONCOURS_METHOD_FORME

  // 1. Bandeau supérieur 3 colonnes façon résultat de concours
  // Colonne droite (largeur 82 pt) : pastille douce Volet X / 2 + Relevé de notes
  const badgeW = 70
  const badgeH = 20
  const badgeX = MARGIN_X + CONTENT_W - badgeW
  const badgeY = cursorY - 26
  canvas.fillRoundedRect(badgeX, badgeY, badgeW, badgeH, 5, COLOR_BRAND_SOFT)
  canvas.strokeRoundedRect(badgeX, badgeY, badgeW, badgeH, 5, COLOR_BRAND_BORDER, 0.75)
  canvas.drawCenteredText(`Volet ${voletNumber} / 2`, badgeX + badgeW / 2, badgeY + 7, 'F5', 8.5, COLOR_BRAND)
  canvas.drawCenteredText('Relevé de notes', badgeX + badgeW / 2, badgeY - 11, 'F1', 6.8, COLOR_MUTED)

  // Colonne centre (centrée sur la page entre gauche et droite)
  const centerX = MARGIN_X + CONTENT_W / 2
  canvas.drawCenteredText(CONCOURS_SESSION, centerX, cursorY - 9, 'F2', 7.5, COLOR_SLATE)
  canvas.drawCenteredText(CONCOURS_TITLE, centerX, cursorY - 24, 'F2', 14.5, COLOR_BRAND)
  canvas.drawCenteredText(filiereLabel, centerX, cursorY - 36, 'F2', 7.8, COLOR_INK)
  const methodLines = wrapText(methodSubtitle, 'F6', 7.3, CONTENT_W - 195, metrics)
  let mY = cursorY - 48
  for (const line of methodLines) {
    canvas.drawCenteredText(line, centerX, mY, 'F6', 7.3, COLOR_SLATE)
    mY -= 9
  }

  // Double filet signature Balivernologie (#1E3A5F 1.5pt + #7FB0F0 0.6pt)
  const headerBottomY = Math.min(cursorY - 62, mY + 2)

  // Colonne gauche : véritable logo Balivernologie (48 × 48 pt) centré verticalement face au bloc central
  if (hasLogo) {
    const logoSize = 48
    const leftColCx = MARGIN_X + 47
    const headerVisualTop = cursorY - 2
    const headerVisualBottom = headerBottomY + 4
    const logoY = (headerVisualTop + headerVisualBottom) / 2 - logoSize / 2
    canvas.drawJpegImage(leftColCx - logoSize / 2, logoY, logoSize, logoSize)
  }

  canvas.drawLine(MARGIN_X, headerBottomY + 2.2, MARGIN_X + CONTENT_W, headerBottomY + 2.2, COLOR_BRAND, 1.5)
  canvas.drawLine(MARGIN_X, headerBottomY, MARGIN_X + CONTENT_W, headerBottomY, COLOR_BRAND_LIGHT, 0.6)
  cursorY = headerBottomY - 10

  // 2. Zone Candidat & Moyenne générale (aérée, Libellé : Valeur à gauche, tampon + note à droite)
  const ficheH = 62
  const ficheBottomY = cursorY - ficheH
  const roleLabel = `${candidateRoleLabel(bulletin.candidateId)} :`
  const rankOrdinal = formatRankOrdinal(bulletin.rank, bulletin.candidateId)

  const labelW = 60
  const valX = MARGIN_X + labelW
  const line1Y = cursorY - 12
  const line2Y = cursorY - 27
  const line3Y = cursorY - 41
  const line4Y = cursorY - 55

  canvas.drawText(roleLabel, MARGIN_X + 2, line1Y, 'F2', 8.5, COLOR_SLATE)
  canvas.fillCircle(valX + 4, line1Y + 3, 4.0, candidateColorRgb)
  canvas.drawText(bulletin.name, valX + 12, line1Y - 0.5, 'F2', 11.5, COLOR_INK)

  canvas.drawText('Formation :', MARGIN_X + 2, line2Y, 'F2', 8.5, COLOR_SLATE)
  canvas.drawText(bulletin.party, valX, line2Y, 'F1', 8.5, COLOR_INK_SOFT)

  canvas.drawText('Classement :', MARGIN_X + 2, line3Y, 'F2', 8.5, COLOR_SLATE)
  canvas.drawText(`${rankOrdinal} sur ${totalCandidates}`, valX, line3Y, 'F5', 8.5, COLOR_INK)

  canvas.drawText('Mention :', MARGIN_X + 2, line4Y, 'F2', 8.5, COLOR_SLATE)
  canvas.drawText(
    gradeLabel(bulletin.notice),
    valX,
    line4Y,
    'F2',
    8.8,
    mentionRgb(bulletin.notice.color),
  )

  // Droite : GradeStamp + Moyenne générale (Kalam Bold /20 + /100)
  const stampCx = MARGIN_X + CONTENT_W - 124
  const stampCy = ficheBottomY + ficheH / 2
  drawGradeStamp(canvas, stampCx, stampCy, bulletin.scoreOutOf100, metrics)

  const scoreBoxCx = MARGIN_X + CONTENT_W - 48
  canvas.drawCenteredText('MOYENNE GÉNÉRALE', scoreBoxCx, cursorY - 11, 'F2', 6.6, COLOR_SLATE)
  drawRedScore(
    canvas,
    scoreBoxCx,
    ficheBottomY + 29,
    bulletin.scoreOutOf20,
    generalScoreSize,
    generalSuffixSize,
    88,
    metrics,
  )
  if (bulletin.notice.level === 'felicitations') {
    canvas.drawCenteredText(bulletin.notice.short, scoreBoxCx, ficheBottomY + 14, 'F3', 7.4, COLOR_ROUGE)
  }
  canvas.drawCenteredText(
    `${formatNumber(bulletin.scoreOutOf100, 1)} / 100`,
    scoreBoxCx,
    ficheBottomY + 4,
    'F5',
    7.8,
    COLOR_SLATE,
  )

  cursorY = ficheBottomY - 8

  // 3. Tableau officiel des 18 domaines (en-tête bleu glacier #EEF3F8 répété)
  const theadH = 19
  const drawTableHeader = (target: PdfPageCanvas, topY: number): number => {
    const y = topY - theadH
    target.fillRect(MARGIN_X, y, CONTENT_W, theadH, COLOR_BRAND_SOFT)
    target.strokeRect(MARGIN_X, y, CONTENT_W, theadH, COLOR_SLATE_BORDER, 0.75)
    target.drawLine(MARGIN_X, y, MARGIN_X + CONTENT_W, y, COLOR_BRAND, 1.0)
    target.drawLine(MARGIN_X + COL1_W, y, MARGIN_X + COL1_W, topY, COLOR_SLATE_BORDER, 0.6)
    target.drawLine(
      MARGIN_X + COL1_W + COL2_W,
      y,
      MARGIN_X + COL1_W + COL2_W,
      topY,
      COLOR_SLATE_BORDER,
      0.6,
    )

    target.drawText('MATIÈRE / DOMAINE', MARGIN_X + 5, y + 6.5, 'F2', 7.2, COLOR_BRAND)
    target.drawCenteredText('NOTE', MARGIN_X + COL1_W + COL2_W / 2, y + 6.5, 'F2', 7.2, COLOR_BRAND)
    target.drawText(
      'APPRÉCIATION DU JURY ET POINTS CLÉS',
      MARGIN_X + COL1_W + COL2_W + COL3_PAD_X,
      y + 6.5,
      'F2',
      7.2,
      COLOR_BRAND,
    )
    return y
  }

  cursorY = drawTableHeader(canvas, cursorY)

  for (const domain of bulletin.domains) {
    const row = prepareDomainRow(
      domain,
      axesCountByCategory[domain.id],
      metrics,
      domainAppreciationSize,
      domainAppreciationLineH,
    )
    const maxUsableHeight = PAGE_H - MARGIN_TOP - MARGIN_BOTTOM - theadH

    if (cursorY - row.rowHeight < MARGIN_BOTTOM && row.rowHeight <= maxUsableHeight) {
      canvas = openNewPage()
      cursorY = drawTableHeader(canvas, PAGE_H - MARGIN_TOP)
    } else if (cursorY - row.rowHeight < MARGIN_BOTTOM && cursorY < PAGE_H - MARGIN_TOP - theadH - 2) {
      canvas = openNewPage()
      cursorY = drawTableHeader(canvas, PAGE_H - MARGIN_TOP)
    }

    const rowBottom = cursorY - row.rowHeight
    canvas.fillRect(MARGIN_X, rowBottom, CONTENT_W, row.rowHeight, COLOR_SURFACE)
    canvas.strokeRect(MARGIN_X, rowBottom, CONTENT_W, row.rowHeight, COLOR_SLATE_BORDER, 0.6)
    canvas.drawLine(MARGIN_X + COL1_W, rowBottom, MARGIN_X + COL1_W, cursorY, COLOR_SLATE_BORDER, 0.5)
    canvas.drawLine(
      MARGIN_X + COL1_W + COL2_W,
      rowBottom,
      MARGIN_X + COL1_W + COL2_W,
      cursorY,
      COLOR_SLATE_BORDER,
      0.5,
    )

    // Col 1 : Matière / Domaine
    let y1 = cursorY - 13
    y1 = canvas.drawLines(row.domainLabelLines, MARGIN_X + 5, y1, 10.5, 'F2', 8.5, COLOR_INK)
    canvas.drawText(row.mentionLabel, MARGIN_X + 5, y1 - 0.5, 'F2', 7.3, row.mentionColor)
    canvas.drawText(`${row.axesCount} axes`, MARGIN_X + 5, y1 - 10.5, 'F1', 7.0, COLOR_MUTED)

    // Col 2 : Note /20 + Félicitations + /100
    const col2Cx = MARGIN_X + COL1_W + COL2_W / 2
    drawRedScore(
      canvas,
      col2Cx,
      cursorY - 17,
      row.scoreOutOf20,
      domainScoreSize,
      domainSuffixSize,
      COL2_W - 8,
      metrics,
    )
    let scoreSubY = cursorY - 31
    if (row.notice.level === 'felicitations') {
      canvas.drawCenteredText(row.notice.short, col2Cx, scoreSubY, 'F3', 6.8, COLOR_ROUGE)
      scoreSubY -= 9
    }
    canvas.drawCenteredText(
      `${formatNumber(row.scoreOutOf100, 1)}/100`,
      col2Cx,
      scoreSubY,
      'F5',
      6.8,
      COLOR_MUTED,
    )

    // Col 3 : Appréciation Kalam rouge + grille 2 colonnes Points positifs / négatifs
    const col3X = MARGIN_X + COL1_W + COL2_W + COL3_PAD_X
    let y3 = cursorY - 13
    y3 = canvas.drawLines(
      row.appreciationLines,
      col3X,
      y3,
      domainAppreciationLineH,
      'F3',
      domainAppreciationSize,
      COLOR_ROUGE,
    )

    const sepY = y3 + 4.5
    canvas.drawLine(col3X, sepY, col3X + COL3_W - COL3_PAD_X * 2, sepY, COLOR_LINE_LIGHT, 0.5)

    const drawPointColumn = (
      x: number,
      topY: number,
      title: string,
      color: Rgb,
      empty: boolean,
      items: readonly PreparedPoint[],
    ) => {
      canvas.drawText(title, x, topY, 'F2', 7.0, color)
      let py = topY - 10
      if (empty) {
        canvas.drawLines(items[0]!.titleLines, x, py, 9.2, 'F6', 7.2, COLOR_INK_SOFT)
        return
      }
      for (let i = 0; i < items.length; i++) {
        const pt = items[i]!
        py = canvas.drawLines(pt.titleLines, x, py, 9.4, 'F2', 7.5, COLOR_INK)
        py = canvas.drawLines(pt.detailLines, x, py, 9.0, 'F1', 7.2, COLOR_INK_SOFT)
        py -= 3
      }
    }

    const gridHeaderY = sepY - 10
    drawPointColumn(
      col3X,
      gridHeaderY,
      '+ POINTS POSITIFS',
      COLOR_VERT,
      row.positiveEmpty,
      row.positives,
    )
    drawPointColumn(
      col3X + POINTS_COL_W + POINTS_COL_GAP,
      gridHeaderY,
      '- POINTS NÉGATIFS',
      COLOR_ROUGE,
      row.negativeEmpty,
      row.negatives,
    )

    cursorY = rowBottom
  }

  // 4. Cadre de clôture : fond #F8FAFC, bordure #CBD5E1, barre gauche #1E3A5F (3 pt)
  const closingTextW = CONTENT_W - 20 - 108
  const paragraphs = bulletin.reportCard.split('\n\n')
  const wrappedParagraphs = paragraphs.map((p) => wrapText(p, 'F3', closingTextSize, closingTextW, metrics))
  const totalParaLines = wrappedParagraphs.reduce((s, l) => s + l.length, 0)
  const textBlockH =
    14 + totalParaLines * closingLineH + Math.max(0, wrappedParagraphs.length - 1) * 5
  const closingBodyH = Math.max(52, textBlockH)
  const closingBoxH = 10 + closingBodyH + 18 + 8

  if (cursorY - 8 - closingBoxH < MARGIN_BOTTOM) {
    canvas = openNewPage()
    cursorY = PAGE_H - MARGIN_TOP
  } else {
    cursorY -= 8
  }

  const boxBottom = cursorY - closingBoxH
  canvas.fillRect(MARGIN_X, boxBottom, CONTENT_W, closingBoxH, COLOR_CLOSING_BG)
  canvas.strokeRect(MARGIN_X, boxBottom, CONTENT_W, closingBoxH, COLOR_SLATE_BORDER, 0.75)
  canvas.fillRect(MARGIN_X, boxBottom, 3, closingBoxH, COLOR_BRAND)

  canvas.drawText(
    'APPRÉCIATION GÉNÉRALE DU JURY ET DÉCISION',
    MARGIN_X + 12,
    cursorY - 14,
    'F2',
    7.6,
    COLOR_BRAND,
  )

  let textY = cursorY - 27
  for (let i = 0; i < wrappedParagraphs.length; i++) {
    textY = canvas.drawLines(
      wrappedParagraphs[i]!,
      MARGIN_X + 12,
      textY,
      closingLineH,
      'F3',
      closingTextSize,
      COLOR_ROUGE,
    )
    textY -= 5
  }

  const passCx = MARGIN_X + CONTENT_W - 58
  const passCy = boxBottom + 24 + (closingBoxH - 24) / 2
  drawPassStamp(canvas, passCx, passCy, bulletin.scoreOutOf100, metrics)

  const visaSepY = boxBottom + 18
  canvas.drawLine(MARGIN_X + 12, visaSepY, MARGIN_X + CONTENT_W - 10, visaSepY, COLOR_LINE_LIGHT, 0.6)
  canvas.drawText(REPORT_CARD_VISA, MARGIN_X + 12, boxBottom + 6.5, 'F1', 7.0, COLOR_MUTED)

  return pages
}

// --- Sérialiseur PDF 1.4 hybride (ASCII + flux binaires TrueType) exact à l’octet près ----------------

function asciiToBytes(text: string): Uint8Array {
  const out = new Uint8Array(text.length)
  for (let i = 0; i < text.length; i++) {
    out[i] = text.charCodeAt(i) & 0x7f
  }
  return out
}

type PdfObjectBody =
  | string
  | {
      readonly beforeBinary: string
      readonly binary: Uint8Array
      readonly afterBinary: string
    }

function buildPdfBytes(args: {
  pages: readonly BuiltPage[]
  title: string
  subject: string
  author: string
  metrics: FontMetricsLookup
  logoImage: ParsedJpegImage | null
}): Uint8Array<ArrayBuffer> {
  const { pages, title, subject, author, metrics, logoImage } = args
  const totalPages = pages.length

  // Pied de page discret en 2e passe
  for (let i = 0; i < totalPages; i++) {
    const p = pages[i]!
    const voletDesc =
      p.voletNumber === 1
        ? 'Volet 1/2 (Impact sur le fond)'
        : 'Volet 2/2 (Qualité formelle et crédibilité)'
    p.canvas.drawLine(MARGIN_X, 28, MARGIN_X + CONTENT_W, 28, COLOR_LINE_LIGHT, 0.4)
    p.canvas.drawText(
      `Épreuve nationale de Balivernologie · ${p.candidateName} · ${voletDesc}`,
      MARGIN_X,
      19,
      'F1',
      7.0,
      COLOR_MUTED,
    )
    p.canvas.drawRightText(
      `Page ${i + 1} / ${totalPages}`,
      MARGIN_X + CONTENT_W,
      19,
      'F5',
      7.0,
      COLOR_MUTED,
    )
  }

  // Allocation dynamique des objets :
  // 1: Catalog, 2: Pages, 3: Info,
  // 4: F1 Helvetica, 5: F2 Helvetica-Bold, 6: F5 Courier, 7: F6 Helvetica-Oblique,
  // 8: F3 (Kalam-Regular ou Times-Italic), 9: F4 (Kalam-Bold ou Times-BoldItalic),
  // puis optionnellement FontDescriptors + FontFiles, puis paires (Page, ContentStream).
  const objects: PdfObjectBody[] = [''] // 1-indexed
  const alloc = (body: PdfObjectBody = ''): number => {
    objects.push(body)
    return objects.length - 1
  }

  alloc('') // 1: Catalog (rempli après pages)
  alloc('') // 2: Pages (rempli après pages)
  alloc(
    `<< /Title ${encodeWinAnsiLiteral(title)} /Author ${encodeWinAnsiLiteral(author)} /Subject ${encodeWinAnsiLiteral(subject)} /Creator ${encodeWinAnsiLiteral('Comparateur de programmes 2027 — Balivernologie')} >>`,
  )

  const f1Id = alloc('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>')
  const f2Id = alloc('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>')
  const f5Id = alloc('<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>')
  const f6Id = alloc('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Oblique /Encoding /WinAnsiEncoding >>')

  const allocTrueTypeFont = (parsed: ParsedTrueTypeFont): number => {
    const fileId = alloc({
      beforeBinary: `<< /Length ${parsed.ttfBytes.byteLength} /Length1 ${parsed.ttfBytes.byteLength} >>\nstream\n`,
      binary: parsed.ttfBytes,
      afterBinary: '\nendstream',
    })
    const descId = alloc(
      `<< /Type /FontDescriptor /FontName /${parsed.baseName} /Flags 32 /FontBBox [${parsed.bbox.join(' ')}] /ItalicAngle ${parsed.italicAngle} /Ascent ${parsed.ascent} /Descent ${parsed.descent} /CapHeight ${parsed.capHeight} /StemV ${parsed.stemV} /FontFile2 ${fileId} 0 R >>`,
    )
    return alloc(
      `<< /Type /Font /Subtype /TrueType /BaseFont /${parsed.baseName} /FirstChar 32 /LastChar 255 /Widths [${parsed.widths32to255.join(' ')}] /FontDescriptor ${descId} 0 R /Encoding /WinAnsiEncoding >>`,
    )
  }

  const f3Id = metrics.kalamRegular
    ? allocTrueTypeFont(metrics.kalamRegular)
    : alloc('<< /Type /Font /Subtype /Type1 /BaseFont /Times-Italic /Encoding /WinAnsiEncoding >>')
  const f4Id = metrics.kalamBold
    ? allocTrueTypeFont(metrics.kalamBold)
    : alloc('<< /Type /Font /Subtype /Type1 /BaseFont /Times-BoldItalic /Encoding /WinAnsiEncoding >>')

  const fontDict = `/F1 ${f1Id} 0 R /F2 ${f2Id} 0 R /F3 ${f3Id} 0 R /F4 ${f4Id} 0 R /F5 ${f5Id} 0 R /F6 ${f6Id} 0 R`

  const imgObjId = logoImage
    ? alloc({
        beforeBinary: `<< /Type /XObject /Subtype /Image /Width ${logoImage.width} /Height ${logoImage.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logoImage.bytes.byteLength} >>\nstream\n`,
        binary: logoImage.bytes,
        afterBinary: '\nendstream',
      })
    : null

  const resourcesDict = imgObjId
    ? `<< /Font << ${fontDict} >> /XObject << /Im1 ${imgObjId} 0 R >> >>`
    : `<< /Font << ${fontDict} >> >>`

  const pageObjIds: number[] = []
  for (const page of pages) {
    const stream = page.canvas.buildStream()
    const contentId = alloc(`<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`)
    const pageId = alloc(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${fmtNum(PAGE_W)} ${fmtNum(PAGE_H)}] /Resources ${resourcesDict} /Contents ${contentId} 0 R >>`,
    )
    pageObjIds.push(pageId)
  }

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${pageObjIds.map((id) => `${id} 0 R`).join(' ')}] /Count ${totalPages} >>`

  const totalObjects = objects.length - 1
  const chunks: Uint8Array[] = []
  let currentOffset = 0
  const pushChunk = (c: Uint8Array) => {
    chunks.push(c)
    currentOffset += c.byteLength
  }

  // En-tête binaire PDF-1.4 (15 octets)
  pushChunk(
    new Uint8Array([
      0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34, 0x0a,
      0x25, 0xe2, 0xe3, 0xcf, 0xd3, 0x0a,
    ]),
  )

  const offsets: number[] = [0]
  for (let id = 1; id <= totalObjects; id++) {
    offsets.push(currentOffset)
    const body = objects[id]!
    if (typeof body === 'string') {
      pushChunk(asciiToBytes(`${id} 0 obj\n${body}\nendobj\n`))
    } else {
      pushChunk(asciiToBytes(`${id} 0 obj\n${body.beforeBinary}`))
      pushChunk(body.binary)
      pushChunk(asciiToBytes(`${body.afterBinary}\nendobj\n`))
    }
  }

  const xrefOffset = currentOffset
  let xref = `xref\n0 ${totalObjects + 1}\n0000000000 65535 f \n`
  for (let id = 1; id <= totalObjects; id++) {
    xref += `${String(offsets[id]!).padStart(10, '0')} 00000 n \n`
  }
  const trailer =
    `trailer\n<< /Size ${totalObjects + 1} /Root 1 0 R /Info 3 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  pushChunk(asciiToBytes(xref + trailer))

  const buffer = new ArrayBuffer(currentOffset)
  const out = new Uint8Array(buffer)
  let writePos = 0
  for (const chunk of chunks) {
    out.set(chunk, writePos)
    writePos += chunk.byteLength
  }
  return out
}

export function buildReportCardPdf(input: ReportCardPdfInput): ReportCardPdfFile {
  const metrics: FontMetricsLookup = input.handwritingFonts
    ? {
        kalamRegular: parseTrueTypeFont(input.handwritingFonts.regular, 'Kalam-Regular', 80),
        kalamBold: parseTrueTypeFont(input.handwritingFonts.bold, 'Kalam-Bold', 120),
      }
    : {}

  const logoImage = input.logoJpeg ? parseJpegDimensions(input.logoJpeg) : null
  const hasLogo = logoImage !== null

  const candidateColorRgb = hexToRgb(input.candidateColorHex)
  const pagesVolet1 = renderSheetPages({
    bulletin: input.fondReportCard,
    voletNumber: 1,
    candidateColorRgb,
    totalCandidates: input.totalCandidates,
    axesCountByCategory: input.axesCountByCategory,
    metrics,
    hasLogo,
  })
  const pagesVolet2 = renderSheetPages({
    bulletin: input.formeReportCard,
    voletNumber: 2,
    candidateColorRgb,
    totalCandidates: input.totalCandidates,
    axesCountByCategory: input.axesCountByCategory,
    metrics,
    hasLogo,
  })

  const bytes = buildPdfBytes({
    pages: [...pagesVolet1, ...pagesVolet2],
    title: `Bulletins de notes 2027 — ${input.fondReportCard.name}`,
    subject: 'Impact sur le fond et Qualité formelle et crédibilité — Présidentielle 2027',
    author: 'Balivernologie',
    metrics,
    logoImage,
  })

  return {
    fileName: `bulletin-${input.candidateSlug}-2027.pdf`,
    bytes,
  }
}
