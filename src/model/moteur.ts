import { ANNEES, SOCLE_2026, TENDANCIEL_PARAMS } from '../data/baseline'
import { CONSOMMATION_MENAGES_2026_MD } from '../data/distribution'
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
  TAUX_PALIER_B_MEDIAN,
  TAUX_PALIER_JURIDIQUE,
  type CleIrf,
} from '../data/parametresModele'
import { appliquerDistributionAuPoint, regleDistributionMesure } from './distribution'
import type {
  CategorieInstrument,
  FluxDistribution,
  LevierMonetaireLigne,
  LeviersStructurels,
  MesureProgramme,
  OptionsMoteur,
  PalierJuridique,
  PointAnnuel,
  ProgrammeCandidat,
  ResultatSimulation,
  ScenarioExecution,
  SousTypeMesure,
} from './types'

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

/**
 * Fraction du stock initial d'OAT détenu par l'Eurosystème (597 Md€ fin oct. 2026) encore en portefeuille
 * l'année donnée, compte tenu de l'amortissement naturel PSPP/PEPP (~60 Md€/an de tombées non réinvesties).
 */
export function ratioStockBceResiduel(annee: number): number {
  const ecoule = Math.max(0, annee - SOCLE_2026.annee)
  const stockResiduel = Math.max(
    0,
    SOCLE_2026.stockOatBceMd - SOCLE_2026.tombeesAnnuellesBceMd * ecoule,
  )
  return stockResiduel / SOCLE_2026.stockOatBceMd
}

export function tauxExecutionMesure(
  categorie: CategorieInstrument,
  sousType: SousTypeMesure | undefined,
  scenario: ScenarioExecution,
  montantAnneePleine?: number,
  palierJuridique: PalierJuridique = 'A',
  transfertInterneApu = false,
): number {
  // Identité comptable SEC 2010 : un transfert interne entre administrations publiques (ex. CADES -> Sécu)
  // a un impact strictement nul (0 Md€) sur le solde public consolidé et la dette Maastricht dans TOUS les scénarios.
  if (transfertInterneApu) return 0.0
  if (scenario === '100') return 1.0

  // Réalisme économique et comportemental (strictement identique en Scénario médian et en Rupture / Révision des traités) :
  // - les hausses de dépenses votées (> 0) et baisses d'impôts (< 0) coûtent 100 % ;
  // - les économies de dépenses (< 0) et hausses de recettes (> 0) subissent les taux empiriques de réalisation/recouvrement.
  let rhoEco: number
  if (montantAnneePleine !== undefined) {
    const sens = SENS_CATEGORIE[categorie]
    if (sens === 'depense' && montantAnneePleine > 0) {
      rhoEco = 1.0
    } else if (sens === 'recette' && montantAnneePleine < 0 && sousType !== 'capitalisation') {
      rhoEco = 1.0
    } else if (sousType && TAUX_EXECUTION_SOUS_TYPE_MEDIAN[sousType] !== undefined) {
      rhoEco = TAUX_EXECUTION_SOUS_TYPE_MEDIAN[sousType]!
    } else {
      rhoEco = TAUX_EXECUTION_MEDIAN[categorie]
    }
  } else if (sousType && TAUX_EXECUTION_SOUS_TYPE_MEDIAN[sousType] !== undefined) {
    rhoEco = TAUX_EXECUTION_SOUS_TYPE_MEDIAN[sousType]!
  } else {
    rhoEco = TAUX_EXECUTION_MEDIAN[categorie]
  }

  // Facteur juridique selon la grille à 4 paliers (A/B/C/D) :
  // en Médian, Palier D = 0 % strict ; en Rupture, Paliers B/C/D débloqués à 100 %.
  const rhoJuridique = TAUX_PALIER_JURIDIQUE[scenario][palierJuridique]
  return rhoEco * rhoJuridique
}

/**
 * Montant effectif d'une mesure en année pleine dans un scénario : montant crédible issu de l'audit
 * (Médian et Rupture), sinon montant annoncé pondéré par le taux d'exécution.
 */
export function montantEffectifMesure(m: MesureProgramme, scenario: ScenarioExecution): number {
  if (m.transfertInterneApu) return 0
  const credible = scenario === '100' ? undefined : m.contestation?.montantCredible
  if (credible !== undefined) {
    return credible * TAUX_PALIER_JURIDIQUE[scenario][m.palierJuridique ?? 'A']
  }
  return (
    m.montantAnneePleine *
    tauxExecutionMesure(m.categorie, m.sousType, scenario, m.montantAnneePleine, m.palierJuridique)
  )
}

