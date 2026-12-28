/** Hook contrôleur mince de « Qui veut être mon président ? » : adaptateur React du réducteur pur. */
import { useEffect, useMemo, useReducer, useState, useSyncExternalStore } from 'react'
import type {
  SocietyChoiceDraw,
  SocietyChoiceResponses,
} from '../../../../domain/myCandidate/societyChoices'
import type { ReferenceSampleProfile, LikertResponse } from '../../../../domain/myCandidate/contracts'
import type { HouseholdProfile } from '../../../../domain/myCandidate/householdTax'
import type { ImpactHorizon } from '../../../../domain/myCandidate/householdImpact'
import {
  DEFAULT_ALPHA,
  DEFAULT_GAMMA,
  type MyCandidateResult,
  type PreRetirementSnapshot,
} from '../../../../domain/myCandidate/orchestration'
import {
  createInitialMyCandidateState,
  deriveDraft,
  myCandidateReducer,
  type MyCandidateAction,
  type MyCandidateControllerDeps,
  type MyCandidateControllerState,
  type MyCandidateTransition,
} from '../../../../domain/myCandidate/controller'
import {
  buildProgressBarSteps,
  computeEffectiveStep,
  type MyCandidateStep,
} from '../../../../domain/myCandidate/journey'
import type { HouseholdInput } from '../../../../domain/myCandidate/householdProfile'
import type { PersistedMyCandidateState } from '../../../../domain/myCandidate/draft'
import type { ProgramCategoryId } from '../../../../domain/programs/types'
import type { CandidateId, ExecutionScenario } from '../../../../domain/shared/types'
import { useAppContainer, useMyCandidateContainer } from '../context/AppContainerContext'

const BROUILLON_DEBOUNCE_MS = 250

