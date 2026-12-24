import {
  BAREMES_PRESTATIONS_2026,
  BAREME_IR_2026,
  TAUX_CSG_NON_DEDUCTIBLE_2026,
  TRANCHES_AGE,
  type TrancheAgeReference,
} from '../data/fiscaliteReference'
import { BAREMES } from '../data/baremes'
import { distributionErfs2026 } from './distribution'

/**
 * Calculs socio-fiscaux purs de référence (barème 2026 sur revenus 2025, UC OCDE,
 * quotient familial cases T et L, décote, barème 14 tranches Mélenchon, décile ERFS 2026).
 * Zéro dépendance DOM/React.
 */

export type SituationFamiliale = 'celibataire' | 'couple' | 'parent_isole' | 'veuf'

export type StatutPro =
  | 'salarie_prive'
  | 'fonctionnaire'
  | 'independant'
  | 'retraite'
  | 'etudiant_jeune'
  | 'sans_emploi'

export type LogementFoyer =
  | 'non_precise'
  | 'locataire_prive'
  | 'locataire_hlm'
  | 'proprietaire'

export type ExpositionPatrimoine =
  | 'standard'
  | 'patrimoine_sup_1_3m'
  | 'patrimoine_sup_100m'
  | 'succession_en_vue'

export interface ProfilFoyer {
  revenuNetImposable: number
  situationFamiliale: SituationFamiliale
  nbEnfants: number
  age: number
  statutPro?: StatutPro
  aEnfantMoins3Ans?: boolean
  nbEnfants14Plus?: number
  caseL?: boolean
  aEuTroisEnfantsOuPlus?: boolean
  logement?: LogementFoyer
  expositionPatrimoine?: ExpositionPatrimoine
  forteDepenseEnergie?: boolean
}

export interface DetailIrReference {
  irNet: number
  irSansQuotientFamilial: number
  avantageQuotientFamilial: number
  avantageQuotientFamilialNonPlafonne: number
  decote: number
  tauxMarginal: number
  caseLActive: boolean
  caseTActive: boolean
}

export interface DiagnosticFiscalFoyer {
  revenuNetImposable: number
  revenuNetAvantAbattement: number
  nbAdultes: number
  nbEnfants: number
  partsFiscales: number
  unitesConsommation: number
  caseTActive: boolean
  caseLActive: boolean
  irReference: number
  detailIr: DetailIrReference
  csgNonDeductible: number
  prestationsBase: number
  allocationsFamilialesBase: number
  revenuDisponible2026: number
  niveauVieParUc2026: number
  classeInitiale: number
  quantile: number
  decile: number
}

const clamp = (v: number, min: number, max: number): number => Math.min(max, Math.max(min, v))

/** Retourne la tranche d'âge correspondant à un âge entier dans [18, 95], ou `null`. */
export function trancheAgeDepuisAge(age: number | null): TrancheAgeReference | null {
  if (age === null || !Number.isFinite(age)) return null
  const a = Math.round(age)
  return TRANCHES_AGE.find((t) => a >= t.min && a <= t.max) ?? null
}

export function normaliserProfilFoyer(profil: ProfilFoyer): {
  revenuNetImposable: number
  situationFamiliale: SituationFamiliale
  nbEnfants: number
  age: number
  statutPro: StatutPro
  aEnfantMoins3Ans: boolean
  nbEnfants14Plus: number
  caseL: boolean
  aEuTroisEnfantsOuPlus: boolean
  logement: LogementFoyer
  expositionPatrimoine: ExpositionPatrimoine
  forteDepenseEnergie: boolean
} {
  const revenuNetImposable = Number.isFinite(profil.revenuNetImposable)
    ? clamp(profil.revenuNetImposable, 0, 1_000_000)
    : 0
  const age = Number.isFinite(profil.age) ? clamp(Math.round(profil.age), 18, 95) : 40
  const rawEnfants = Number.isFinite(profil.nbEnfants) ? clamp(Math.round(profil.nbEnfants), 0, 8) : 0
  const nbEnfants = profil.situationFamiliale === 'parent_isole' ? Math.max(1, rawEnfants) : rawEnfants
  const nbEnfants14Plus = clamp(Math.round(profil.nbEnfants14Plus ?? 0), 0, nbEnfants)
  const statutPro: StatutPro = profil.statutPro ?? (age >= 65 ? 'retraite' : 'salarie_prive')
  const caseLEligible =
    (profil.situationFamiliale === 'celibataire' || profil.situationFamiliale === 'veuf') &&
    nbEnfants === 0

  return {
    revenuNetImposable,
    situationFamiliale: profil.situationFamiliale,
    nbEnfants,
    age,
    statutPro,
    aEnfantMoins3Ans: Boolean(profil.aEnfantMoins3Ans) && nbEnfants >= 1,
    nbEnfants14Plus,
    caseL: caseLEligible && Boolean(profil.caseL),
    aEuTroisEnfantsOuPlus: Boolean(profil.aEuTroisEnfantsOuPlus),
    logement: profil.logement ?? 'non_precise',
    expositionPatrimoine: profil.expositionPatrimoine ?? 'standard',
    forteDepenseEnergie: Boolean(profil.forteDepenseEnergie),
  }
}

