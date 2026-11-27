import { ANNEES, SOCLE_2026, TENDANCIEL_PARAMS } from '../data/baseline'
import {
  COEFF_DEMANDE,
  COEFF_FINANCES,
  COEFF_OFFRE,
  COEFF_TRAVAIL,
  SENS_CATEGORIE,
  TABLE_IRF,
  TAUX_EXECUTION_LEVIERS_MEDIAN,
  TAUX_EXECUTION_MEDIAN,
  TAUX_EXECUTION_SOUS_TYPE_MEDIAN,
  type CleIrf,
} from '../data/parametresModele'
import type {
  CategorieInstrument,
  LeviersStructurels,
  MesureProgramme,
  OptionsMoteur,
  PointAnnuel,
  ProgrammeCandidat,
  ResultatSimulation,
  ScenarioExecution,
  SousTypeMesure,
} from './types'

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

export function tauxExecutionMesure(
  categorie: CategorieInstrument,
  sousType: SousTypeMesure | undefined,
  scenario: ScenarioExecution,
  montantAnneePleine?: number,
): number {
  if (scenario === '100') return 1.0
  // Asymétrie budgétaire réaliste et symétrique pour tous les candidats :
  // - les hausses de dépenses votées (> 0) et baisses d'impôts (< 0) coûtent 100 % (pas de sous-exécution fictive réduisant le déficit) ;
  // - les économies de dépenses (< 0) et hausses de recettes (> 0) subissent les taux empiriques de réalisation/recouvrement.
  if (montantAnneePleine !== undefined) {
    const sens = SENS_CATEGORIE[categorie]
    if (sens === 'depense' && montantAnneePleine > 0) return 1.0
    if (sens === 'recette' && montantAnneePleine < 0 && sousType !== 'capitalisation') return 1.0
  }
  if (sousType && TAUX_EXECUTION_SOUS_TYPE_MEDIAN[sousType] !== undefined) {
    return TAUX_EXECUTION_SOUS_TYPE_MEDIAN[sousType]!
  }
  return TAUX_EXECUTION_MEDIAN[categorie]
}

function creerPoint2026(og2026: number): PointAnnuel {
  const y = SOCLE_2026.pibNominalMd
  const recettesMd = (SOCLE_2026.recettesPctPib / 100) * y
  const depensesPrimairesMd = (SOCLE_2026.depensesPrimairesPctPib / 100) * y
  const chargeInteretsMd = (SOCLE_2026.interetsPctPib / 100) * y
  const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
  const deficitMd = depensesTotalesMd - recettesMd
  const detteMd = SOCLE_2026.dette2026Md
  const pibPotentiel = y / (1 + og2026 / 100)

  return {
    annee: SOCLE_2026.annee,
    pibNominal: y,
    pibReel: y,
    pibPotentiel,
    deflateur: 1.0,
    outputGap: og2026,
    croissanceReelle: SOCLE_2026.croissanceReellePct,
    croissancePotentielle: SOCLE_2026.croissanceReellePct,
    inflation: SOCLE_2026.deflateurPct,
    chomageBit: SOCLE_2026.chomageBitPct,
    nairu: SOCLE_2026.nairuPct,
    recettesMd,
    depensesPrimairesMd,
    chargeInteretsMd,
    depensesTotalesMd,
    deficitMd,
    achatsTitresMd: 0,
    detteMd,
    recettesPct: (recettesMd / y) * 100,
    depensesPct: (depensesTotalesMd / y) * 100,
    deficitPct: (deficitMd / y) * 100,
    dettePct: (detteMd / y) * 100,
    spreadSouverain: 0,
    tauxMarche: TENDANCIEL_PARAMS.tauxMarcheOatPct[0],
    tauxApparent: SOCLE_2026.tauxApparentPct,
    recettesNouvellesDirectesMd: 0,
    fuiteExterieureActive: false,
    ogFiscalBrut: 0,
  }
}