/** Profil de montée en charge applicable au montant effectif. */
export function profilMesure(m: MesureProgramme, scenario: ScenarioExecution): readonly number[] {
  return (scenario === '100' ? undefined : m.contestation?.profilCredible) ?? m.profil
}

export function tauxExecutionLevierMonetaire(
  ligne: LevierMonetaireLigne,
  scenario: ScenarioExecution,
): number {
  if (scenario === '100' || scenario === 'rupture') return 1.0
  if (ligne.palierJuridique === 'B') {
    return ligne.sousTypePalierB === 'bce_secondaire'
      ? TAUX_PALIER_B_MEDIAN.bce_secondaire
      : TAUX_PALIER_B_MEDIAN.flechage_epargne
  }
  return TAUX_PALIER_JURIDIQUE.median[ligne.palierJuridique]
}

export function tauxExecutionInvHorsApu(
  h: NonNullable<LeviersStructurels['investissementHorsApu']>,
  scenario: ScenarioExecution,
): number {
  if (scenario === '100') return 1.0
  const palier: PalierJuridique =
    h.palierJuridique ?? (h.typeEnveloppe === 'co_financement_ue' ? 'C' : 'A')
  const rhoJur = TAUX_PALIER_JURIDIQUE[scenario][palier]
  const rhoEco =
    h.typeEnveloppe === 'pole_bancaire_national'
      ? TAUX_EXECUTION_LEVIERS_MEDIAN.poleBancaireNational
      : h.typeEnveloppe === 'co_financement_ue'
        ? 1.0
        : TAUX_EXECUTION_LEVIERS_MEDIAN.investissementHorsApuPrive
  return rhoEco * rhoJur
}

function tauxExecutionRegulationPrix(
  reg: NonNullable<LeviersStructurels['regulationPrixEnergie']>,
  scenario: ScenarioExecution,
): number {
  if (scenario === '100') return 1.0
  const palier = reg.palierJuridique ?? 'A'
  const partA = reg.partPalierA ?? (palier === 'A' ? 1.0 : 0.0)
  const rhoJur =
    partA * TAUX_PALIER_JURIDIQUE[scenario].A +
    (1 - partA) * TAUX_PALIER_JURIDIQUE[scenario][palier]
  return TAUX_EXECUTION_LEVIERS_MEDIAN.regulationPrix * rhoJur
}

function tauxExecutionMigration(
  mig: NonNullable<LeviersStructurels['migrationPopulationActiveM']>,
  scenario: ScenarioExecution,
): number {
  if (scenario === '100') return 1.0
  const palier = mig.palierJuridique ?? 'A'
  const partA = mig.partPalierA ?? (palier === 'A' ? 1.0 : 0.0)
  const rhoJur =
    partA * TAUX_PALIER_JURIDIQUE[scenario].A +
    (1 - partA) * TAUX_PALIER_JURIDIQUE[scenario][palier]
  return TAUX_EXECUTION_LEVIERS_MEDIAN.migration * rhoJur
}

/**
 * Calcule le ratio moyen de réalisation du plan d'investissement (inv_public > 0 + inv_hors_apu > 0)
 * afin d'aligner strictement les emplois directs des filières et les coûts publics évités sur les
 * volumes d'investissement réellement décaissés dans chaque scénario.
 */
function ratioRealisationPlanInvestissement(
  mesures: readonly MesureProgramme[],
  leviers: LeviersStructurels,
  scenario: ScenarioExecution,
): number {
  if (scenario === '100') return 1.0
  let totalAnnonce = 0
  let totalRealise = 0

  for (const m of mesures) {
    if (m.categorie === 'inv_public' && m.montantAnneePleine > 0 && !m.transfertInterneApu) {
      totalAnnonce += m.montantAnneePleine
      totalRealise += montantEffectifMesure(m, scenario)
    }
  }

  if (leviers.investissementHorsApu && leviers.investissementHorsApu.montantAnneePleine > 0) {
    const h = leviers.investissementHorsApu
    const rhoH = tauxExecutionInvHorsApu(h, scenario)
    totalAnnonce += h.montantAnneePleine
    totalRealise += h.montantAnneePleine * rhoH
  }

  return totalAnnonce > 0 ? totalRealise / totalAnnonce : 1.0
}