/**
 * Calcule le nombre de parts fiscales (CGI socle 2026) :
 * - couple ou veuf avec enfant à charge : base 2,0 parts ; sinon 1,0 part
 * - enfants à charge : +0,5 (1er), +0,5 (2e), +1,0 dès le 3e
 * - case T (parent isolé avec >= 1 enfant) : +0,5 part supplémentaire
 * - case L (célibataire ou veuf, 0 enfant à charge, ayant élevé seul(e) >= 1 enfant pendant >= 5 ans) : +0,5 part (max 1,5), non cumulable avec case T.
 */
export function calculerPartsFiscales(
  profil: Pick<ProfilFoyer, 'situationFamiliale' | 'nbEnfants' | 'caseL'>,
): number {
  const n = Number.isFinite(profil.nbEnfants) ? clamp(Math.round(profil.nbEnfants), 0, 8) : 0
  const nbEnfants = profil.situationFamiliale === 'parent_isole' ? Math.max(1, n) : n

  let parts =
    profil.situationFamiliale === 'couple' ||
    (profil.situationFamiliale === 'veuf' && nbEnfants >= 1)
      ? 2.0
      : 1.0

  if (nbEnfants === 1) parts += 0.5
  else if (nbEnfants === 2) parts += 1.0
  else if (nbEnfants >= 3) parts += 1.0 + (nbEnfants - 2)

  if (profil.situationFamiliale === 'parent_isole' && nbEnfants >= 1) {
    parts += 0.5
  } else if (
    (profil.situationFamiliale === 'celibataire' || profil.situationFamiliale === 'veuf') &&
    nbEnfants === 0 &&
    profil.caseL
  ) {
    parts += 0.5
  }

  return parts
}

/**
 * Unités de consommation INSEE (échelle OCDE modifiée) :
 * 1,0 + 0,5 * couple + 0,3 * n_<14 + 0,5 * n_>=14.
 */
export function calculerUnitesConsommation(
  profil: Pick<ProfilFoyer, 'situationFamiliale' | 'nbEnfants' | 'nbEnfants14Plus'>,
): number {
  const rawN = Number.isFinite(profil.nbEnfants) ? clamp(Math.round(profil.nbEnfants), 0, 8) : 0
  const n = profil.situationFamiliale === 'parent_isole' ? Math.max(1, rawN) : rawN
  const n14Plus = clamp(Math.round(profil.nbEnfants14Plus ?? 0), 0, n)
  const nMoins14 = n - n14Plus
  const couple = profil.situationFamiliale === 'couple' ? 1 : 0
  return 1.0 + 0.5 * couple + 0.3 * nMoins14 + 0.5 * n14Plus
}

function calculerImpotParPart2026(revenuParPart: number): { impot: number; tauxMarginal: number } {
  const r = Math.max(0, revenuParPart)
  let impot = 0
  let plancher = 0
  let tauxMarginal = 0

  for (const tranche of BAREME_IR_2026.tranches) {
    if (r <= plancher) break
    const baseTranche = Math.min(r, tranche.plafond) - plancher
    impot += baseTranche * tranche.taux
    tauxMarginal = tranche.taux
    plancher = tranche.plafond
  }
  return { impot, tauxMarginal }
}

/**
 * Calcule l'IR de référence (barème 2026 revenus 2025) avec plafonds de quotient familial
 * (1 807 € standard, 4 262 € case T, 1 079 € case L) et décote.
 */