/** Calcule la trajectoire tendancielle « Sans réforme » (2026–2035), alignée sur Insee / Banque de France / PLF 2027. */
export function calculerTrajectoireBase(options: OptionsMoteur = {}): PointAnnuel[] {
  const ogSerie = options.ogBaseOverride ?? TENDANCIEL_PARAMS.outputGapPct
  const points: PointAnnuel[] = [creerPoint2026(ogSerie[0])]

  for (let i = 1; i < ANNEES.length; i++) {
    const prev = points[i - 1]
    const gPot = TENDANCIEL_PARAMS.croissancePotentiellePct[i]
    const og = ogSerie[i]
    const pi = TENDANCIEL_PARAMS.inflationPct[i]
    const nairu = TENDANCIEL_PARAMS.nairuPct[i]
    const tauxMarche = TENDANCIEL_PARAMS.tauxMarcheOatPct[i]

    const pibPotentiel = prev.pibPotentiel * (1 + gPot / 100)
    const pibReel = pibPotentiel * (1 + og / 100)
    const croissanceReelle = (pibReel / prev.pibReel - 1) * 100
    const deflateur = prev.deflateur * (1 + pi / 100)
    const pibNominal = prev.pibNominal * (1 + croissanceReelle / 100) * (1 + pi / 100)

    const chomageBit = clamp(
      prev.chomageBit -
        COEFF_TRAVAIL.okun * (croissanceReelle - gPot) +
        COEFF_TRAVAIL.convergenceNairu * (nairu - prev.chomageBit),
      COEFF_TRAVAIL.chomageMin,
      COEFF_TRAVAIL.chomageMax,
    )

    const recettesMd = (SOCLE_2026.recettesPctPib / 100) * pibNominal
    const depPrimPct =
      SOCLE_2026.depensesPrimairesPctPib + TENDANCIEL_PARAMS.deriveDepensesPrimairesParAnPct * i
    const depensesPrimairesMd = (depPrimPct / 100) * pibNominal
    const chargeInteretsMd = (SOCLE_2026.interetsPctPib / 100) * pibNominal
    const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
    const deficitMd = depensesTotalesMd - recettesMd
    const detteMd = prev.detteMd + deficitMd

    points.push({
      annee: ANNEES[i],
      pibNominal,
      pibReel,
      pibPotentiel,
      deflateur,
      outputGap: og,
      croissanceReelle,
      croissancePotentielle: gPot,
      inflation: pi,
      chomageBit,
      nairu,
      recettesMd,
      depensesPrimairesMd,
      chargeInteretsMd,
      depensesTotalesMd,
      deficitMd,
      achatsTitresMd: 0,
      detteMd,
      recettesPct: (recettesMd / pibNominal) * 100,
      depensesPct: (depensesTotalesMd / pibNominal) * 100,
      deficitPct: (deficitMd / pibNominal) * 100,
      dettePct: (detteMd / pibNominal) * 100,
      spreadSouverain: 0,
      tauxMarche,
      tauxApparent: SOCLE_2026.tauxApparentPct,
      recettesNouvellesDirectesMd: 0,
      fuiteExterieureActive: false,
      ogFiscalBrut: 0,
    })
  }

  return points
}

interface AgregatsAnnee {
  depensesMdConst: number
  recettesMdConst: number
  invPublicMdConst: number
  impotsProdIsDomestiquesMdConst: number
  impotsCapitalEtNichesMdConst: number
  cotisStandardMdConst: number
  cotisHautesMdConst: number
  invHorsApuMdConst: number
  parCleIrf: Partial<Record<CleIrf, number>>
}