function creerPoint2026(og2026: number, options: OptionsMoteur = {}): PointAnnuel {
  const y = SOCLE_2026.pibNominalMd
  const recettesMd = (SOCLE_2026.recettesPctPib / 100) * y
  const depensesPrimairesMd = (SOCLE_2026.depensesPrimairesPctPib / 100) * y
  const chargeInteretsMd = (SOCLE_2026.interetsPctPib / 100) * y
  const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
  const deficitMd = depensesTotalesMd - recettesMd
  const detteMd = SOCLE_2026.dette2026Md
  const pibPotentiel = y / (1 + og2026 / 100)

  const point: PointAnnuel = {
    annee: SOCLE_2026.annee,
    pibNominal: y,
    pibReel: y,
    pibPotentiel,
    deflateur: 1.0,
    outputGap: og2026,
    croissanceReelle: SOCLE_2026.croissanceReellePct,
    croissancePotentielle: SOCLE_2026.croissanceReellePct,
    inflation: SOCLE_2026.deflateurPct,
    inflationConso: SOCLE_2026.inflationConsoPct,
    indicePrixConso: 1,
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
    giniNiveauVie: 0,
    tauxPauvrete: 0,
    niveauVieMedianReel: 0,
    pouvoirAchatMedian: 100,
  }
  return appliquerDistributionAuPoint({ point, base: point, base2026: point, options })
}

/** Calcule la trajectoire tendancielle « Sans réforme » (2026–2035), alignée sur Insee / Banque de France / PLF 2027. */
export function calculerTrajectoireBase(options: OptionsMoteur = {}): PointAnnuel[] {
  const ogSerie = options.ogBaseOverride ?? TENDANCIEL_PARAMS.outputGapPct
  const points: PointAnnuel[] = [creerPoint2026(ogSerie[0], options)]

  for (let i = 1; i < ANNEES.length; i++) {
    const prev = points[i - 1]
    const gPot = TENDANCIEL_PARAMS.croissancePotentiellePct[i]
    const og = ogSerie[i]
    const pi = TENDANCIEL_PARAMS.inflationPct[i]
    const inflationConso = TENDANCIEL_PARAMS.inflationConsoPct[i]
    const indicePrixConso = prev.indicePrixConso * (1 + inflationConso / 100)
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
    const depPrimPct = TENDANCIEL_PARAMS.depensesPrimairesPctPib[i]
    const depensesPrimairesMd = (depPrimPct / 100) * pibNominal
    const interetsFixesPct = TENDANCIEL_PARAMS.interetsPctPib[i]
    let chargeInteretsMd: number
    if (interetsFixesPct !== null) {
      chargeInteretsMd = (interetsFixesPct / 100) * pibNominal
    } else {
      // Renouvellement progressif du stock existant (maturité 8,5 ans, mu = 0,118) et financement du besoin net
      // nouveau au taux OAT de marché : assure une convergence cohérente du taux apparent (CE DSM 2025 / PFL 2026).
      const prev2 = i >= 2 ? points[i - 2] : prev
      const partAncienne =
        prev.detteMd > 0
          ? clamp(((1 - SOCLE_2026.muRenouvellement) * prev2.detteMd) / prev.detteMd, 0, 1)
          : 0
      const tauxApparentCourant =
        partAncienne * prev.tauxApparent + (1 - partAncienne) * tauxMarche
      chargeInteretsMd = (tauxApparentCourant / 100) * prev.detteMd
    }
    const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
    const deficitMd = depensesTotalesMd - recettesMd
    const detteMd = prev.detteMd + deficitMd

    const point: PointAnnuel = {
      annee: ANNEES[i],
      pibNominal,
      pibReel,
      pibPotentiel,
      deflateur,
      outputGap: og,
      croissanceReelle,
      croissancePotentielle: gPot,
      inflation: pi,
      inflationConso,
      indicePrixConso,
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
      tauxApparent: prev.detteMd > 0 ? (chargeInteretsMd / prev.detteMd) * 100 : SOCLE_2026.tauxApparentPct,
      recettesNouvellesDirectesMd: 0,
      fuiteExterieureActive: false,
      ogFiscalBrut: 0,
      giniNiveauVie: 0,
      tauxPauvrete: 0,
      niveauVieMedianReel: 0,
      pouvoirAchatMedian: 100,
    }
    points.push(
      appliquerDistributionAuPoint({ point, base: point, base2026: points[0], options }),
    )
  }

  return points
}

export interface AgregatsAnnee {
  depensesMdConst: number
  recettesMdConst: number
  invPublicMdConst: number
  capitalProductifNetMdConst: number
  impotsProdIsDomestiquesMdConst: number
  impotsCapitalEtNichesMdConst: number
  cotisStandardMdConst: number
  cotisHautesMdConst: number
  invHorsApuMdConst: number
  parCleIrf: Partial<Record<CleIrf, number>>
  fluxDistribution: FluxDistribution[]
  /** Choc direct sur l'IPC, en points de pourcentage annuels. */
  chocPrixConsoDirectPts: number
  /** Part énergie du choc direct, pour son incidence différenciée par décile. */
  chocPrixEnergieDirectPts: number
}

