import { describe, expect, it, mock } from 'bun:test'
import { renderToStaticMarkup } from 'react-dom/server'
import type { ProgramCategoryId } from '../../../../../domain/programs/types'
import type { FileExportPort, PdfFontLoaderPort } from '../../../../../application/ports/sharing'
import { ExportReportCardPdf } from '../../../../../application/use-cases/programs/programs'
import { buildReportCardPdf } from '../../../../../domain/programs/reportCardPdf'
import { createWebTestContainer, createTestModules } from '../../../../../composition/testHelper'
import { candidateUrl, homeUrl } from '../../../../../domain/navigation/routes'
import { SLUG_BY_CANDIDATE } from '../../../../../domain/navigation/slugs'
import App from '../../App'
import { formatNumber } from '../../formatting/format'
import { PrintableReportCard } from './PrintableReportCard'
import { ReportCardPage } from './ReportCardPage'

const rien = () => {}

describe('PrintableReportCard & impression des deux bulletins', () => {
  const { wrap } = createWebTestContainer()
  const { computeComparison, reportCard, programs } = createTestModules()
  const cmpRupture = computeComparison('rupture')
  const cmpMedian = computeComparison('median')
  const byId = programs.getCategoriesById()
  const axesCountByCategory = Object.fromEntries(
    (Object.keys(byId) as ProgramCategoryId[]).map((id) => [id, byId[id].axes.length]),
  ) as Record<ProgramCategoryId, number>

  it('rend les deux volets façon résultat de concours avec logo Balivernologie, .handwriting et sans h1', () => {
    const fond = reportCard.buildReportCard(cmpRupture, 'melenchon', 'fond')
    const forme = reportCard.buildReportCard(cmpMedian, 'melenchon', 'forme')
    const html = renderToStaticMarkup(
      <PrintableReportCard
        fondReportCard={fond}
        formeReportCard={forme}
        totalCandidates={7}
        axesCountByCategory={axesCountByCategory}
      />,
    )

    expect(html).not.toContain('<h1')
    expect(html).not.toContain('viewBox="0 0 32 32"')
    expect(html).toContain('<img')
    expect(html).toContain('alt="Logo Balivernologie"')
    expect(html).not.toContain('ÉPREUVE NATIONALE')
    expect(html).toContain('SESSION 2027')
    expect(html).toContain('CONCOURS DES PRÉSIDENTIELLES 2027')
    expect(html).toContain('Candidat :')
    expect(html).toContain('Formation :')
    expect(html).toContain('Classement :')
    expect(html).toContain('1er sur 7')
    expect(html).toContain('Mention :')
    expect(html).toContain('handwriting')
    expect(html).toMatch(/<span[^>]*whitespace-nowrap[^>]*>Volet 1 \/ 2<\/span>/)
    expect(html).toMatch(/<span[^>]*whitespace-nowrap[^>]*>Volet 2 \/ 2<\/span>/)
    expect(html).toMatch(/<span[^>]*whitespace-nowrap[^>]*>Relevé de notes<\/span>/)

    const idxVolet1 = html.indexOf('Volet 1 / 2')
    const idxFond = html.indexOf('ÉPREUVE · IMPACT SUR LE FOND')
    const idxBreak = html.indexOf('print-page-break')
    const idxVolet2 = html.indexOf('Volet 2 / 2')
    const idxForme = html.indexOf('ÉPREUVE · QUALITÉ FORMELLE ET CRÉDIBILITÉ')

    expect(idxVolet1).toBeGreaterThan(-1)
    expect(idxFond).toBeGreaterThan(-1)
    expect(idxBreak).toBeGreaterThan(idxFond)
    expect(idxVolet2).toBeGreaterThan(idxBreak)
    expect(idxForme).toBeGreaterThan(idxBreak)

    // 18 lignes de domaines dans chacun des 2 tableaux = 36 lignes <tr> dans <tbody>
    const tbodies = [...html.matchAll(/<tbody>([\s\S]*?)<\/tbody>/g)]
    expect(tbodies).toHaveLength(2)
    expect([...tbodies[0]![1]!.matchAll(/<tr\b/g)]).toHaveLength(18)
    expect([...tbodies[1]![1]!.matchAll(/<tr\b/g)]).toHaveLength(18)

    // Notes /20, /100, tampons, appréciations, points positifs & négatifs
    expect(html).toContain(`${formatNumber(fond.scoreOutOf20, 1)}`)
    expect(html).toContain(`${formatNumber(fond.scoreOutOf100, 1)} / 100`)
    expect(html).toContain(`${formatNumber(forme.scoreOutOf20, 1)}`)
    expect(html).toContain(`${formatNumber(forme.scoreOutOf100, 1)} / 100`)
    expect(html).toContain('AVEC MENTION')
    expect(html).toContain('ADMIS')
    expect(html).toContain('Points positifs')
    expect(html).toContain('Points négatifs')
    expect(html).toContain(fond.domains[0]!.reportCard)
    expect(html).toContain(forme.domains[0]!.positives[0]!.title)

    // Exclusions strictes du document imprimé
    expect(html).not.toContain('Chiffrage budgétaire et sources')
    expect(html).not.toContain('Comparer les autres candidats')
    expect(html).not.toContain('Comparer les 15 axes')
    expect(html).not.toContain('Navigation principale')
    expect(html).not.toContain('Plan du site')
  })

  it('distingue Candidate : / Candidat :, notes et tampons de Marine Le Pen entre Volet 1 (Recalé) et Volet 2 (Admis)', () => {
    const fond = reportCard.buildReportCard(cmpRupture, 'lepen', 'fond')
    const forme = reportCard.buildReportCard(cmpMedian, 'lepen', 'forme')
    expect(fond.scoreOutOf100).toBeLessThan(50)
    expect(forme.scoreOutOf100).toBeGreaterThanOrEqual(50)

    const html = renderToStaticMarkup(
      <PrintableReportCard
        fondReportCard={fond}
        formeReportCard={forme}
        totalCandidates={7}
        axesCountByCategory={axesCountByCategory}
      />,
    )

    expect(html).toContain('Candidate :')
    const parts = html.split('print-page-break')
    expect(parts).toHaveLength(2)
    expect(parts[0]).toContain(`${formatNumber(fond.scoreOutOf100, 1)} / 100`)
    expect(parts[0]).toContain('RECALÉ')
    expect(parts[1]).toContain(`${formatNumber(forme.scoreOutOf100, 1)} / 100`)
    expect(parts[1]).toContain('ADMIS')
    expect(parts[1]).not.toContain('RECALÉ')
  })

  it('ReportCardPage affiche les boutons Imprimer et Télécharger en PDF, masque l’article et ne rend pas PrintableReportCard en SSR', () => {
    const html = renderToStaticMarkup(
      wrap(
        <ReportCardPage
          comparison={cmpRupture}
          candidateId="melenchon"
          evaluationMode="fond"
          onChangeEvaluationMode={rien}
          onNavigate={rien}
        />,
      ),
    )

    expect(html).toContain('Imprimer les bulletins')
    expect(html).toContain('Télécharger en PDF')
    expect(html).toContain(
      'title="Télécharger les deux bulletins au format PDF (Impact sur le fond et Qualité formelle et crédibilité)"',
    )
    expect(html).toContain('<article class="mx-auto max-w-5xl space-y-5 print:hidden">')
    expect(html).not.toContain('Volet 1 / 2')
    expect(html).not.toContain('Volet 2 / 2')
  })

  it('ExportReportCardPdf charge les polices via PdfFontLoaderPort et télécharge le PDF vectoriel via FileExportPort', async () => {
    const downloadBlob = mock((name: string, blob: Blob) => {
      void name
      void blob
    })
    const fileExport: FileExportPort = {
      downloadText: () => {},
      downloadBlob,
    }
    const loadHandwritingFonts = mock(async () => null)
    const loadLogoJpeg = mock(async () => null)
    const pdfFontLoader: PdfFontLoaderPort = { loadHandwritingFonts, loadLogoJpeg }

    const useCase = new ExportReportCardPdf({
      fileExport,
      loadBuildPdf: async () => buildReportCardPdf,
      pdfFontLoader,
    })
    const fond = reportCard.buildReportCard(cmpRupture, 'melenchon', 'fond')
    const forme = reportCard.buildReportCard(cmpMedian, 'melenchon', 'forme')

    const result = await useCase.execute({
      fondReportCard: fond,
      formeReportCard: forme,
      candidateSlug: SLUG_BY_CANDIDATE.melenchon,
      candidateColorHex: '#ff2800',
      totalCandidates: 7,
      axesCountByCategory,
    })

    expect(loadHandwritingFonts).toHaveBeenCalledTimes(1)
    expect(loadLogoJpeg).toHaveBeenCalledTimes(1)
    expect(result.fileName).toBe('bulletin-jean-luc-melenchon-2027.pdf')
    expect(downloadBlob).toHaveBeenCalledTimes(1)
    const [calledName, calledBlob] = downloadBlob.mock.calls[0]!
    expect(calledName).toBe('bulletin-jean-luc-melenchon-2027.pdf')
    expect(calledBlob).toBeInstanceOf(Blob)
    expect(calledBlob.type).toBe('application/pdf')
    expect(calledBlob.size).toBe(result.bytes.byteLength)
  })

  it('App masque header, fil d’Ariane et footer à l’impression uniquement sur la vue bulletin candidat', () => {
    const htmlBulletin = renderToStaticMarkup(
      wrap(<App initialUrl={{ pathname: candidateUrl('melenchon'), search: '' }} />),
    )
    expect(htmlBulletin).toMatch(/<header class="[^"]*print:hidden/)
    expect(htmlBulletin).toMatch(/<nav aria-label="Fil d’Ariane" class="[^"]*print:hidden/)
    expect(htmlBulletin).toMatch(/<footer class="[^"]*print:hidden/)
    expect(htmlBulletin).toMatch(/<main id="contenu" class="[^"]*print:p-0/)

    const htmlAccueil = renderToStaticMarkup(
      wrap(<App initialUrl={{ pathname: homeUrl(), search: '' }} />),
    )
    expect(htmlAccueil).not.toMatch(/<header class="[^"]*print:hidden/)
    expect(htmlAccueil).not.toMatch(/<footer class="[^"]*print:hidden/)
  })
})
