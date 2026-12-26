import { ArrowLeft, ArrowRight, RotateCcw, ShieldCheck } from 'lucide-react'
import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import { GRAINE_TIRAGE_DEFAUT, type ReponseLikert } from '../../data/choixSociete'
import type { ProfilTypeReference } from '../../data/fiscaliteReference'
import {
  deriverGraineDomaine,
  estSituationExploree,
  genererGraineAleatoire,
  genererTirageChoixSociete,
  ordonnerEtapesDomaines,
  type GrainesParDomaine,
  type ReponsesChoixSociete,
} from '../../model/choixSociete'
import { diagnostiquerFiscaliteFoyer, type ProfilFoyer } from '../../model/fiscaliteFoyer'
import { HORIZON_DEFAUT, type HorizonImpact } from '../../model/impactFoyer'
import {
  ajusterEnfantsProfil,
  ajusterRevenuProfil,
  ALPHA_DEFAUT,
  basculerPassageRetraite,
  calculerMonCandidat,
  estPrioritesCompletes,
  GAMMA_DEFAUT,
  ORDRE_PRIORITES_DEFAUT,
  type SnapshotAvantRetraite,
} from '../../model/monCandidat'
import type { CategorieProgrammeId } from '../../model/programmesTypes'
import type { CandidatId, ScenarioExecution } from '../../model/types'
import { urlClassement, urlComparateur, urlMethode } from '../../seo/routes'
import {
  effacerEtatMonCandidat,
  lireSnapshotMonCandidatClient,
  lireSnapshotMonCandidatServeur,
  sabonnerStockageMonCandidat,
  sauvegarderEtatMonCandidat,
} from '../../state/stockageMonCandidat'
import { LienInterne } from '../ui/LienInterne'
import { BarreProfilsTypes } from './BarreProfilsTypes'
import { CarteHeroResultat } from './CarteHeroResultat'
import { CheminDeFer, type EtapeCheminDeFer, type EtapeMonCandidat } from './CheminDeFer'
import { ClassementPersonnalise } from './ClassementPersonnalise'
import { EncartImpactFoyer } from './EncartImpactFoyer'
import {
  construireProfilFoyer,
  FormulaireFoyer,
  listerChampsManquantsFoyer,
  SAISIE_FOYER_VIDE,
  type SaisieFoyer,
} from './FormulaireFoyer'
import { MatricePriorites } from './MatricePriorites'
import { PonderationModele } from './PonderationModele'
import { SectionChoixSociete } from './SectionChoixSociete'
import { SelecteurPriorites } from './SelecteurPriorites'
import { TiroirTransparence } from './TiroirTransparence'

interface Props {
  scenario: ScenarioExecution
  onNaviguer: (href: string) => void
}

function remonterEnHaut() {
  if (typeof window !== 'undefined') {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }
}

function saisieDepuisProfil(p: ProfilFoyer): SaisieFoyer {
  return {
    revenuNetImposable: p.revenuNetImposable,
    situationFamiliale: p.situationFamiliale,
    nbEnfants: p.nbEnfants,
    age: p.age,
    statutPro: p.statutPro,
    aEnfantMoins3Ans: p.aEnfantMoins3Ans,
    nbEnfants14Plus: p.nbEnfants14Plus,
    caseL: p.caseL,
    aEuTroisEnfantsOuPlus: p.aEuTroisEnfantsOuPlus,
    logement: p.logement,
    expositionPatrimoine: p.expositionPatrimoine,
    forteDepenseEnergie: p.forteDepenseEnergie,
  }
}