export function agregerMesuresAnnee(
  mesures: readonly MesureProgramme[],
  leviers: LeviersStructurels,
  indexAnneeReforme: number,
  scenario: ScenarioExecution,
): AgregatsAnnee {
  let depensesMdConst = 0
  let recettesMdConst = 0
  let invPublicMdConst = 0
  let capitalProductifNetMdConst = 0
  let impotsProdIsDomestiquesMdConst = 0
  let impotsCapitalEtNichesMdConst = 0
  let cotisStandardMdConst = 0
  let cotisHautesMdConst = 0
  const parCleIrf: Partial<Record<CleIrf, number>> = {}
  const fluxDistribution: FluxDistribution[] = []
  let chocPrixConsoDirectPts = 0
  let chocPrixEnergieDirectPts = 0

  for (const m of mesures) {
    // Transfert interne APU (ex. CADES -> Sécurité sociale) : strictement 0 Md€ consolidé dans tous les scénarios.
    if (m.transfertInterneApu) continue

    const coefProfil = profilMesure(m, scenario)[indexAnneeReforme] ?? 1
    const montantEff = montantEffectifMesure(m, scenario) * coefProfil

    const regleDistribution = regleDistributionMesure(m)
    if (regleDistribution.fluxRevenu && Math.abs(montantEff) > 1e-12) {
      const sensRevenu = SENS_CATEGORIE[m.categorie] === 'depense' ? 1 : -1
      fluxDistribution.push({
        composante: regleDistribution.fluxRevenu.composante,
        centileMin: regleDistribution.fluxRevenu.centileMin,
        centileMax: regleDistribution.fluxRevenu.centileMax,
        montantRevenuMdConst:
          montantEff * regleDistribution.fluxRevenu.partRevenuDisponible * sensRevenu,
      })
    }
    if (regleDistribution.transmissionPrixConso !== 0) {
      const chocPrix =
        (montantEff / CONSOMMATION_MENAGES_2026_MD) *
        regleDistribution.transmissionPrixConso *
        100
      chocPrixConsoDirectPts += chocPrix
      if (regleDistribution.chocPrixEnergie) chocPrixEnergieDirectPts += chocPrix
    }

    if (SENS_CATEGORIE[m.categorie] === 'depense') {
      depensesMdConst += montantEff
    } else {
      recettesMdConst += montantEff
    }

    if (m.categorie === 'inv_public') {
      invPublicMdConst += montantEff
      // Frontière uniforme investissement productif vs substitution (Pisani-Ferry & Mahfouz 2023 ; DG Trésor 2025)
      const partProductive = m.partAjoutCapaciteProductive ?? 1.0
      capitalProductifNetMdConst += montantEff * partProductive
    }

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
    else if (m.sousType === 'regularisation') cleIrf = 'regularisation'
    else if (m.sousType === 'contribution_ue') cleIrf = 'contribution_ue'
    else if (m.sousType === 'tva_baisse') cleIrf = 'tva_baisse'
    else if (m.sousType === 'ttf') cleIrf = 'ttf'
    else if (m.sousType === 'fraude' && SENS_CATEGORIE[m.categorie] === 'recette') {
      cleIrf = 'fraude_fiscale'
    } else if (m.sousType === 'niches_fiscales' || m.sousType === 'multinationales') {
      cleIrf = 'niches_fiscales'
    }

    parCleIrf[cleIrf] = (parCleIrf[cleIrf] ?? 0) + montantEff
  }

  let invHorsApuMdConst = 0
  if (leviers.investissementHorsApu) {
    const h = leviers.investissementHorsApu
    const rhoH = tauxExecutionInvHorsApu(h, scenario)
    invHorsApuMdConst = h.montantAnneePleine * (h.profil[indexAnneeReforme] ?? 1) * rhoH
    const partProductiveH = h.partAjoutCapaciteProductive ?? 1.0
    capitalProductifNetMdConst += invHorsApuMdConst * partProductiveH
    parCleIrf.investissement_hors_apu = (parCleIrf.investissement_hors_apu ?? 0) + invHorsApuMdConst
  }

  return {
    depensesMdConst,
    recettesMdConst,
    invPublicMdConst,
    capitalProductifNetMdConst,
    impotsProdIsDomestiquesMdConst,
    impotsCapitalEtNichesMdConst,
    cotisStandardMdConst,
    cotisHautesMdConst,
    invHorsApuMdConst,
    parCleIrf,
    fluxDistribution,
    chocPrixConsoDirectPts,
    chocPrixEnergieDirectPts,
  }
}

export interface EntreeSimulationProgramme {
  id: string
  nom: string
  mesures: readonly MesureProgramme[]
  leviers: LeviersStructurels
}