export function calculerIrReference(
  revenuNetImposable: number,
  parts: number,
  situationFamiliale: SituationFamiliale,
  nbEnfants: number,
  caseL = false,
): DetailIrReference {
  const revenu = Math.max(0, revenuNetImposable)
  const partsBase = situationFamiliale === 'couple' ? 2.0 : 1.0
  const caseTActive = situationFamiliale === 'parent_isole' && nbEnfants >= 1
  const caseLActive =
    (situationFamiliale === 'celibataire' || situationFamiliale === 'veuf') &&
    nbEnfants === 0 &&
    caseL &&
    !caseTActive

  const sansQf = calculerImpotParPart2026(revenu / partsBase)
  const avecQf = calculerImpotParPart2026(revenu / Math.max(1, parts))
  const irSansQf = sansQf.impot * partsBase
  const irAvecQf = avecQf.impot * Math.max(1, parts)
  const avantageNonPlafonne = Math.max(0, irSansQf - irAvecQf)

  let plafondQf: number
  if (caseLActive) {
    plafondQf = BAREME_IR_2026.plafondsQuotientFamilial.demiPartCaseL
  } else if (caseTActive) {
    const demiPartsAuDelaCaseT = Math.max(0, (parts - partsBase - 1.0) * 2)
    plafondQf =
      BAREME_IR_2026.plafondsQuotientFamilial.partParentIsoleCaseT +
      demiPartsAuDelaCaseT * BAREME_IR_2026.plafondsQuotientFamilial.demiPartStandard
  } else {
    const demiPartsSupp = Math.max(0, (parts - partsBase) * 2)
    plafondQf = demiPartsSupp * BAREME_IR_2026.plafondsQuotientFamilial.demiPartStandard
  }

  const avantageQf = Math.min(avantageNonPlafonne, plafondQf)
  const irAvantDecote = Math.max(0, irSansQf - avantageQf)

  const estCouple = situationFamiliale === 'couple'
  const seuil = estCouple
    ? BAREME_IR_2026.decote.seuilCouple
    : BAREME_IR_2026.decote.seuilCelibataire
  const forfait = estCouple
    ? BAREME_IR_2026.decote.forfaitCouple
    : BAREME_IR_2026.decote.forfaitCelibataire

  const decote =
    irAvantDecote > 0 && irAvantDecote < seuil
      ? Math.max(0, forfait - BAREME_IR_2026.decote.taux * irAvantDecote)
      : 0

  return {
    irNet: Math.max(0, irAvantDecote - decote),
    irSansQuotientFamilial: irSansQf,
    avantageQuotientFamilial: avantageQf,
    avantageQuotientFamilialNonPlafonne: avantageNonPlafonne,
    decote,
    tauxMarginal: avecQf.tauxMarginal,
    caseLActive,
    caseTActive,
  }
}

function calculerImpotParPart14Tranches(revenuParPart: number): number {
  const bareme = BAREMES.melenchon?.impotRevenu
  if (!bareme) return 0
  const r = Math.max(0, revenuParPart)
  let impot = 0

  for (let i = 0; i < bareme.seuils.length; i++) {
    const plancher = bareme.seuils[i]
    const plafond = i + 1 < bareme.seuils.length ? bareme.seuils[i + 1] : Number.POSITIVE_INFINITY
    if (r <= plancher) break
    const baseTranche = Math.min(r, plafond) - plancher
    impot += baseTranche * (bareme.taux[i] / 100)
  }
  return impot
}

/**
 * Calcule l'IR selon le barème 14 tranches exact de Mélenchon (amendement n° 141 PLF 2027),
 * avec clause de sauvegarde : si le revenu net mensuel par adulte <= 4 000 €, ΔIR <= 0.
 */
