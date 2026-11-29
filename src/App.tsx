import { PageAppreciation } from './components/appreciation/PageAppreciation'
import { PageClassement } from './components/classement/PageClassement'
import { FicheCandidat, SectionComprendreProgrammes } from './components/comparateur/FicheCandidat'
import { GrilleIndicateurs } from './components/comparateur/GrilleIndicateurs'
import { SelecteurCandidats } from './components/comparateur/SelecteurCandidats'
import { TableauSynthese } from './components/comparateur/TableauSynthese'
import { EnTete } from './components/layout/EnTete'
import { PiedDePage } from './components/layout/PiedDePage'
import { PageMentionsLegales } from './components/legal/PageMentionsLegales'
import { PanneauMethode } from './components/methodologie/PanneauMethode'
import { PageComparatifProgrammes } from './components/programmes/PageComparatifProgrammes'
import { useComparateurState } from './state/useComparateurState'
import { useTheme } from './state/useTheme'

export default function App() {
  const etat = useComparateurState()
  const { theme, basculer } = useTheme()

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
        onChangerVue={etat.setVue}
        scenario={etat.scenarioEffectif}
        scenarioVerrouille={etat.scenarioVerrouille}
        onChangerScenario={etat.setScenario}
        onOuvrirMethode={() => etat.setMethodeOuverte(true)}
        theme={theme}
        onBasculerTheme={basculer}
      />

      <main
        id="contenu"
        className="mx-auto max-w-[1920px] space-y-5 px-4 py-5 sm:px-6 sm:py-6"
      >
        {etat.vue === 'classement' ? (
          <PageClassement
            comparaison={etat.comparaison}
            domaine={etat.domaineClassement}
            onChangerDomaine={etat.setDomaineClassement}
            critere={etat.critereClassement}
            onChangerCritere={etat.setCritereClassement}
            horizon={etat.horizonClassement}
            onChangerHorizon={etat.setHorizonClassement}
            modeEvaluation={etat.modeEvaluation}
            onChangerModeEvaluation={etat.setModeEvaluation}
            onOuvrirFiche={etat.setCandidatFicheId}
            onOuvrirAppreciation={etat.ouvrirAppreciation}
            onVoirComparateur={() => etat.setVue('comparateur')}
            onVoirDomaineProgrammes={(catId) => {
              etat.setCategorieProgramme(catId)
              etat.setVue('programmes')
            }}
            onOuvrirMethode={() => etat.setMethodeOuverte(true)}
          />
        ) : etat.vue === 'appreciation' ? (
          <PageAppreciation
            comparaison={etat.comparaison}
            candidatId={etat.candidatAppreciation}
            modeEvaluation={etat.modeEvaluation}
            onChangerModeEvaluation={etat.setModeEvaluation}
            onRetour={() => etat.setVue('classement')}
          />
        ) : etat.vue === 'mentions-legales' ? (
          <PageMentionsLegales onRetour={() => etat.setVue('programmes')} />
        ) : etat.vue === 'programmes' ? (
          <PageComparatifProgrammes
            comparaison={etat.comparaison}
            categorie={etat.categorieProgramme}
            onChangerCategorie={etat.setCategorieProgramme}
            modeEvaluation={etat.modeEvaluation}
            onChangerModeEvaluation={etat.setModeEvaluation}
            candidatsCompares={etat.candidatsCompares}
            onBasculerCandidat={etat.basculerCandidatCompare}
            onRemplacerCandidat={etat.remplacerCandidatCompare}
            onAjouterCandidat={etat.ajouterCandidatCompare}
            onAfficherTousCandidats={etat.afficherTousCandidatsCompares}
            onRetirerCandidat={etat.retirerCandidatCompare}
            onOuvrirFiche={etat.setCandidatFicheId}
            onVoirComparateur={() => etat.setVue('comparateur')}
            onVoirClassement={() => etat.setVue('classement')}
            onOuvrirMethode={() => etat.setMethodeOuverte(true)}
          />
        ) : (
          <>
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

            <SectionComprendreProgrammes onOuvrirFiche={etat.setCandidatFicheId} />
          </>
        )}
      </main>

      <PiedDePage
        onOuvrirMethode={() => etat.setMethodeOuverte(true)}
        onOuvrirMentionsLegales={() => {
          etat.setVue('mentions-legales')
          window.scrollTo({ top: 0, behavior: 'smooth' })
        }}
      />

      <FicheCandidat
        candidatId={etat.candidatFicheId}
        onFermer={() => etat.setCandidatFicheId(null)}
      />

      <PanneauMethode
        ouverte={etat.methodeOuverte}
        onFermer={() => etat.setMethodeOuverte(false)}
      />
    </>
  )
}
