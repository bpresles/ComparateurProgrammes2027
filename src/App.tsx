import { useMemo } from 'react'
import { PageAppreciation } from './components/appreciation/PageAppreciation'
import { PageClassement } from './components/classement/PageClassement'
import { FicheCandidat, SectionComprendreProgrammes } from './components/comparateur/FicheCandidat'
import { GrilleIndicateurs } from './components/comparateur/GrilleIndicateurs'
import { SelecteurCandidats } from './components/comparateur/SelecteurCandidats'
import { TableauSynthese } from './components/comparateur/TableauSynthese'
import { EnTete } from './components/layout/EnTete'
import { FilAriane } from './components/layout/FilAriane'
import { PageIntrouvable } from './components/layout/PageIntrouvable'
import { PiedDePage } from './components/layout/PiedDePage'
import { PageMentionsLegales } from './components/legal/PageMentionsLegales'
import { PageMethode } from './components/methodologie/PageMethode'
import { PageMonCandidat } from './components/monCandidat/PageMonCandidat'
import { PageComparatifProgrammes } from './components/programmes/PageComparatifProgrammes'
import { construireMetadataPage } from './seo/metadata'
import { useDocumentMeta } from './seo/useDocumentMeta'
import { useComparateurState, type UrlInitiale } from './state/useComparateurState'
import { useTheme } from './state/useTheme'

interface Props {
  urlInitiale?: UrlInitiale
}

export default function App({ urlInitiale }: Props) {
  const etat = useComparateurState(urlInitiale)
  const { theme, basculer } = useTheme()

  const meta = useMemo(
    () => construireMetadataPage(etat.etatUrl, etat.comparaison),
    [etat.etatUrl, etat.comparaison],
  )
  useDocumentMeta(meta)

  const naviguerAvecScroll = (href: string) => {
    etat.naviguerVers(href, { defilerHaut: true })
  }

  return (
    <>
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded focus:bg-surface focus:px-3 focus:py-2 focus:text-ink"
      >
        Aller au contenu principal
      </a>

      <EnTete
        vue={etat.vue}
        onNaviguer={naviguerAvecScroll}
        scenario={etat.scenarioEffectif}
        scenarioVerrouille={etat.scenarioVerrouille}
        onChangerScenario={etat.setScenario}
        theme={theme}
        onBasculerTheme={basculer}
      />

      <main
        id="contenu"
        className="mx-auto max-w-[1920px] space-y-5 px-4 py-5 sm:px-6 sm:py-6"
      >
        <FilAriane breadcrumbs={meta.breadcrumbs} onNaviguer={naviguerAvecScroll} />

        {etat.vue === 'classement' ? (
          <PageClassement
            comparaison={etat.comparaison}
            domaine={etat.domaineClassement}
            critere={etat.critereClassement}
            horizon={etat.horizonClassement}
            onChangerHorizon={etat.setHorizonClassement}
            modeEvaluation={etat.modeEvaluation}
            onChangerModeEvaluation={etat.setModeEvaluation}
            onOuvrirFiche={etat.setCandidatFicheId}
            onNaviguer={(href) => etat.naviguerVers(href)}
          />
        ) : etat.vue === 'appreciation' ? (
          <PageAppreciation
            comparaison={etat.comparaison}
            candidatId={etat.candidatAppreciation}
            modeEvaluation={etat.modeEvaluation}
            onChangerModeEvaluation={etat.setModeEvaluation}
            onNaviguer={naviguerAvecScroll}
          />
        ) : etat.vue === 'methode' ? (
          <PageMethode onNaviguer={naviguerAvecScroll} />
        ) : etat.vue === 'mon-candidat' ? (
          <PageMonCandidat
            scenario={etat.scenarioEffectif}
            onChangerScenario={etat.setScenario}
            onNaviguer={naviguerAvecScroll}
          />
        ) : etat.vue === 'mentions-legales' ? (
          <PageMentionsLegales onNaviguer={naviguerAvecScroll} />
        ) : etat.vue === 'introuvable' ? (
          <PageIntrouvable onNaviguer={naviguerAvecScroll} />
        ) : etat.vue === 'programmes' ? (
          <PageComparatifProgrammes
            comparaison={etat.comparaison}
            categorie={etat.categorieProgramme}
            modeEvaluation={etat.modeEvaluation}
            onChangerModeEvaluation={etat.setModeEvaluation}
            candidatsCompares={etat.candidatsCompares}
            onBasculerCandidat={etat.basculerCandidatCompare}
            onRemplacerCandidat={etat.remplacerCandidatCompare}
            onAjouterCandidat={etat.ajouterCandidatCompare}
            onAfficherTousCandidats={etat.afficherTousCandidatsCompares}
            onRetirerCandidat={etat.retirerCandidatCompare}
            onOuvrirFiche={etat.setCandidatFicheId}
            onNaviguer={(href) => etat.naviguerVers(href)}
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

            <SelecteurCandidats
              seriesActives={etat.seriesActives}
              onBasculer={etat.basculerSerie}
              onToutAfficher={etat.toutAfficher}
              onReferenceSeule={etat.afficherUniquementReference}
              onOuvrirFiche={etat.setCandidatFicheId}
            />

            <GrilleIndicateurs
              comparaison={etat.comparaison}
              seriesActives={etat.seriesActives}
              anneeSurvolee={etat.anneeSurvolee}
              onSurvolAnnee={etat.setAnneeSurvolee}
            />

            <TableauSynthese
              comparaison={etat.comparaison}
              seriesActives={etat.seriesActives}
              annee={etat.anneeTableau}
              onChangerAnnee={etat.setAnneeTableau}
            />

            <SectionComprendreProgrammes
              onOuvrirFiche={etat.setCandidatFicheId}
              onNaviguer={naviguerAvecScroll}
            />
          </>
        )}
      </main>

      <PiedDePage onNaviguer={naviguerAvecScroll} />

      <FicheCandidat
        candidatId={etat.candidatFicheId}
        onFermer={() => etat.setCandidatFicheId(null)}
        onNaviguer={naviguerAvecScroll}
      />
    </>
  )
}