export function calculerIrMelenchon(
  revenuNetImposable: number,
  parts: number,
  situationFamiliale: SituationFamiliale,
  nbEnfants: number,
  caseL = false,
  revenuNetMensuelParAdulte?: number,
): number {
  const detailBase = calculerIrReference(revenuNetImposable, parts, situationFamiliale, nbEnfants, caseL)
  const revenu = Math.max(0, revenuNetImposable)
  const partsBase = situationFamiliale === 'couple' ? 2.0 : 1.0
  const irSansQf14 = calculerImpotParPart14Tranches(revenu / partsBase) * partsBase
  const irAvecQf14 = calculerImpotParPart14Tranches(revenu / Math.max(1, parts)) * Math.max(1, parts)
  const avantageNonPlafonne = Math.max(0, irSansQf14 - irAvecQf14)

  let plafondQf: number
  if (detailBase.caseLActive) {
    plafondQf = BAREME_IR_2026.plafondsQuotientFamilial.demiPartCaseL
  } else if (detailBase.caseTActive) {
    const demiPartsAuDelaCaseT = Math.max(0, (parts - partsBase - 1.0) * 2)
    plafondQf =
      BAREME_IR_2026.plafondsQuotientFamilial.partParentIsoleCaseT +
      demiPartsAuDelaCaseT * BAREME_IR_2026.plafondsQuotientFamilial.demiPartStandard
  } else {
    plafondQf = Math.max(0, (parts - partsBase) * 2) * BAREME_IR_2026.plafondsQuotientFamilial.demiPartStandard
  }

  const irBrut14 = Math.max(0, irSansQf14 - Math.min(avantageNonPlafonne, plafondQf))
  const nbAdultes = situationFamiliale === 'couple' ? 2 : 1
  const netMensuel =
    revenuNetMensuelParAdulte ?? reconstituerRevenuNetAvantAbattement(revenu, nbAdultes) / 12 / nbAdultes

  // Clause de sauvegarde : <= 4 000 € net/mois/adulte => aucun perdant (ΔIR <= 0)
  if (netMensuel <= 4_000) {
    return Math.min(irBrut14, detailBase.irNet)
  }
  return irBrut14
}

export function reconstituerRevenuNetAvantAbattement(
  revenuNetImposable: number,
  nbAdultes: number,
): number {
  const r = Math.max(0, revenuNetImposable)
  if (r <= 0) return 0
  const minAb = BAREME_IR_2026.abattement10Pct.minimumParAdulte * nbAdultes
  const maxAb = BAREME_IR_2026.abattement10Pct.maximumParAdulte * nbAdultes
  const abattementTheorique = r * (BAREME_IR_2026.abattement10Pct.taux / (1 - BAREME_IR_2026.abattement10Pct.taux))
  return r + clamp(abattementTheorique, minAb, maxAb)
}

export function calculerCsgNonDeductible(
  revenuNetAvantAbattement: number,
  revenuNetImposable: number,
  statutPro: StatutPro,
  parts: number,
): number {
  if (revenuNetAvantAbattement <= 0) return 0
  if (statutPro === 'retraite') {
    const demiPartsSupp = Math.max(0, (parts - 1) * 2)
    const offset = demiPartsSupp * TAUX_CSG_NON_DEDUCTIBLE_2026.majorationParDemiPartRfr
    const tranche = TAUX_CSG_NON_DEDUCTIBLE_2026.retraiteTranchesRfr1Part.find(
      (t) => revenuNetImposable <= t.plafond + offset,
    )
    const taux = tranche ? tranche.taux : 0.029
    return revenuNetAvantAbattement * taux
  }
  const taux = TAUX_CSG_NON_DEDUCTIBLE_2026[statutPro]
  return revenuNetAvantAbattement * taux
}

export function calculerAllocationsFamiliales2026(
  revenuNetImposable: number,
  nbEnfants: number,
  nbEnfants14Plus = 0,
): number {
  if (nbEnfants < 2) return 0
  const enfSupp = Math.max(0, nbEnfants - 2)
  const tranches = BAREMES_PRESTATIONS_2026.allocationsFamiliales.tranches
  const tranche = tranches.find((t) => revenuNetImposable <= t.plafondBase + enfSupp * t.majorationParEnfantSupp)
    ?? tranches[tranches.length - 1]
  const mensuelBase =
    tranche.montantMensuel2Enfants + enfSupp * tranche.montantMensuelParEnfantSupp
  const nbMajorables = Math.min(nbEnfants14Plus, nbEnfants - (nbEnfants === 2 ? 1 : 0))
  const coefTranche = tranche.montantMensuel2Enfants / tranches[0].montantMensuel2Enfants
  const majorationMensuelle =
    nbMajorables * BAREMES_PRESTATIONS_2026.allocationsFamiliales.majoration14AnsMensuelle * coefTranche
  return (mensuelBase + majorationMensuelle) * 12
}