export interface ContexteDistributionAnnee {
  indexAnneeReforme: number
  fluxDistribution: FluxDistribution[]
  smicCiblePct: number
  indiceChocEnergieCumul: number
}

/**
 * Calcule le contexte distributionnel exact pour une année cible (sans alourdir `PointAnnuel`),
 * en réutilisant la même logique que `simulerProgramme`.
 */
export function calculerContexteDistributionAnnee(
  programme: EntreeSimulationProgramme | ProgrammeCandidat,
  scenario: ScenarioExecution,
  annee: number,
): ContexteDistributionAnnee {
  const is100 = scenario === '100'
  const indexCible = ANNEES.indexOf(annee as (typeof ANNEES)[number])
  if (indexCible <= 0) {
    return {
      indexAnneeReforme: -1,
      fluxDistribution: [],
      smicCiblePct: 0,
      indiceChocEnergieCumul: 1,
    }
  }

  let indiceChocEnergieCumul = 1
  let chocPrixEnergiePrec = 0
  let fluxDistribution: FluxDistribution[] = []
  let smicCiblePct = 0

  for (let i = 1; i <= indexCible; i++) {
    const k = i - 1
    const agg = agregerMesuresAnnee(programme.mesures, programme.leviers, k, scenario)
    const piReg = programme.leviers.regulationPrixEnergie
      ? (programme.leviers.regulationPrixEnergie.profilImpactInflationPts[k] ?? 0) *
        tauxExecutionRegulationPrix(programme.leviers.regulationPrixEnergie, scenario)
      : 0
    indiceChocEnergieCumul = Math.max(
      0.01,
      indiceChocEnergieCumul *
        (1 + (piReg + agg.chocPrixEnergieDirectPts - chocPrixEnergiePrec) / 100),
    )
    chocPrixEnergiePrec = agg.chocPrixEnergieDirectPts

    if (i === indexCible) {
      fluxDistribution = agg.fluxDistribution
      smicCiblePct = programme.leviers.smicChocReelPct
        ? programme.leviers.smicChocReelPct.pctCible *
          (programme.leviers.smicChocReelPct.profil[k] ?? 1) *
          (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.smic)
        : 0
    }
  }

  return {
    indexAnneeReforme: indexCible - 1,
    fluxDistribution,
    smicCiblePct,
    indiceChocEnergieCumul,
  }
}

/**
 * Simule la trajectoire macroéconomique et budgétaire 2026–2035 d'un programme
 * selon le scénario d'exécution ('median', 'rupture' ou '100').
 */