function agregerMesuresAnnee(
  mesures: readonly MesureProgramme[],
  leviers: LeviersStructurels,
  indexAnneeReforme: number,
  scenario: ScenarioExecution,
): AgregatsAnnee {
  const is100 = scenario === '100'
  let depensesMdConst = 0
  let recettesMdConst = 0
  let invPublicMdConst = 0
  let impotsProdIsDomestiquesMdConst = 0
  let impotsCapitalEtNichesMdConst = 0
  let cotisStandardMdConst = 0
  let cotisHautesMdConst = 0
  const parCleIrf: Partial<Record<CleIrf, number>> = {}

  for (const m of mesures) {
    const coefProfil = m.profil[indexAnneeReforme] ?? 1
    const rho = tauxExecutionMesure(m.categorie, m.sousType, scenario, m.montantAnneePleine)
    const montantEff = m.montantAnneePleine * coefProfil * rho

    if (SENS_CATEGORIE[m.categorie] === 'depense') {
      depensesMdConst += montantEff
    } else {
      recettesMdConst += montantEff
    }

    if (m.categorie === 'inv_public') invPublicMdConst += montantEff

    if (m.categorie === 'impots_production_is') {
      if (m.sousType === 'niches_fiscales' || m.sousType === 'multinationales') {
        impotsCapitalEtNichesMdConst += montantEff
      } else {
        impotsProdIsDomestiquesMdConst += montantEff
      }
    }
    if (m.categorie === 'impots_capital_patrimoine') {
      impotsCapitalEtNichesMdConst += montantEff
    }
    if (m.categorie === 'cotisations_cout_travail') {
      if (m.sousType === 'exonerations_hautes') {
        cotisHautesMdConst += montantEff
      } else if (m.sousType !== 'capitalisation') {
        cotisStandardMdConst += montantEff
      }
    }

    let cleIrf: CleIrf = m.categorie
    if (m.sousType === 'mutuelles') cleIrf = 'mutuelles'
    else if (m.sousType === 'capitalisation') cleIrf = 'capitalisation'
    else if (m.sousType === 'souverain_national') cleIrf = 'souverain_national'
    else if (m.sousType === 'niches_fiscales' || m.sousType === 'multinationales') {
      cleIrf = 'niches_fiscales'
    }

    parCleIrf[cleIrf] = (parCleIrf[cleIrf] ?? 0) + montantEff
  }

  let invHorsApuMdConst = 0
  if (leviers.investissementHorsApu) {
    const h = leviers.investissementHorsApu
    const rhoH = is100
      ? 1.0
      : h.tauxMedianSpecifique !== undefined
        ? h.tauxMedianSpecifique
        : h.estInstitutionnelUE
          ? TAUX_EXECUTION_LEVIERS_MEDIAN.leviersInstitutionnels
          : TAUX_EXECUTION_LEVIERS_MEDIAN.investissementHorsApuPrive
    invHorsApuMdConst = h.montantAnneePleine * (h.profil[indexAnneeReforme] ?? 1) * rhoH
    parCleIrf.investissement_hors_apu = (parCleIrf.investissement_hors_apu ?? 0) + invHorsApuMdConst
  }

  return {
    depensesMdConst,
    recettesMdConst,
    invPublicMdConst,
    impotsProdIsDomestiquesMdConst,
    impotsCapitalEtNichesMdConst,
    cotisStandardMdConst,
    cotisHautesMdConst,
    invHorsApuMdConst,
    parCleIrf,
  }
}

export interface EntreeSimulationProgramme {
  id: string
  nom: string
  mesures: readonly MesureProgramme[]
  leviers: LeviersStructurels
}

/**
 * Simule la trajectoire macroéconomique et budgétaire 2026–2035 d'un programme
 * selon le scénario d'exécution ('median' ou '100').
 */