export function calculerPrestationsBase2026(
  revenuNetImposable: number,
  situationFamiliale: SituationFamiliale,
  nbEnfants: number,
  nbEnfants14Plus: number,
  age: number,
): { allocationsFamiliales: number; total: number } {
  const allocationsFamiliales = calculerAllocationsFamiliales2026(
    revenuNetImposable,
    nbEnfants,
    nbEnfants14Plus,
  )
  const asf =
    situationFamiliale === 'parent_isole' && nbEnfants >= 1
      ? BAREMES_PRESTATIONS_2026.asfMensuelleParEnfant * nbEnfants * 12
      : 0

  let rsa = 0
  if (revenuNetImposable <= 0 && (age >= 25 || (situationFamiliale === 'parent_isole' && nbEnfants >= 1))) {
    const bareme = BAREMES_PRESTATIONS_2026.rsaSocleMensuel
    if (situationFamiliale === 'parent_isole' && nbEnfants >= 1) {
      rsa = (bareme.parentIsole1Enfant + (nbEnfants - 1) * bareme.majorationEnfantSupp) * 12
    } else if (situationFamiliale === 'couple') {
      rsa = (bareme.couple + nbEnfants * bareme.majorationEnfantSupp) * 12
    } else {
      rsa = (bareme.celibataire + nbEnfants * bareme.majorationEnfantSupp) * 12
    }
  }

  return {
    allocationsFamiliales,
    total: allocationsFamiliales + asf + rsa,
  }
}

/** Recherche binaire du quantile dans les 1 001 bornes de `DISTRIBUTION_2026`. */
export function positionnerDansDistribution2026(niveauVieParUc: number): {
  classeInitiale: number
  quantile: number
  decile: number
} {
  const { bornes } = distributionErfs2026()
  const n = bornes.length - 1
  const val = Math.max(0, niveauVieParUc)
  let bas = 0
  let haut = n - 1
  while (bas < haut) {
    const milieu = (bas + haut + 1) >> 1
    if (bornes[milieu] <= val) bas = milieu
    else haut = milieu - 1
  }
  const classeInitiale = clamp(bas, 0, n - 1)
  const quantile = (classeInitiale + 0.5) / n
  const decile = Math.min(10, Math.floor(quantile * 10) + 1)
  return { classeInitiale, quantile, decile }
}

/** Calcule le diagnostic socio-fiscal complet d'un foyer en 2026. */
export function diagnostiquerFiscaliteFoyer(profil: ProfilFoyer): DiagnosticFiscalFoyer {
  const p = normaliserProfilFoyer(profil)
  const nbAdultes = p.situationFamiliale === 'couple' ? 2 : 1
  const partsFiscales = calculerPartsFiscales(p)
  const unitesConsommation = calculerUnitesConsommation(p)
  const detailIr = calculerIrReference(
    p.revenuNetImposable,
    partsFiscales,
    p.situationFamiliale,
    p.nbEnfants,
    p.caseL,
  )
  const revenuNetAvantAbattement =
    p.statutPro === 'etudiant_jeune' || p.statutPro === 'sans_emploi'
      ? p.revenuNetImposable
      : reconstituerRevenuNetAvantAbattement(p.revenuNetImposable, nbAdultes)
  const csgNonDeductible = calculerCsgNonDeductible(
    revenuNetAvantAbattement,
    p.revenuNetImposable,
    p.statutPro,
    partsFiscales,
  )
  const prestations = calculerPrestationsBase2026(
    p.revenuNetImposable,
    p.situationFamiliale,
    p.nbEnfants,
    p.nbEnfants14Plus,
    p.age,
  )
  const revenuDisponible2026 = Math.max(
    0,
    revenuNetAvantAbattement - detailIr.irNet - csgNonDeductible + prestations.total,
  )
  const niveauVieParUc2026 = revenuDisponible2026 / unitesConsommation
  const { classeInitiale, quantile, decile } = positionnerDansDistribution2026(niveauVieParUc2026)

  return {
    revenuNetImposable: p.revenuNetImposable,
    revenuNetAvantAbattement,
    nbAdultes,
    nbEnfants: p.nbEnfants,
    partsFiscales,
    unitesConsommation,
    caseTActive: detailIr.caseTActive,
    caseLActive: detailIr.caseLActive,
    irReference: detailIr.irNet,
    detailIr,
    csgNonDeductible,
    prestationsBase: prestations.total,
    allocationsFamilialesBase: prestations.allocationsFamiliales,
    revenuDisponible2026,
    niveauVieParUc2026,
    classeInitiale,
    quantile,
    decile,
  }
}