export function simulerProgramme(
  programme: EntreeSimulationProgramme | ProgrammeCandidat,
  scenario: ScenarioExecution,
  options: OptionsMoteur = {},
): ResultatSimulation {
  const base = calculerTrajectoireBase(options)
  const points: PointAnnuel[] = [{ ...base[0] }]
  const is100 = scenario === '100'
  const ratioInvestPlan = ratioRealisationPlanInvestissement(
    programme.mesures,
    programme.leviers,
    scenario,
  )

  // Variables d'état dynamiques
  let capitalProdCumuleConst = 0
  let hystereseCumulee = 0
  let deltaAgeLisse = 0
  let heuresTrav = 0
  let deltaTauProd = 0
  let deltaTauCap = 0
  let deltaPopActiveMigLisse = 0
  let actifsMigPolitiquePrec = 0
  let deltaUChomInst = 0
  let frictionRetraite = 0
  let deltaTauxApparent = 0
  let ageCiblePrec = 0
  let smicPrec = 0
  let indiceChocEnergieCumul = 1
  // Le choc d’une taxe est un niveau de prix : seule sa variation d’une année à l’autre est de l’inflation.
  let chocPrixConsoPrec = 0
  let chocPrixEnergiePrec = 0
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

    // Flux d'actifs immigrés (filières productives > 0 ; restriction de politique migratoire < 0)
    let deltaEmploisChomFilieres = 0
    let deltaImmigresFilieres = 0
    let immigresFilieres = 0
    if (programme.leviers.emploisFilieresInvest) {
      const ef = programme.leviers.emploisFilieresInvest
      const coefSc = is100 ? 1.0 : ratioInvestPlan
      const chomCible = ef.emploisChomeursAnneePleineM * (ef.profil[k] ?? 1) * coefSc
      immigresFilieres = ef.travailleursImmigresAnneePleineM * (ef.profil[k] ?? 1) * coefSc
      deltaEmploisChomFilieres = chomCible - emploisChomFilieresPrec
      deltaImmigresFilieres = immigresFilieres - immigresFilieresPrec
      emploisChomFilieresPrec = chomCible
      immigresFilieresPrec = immigresFilieres
    }
    const actifsMigPolitique = programme.leviers.migrationPopulationActiveM
      ? programme.leviers.migrationPopulationActiveM.actifsMillionsCible *
        (programme.leviers.migrationPopulationActiveM.profil[k] ?? 1) *
        tauxExecutionMigration(programme.leviers.migrationPopulationActiveM, scenario)
      : 0
    const deltaActifsMigPolitique = actifsMigPolitique - actifsMigPolitiquePrec
    actifsMigPolitiquePrec = actifsMigPolitique

    // 1. Bloc Offre : PIB potentiel Y*_t (rendement durable à 2 %/an net uniquement sur l'ajout net de capacité productive)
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

    const deltaPopActiveMigCible =
      (immigresFilieres + actifsMigPolitique) / SOCLE_2026.populationActiveM
    deltaPopActiveMigLisse =
      (1 - COEFF_OFFRE.lissageMig) * deltaPopActiveMigLisse +
      COEFF_OFFRE.lissageMig * deltaPopActiveMigCible

    const facteurOffre =
      1 +
      gainCapitalPotentiel -
      hystereseCumulee +
      COEFF_OFFRE.thetaRet * deltaAgeLisse +
      COEFF_OFFRE.thetaTrav * heuresTrav +
      COEFF_OFFRE.thetaMig * deltaPopActiveMigLisse -
      COEFF_OFFRE.thetaProd * deltaTauProd -
      COEFF_OFFRE.thetaCap * deltaTauCap

    const pibPotentiel = b.pibPotentiel * facteurOffre
    const croissancePotentielle = (pibPotentiel / prev.pibPotentiel - 1) * 100

    // 2. Bloc Demande : convolution IRF, fuite extérieure (demande courante + FBCF équipements), taux, prix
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
    const ogInvestBrut = kappa * sommeIrfInvest
    const fuiteInvestActive = ogInvestBrut > COEFF_DEMANDE.seuilSurchauffeInvest
    const ogInvestNet = fuiteInvestActive
      ? COEFF_DEMANDE.seuilSurchauffeInvest +
        COEFF_DEMANDE.retentionApresFuiteInvest * (ogInvestBrut - COEFF_DEMANDE.seuilSurchauffeInvest)
      : ogInvestBrut

    const ogCourantBrut = kappa * sommeIrfCourant
    const fuiteCouranteActive = ogCourantBrut > COEFF_DEMANDE.seuilSurchauffeCourante
    const ogCourantNet = fuiteCouranteActive
      ? COEFF_DEMANDE.seuilSurchauffeCourante +
        COEFF_DEMANDE.retentionApresFuite * (ogCourantBrut - COEFF_DEMANDE.seuilSurchauffeCourante)
      : ogCourantBrut

    const fuiteExterieureActive = fuiteCouranteActive || fuiteInvestActive
    const ogFiscalBrut = ogInvestBrut + ogCourantBrut
    const ogFiscalNet = ogInvestNet + ogCourantNet

    // Paradoxe du labeur en union monétaire contrainte (Eggertsson, Ferrero & Raffo 2014) :
    // le taux d'intérêt réel augmente si le programme accentue la désinflation (prev.inflation < bPrev.inflation) ou creuse le spread.
    const deltaTauxReelPrev =
      prev.spreadSouverain -
      COEFF_DEMANDE.poidsDesinflationTauxReel * (prev.inflation - bPrev.inflation)
    const ogTaux = COEFF_DEMANDE.retroactionTaux * deltaTauxReelPrev
    const piReg = programme.leviers.regulationPrixEnergie
      ? (programme.leviers.regulationPrixEnergie.profilImpactInflationPts[k] ?? 0) *
        tauxExecutionRegulationPrix(programme.leviers.regulationPrixEnergie, scenario)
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
    const fluxRestrictionMigPct =
      deltaActifsMigPolitique < 0
        ? (Math.abs(deltaActifsMigPolitique) / SOCLE_2026.populationActiveM) * 100
        : 0
    const piPenurieMig = COEFF_DEMANDE.inflationPenurieMigParPtFlux * fluxRestrictionMigPct
    const inflation = Math.max(
      COEFF_DEMANDE.inflationPlancher,
      b.inflation +
        COEFF_DEMANDE.pentePhillips * (outputGap - b.outputGap) +
        piCouts +
        piPenurieMig +
        piReg,
    )
    const deflateur = prev.deflateur * (1 + inflation / 100)
    const pibNominal = prev.pibNominal * (1 + croissanceReelle / 100) * (1 + inflation / 100)
    const inflationConso =
      b.inflationConso + (inflation - b.inflation) + (agg.chocPrixConsoDirectPts - chocPrixConsoPrec)
    const indicePrixConso = prev.indicePrixConso * (1 + inflationConso / 100)
    indiceChocEnergieCumul = Math.max(
      0.01,
      indiceChocEnergieCumul * (1 + (piReg + agg.chocPrixEnergieDirectPts - chocPrixEnergiePrec) / 100),
    )
    chocPrixConsoPrec = agg.chocPrixConsoDirectPts
    chocPrixEnergiePrec = agg.chocPrixEnergieDirectPts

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

    const deltaUNairuPenurieMig =
      actifsMigPolitique < 0
        ? COEFF_TRAVAIL.nairuPenurieMigParPt *
          ((Math.abs(actifsMigPolitique) / SOCLE_2026.populationActiveM) * 100)
        : 0

    const nairu =
      b.nairu + deltaUCoutTrav + deltaUChomInst + frictionRetraite + deltaUNairuPenurieMig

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

    // 4. Finances publiques, leviers monétaires (4 paliers + stock BCE décroissant), spread souverain symétrique et dette
    const recettesTendancielles = b.recettesMd * (deflateur / b.deflateur)
    const recettesNouvellesDirectesMd =
      (agg.recettesMdConst / SOCLE_2026.pibNominalMd) * pibNominal
    const recettesInduites =
      COEFF_FINANCES.tauxRecettesActivite * (pibReel - b.pibReel) * deflateur
    const recettesMd = recettesTendancielles + recettesNouvellesDirectesMd + recettesInduites

    const coutsEvitesMd = programme.leviers.coutsEvitesBudgetaires
      ? programme.leviers.coutsEvitesBudgetaires.montantAnneePleine *
        (programme.leviers.coutsEvitesBudgetaires.profil[k] ?? 1) *
        (is100 ? 1.0 : TAUX_EXECUTION_LEVIERS_MEDIAN.coutsEvites * ratioInvestPlan) *
        deflateur
      : 0

    const depensesPrimairesMd =
      b.depensesPrimairesMd * (deflateur / b.deflateur) +
      agg.depensesMdConst * deflateur -
      coutsEvitesMd +
      COEFF_FINANCES.stabilisateurChomage * (chomageBit - b.chomageBit) * pibNominal

    // Leviers monétaires et Trésor sur la charge d'intérêts (grille à 4 paliers + amortissement naturel du stock BCE)
    let leviersMonetairesMd = 0
    let partMarchePrive = 1.0
    if (programme.leviers.leviersMonetairesInterets) {
      const lm = programme.leviers.leviersMonetairesInterets
      if (lm.lignes && lm.lignes.length > 0) {
        for (const ligne of lm.lignes) {
          const taux = tauxExecutionLevierMonetaire(ligne, scenario)
          if (taux <= 0) continue
          const facteurNominal = ligne.amortissementStockBce
            ? ratioStockBceResiduel(annee)
            : deflateur
          leviersMonetairesMd +=
            ligne.montantMaxAnneePleine * (ligne.profil[k] ?? 1) * taux * facteurNominal
          if (ligne.attenueSpreadPartDomestique && taux >= 1.0) {
            partMarchePrive = COEFF_FINANCES.partMarchePriveSousTresorComplet
          }
        }
      } else {
        const tauxDefaut = TAUX_PALIER_JURIDIQUE[scenario].D
        leviersMonetairesMd =
          lm.montantMaxAnneePleine * (lm.profil[k] ?? 1) * tauxDefaut * deflateur
      }
    }

    // Spread souverain OAT : fondamentaux continus (Laubach 2009 ; Borgy et al. 2011) + symétrie stricte des chocs de crédibilité
    const effetDetteSpread =
      COEFF_FINANCES.spreadParPtDette * (prev.dettePct - bPrev.dettePct) +
      COEFF_FINANCES.spreadSurprime130 *
        (Math.max(0, prev.dettePct - COEFF_FINANCES.seuilDetteSpread) -
          Math.max(0, bPrev.dettePct - COEFF_FINANCES.seuilDetteSpread))
    const effetDeficitSpread =
      COEFF_FINANCES.spreadParPtDeficit * (prev.deficitPct - bPrev.deficitPct)

    // Canal 1 (symétrique dans les 3 scénarios) : choc de déficit primaire non financé (calibré sur le mini-budget britannique de 2022)
    const defPrimPrevPct = ((prev.depensesPrimairesMd - prev.recettesMd) / prev.pibNominal) * 100
    const bDefPrimPrevPct = ((bPrev.depensesPrimairesMd - bPrev.recettesMd) / bPrev.pibNominal) * 100
    const deltaDefPrimPrev = defPrimPrevPct - bDefPrimPrevPct
    const spreadChocBudgetaire = Math.min(
      COEFF_FINANCES.plafondChocDeficitPrimaire,
      COEFF_FINANCES.penteChocDeficitPrimaire *
        Math.max(0, deltaDefPrimPrev - COEFF_FINANCES.seuilChocDeficitPrimaire),
    )

    // Canal 2 (en Scénario médian uniquement) : bras de fer juridique non résolu avec la BCE / traités UE (Palier D)
    // En Rupture / Révision des traités et Programme à 100 %, l'obstacle juridique UE est levé par hypothèse,
    // mais les contraintes macroéconomiques réelles (fondamentaux dette/déficit + Canal 1) restent actives.
    const conflitUeNonResolu =
      scenario === 'median' && Boolean(programme.leviers.risqueConfrontationTraites)
    let spreadChocUe = 0
    if (conflitUeNonResolu) {
      const ratioConflit = clamp(
        (prev.deficitPct - COEFF_FINANCES.seuilBasDeficitConfrontation) /
          (COEFF_FINANCES.seuilHautDeficitConfrontation -
            COEFF_FINANCES.seuilBasDeficitConfrontation),
        COEFF_FINANCES.plancherRatioConfrontation,
        1.0,
      )
      spreadChocUe = COEFF_FINANCES.spreadInstConfrontation * ratioConflit
    }

    let spreadBonusCredibilite = 0
    if (
      programme.leviers.regleOrOuCredibilite &&
      !conflitUeNonResolu &&
      prev.deficitPct <= bPrev.deficitPct - COEFF_FINANCES.seuilAmeliorationDeficitCredible
    ) {
      spreadBonusCredibilite = COEFF_FINANCES.spreadInstRegleOr
    }

    const spreadSouverainBrut = clamp(
      effetDetteSpread +
        effetDeficitSpread +
        spreadChocBudgetaire +
        spreadChocUe +
        spreadBonusCredibilite,
      COEFF_FINANCES.spreadMin,
      COEFF_FINANCES.spreadMax,
    )
    const spreadSouverain = spreadSouverainBrut * partMarchePrive

    const tauxMarche = Math.max(COEFF_FINANCES.tauxMarcheMin, b.tauxMarche + spreadSouverain)
    const mu = SOCLE_2026.muRenouvellement
    deltaTauxApparent = (1 - mu) * deltaTauxApparent + mu * spreadSouverain

    // Dynamique complète de la charge d'intérêts :
    // - renouvellement progressif du stock de base au rythme mu (8,5 ans) ;
    // - écart de dette cumulé (y compris les rachats de titres financiers hors déficit type Engie ~48 Md€, demi-année à l'émission)
    //   financé au taux marginal OAT de marché (tauxMarche).
    const achatsTitresMd = programme.leviers.achatsTitresDetteMd?.[annee] ?? 0
    const ecartDetteBaseMd = prev.detteMd - bPrev.detteMd + 0.5 * achatsTitresMd
    const chargeInteretsMd = Math.max(
      0,
      b.chargeInteretsMd * (deflateur / b.deflateur) +
        (tauxMarche / 100) * ecartDetteBaseMd +
        (deltaTauxApparent / 100) * bPrev.detteMd -
        leviersMonetairesMd,
    )
    const tauxApparent =
      prev.detteMd > 0 ? (chargeInteretsMd / prev.detteMd) * 100 : SOCLE_2026.tauxApparentPct

    const depensesTotalesMd = depensesPrimairesMd + chargeInteretsMd
    const deficitMd = depensesTotalesMd - recettesMd
    const detteMd = prev.detteMd + deficitMd + achatsTitresMd

    const point: PointAnnuel = {
      annee,
      pibNominal,
      pibReel,
      pibPotentiel,
      deflateur,
      outputGap,
      croissanceReelle,
      croissancePotentielle,
      inflation,
      inflationConso,
      indicePrixConso,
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
      giniNiveauVie: 0,
      tauxPauvrete: 0,
      niveauVieMedianReel: 0,
      pouvoirAchatMedian: 100,
    }
    points.push(
      appliquerDistributionAuPoint({
        point,
        base: b,
        base2026: base[0],
        fluxDistribution: agg.fluxDistribution,
        smicCiblePct: smicCible,
        indiceChocEnergieCumul,
        options,
      }),
    )

    // Accumulation du capital productif net (uniquement la part d'ajout net de capacité productive, hors substitution)
    // et hystérèse potentielle en cas d'aggravation profonde du sous-emploi (DeLong & Summers 2012, FMI 2023).
    capitalProdCumuleConst += agg.capitalProductifNetMdConst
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