export function PageMonCandidat({
  scenario,
  onNaviguer,
}: Props) {
  const etatSauvegarde = useSyncExternalStore(
    sabonnerStockageMonCandidat,
    lireSnapshotMonCandidatClient,
    lireSnapshotMonCandidatServeur,
  )
  const [aRestaure, setARestaure] = useState(false)

  const [etape, setEtape] = useState<EtapeMonCandidat>(1)
  const [profilActifId, setProfilActifId] = useState<string | null>(null)
  const [saisieFoyer, setSaisieFoyer] = useState<SaisieFoyer>(SAISIE_FOYER_VIDE)
  const [priorites, setPriorites] = useState<CategorieProgrammeId[]>([...ORDRE_PRIORITES_DEFAUT])
  const [etape2Confirmee, setEtape2Confirmee] = useState(false)
  const [graineTirage, setGraineTirage] = useState<number>(GRAINE_TIRAGE_DEFAUT)
  const [grainesParDomaine, setGrainesParDomaine] = useState<GrainesParDomaine>({})
  const [tirageInitialise, setTirageInitialise] = useState(false)
  const [reponsesSociete, setReponsesSociete] = useState<ReponsesChoixSociete>({})
  const [indexDomaineSociete, setIndexDomaineSociete] = useState(0)
  const [horizon, setHorizon] = useState<HorizonImpact>(HORIZON_DEFAUT)
  const [masquerPerimetrePartiel, setMasquerPerimetrePartiel] = useState(false)
  const [candidatDetailId, setCandidatDetailId] = useState<CandidatId | null>(null)
  const [snapshotAvantRetraite, setSnapshotAvantRetraite] = useState<SnapshotAvantRetraite | null>(
    null,
  )
  const [resetKey, setResetKey] = useState(0)

  if (etatSauvegarde !== null && !aRestaure) {
    setARestaure(true)
    setEtape(etatSauvegarde.etape)
    setProfilActifId(etatSauvegarde.profilActifId)
    setSaisieFoyer(etatSauvegarde.saisieFoyer)
    setPriorites([...etatSauvegarde.priorites])
    setEtape2Confirmee(etatSauvegarde.etape2Confirmee)
    setGraineTirage(etatSauvegarde.graineTirage)
    setGrainesParDomaine(etatSauvegarde.grainesParDomaine ?? {})
    setTirageInitialise(true)
    setReponsesSociete(etatSauvegarde.reponsesSociete)
    setHorizon(etatSauvegarde.horizon)
    setMasquerPerimetrePartiel(etatSauvegarde.masquerPerimetrePartiel)
    setSnapshotAvantRetraite(etatSauvegarde.snapshotAvantRetraite)
  }

  const profil = useMemo(() => construireProfilFoyer(saisieFoyer), [saisieFoyer])
  const champsManquants = useMemo(() => listerChampsManquantsFoyer(saisieFoyer), [saisieFoyer])
  const diagnostic = useMemo(() => (profil ? diagnostiquerFiscaliteFoyer(profil) : null), [profil])

  const tirage = useMemo(
    () => genererTirageChoixSociete(graineTirage, grainesParDomaine),
    [graineTirage, grainesParDomaine],
  )
  const etapesSociete = useMemo(
    () => ordonnerEtapesDomaines(tirage, priorites),
    [tirage, priorites],
  )
  const nbExplorees = useMemo(
    () => tirage.propositions.filter((p) => estSituationExploree(reponsesSociete[p.id])).length,
    [tirage.propositions, reponsesSociete],
  )

  const etape1Valide = profil !== null
  const etape2Valide = estPrioritesCompletes(priorites)
  const etape2Completee = etape1Valide && etape2Valide && etape2Confirmee
  const etape3Valide = nbExplorees === tirage.propositions.length

  // Si l'utilisateur invalide une étape amont, les étapes aval se re-verrouillent automatiquement
  const etapeEffective: EtapeMonCandidat =
    etape === 4 && !(etape2Completee && etape3Valide)
      ? !etape1Valide
        ? 1
        : !etape2Completee
          ? 2
          : 3
      : etape === 3 && !etape2Completee
        ? !etape1Valide
          ? 1
          : 2
        : etape === 2 && !etape1Valide
          ? 1
          : etape

  const resultat = useMemo(() => {
    if (
      etapeEffective !== 4 ||
      !profil ||
      !estPrioritesCompletes(priorites) ||
      !etape3Valide
    ) {
      return null
    }
    return calculerMonCandidat({
      profil,
      priorites,
      scenario,
      modeEvaluation: 'fond',
      alpha: ALPHA_DEFAUT,
      gamma: GAMMA_DEFAUT,
      horizon,
      masquerPerimetrePartiel,
      reponsesSociete,
      propositionsSociete: tirage.propositions,
      graineTirageSociete: graineTirage,
    })
  }, [
    etapeEffective,
    profil,
    priorites,
    etape3Valide,
    scenario,
    horizon,
    masquerPerimetrePartiel,
    reponsesSociete,
    tirage.propositions,
    graineTirage,
  ])

  useEffect(() => {
    if (etapeEffective === 4 && resultat !== null && profil !== null) {
      sauvegarderEtatMonCandidat({
        version: 4,
        etape: 4,
        profilActifId,
        saisieFoyer,
        priorites,
        etape2Confirmee,
        graineTirage,
        ...(Object.keys(grainesParDomaine).length > 0 ? { grainesParDomaine } : {}),
        reponsesSociete,
        horizon,
        masquerPerimetrePartiel,
        snapshotAvantRetraite,
      })
    }
  }, [
    etapeEffective,
    resultat,
    profil,
    profilActifId,
    saisieFoyer,
    priorites,
    etape2Confirmee,
    graineTirage,
    grainesParDomaine,
    reponsesSociete,
    horizon,
    masquerPerimetrePartiel,
    snapshotAvantRetraite,
  ])

  const allerEtape = (cible: EtapeMonCandidat) => {
    if (cible === 2 && !etape1Valide) return
    if (cible === 3 && !etape2Completee) return
    if (cible === 4 && !(etape2Completee && etape3Valide)) return
    setARestaure(true)
    if (cible === 3 && !tirageInitialise) {
      setGraineTirage(genererGraineAleatoire())
      setGrainesParDomaine({})
      setTirageInitialise(true)
    }
    setEtape(cible)
    remonterEnHaut()
  }

  const allerDomaineIncomplet = () => {
    const idx = etapesSociete.findIndex((e) =>
      e.propositions.some((p) => !estSituationExploree(reponsesSociete[p.id])),
    )
    if (idx !== -1) setIndexDomaineSociete(idx)
  }

  const appliquerProfilType = (p: ProfilTypeReference) => {
    setARestaure(true)
    setProfilActifId(p.id)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer({
      revenuNetImposable: p.revenuNetImposable,
      situationFamiliale: p.situationFamiliale,
      nbEnfants: p.nbEnfants,
      nbEnfants14Plus: p.nbEnfants14Plus,
      aEnfantMoins3Ans: p.aEnfantMoins3Ans,
      age: p.age,
      statutPro: p.statutPro,
      logement: p.logement,
      forteDepenseEnergie: p.forteDepenseEnergie,
    })
    setPriorites([...p.priorites])
    setResetKey((k) => k + 1)
  }

  const appliquerVarianteProfil = (nouveauProfil: ProfilFoyer) => {
    setProfilActifId(null)
    setSaisieFoyer(saisieDepuisProfil(nouveauProfil))
    setResetKey((k) => k + 1)
  }

  const gererAjustementEnfants = (delta: -1 | 1) => {
    if (!profil) return
    appliquerVarianteProfil(ajusterEnfantsProfil(profil, delta))
  }

  const gererAjustementRevenu = (direction: 'hausse' | 'baisse') => {
    if (!profil) return
    appliquerVarianteProfil(ajusterRevenuProfil(profil, direction))
  }

  const gererBasculeRetraite = () => {
    if (!profil) return
    const suivant = basculerPassageRetraite(profil, snapshotAvantRetraite)
    setSnapshotAvantRetraite(suivant.snapshot)
    appliquerVarianteProfil(suivant.profil)
  }

  const effacerFoyer = () => {
    setProfilActifId(null)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer(SAISIE_FOYER_VIDE)
    setResetKey((k) => k + 1)
  }

  const recommencerTout = () => {
    effacerEtatMonCandidat()
    setARestaure(true)
    setProfilActifId(null)
    setSnapshotAvantRetraite(null)
    setSaisieFoyer(SAISIE_FOYER_VIDE)
    setPriorites([...ORDRE_PRIORITES_DEFAUT])
    setEtape2Confirmee(false)
    setTirageInitialise(false)
    setGraineTirage(GRAINE_TIRAGE_DEFAUT)
    setGrainesParDomaine({})
    setReponsesSociete({})
    setIndexDomaineSociete(0)
    setHorizon(HORIZON_DEFAUT)
    setMasquerPerimetrePartiel(false)
    setCandidatDetailId(null)
    setResetKey((k) => k + 1)
    setEtape(1)
    remonterEnHaut()
  }

  const repondreSociete = (propositionId: string, rep: ReponseLikert) => {
    setARestaure(true)
    setReponsesSociete((prev) => ({ ...prev, [propositionId]: rep }))
  }

  const gererNouveauTirageDomaine = (domaine: CategorieProgrammeId) => {
    setARestaure(true)
    const anciensIds = new Set((tirage.parDomaine[domaine] ?? []).map((p) => p.id))
    const precedente =
      grainesParDomaine[domaine] ?? deriverGraineDomaine(graineTirage, domaine)
    const brute = genererGraineAleatoire()
    const suivante = brute === precedente ? ((brute + 1) >>> 0) || 1 : brute
    setGrainesParDomaine((prev) => ({ ...prev, [domaine]: suivante }))
    setTirageInitialise(true)
    setReponsesSociete((prev) => {
      const filtre: ReponsesChoixSociete = {}
      for (const [id, rep] of Object.entries(prev)) {
        if (!anciensIds.has(id) && rep !== undefined) {
          filtre[id] = rep
        }
      }
      return filtre
    })
  }

  const etapesChemin: readonly EtapeCheminDeFer[] = [
    {
      numero: 1,
      titre: 'Votre foyer',
      titreCourt: 'Foyer',
      completee: etape1Valide,
      accessible: true,
    },
    {
      numero: 2,
      titre: 'Vos priorités',
      titreCourt: 'Priorités',
      completee: etape2Completee,
      accessible: etape1Valide,
    },
    {
      numero: 3,
      titre: 'Vos souhaits & choix',
      titreCourt: 'Souhaits',
      completee: etape3Valide,
      accessible: etape2Completee,
    },
    {
      numero: 4,
      titre: 'Votre résultat',
      titreCourt: 'Résultat',
      completee: etapeEffective === 4 && resultat !== null,
      accessible: etape2Completee && etape3Valide,
    },
  ]

  return (
    <div className="space-y-5">
      {/* En-tête de la page */}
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

      {/* Chemin de fer unifié Desktop + Mobile */}
      <CheminDeFer
        etapeActive={etapeEffective}
        etapes={etapesChemin}
        onAllerEtape={allerEtape}
      />

      {/* ÉTAPES 1, 2, 3 — Parcours pleine largeur sans aucun résultat ni nom de candidat */}
      {etapeEffective === 1 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-line bg-surface p-3.5 shadow-xs sm:p-4">
            <p className="mb-2 text-xs font-semibold text-ink-soft">
              Ou pré-remplir avec un profil type :
            </p>
            <BarreProfilsTypes profilActifId={profilActifId} onChoisir={appliquerProfilType} />
          </div>

          <FormulaireFoyer
            saisie={saisieFoyer}
            diagnostic={diagnostic}
            resetKey={resetKey}
            onChange={(s) => {
              setARestaure(true)
              setProfilActifId(null)
              setSnapshotAvantRetraite(null)
              setSaisieFoyer(s)
            }}
            onEffacer={effacerFoyer}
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
              <LienInterne
                href={urlComparateur()}
                onNaviguer={onNaviguer}
                className="text-brand underline underline-offset-2 hover:opacity-80"
              >
                Simulateur macro-économique 2026–2035
              </LienInterne>
              <LienInterne
                href={urlClassement()}
                onNaviguer={onNaviguer}
                className="text-brand underline underline-offset-2 hover:opacity-80"
              >
                Palmarès général des programmes
              </LienInterne>
              <LienInterne
                href={urlMethode()}
                onNaviguer={onNaviguer}
                className="text-brand underline underline-offset-2 hover:opacity-80"
              >
                Méthode et sources
              </LienInterne>
            </nav>
          </section>
        </div>
      )}

      {etapeEffective === 2 && (
        <div className="space-y-4">
          <SelecteurPriorites
            priorites={priorites}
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
              onClick={() => {
                setARestaure(true)
                setEtape2Confirmee(true)
                if (!tirageInitialise) {
                  setGraineTirage(genererGraineAleatoire())
                  setGrainesParDomaine({})
                  setTirageInitialise(true)
                }
                setEtape(3)
                remonterEnHaut()
              }}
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
          <SectionChoixSociete
            priorites={priorites}
            tirage={tirage}
            reponses={reponsesSociete}
            onRepondre={repondreSociete}
            onReinitialiser={() => {
              setReponsesSociete({})
              setIndexDomaineSociete(0)
            }}
            onNouveauTirageDomaine={gererNouveauTirageDomaine}
            indexDomaineControle={indexDomaineSociete}
            onChangerIndexDomaine={setIndexDomaineSociete}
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
                  Voir mon résultat ({nbExplorees} / {tirage.propositions.length})
                </span>
                <ArrowRight aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ÉTAPE 4 — Résultats complets (affichés uniquement quand les 3 étapes sont complètes) */}
      {etapeEffective === 4 && resultat && profil && (
        <div className="space-y-4">
          {/* Bandeau de contrôle des résultats */}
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

          <PonderationModele resultat={resultat} />
          <CarteHeroResultat
            resultat={resultat}
            onNaviguer={onNaviguer}
            onSelectionnerCandidat={setCandidatDetailId}
          />
          <ClassementPersonnalise
            resultat={resultat}
            onSelectionnerCandidat={setCandidatDetailId}
          />
          <MatricePriorites resultat={resultat} />
          <EncartImpactFoyer
            resultat={resultat}
            profil={profil}
            candidatSelectionneId={candidatDetailId}
            retraiteSimuleeActive={snapshotAvantRetraite !== null}
            onSelectionnerCandidat={setCandidatDetailId}
            onChangerHorizon={setHorizon}
            onAjusterEnfants={gererAjustementEnfants}
            onAjusterRevenu={gererAjustementRevenu}
            onBasculerRetraite={gererBasculeRetraite}
          />
          <TiroirTransparence
            resultat={resultat}
            propositionsSociete={tirage.propositions}
            reponsesSociete={reponsesSociete}
            onNaviguer={onNaviguer}
          />
        </div>
      )}
    </div>
  )
}
