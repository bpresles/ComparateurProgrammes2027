import { useSyncExternalStore } from 'react'
import { CandidateProfileModal, UnderstandProgramsSection } from './components/comparator/CandidateProfileModal'
import { IndicatorGrid } from './components/comparator/IndicatorGrid'
import { CandidateSelector } from './components/comparator/CandidateSelector'
import { SummaryTable } from './components/comparator/SummaryTable'
import { Header } from './components/layout/Header'
import { Breadcrumbs } from './components/layout/Breadcrumbs'
import { NotFoundPage } from './components/layout/NotFoundPage'
import { Footer } from './components/layout/Footer'
import { LegalNoticePage } from './components/legal/LegalNoticePage'
import { useAppContainer } from './context/AppContainerContext'
import { useComparatorController, type InitialUrl } from './hooks/useComparatorController'
import { useDocumentMeta } from './hooks/useDocumentMeta'
import { useTheme } from './hooks/useTheme'

interface Props {
  initialUrl?: InitialUrl
}

export default function App({ initialUrl }: Props) {
  const { buildPageMetadata, lazyViews } = useAppContainer()
  const {
    RankingView,
    ReportCardView,
    ProgramComparisonView,
    MethodologyView,
    SourcesView,
    MyCandidateView,
  } = lazyViews
  const etat = useComparatorController(initialUrl)
  const { theme, toggle } = useTheme()

  useSyncExternalStore(
    (onStoreChange) => buildPageMetadata.subscribe(onStoreChange),
    () => buildPageMetadata.getSnapshot(),
    () => buildPageMetadata.getSnapshot(),
  )
  const meta = buildPageMetadata.execute(etat.etatUrl, etat.comparison)
  useDocumentMeta(meta)

  const naviguerAvecScroll = (href: string) => {
    etat.naviguerVers(href, { scrollTop: true })
  }
  const isReportCardView = etat.view === 'appreciation'

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:text-ink print:hidden"
      >
        Aller au contenu principal
      </a>

      <Header
        view={etat.view}
        onNavigate={naviguerAvecScroll}
        scenario={etat.effectiveScenario}
        scenarioLocked={etat.scenarioLocked}
        evaluationMode={etat.evaluationMode}
        hideInPrint={isReportCardView}
        onChangeScenario={etat.setScenario}
        theme={theme}
        onToggleTheme={toggle}
      />

      <main
        id="contenu"
        className={`mx-auto max-w-[1920px] space-y-5 px-4 py-5 sm:px-6 sm:py-6${
          isReportCardView ? ' print:m-0 print:max-w-none print:space-y-0 print:p-0' : ''
        }`}
      >
        <Breadcrumbs
          breadcrumbs={meta.breadcrumbs}
          onNavigate={naviguerAvecScroll}
          hideInPrint={isReportCardView}
        />

        {etat.view === 'classement' ? (
          <RankingView
            comparison={etat.comparison}
            domain={etat.rankingDomain}
            criterion={etat.rankingCriterion}
            horizon={etat.rankingHorizon}
            onChangeHorizon={etat.setHorizonClassement}
            evaluationMode={etat.evaluationMode}
            onChangeEvaluationMode={etat.setModeEvaluation}
            onOpenProfile={etat.setCandidatFicheId}
            onNavigate={(href) => etat.naviguerVers(href)}
          />
        ) : etat.view === 'appreciation' ? (
          <ReportCardView
            comparison={etat.comparison}
            candidateId={etat.reportCardCandidate}
            evaluationMode={etat.evaluationMode}
            onChangeEvaluationMode={etat.setModeEvaluation}
            onNavigate={naviguerAvecScroll}
          />
        ) : etat.view === 'methode' ? (
          <MethodologyView onNavigate={naviguerAvecScroll} />
        ) : etat.view === 'sources' ? (
          <SourcesView onNavigate={naviguerAvecScroll} />
        ) : etat.view === 'mon-candidat' ? (
          <MyCandidateView
            scenario={etat.effectiveScenario}
            onNavigate={naviguerAvecScroll}
          />
        ) : etat.view === 'mentions-legales' ? (
          <LegalNoticePage onNavigate={naviguerAvecScroll} />
        ) : etat.view === 'introuvable' ? (
          <NotFoundPage onNavigate={naviguerAvecScroll} />
        ) : etat.view === 'programmes' ? (
          <ProgramComparisonView
            comparison={etat.comparison}
            category={etat.programCategory}
            evaluationMode={etat.evaluationMode}
            onChangeEvaluationMode={etat.setModeEvaluation}
            comparedCandidates={etat.comparedCandidates}
            onToggleCandidate={etat.toggleComparedCandidate}
            onReplaceCandidate={etat.replaceComparedCandidate}
            onAddCandidate={etat.addComparedCandidate}
            onShowAllCandidates={etat.showAllComparedCandidates}
            onRemoveCandidate={etat.removeComparedCandidate}
            onOpenProfile={etat.setCandidatFicheId}
            onNavigate={(href) => etat.naviguerVers(href)}
          />
        ) : (
          <>
            <section
              aria-label="Présentation du comparateur macro-économique"
              className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
            >
              <h1 className="text-lg font-extrabold text-ink sm:text-xl">
                Comparateur macro-économique — Présidentielle 2027 (2026–2035)
              </h1>
              <p className="mt-0.5 text-xs text-ink-soft sm:text-sm">
                Simulez et comparez sur 10 ans l’impact de chaque programme sur la croissance du PIB, le chômage BIT, les finances publiques, les inégalités de niveau de vie, la pauvreté monétaire relative et le pouvoir d’achat médian face à la tendance sans réforme. Les trois derniers indicateurs sont des estimations conditionnelles du module distributionnel documenté dans la page Méthode.
              </p>
            </section>

            <CandidateSelector
              activeSeries={etat.activeSeries}
              onToggle={etat.basculerSerie}
              onShowAll={etat.toutAfficher}
              onBaselineOnly={etat.afficherUniquementReference}
              onOpenProfile={etat.setCandidatFicheId}
            />

            <IndicatorGrid comparison={etat.comparison} activeSeries={etat.activeSeries} />

            <SummaryTable
              comparison={etat.comparison}
              activeSeries={etat.activeSeries}
              year={etat.tableYear}
              onChangeYear={etat.setAnneeTableau}
            />

            <UnderstandProgramsSection
              onOpenProfile={etat.setCandidatFicheId}
              onNavigate={naviguerAvecScroll}
            />
          </>
        )}
      </main>

      <Footer onNavigate={naviguerAvecScroll} hideInPrint={isReportCardView} />

      <CandidateProfileModal
        candidateId={etat.candidatFicheId}
        onClose={() => etat.setCandidatFicheId(null)}
        onNavigate={naviguerAvecScroll}
      />
    </>
  )
}