export function useMyCandidateController(scenario: ExecutionScenario) {
  const { history } = useAppContainer()
  const {
    diagnoseHousehold,
    generateSocietyDraw,
    computeMyCandidateResult,
    draftStorage,
  } = useMyCandidateContainer()

  const graineDefaut = generateSocietyDraw.getDefaultSeed()
  const prioritesDefaut = computeMyCandidateResult.getDefaultPriorityOrder()

  const etatSauvegarde = useSyncExternalStore(
    draftStorage.subscribe,
    draftStorage.readClientSnapshot,
    draftStorage.readServerSnapshot,
  )

  const deps = useMemo<MyCandidateControllerDeps>(
    () => ({
      defaultDrawSeed: graineDefaut,
      defaultPriorityOrder: prioritesDefaut,
      newSeed: () => generateSocietyDraw.newSeed(),
      arePrioritiesComplete: (priorities) =>
        computeMyCandidateResult.arePrioritiesComplete(priorities),
      buildProfile: (input) => diagnoseHousehold.buildProfile(input),
      inputFromProfile: (profile) => diagnoseHousehold.inputFromProfile(profile),
      deriveDomainSeed: (seed, domain) => generateSocietyDraw.deriveDomainSeed(seed, domain),
      orderDomainSteps: (draw, priorities) =>
        generateSocietyDraw.orderSteps(draw as SocietyChoiceDraw, priorities),
      isSituationExplored: (response) => generateSocietyDraw.isSituationExplored(response),
      adjustProfileChildren: (profile, delta) =>
        computeMyCandidateResult.adjustProfileChildren(profile, delta),
      adjustProfileIncome: (profile, direction) =>
        computeMyCandidateResult.adjustProfileIncome(profile, direction),
      toggleRetirementTransition: (profile, snapshot) =>
        computeMyCandidateResult.toggleRetirementTransition(profile, snapshot),
      generateDraw: (seed, seedsByDomain) =>
        generateSocietyDraw.generateDraw(seed, seedsByDomain),
    }),
    [graineDefaut, prioritesDefaut, generateSocietyDraw, computeMyCandidateResult, diagnoseHousehold],
  )

  const initialState = useMemo(() => createInitialMyCandidateState(deps), [deps])

  const [state, dispatch] = useReducer(
    (current: MyCandidateControllerState, action: MyCandidateAction) =>
      myCandidateReducer(current, action, deps).state,
    initialState,
  )

  /** Calcule la transition depuis l’état du rendu courant, sans effet de bord. */
  const transition = (action: MyCandidateAction): MyCandidateTransition => {
    const next = myCandidateReducer(state, action, deps)
    if (next.state !== state) dispatch(action)
    return next
  }

  // Restauration initiale d’un brouillon : déclenchée dès qu’un état persisté existe
  // et n’a pas encore été repris (une seule fois, avant tout événement utilisateur).
  const doitRestaurer = etatSauvegarde !== null && !state.restored
  useEffect(() => {
    if (doitRestaurer && etatSauvegarde) {
      dispatch({ type: 'restore', draft: etatSauvegarde })
    }
  }, [doitRestaurer, etatSauvegarde])
  const aRestaure = state.restored

  const profil = useMemo(
    () => diagnoseHousehold.buildProfile(state.householdInput),
    [diagnoseHousehold, state.householdInput],
  )
  const champsManquants = useMemo(
    () => diagnoseHousehold.listMissingFields(state.householdInput),
    [diagnoseHousehold, state.householdInput],
  )
  const diagnostic = useMemo(
    () => (profil ? diagnoseHousehold.diagnose(profil) : null),
    [diagnoseHousehold, profil],
  )

  const [detailsVersion, setDetailsVersion] = useState(0)

  useEffect(
    () => generateSocietyDraw.subscribeDetails(() => setDetailsVersion((version) => version + 1)),
    [generateSocietyDraw],
  )

  const tirage = useMemo(() => {
    // Référencer la version force un nouveau tirage enrichi dès qu’un fragment arrive.
    void detailsVersion
    return generateSocietyDraw.generateDraw(state.drawSeed, state.seedsByDomain)
  }, [generateSocietyDraw, state.drawSeed, state.seedsByDomain, detailsVersion])
  const etapesSociete = useMemo(
    () => generateSocietyDraw.orderSteps(tirage, state.priorities),
    [generateSocietyDraw, tirage, state.priorities],
  )
  const nbExplorees = useMemo(
    () =>
      tirage.proposals.filter((p) =>
        generateSocietyDraw.isSituationExplored(state.societyResponses[p.id]),
      ).length,
    [generateSocietyDraw, tirage.proposals, state.societyResponses],
  )

  const etape1Valide = profil !== null
  const etape2Valide = computeMyCandidateResult.arePrioritiesComplete(state.priorities)
  const etape2Completee = etape1Valide && etape2Valide && state.step2Confirmed
  const etape3Valide = nbExplorees === tirage.proposals.length

  const etapeEffective = computeEffectiveStep({
    step: state.step,
    step1Valid: etape1Valide,
    step2Completed: etape2Completee,
    step3Valid: etape3Valide,
  })

  const indexDomaineEffectif = Math.max(
    0,
    Math.min(state.societyDomainIndex, Math.max(0, etapesSociete.length - 1)),
  )
  const domaineActif = etapesSociete[indexDomaineEffectif]?.domain

  useEffect(() => {
    if (etapeEffective === 3 && domaineActif) {
      void generateSocietyDraw.loadDomainDetails(domaineActif).catch(() => {})
    } else if (etapeEffective === 4) {
      void generateSocietyDraw.loadAllDomainDetails().catch(() => {})
    }
  }, [etapeEffective, domaineActif, generateSocietyDraw])

  const etatBrouillon = useMemo<PersistedMyCandidateState | null>(
    () => deriveDraft(state, deps),
    [state, deps],
  )

  const resultat = useMemo<MyCandidateResult | null>(() => {
    if (
      etapeEffective !== 4 ||
      !profil ||
      !computeMyCandidateResult.arePrioritiesComplete(state.priorities) ||
      !etape3Valide
    ) {
      return null
    }
    return computeMyCandidateResult.execute({
      profile: profil,
      priorities: state.priorities,
      scenario,
      evaluationMode: 'fond',
      alpha: DEFAULT_ALPHA,
      gamma: DEFAULT_GAMMA,
      horizon: state.horizon,
      hidePartialScope: state.hidePartialScope,
      societyResponses: state.societyResponses,
      societyProposals: tirage.proposals,
      societyDrawSeed: state.drawSeed,
    })
  }, [
    etapeEffective,
    profil,
    state.priorities,
    etape3Valide,
    computeMyCandidateResult,
    scenario,
    state.horizon,
    state.hidePartialScope,
    state.societyResponses,
    tirage.proposals,
    state.drawSeed,
  ])

  useEffect(() => {
    if (etatBrouillon === null) return
    const minuteur = setTimeout(() => {
      draftStorage.save(etatBrouillon)
    }, BROUILLON_DEBOUNCE_MS)
    return () => clearTimeout(minuteur)
  }, [etatBrouillon, draftStorage])

  const allerEtape = (target: MyCandidateStep) => {
    const next = transition({ type: 'gotoStep', target, seed: generateSocietyDraw.newSeed() })
    if (next.state === state) return
    if (next.draft) draftStorage.save(next.draft)
    history.scrollToTop()
  }

  const confirmerEtape2EtContinuer = () => {
    const next = transition({ type: 'confirmStep2', seed: generateSocietyDraw.newSeed() })
    if (next.state === state) return
    if (next.draft) draftStorage.save(next.draft)
    history.scrollToTop()
  }

  return {
    etatSauvegarde,
    aRestaure,
    setARestaure: (value: boolean) => {
      void value
    },
    etapeEffective,
    etapesChemin: buildProgressBarSteps({
      step1Valid: etape1Valide,
      step2Completed: etape2Completee,
      step3Valid: etape3Valide,
      step4Completed: etapeEffective === 4 && resultat !== null,
    }),
    activeProfileId: state.activeProfileId,
    householdInput: state.householdInput,
    profile: profil,
    champsManquants,
    diagnosis: diagnostic,
    priorities: state.priorities,
    setPriorites: (priorities: readonly ProgramCategoryId[]) =>
      transition({ type: 'setPriorities', priorities }),
    step2Confirmed: state.step2Confirmed,
    draw: tirage,
    etapesSociete,
    nbExplorees,
    societyResponses: state.societyResponses,
    indexDomaineSociete: state.societyDomainIndex,
    setIndexDomaineSociete: (index: number) =>
      transition({ type: 'setSocietyDomainIndex', index }),
    horizon: state.horizon,
    setHorizon: (horizon: ImpactHorizon) => transition({ type: 'setHorizon', horizon }),
    hidePartialScope: state.hidePartialScope,
    setMasquerPerimetrePartiel: (hide: boolean) =>
      transition({ type: 'setHidePartialScope', hide }),
    candidatDetailId: state.candidateDetailId,
    setCandidatDetailId: (candidateId: CandidateId | null) =>
      transition({ type: 'setCandidateDetailId', candidateId }),
    preRetirementSnapshot: state.retirementSnapshot,
    resetKey: state.resetKey,
    step1Valid: etape1Valide,
    etape2Valide,
    step2Completed: etape2Completee,
    step3Valid: etape3Valide,
    result: resultat,
    allerEtape,
    confirmerEtape2EtContinuer,
    reinitialiserChoixSociete: () => void transition({ type: 'resetSocietyChoices' }),
    modifierSaisieFoyer: (input: HouseholdInput) => {
      void transition({ type: 'setHouseholdInput', input })
    },
    allerDomaineIncomplet: () => void transition({ type: 'goToIncompleteDomain' }),
    appliquerProfilType: (profile: ReferenceSampleProfile) => {
      void transition({ type: 'applySampleProfile', profile })
    },
    gererAjustementEnfants: (delta: -1 | 1) => {
      void transition({ type: 'adjustChildren', delta })
    },
    gererAjustementRevenu: (direction: 'hausse' | 'baisse') => {
      void transition({ type: 'adjustIncome', direction })
    },
    gererBasculeRetraite: () => {
      void transition({ type: 'toggleRetirement' })
    },
    effacerFoyer: () => {
      void transition({ type: 'clearHousehold' })
    },
    recommencerTout: () => {
      draftStorage.clear()
      void transition({ type: 'restart' })
      history.scrollToTop()
    },
    repondreSociete: (proposalId: string, response: LikertResponse) => {
      void transition({ type: 'answerSociety', proposalId, response })
    },
    gererNouveauTirageDomaine: (domain: ProgramCategoryId) => {
      void transition({ type: 'redrawDomain', domain, seed: generateSocietyDraw.newSeed() })
    },
  }
}

export type MyCandidateController = ReturnType<typeof useMyCandidateController>
export type { HouseholdProfile, PreRetirementSnapshot, SocietyChoiceResponses }
