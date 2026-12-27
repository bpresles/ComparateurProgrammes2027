import { ArrowLeft, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react'
import type { ExecutionScenario } from '../../../../../domain/shared/types'
import { rankingUrl, comparatorUrl, methodologyUrl } from '../../../../../domain/navigation/routes'
import { useMyCandidateController } from '../../hooks/useMyCandidateController'
import { InternalLink } from '../ui/InternalLink'
import { SampleProfileBar } from './SampleProfileBar'
import { HeroResultCard } from './HeroResultCard'
import { StepProgressBar } from './StepProgressBar'
import { PersonalizedRanking } from './PersonalizedRanking'
import { HouseholdImpactCard } from './HouseholdImpactCard'
import { HouseholdForm } from './HouseholdForm'
import { PriorityMatrix } from './PriorityMatrix'
import { ModelWeighting } from './ModelWeighting'
import { SocietyChoicesSection } from './SocietyChoicesSection'
import { PrioritySelector } from './PrioritySelector'
import { TransparencyDrawer } from './TransparencyDrawer'

interface Props {
  scenario: ExecutionScenario
  onNavigate: (href: string) => void
}

export function MyCandidatePage({ scenario, onNavigate: onNaviguer }: Props) {
  const {
    setARestaure,
    etapeEffective,
    etapesChemin,
    activeProfileId: profilActifId,
    householdInput: saisieFoyer,
    profile: profil,
    champsManquants,
    diagnosis: diagnostic,
    priorities: priorites,
    setPriorites,
    draw: tirage,
    nbExplorees,
    societyResponses: reponsesSociete,
    indexDomaineSociete,
    setIndexDomaineSociete,
    setHorizon,
    hidePartialScope: masquerPerimetrePartiel,
    setMasquerPerimetrePartiel,
    candidatDetailId,
    setCandidatDetailId,
    preRetirementSnapshot: snapshotAvantRetraite,
    resetKey,
    step1Valid: etape1Valide,
    etape2Valide,
    step3Valid: etape3Valide,
    result: resultat,
    allerEtape,
    confirmerEtape2EtContinuer,
    reinitialiserChoixSociete,
    modifierSaisieFoyer,
    allerDomaineIncomplet,
    appliquerProfilType,
    gererAjustementEnfants,
    gererAjustementRevenu,
    gererBasculeRetraite,
    effacerFoyer,
    recommencerTout,
    repondreSociete,
    gererNouveauTirageDomaine,
  } = useMyCandidateController(scenario)

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5">
        <h1 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          Qui veut être mon président ?
        </h1>
        <p className="mt-0.5 text-sm font-semibold text-ink sm:text-base">
          Découvrez qui est le candidat qui vous correspond le plus
        </p>
        <p className="mt-1 text-xs text-ink-soft sm:text-sm">
          Suivez les 4 étapes ci-dessous pour croiser l’impact estimé sur votre foyer, la solidité
          évaluée des programmes sur vos priorités et vos choix de société dans les 18 domaines du
          comparateur.
        </p>
        <div className="mt-3 flex items-center gap-2 rounded-lg border border-mention-vert/30 bg-surface-alt px-3 py-2 text-xs text-ink">
          <ShieldCheck aria-hidden="true" className="h-4 w-4 shrink-0 text-mention-vert" />
          <span>
            <strong>Calcul 100 % local :</strong> vos saisies et résultats sont mémorisés uniquement
            dans votre navigateur (effaçables via « Recommencer ») — aucun envoi réseau ni donnée
            dans l’URL.
          </span>
        </div>
      </section>

      <StepProgressBar
        activeStep={etapeEffective}
        steps={etapesChemin}
        onGoToStep={allerEtape}
      />

      {etapeEffective === 1 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-surface p-3.5 shadow-xs sm:p-4">
            <p className="mb-2 text-xs font-semibold text-ink-soft">
              Ou pré-remplir avec un profil type :
            </p>
            <SampleProfileBar activeProfileId={profilActifId} onSelect={appliquerProfilType} />
          </div>

          <HouseholdForm
            input={saisieFoyer}
            diagnosis={diagnostic}
            resetKey={resetKey}
            onChange={modifierSaisieFoyer}
            onClear={effacerFoyer}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xs">
            <p className="text-xs text-ink-soft" aria-live="polite">
              {etape1Valide
                ? 'Profil foyer complet — vous pouvez passer à vos priorités.'
                : `À renseigner : ${champsManquants.join(', ')}.`}
            </p>
            <button
              type="button"
              disabled={!etape1Valide}
              onClick={() => allerEtape(2)}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-45"
            >
              <span>Suivant : Vos priorités</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>

          <section
            aria-label="Présentation méthodologique des 3 piliers"
            className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
          >
            <h2 className="text-sm font-bold text-ink sm:text-base">
              Comment fonctionne la simulation en 3 piliers ?
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-soft sm:text-sm">
              Le score final croise à parts complémentaires l’impact fiscal et social estimé sur
              votre foyer (40 %), la solidité des propositions sur vos priorités classées dans 18
              domaines (30 %) et votre positionnement en aveugle sur 126 propositions issues des
              programmes (30 %). Le calcul s’exécute à 100 % localement dans votre navigateur, sans
              enregistrement ni transmission de données.
            </p>
            <nav
              aria-label="Liens complémentaires du comparateur"
              className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-xs font-semibold"
            >
              <InternalLink
                href={comparatorUrl()}
                onNavigate={onNaviguer}
                className="text-brand underline underline-offset-2 hover:opacity-80"
              >
                Simulateur macro-économique 2026–2035
              </InternalLink>
              <InternalLink
                href={rankingUrl()}
                onNavigate={onNaviguer}
                className="text-brand underline underline-offset-2 hover:opacity-80"
              >
                Palmarès général des programmes
              </InternalLink>
              <InternalLink
                href={methodologyUrl()}
                onNavigate={onNaviguer}
                className="text-brand underline underline-offset-2 hover:opacity-80"
              >
                Méthode et sources
              </InternalLink>
            </nav>
          </section>
        </div>
      )}

      {etapeEffective === 2 && (
        <div className="space-y-4">
          <PrioritySelector
            priorities={priorites}
            onChange={(p) => {
              setARestaure(true)
              setPriorites(p)
            }}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xs">
            <button
              type="button"
              onClick={() => allerEtape(1)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-4 py-2.5 text-sm font-bold text-ink hover:border-brand/60"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>Retour</span>
            </button>

            <button
              type="button"
              disabled={!etape2Valide}
              onClick={confirmerEtape2EtContinuer}
              className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-45"
            >
              <span>Suivant : Vos souhaits &amp; choix</span>
              <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {etapeEffective === 3 && (
        <div className="space-y-4">
          <SocietyChoicesSection
            priorities={priorites}
            draw={tirage}
            responses={reponsesSociete}
            onAnswer={repondreSociete}
            onReset={reinitialiserChoixSociete}
            onRedrawDomain={gererNouveauTirageDomaine}
            controlledDomainIndex={indexDomaineSociete}
            onChangeDomainIndex={setIndexDomaineSociete}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xs">
            <button
              type="button"
              onClick={() => allerEtape(2)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-4 py-2.5 text-sm font-bold text-ink hover:border-brand/60"
            >
              <ArrowLeft aria-hidden="true" className="h-4 w-4" />
              <span>Retour</span>
            </button>

            <div className="flex flex-wrap items-center gap-2">
              {!etape3Valide && (
                <button
                  type="button"
                  onClick={allerDomaineIncomplet}
                  className="rounded-lg border border-line bg-surface-alt px-3 py-2 text-xs font-semibold text-brand hover:border-brand/60"
                >
                  Aller au domaine incomplet
                </button>
              )}
              <button
                type="button"
                disabled={!etape3Valide}
                onClick={() => allerEtape(4)}
                className="inline-flex items-center gap-2 rounded-lg bg-brand px-4 py-2.5 text-sm font-bold text-on-brand transition-opacity hover:opacity-90 disabled:opacity-45"
              >
                <span>
                  Voir mon résultat ({nbExplorees} / {tirage.proposals.length})
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {etapeEffective === 4 && resultat && profil && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3.5 shadow-xs">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => allerEtape(3)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-surface-alt px-3 py-1.5 text-xs font-bold text-ink hover:border-brand/60"
              >
                <ArrowLeft aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Retour aux souhaits &amp; choix</span>
              </button>
              <button
                type="button"
                onClick={() => allerEtape(1)}
                className="rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand/60 hover:text-ink"
              >
                Modifier foyer
              </button>
              <button
                type="button"
                onClick={() => allerEtape(2)}
                className="rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:border-brand/60 hover:text-ink"
              >
                Modifier priorités
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-1.5 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={masquerPerimetrePartiel}
                  onChange={(e) => setMasquerPerimetrePartiel(e.target.checked)}
                  className="h-4 w-4 accent-brand"
                />
                <span className="font-semibold">Masquer les programmes au chiffrage partiel</span>
              </label>

              <button
                type="button"
                onClick={recommencerTout}
                className="inline-flex items-center gap-1 rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-ink-soft hover:bg-neutre-soft hover:text-ink"
              >
                <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
                <span>Recommencer</span>
              </button>
            </div>
          </div>

          <ModelWeighting result={resultat} />
          <HeroResultCard
            result={resultat}
            onNavigate={onNaviguer}
            onSelectCandidate={setCandidatDetailId}
          />
          <PersonalizedRanking
            result={resultat}
            onSelectCandidate={setCandidatDetailId}
          />
          <PriorityMatrix result={resultat} />
          <HouseholdImpactCard
            result={resultat}
            profile={profil}
            selectedCandidateId={candidatDetailId}
            simulatedRetirementActive={snapshotAvantRetraite !== null}
            onSelectCandidate={setCandidatDetailId}
            onChangeHorizon={setHorizon}
            onAdjustChildren={gererAjustementEnfants}
            onAdjustIncome={gererAjustementRevenu}
            onToggleRetirement={gererBasculeRetraite}
          />
          <TransparencyDrawer
            result={resultat}
            societyProposals={tirage.proposals}
            societyResponses={reponsesSociete}
            onNavigate={onNaviguer}
          />
        </div>
      )}
    </div>
  )
}