export function simulerProgramme(
  programme: EntreeSimulationProgramme | ProgrammeCandidat,
  scenario: ScenarioExecution,
  options: OptionsMoteur = {},
): ResultatSimulation {
  const base = calculerTrajectoireBase(options)
  const points: PointAnnuel[] = [{ ...base[0] }]
  const is100 = scenario === '100'
  const rhoInst = is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.leviersInstitutionnels

  // Variables d'état dynamiques
  let capitalProdCumuleConst = 0
  let hystereseCumulee = 0
  let deltaAgeLisse = 0
  let heuresTrav = 0
  let deltaTauProd = 0
  let deltaTauCap = 0
  let deltaUChomInst = 0
  let frictionRetraite = 0
  let ageCiblePrec = 0
  let smicPrec = 0
  let emploisPubPrec = 0
  let emploisChomFilieresPrec = 0
  let immigresFilieresPrec = 0

  const xPrecPct: Partial<Record<CleIrf, number>> = {}
  const deltaXHistorique: Partial<Record<CleIrf, number[]>> = {}

  for (let i = 1; i < ANNEES.length; i++) {
    const k = i - 1
    const annee = ANNEES[i]
    const prev = points[i - 1]
    const b = base[i]
    const bPrev = base[i - 1]

    const agg = agregerMesuresAnnee(programme.mesures, programme.leviers, k, scenario)

    // 1. Bloc Offre : PIB potentiel Y*_t (rendement durable du capital accumulé à 2 %/an net dès l'année suivante)
    const gainCapitalPotentiel =
      COEFF_OFFRE.rendementCapitalNet * (capitalProdCumuleConst / prev.pibReel)

    const ageCible = programme.leviers.retraitesDeltaAge
      ? programme.leviers.retraitesDeltaAge.deltaAnsCible *
        (programme.leviers.retraitesDeltaAge.profil[k] ?? 1) *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.retraites)
      : 0
    deltaAgeLisse =
      (1 - COEFF_OFFRE.lissageRetraite) * deltaAgeLisse + COEFF_OFFRE.lissageRetraite * ageCible

    const heuresCible = programme.leviers.offreHeuresPct
      ? (programme.leviers.offreHeuresPct.pctCible / 100) *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.marcheTravail)
      : 0
    heuresTrav =
      (1 - COEFF_OFFRE.lissageTravail) * heuresTrav + COEFF_OFFRE.lissageTravail * heuresCible

    deltaTauProd =
      (1 - COEFF_OFFRE.lissageProd) * deltaTauProd +
      COEFF_OFFRE.lissageProd * (agg.impotsProdIsDomestiquesMdConst / prev.pibReel)
    deltaTauCap =
      (1 - COEFF_OFFRE.lissageCap) * deltaTauCap +
      COEFF_OFFRE.lissageCap * (agg.impotsCapitalEtNichesMdConst / prev.pibReel)

    const facteurOffre =
      1 +
      gainCapitalPotentiel -
      hystereseCumulee +
      COEFF_OFFRE.thetaRet * deltaAgeLisse +
      COEFF_OFFRE.thetaTrav * heuresTrav -
      COEFF_OFFRE.thetaProd * deltaTauProd -
      COEFF_OFFRE.thetaCap * deltaTauCap

    const pibPotentiel = b.pibPotentiel * facteurOffre
    const croissancePotentielle = (pibPotentiel / prev.pibPotentiel - 1) * 100

    // 2. Bloc Demande : convolution IRF (investissement productif vs demande courante), fuite extérieure, taux, prix
    let sommeIrfInvest = 0
    let sommeIrfCourant = 0
    for (const cle of Object.keys(TABLE_IRF) as CleIrf[]) {
      const chocPct = ((agg.parCleIrf[cle] ?? 0) / prev.pibReel) * 100
      const dx = chocPct - (xPrecPct[cle] ?? 0)
      xPrecPct[cle] = chocPct
      let hist = deltaXHistorique[cle]
      if (!hist) {
        hist = []
        deltaXHistorique[cle] = hist
      }
      hist[k] = dx

      const estInvest = cle === 'inv_public' || cle === 'investissement_hors_apu'
      const bonusInv = is100 && estInvest ? COEFF_OFFRE.bonusConfiance100 : 1.0
      const irf = TABLE_IRF[cle]
      let contrib = 0
      for (let tau = 0; tau <= k; tau++) {
        contrib += irf[tau] * bonusInv * hist[k - tau]
      }
      if (estInvest) sommeIrfInvest += contrib
      else sommeIrfCourant += contrib
    }

    const kappa = clamp(
      1 - COEFF_DEMANDE.kappaPente * prev.outputGap,
      COEFF_DEMANDE.kappaMin,
      COEFF_DEMANDE.kappaMax,
    )
    const ogInvest = kappa * sommeIrfInvest
    const ogCourantBrut = kappa * sommeIrfCourant
    const fuiteExterieureActive = ogCourantBrut > COEFF_DEMANDE.seuilSurchauffeCourante
    const ogCourantNet = fuiteExterieureActive
      ? COEFF_DEMANDE.seuilSurchauffeCourante +
        COEFF_DEMANDE.retentionApresFuite * (ogCourantBrut - COEFF_DEMANDE.seuilSurchauffeCourante)
      : ogCourantBrut

    const ogFiscalBrut = ogInvest + ogCourantBrut
    const ogFiscalNet = ogInvest + ogCourantNet

    // Paradoxe du labeur en union monétaire contrainte (Eggertsson, Ferrero & Raffo 2014) :
    // le taux d'intérêt réel augmente si le programme accentue la désinflation (prev.inflation < bPrev.inflation) ou creuse le spread.
    const deltaTauxReelPrev =
      prev.spreadSouverain -
      COEFF_DEMANDE.poidsDesinflationTauxReel * (prev.inflation - bPrev.inflation)
    const ogTaux = COEFF_DEMANDE.retroactionTaux * deltaTauxReelPrev
    const piReg = programme.leviers.regulationPrixEnergie
      ? (programme.leviers.regulationPrixEnergie.profilImpactInflationPts[k] ?? 0) *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.regulationPrix)
      : 0
    const ogRegPrix = COEFF_DEMANDE.coeffDemandeRegPrix * Math.abs(piReg)

    const outputGap = b.outputGap + ogFiscalNet + ogTaux + ogRegPrix
    const pibReel = pibPotentiel * (1 + outputGap / 100)
    const croissanceReelle = (pibReel / prev.pibReel - 1) * 100

    const smicCible = programme.leviers.smicChocReelPct
      ? programme.leviers.smicChocReelPct.pctCible *
        (programme.leviers.smicChocReelPct.profil[k] ?? 1) *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.smic)
      : 0
    const deltaSmic = smicCible - smicPrec
    smicPrec = smicCible

    const piCouts = COEFF_DEMANDE.coutSmicInflation * deltaSmic
    const inflation = Math.max(
      COEFF_DEMANDE.inflationPlancher,
      b.inflation + COEFF_DEMANDE.pentePhillips * (outputGap - b.outputGap) + piCouts + piReg,
    )
    const deflateur = prev.deflateur * (1 + inflation / 100)
    const pibNominal = prev.pibNominal * (1 + croissanceReelle / 100) * (1 + inflation / 100)

    // 3. Marché du travail : NAIRU, loi d'Okun, emplois publics et emplois directs des filières productives
    const deltaUCoutTrav =
      COEFF_TRAVAIL.nairuSmicPar10Pct * (smicCible / 10) +
      COEFF_TRAVAIL.nairuCotisStandard * ((agg.cotisStandardMdConst / prev.pibReel) * 100) +
      COEFF_TRAVAIL.nairuCotisHautes * ((agg.cotisHautesMdConst / prev.pibReel) * 100)

    const chomInstCible = programme.leviers.chomageNairuCible
      ? programme.leviers.chomageNairuCible.deltaPts *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.marcheTravail)
      : 0
    deltaUChomInst =
      (1 - COEFF_TRAVAIL.lissageChomageInst) * deltaUChomInst +
      COEFF_TRAVAIL.lissageChomageInst * chomInstCible

    const deltaAgeEtape = ageCible - ageCiblePrec
    ageCiblePrec = ageCible
    const coeffFriction =
      deltaAgeEtape >= 0
        ? COEFF_TRAVAIL.frictionRetraiteHausse
        : COEFF_TRAVAIL.frictionRetraiteBaisse
    frictionRetraite =
      COEFF_TRAVAIL.amortissementFrictionRetraite * frictionRetraite + coeffFriction * deltaAgeEtape

    const nairu = b.nairu + deltaUCoutTrav + deltaUChomInst + frictionRetraite

    const empPubCible = programme.leviers.emploisPublicsDelta
      ? programme.leviers.emploisPublicsDelta.postesMillions *
        (programme.leviers.emploisPublicsDelta.profil[k] ?? 1) *
        (is100
          ? 1.0
          : programme.leviers.emploisPublicsDelta.postesMillions >= 0
            ? TAUX_EXECUTION_MEDIAN.conso_publique_hausse
            : TAUX_EXECUTION_MEDIAN.conso_publique_baisse)
      : 0
    const deltaEmploisPub = empPubCible - emploisPubPrec
    emploisPubPrec = empPubCible

    let deltaEmploisChomFilieres = 0
    let deltaImmigresFilieres = 0
    let immigresFilieres = 0
    if (programme.leviers.emploisFilieresInvest) {
      const ef = programme.leviers.emploisFilieresInvest
      const coefSc = is100 ? 1.0 : 0.96
      const chomCible = ef.emploisChomeursAnneePleineM * (ef.profil[k] ?? 1) * coefSc
      immigresFilieres = ef.travailleursImmigresAnneePleineM * (ef.profil[k] ?? 1) * coefSc
      deltaEmploisChomFilieres = chomCible - emploisChomFilieresPrec
      deltaImmigresFilieres = immigresFilieres - immigresFilieresPrec
      emploisChomFilieresPrec = chomCible
      immigresFilieresPrec = immigresFilieres
    }

    const popActiveCourante = SOCLE_2026.populationActiveM + immigresFilieres
    const effetDilutionImmigres =
      deltaImmigresFilieres > 0
        ? prev.chomageBit * (deltaImmigresFilieres / popActiveCourante)
        : 0

    // Ancre structurelle intégrant les créations permanentes d'emplois (filières productives et recrutements nets) ;
    // les non-remplacements de départs à la retraite (empPubCible < 0) sortent de la population active sans relever le NAIRU à long terme.
    const nairuEffectif = clamp(
      nairu -
        COEFF_TRAVAIL.coeffEmploiPublic * (Math.max(0, empPubCible) / popActiveCourante) * 100 -
        COEFF_TRAVAIL.coeffEmploiFilieresDirect * (emploisChomFilieresPrec / popActiveCourante) * 100 -
        (immigresFilieres > 0 ? b.chomageBit * (immigresFilieres / popActiveCourante) : 0),
      COEFF_TRAVAIL.chomageMin,
      COEFF_TRAVAIL.chomageMax,
    )

    const chomageBit = clamp(
      prev.chomageBit -
        COEFF_TRAVAIL.okun * (croissanceReelle - croissancePotentielle) +
        COEFF_TRAVAIL.convergenceNairu * (nairuEffectif - prev.chomageBit) -
        COEFF_TRAVAIL.coeffEmploiPublic * (deltaEmploisPub / popActiveCourante) * 100 -
        COEFF_TRAVAIL.coeffEmploiFilieresDirect *
          (deltaEmploisChomFilieres / popActiveCourante) *
          100 -
        effetDilutionImmigres,
      COEFF_TRAVAIL.chomageMin,
      COEFF_TRAVAIL.chomageMax,
    )

    // 4. Finances publiques, leviers monétaires, spread souverain et dette
    // Prélèvements nouveaux proportionnels au PIB avec programme + 35 % sur le surcroît réel d'activité (aligné 96f51f7).
    const recettesTendancielles = b.recettesMd * (deflateur / b.deflateur)
    const recettesNouvellesDirectesMd =
      (agg.recettesMdConst / SOCLE_2026.pibNominalMd) * pibNominal
    const recettesInduites =
      COEFF_FINANCES.tauxRecettesActivite * (pibReel - b.pibReel) * deflateur
    const recettesMd = recettesTendancielles + recettesNouvellesDirectesMd + recettesInduites

    const coutsEvitesMd = programme.leviers.coutsEvitesBudgetaires
      ? programme.leviers.coutsEvitesBudgetaires.montantAnneePleine *
        (programme.leviers.coutsEvitesBudgetaires.profil[k] ?? 1) *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.coutsEvites) *
        deflateur
      : 0

    const depensesPrimairesMd =
      b.depensesPrimairesMd * (deflateur / b.deflateur) +
      agg.depensesMdConst * deflateur -
      coutsEvitesMd +
      COEFF_FINANCES.stabilisateurChomage * (chomageBit - b.chomageBit) * pibNominal

    // Leviers monétaires sur la charge d'intérêts
    let leviersMonetairesMd = 0
    let spreadNeutraliseParTresor = false
    if (programme.leviers.leviersMonetairesInterets) {
      const lm = programme.leviers.leviersMonetairesInterets
      if (lm.lignes && lm.lignes.length > 0) {
        for (const ligne of lm.lignes) {
          const taux = is100 ? ligne.taux100 : ligne.tauxMedian
          leviersMonetairesMd += ligne.montantMaxAnneePleine * (ligne.profil[k] ?? 1) * taux * deflateur
          if (ligne.neutraliseSpreadMarche && taux >= 1.0) {
            spreadNeutraliseParTresor = true
          }
        }
      } else {
        leviersMonetairesMd = lm.montantMaxAnneePleine * (lm.profil[k] ?? 1) * rhoInst * deflateur
      }
    }

    let spreadInst = 0
    if (
      programme.leviers.regleOrOuCredibilite &&
      prev.deficitPct <= bPrev.deficitPct - COEFF_FINANCES.seuilAmeliorationDeficitCredible
    ) {
      spreadInst += COEFF_FINANCES.spreadInstRegleOr * rhoInst
    }
    if (
      programme.leviers.risqueConfrontationTraites &&
      !spreadNeutraliseParTresor &&
      prev.deficitPct > COEFF_FINANCES.seuilDeficitConfrontation
    ) {
      spreadInst += COEFF_FINANCES.spreadInstConfrontation * (1 - rhoInst)
    }

    const ecartDettePrev = prev.dettePct - bPrev.dettePct
    const spreadSouverainBrut = clamp(
      COEFF_FINANCES.spreadParPtDette * ecartDettePrev +
        COEFF_FINANCES.spreadSurprime130 *
          Math.max(0, prev.dettePct - COEFF_FINANCES.seuilDetteSpread) *
          Math.sign(ecartDettePrev) +
        COEFF_FINANCES.spreadParPtDeficit * (prev.deficitPct - bPrev.deficitPct) +
        spreadInst,
      COEFF_FINANCES.spreadMin,
      COEFF_FINANCES.spreadMax,
    )
    // Lorsque le circuit du Trésor est mobilisé à 100 %, il neutralise à la fois la panique et la sur-compression de marché.
    const spreadSouverain = spreadNeutraliseParTresor ? 0 : spreadSouverainBrut

    const tauxMarche = Math.max(COEFF_FINANCES.tauxMarcheMin, b.tauxMarche + spreadSouverain)
    const mu = SOCLE_2026.muRenouvellement
    const tauxApparent = (1 - mu) * prev.tauxApparent + mu * (b.tauxApparent + spreadSouverain)

    const chargeInteretsMd = Math.max(
      0,
      b.chargeInteretsMd * (deflateur / b.deflateur) +
        (tauxApparent / 100) * (prev.detteMd - bPrev.detteMd) +
        ((tauxApparent - b.tauxApparent) / 100) * bPrev.detteMd -
        leviersMonetairesMd,
    )

    const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
    const deficitMd = depensesTotalesMd - recettesMd
    const achatsTitresMd = programme.leviers.achatsTitresDetteMd?.[annee] ?? 0
    const detteMd = prev.detteMd + deficitMd + achatsTitresMd

    points.push({
      annee,
      pibNominal,
      pibReel,
      pibPotentiel,
      deflateur,
      outputGap,
      croissanceReelle,
      croissancePotentielle,
      inflation,
      chomageBit,
      nairu,
      recettesMd,
      depensesPrimairesMd,
      chargeInteretsMd,
      depensesTotalesMd,
      deficitMd,
      achatsTitresMd,
      detteMd,
      recettesPct: (recettesMd / pibNominal) * 100,
      depensesPct: (depensesTotalesMd / pibNominal) * 100,
      deficitPct: (deficitMd / pibNominal) * 100,
      dettePct: (detteMd / pibNominal) * 100,
      spreadSouverain,
      tauxMarche,
      tauxApparent,
      recettesNouvellesDirectesMd,
      fuiteExterieureActive,
      ogFiscalBrut,
    })

    // Accumulation du capital productif (positif si investissement, négatif si coupes d'investissement)
    // et hystérèse potentielle en cas d'aggravation profonde du sous-emploi (DeLong & Summers 2012, FMI 2023).
    capitalProdCumuleConst += agg.invPublicMdConst + agg.invHorsApuMdConst
    const aggravationSousEmploi =
      outputGap < COEFF_OFFRE.seuilHystereseOg
        ? Math.max(0, b.outputGap - outputGap)
        : 0
    if (aggravationSousEmploi > 0) {
      hystereseCumulee = Math.min(
        COEFF_OFFRE.plafondHysterese,
        hystereseCumulee + COEFF_OFFRE.hystereseParPtSousEmploi * aggravationSousEmploi,
      )
    }
  }

  return {
    id: programme.id,
    nom: programme.nom,
    scenario,
    points,
  }
}
