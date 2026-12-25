import { PARAMETRES_DISTRIBUTION_CENTRAUX } from '../data/distribution'
import {
  MESURES_MICRO_REFERENCE,
  PARAMETRES_MESURES_MICRO,
  REPERES_RETRAITE_CANDIDATS,
  type RepereRetraiteCandidat,
} from '../data/fiscaliteReference'
import { SENS_CATEGORIE, TAUX_PALIER_JURIDIQUE } from '../data/parametresModele'
import {
  decomposerDistributionAuPoint,
  interpolerDeciles,
  medianReelNowcast2026,
  regleDistributionMesure,
  repartitionMontant,
  sensibilitesEnergie,
} from './distribution'
import {
  calculerIrMelenchon,
  calculerIrReference,
  diagnostiquerFiscaliteFoyer,
  normaliserProfilFoyer,
  type DiagnosticFiscalFoyer,
  type ProfilFoyer,
} from './fiscaliteFoyer'
import {
  calculerContexteDistributionAnnee,
  calculerTrajectoireBase,
  montantEffectifMesure,
  profilMesure,
  simulerProgramme,
  type EntreeSimulationProgramme,
} from './moteur'
import type {
  CandidatId,
  ComposanteDistribution,
  MesureProgramme,
  OptionsMoteur,
  PointAnnuel,
  ProgrammeCandidat,
  ResultatSimulation,
  ScenarioExecution,
} from './types'

/**
 * Moteur d'impact individuel sur le foyer (Option 2 : partition disjointe).
 * Couche 1 : macro / prix / énergie / chômage / SMIC (avant `.sort()`).
 * Couche 2A : mesures socio-fiscales micro-simulées (M_micro).
 * Couche 2B : flux distributionnels résiduels filtrés par éligibilité (M_residuel).
 * M_micro ∩ M_residuel = ∅ et aucune mesure transmissionPrixConso !== 0 dans M_micro.
 * Zéro dépendance DOM/React.
 */

export const HORIZONS_DISPONIBLES = [2028, 2032, 2035] as const
export type HorizonImpact = (typeof HORIZONS_DISPONIBLES)[number]
export const HORIZON_DEFAUT: HorizonImpact = 2032

export const MESURES_MICRO_IDS: ReadonlySet<string> = new Set(
  MESURES_MICRO_REFERENCE.map((m) => m.mesureId),
)

export interface DetailMesureMicro {
  readonly mesureId: string
  readonly libelle: string
  readonly montantAnnuel: number
  readonly note?: string
}

export interface MesureContesteeFoyer {
  readonly mesureId: string
  readonly libelle: string
  readonly verdict: 'hors-fourchette' | 'conteste' | 'annonce-confirmee'
  readonly explication: string
}

export interface ImpactFoyerProgramme {
  readonly candidatId: string
  readonly horizon: HorizonImpact
  readonly scenario: ScenarioExecution
  readonly revenuDisponibleBaseHorizon: number
  readonly revenuReferenceScore: number
  readonly deltaMacroPrix: number
  readonly deltaPotentielPrix: number
  readonly deltaChomage: number
  readonly deltaSmic: number
  readonly deltaMicro: number
  readonly deltaResiduel: number
  readonly deltaTotal: number
  readonly deltaPct: number
  readonly scoreFoyer: number
  readonly borneBasse: number
  readonly borneHaute: number
  readonly margePrudenceBassePolony: number
  readonly perimetrePartiel: boolean
  readonly detailsMicro: readonly DetailMesureMicro[]
  readonly notesPrudence: readonly string[]
  readonly mesuresContestees: readonly MesureContesteeFoyer[]
  readonly repereRetraite: RepereRetraiteCandidat | null
  readonly noteTroisEnfantsRetraite: string | null
}

function arrondir50(valeur: number): number {
  return Math.round(valeur / 50) * 50
}

function coefficientEffectifMesure(
  mesure: MesureProgramme,
  scenario: ScenarioExecution,
  indexAnneeReforme: number,
): number {
  if (indexAnneeReforme < 0 || mesure.transfertInterneApu) return 0
  if (Math.abs(mesure.montantAnneePleine) < 1e-12) return 0
  const montantEff = montantEffectifMesure(mesure, scenario)
  const coefProfil = profilMesure(mesure, scenario)[indexAnneeReforme] ?? 1
  return (montantEff / mesure.montantAnneePleine) * coefProfil
}

function coefficientDroitIndividuel(
  mesure: MesureProgramme,
  scenario: ScenarioExecution,
  indexAnneeReforme: number,
): number {
  if (indexAnneeReforme < 0 || mesure.transfertInterneApu) return 0
  const coefProfil = profilMesure(mesure, scenario)[indexAnneeReforme] ?? 1
  const rhoJuridique = TAUX_PALIER_JURIDIQUE[scenario][mesure.palierJuridique ?? 'A']
  return coefProfil * rhoJuridique
}

function trouverMesure(
  mesures: readonly MesureProgramme[],
  id: string,
): MesureProgramme | undefined {
  return mesures.find((m) => m.id === id)
}

function estCandidatId(id: string): id is CandidatId {
  return id in REPERES_RETRAITE_CANDIDATS
}

function poidsEligibiliteResiduelle(
  composante: ComposanteDistribution,
  centileMin: number,
  profilNorm: ReturnType<typeof normaliserProfilFoyer>,
  q0: number,
): number {
  const estActif =
    profilNorm.statutPro === 'salarie_prive' ||
    profilNorm.statutPro === 'fonctionnaire' ||
    profilNorm.statutPro === 'independant'

  switch (composante) {
    case 'pensions':
      return profilNorm.statutPro === 'retraite' ? 1 : 0
    case 'allocations_chomage':
      if (profilNorm.statutPro === 'sans_emploi') return 1
      if (profilNorm.statutPro === 'salarie_prive') return 0.25
      return 0
    case 'salaires':
      return estActif ? 1 : 0
    case 'prestations_familiales':
      return profilNorm.nbEnfants >= 1 ? 1 : 0
    case 'prestations_familiales_prime_activite':
      if (profilNorm.nbEnfants >= 1) return 1
      return estActif && q0 < 0.55 ? 0.5 : 0
    case 'prestations_logement':
      if (profilNorm.logement === 'locataire_prive' || profilNorm.logement === 'locataire_hlm') {
        return 1
      }
      if (profilNorm.logement === 'non_precise') return q0 < 0.5 ? 0.5 : 0
      return 0
    case 'ir_patrimoine':
      if (centileMin >= 0.9) {
        return profilNorm.expositionPatrimoine !== 'standard' || q0 >= 0.92 ? 1 : 0
      }
      return 1
    case 'prestations_sociales':
      return profilNorm.nbEnfants >= 1 || profilNorm.statutPro === 'sans_emploi' || q0 < 0.5 ? 1 : 0
    case 'minima_sociaux':
    case 'minima_sociaux_chomage':
      if (profilNorm.statutPro === 'sans_emploi') return 1
      return q0 < 0.25 && profilNorm.statutPro !== 'retraite' ? 0.5 : 0
    case 'prime_activite':
      return estActif && q0 < 0.55 ? 1 : 0
    case 'revenus_patrimoine':
      return profilNorm.expositionPatrimoine !== 'standard' || q0 >= 0.7 ? 1 : 0
    case 'revenus_independants':
      return profilNorm.statutPro === 'independant' ? 1 : 0
    case 'prelevements_menages':
    case 'uniforme':
      return 1
  }
}

function calculerCoucheMicro(
  programme: EntreeSimulationProgramme | ProgrammeCandidat,
  profilNorm: ReturnType<typeof normaliserProfilFoyer>,
  diagnostic: DiagnosticFiscalFoyer,
  scenario: ScenarioExecution,
  indexAnneeReforme: number,
): {
  deltaMicro: number
  details: DetailMesureMicro[]
  notesPrudence: string[]
  perimetrePartiel: boolean
  margePrudenceBassePolony: number
  mesuresTouchees: MesureProgramme[]
} {
  const details: DetailMesureMicro[] = []
  const notesPrudence: string[] = []
  const mesuresTouchees: MesureProgramme[] = []
  let deltaMicro = 0
  let perimetrePartiel = false
  let margePrudenceBassePolony = 0

  const p = PARAMETRES_MESURES_MICRO
  const rImp = diagnostic.revenuNetImposable
  const rNet = diagnostic.revenuNetAvantAbattement
  const nbAdultes = diagnostic.nbAdultes
  const netMensuelParAdulte = nbAdultes > 0 ? rNet / 12 / nbAdultes : 0
  const irBase = diagnostic.irReference
  const estSalarieOuFonct =
    profilNorm.statutPro === 'salarie_prive' || profilNorm.statutPro === 'fonctionnaire'
  const estActif = estSalarieOuFonct || profilNorm.statutPro === 'independant'

  if (programme.id === 'melenchon') {
    const mGains = trouverMesure(programme.mesures, 'lfi-ap-ir-gains')
    const mCsg = trouverMesure(programme.mesures, 'lfi-ap-ir-csg')
    const ir14 = calculerIrMelenchon(
      rImp,
      diagnostic.partsFiscales,
      profilNorm.situationFamiliale,
      profilNorm.nbEnfants,
      profilNorm.caseL,
      netMensuelParAdulte,
    )
    const ecartIr = irBase - ir14 // positif = gain pour le foyer
    if (ecartIr >= 0 && mGains) {
      const phi = coefficientEffectifMesure(mGains, scenario, indexAnneeReforme)
      const montant = ecartIr * phi
      if (Math.abs(montant) > 1e-6) {
        deltaMicro += montant
        details.push({
          mesureId: mGains.id,
          libelle: 'Barème IR à 14 tranches (clause de sauvegarde ≤ 4 000 €/mois)',
          montantAnnuel: montant,
        })
        mesuresTouchees.push(mGains)
      }
    } else if (ecartIr < 0 && mCsg) {
      const phi = coefficientEffectifMesure(mCsg, scenario, indexAnneeReforme)
      const montant = ecartIr * phi
      if (Math.abs(montant) > 1e-6) {
        deltaMicro += montant
        details.push({
          mesureId: mCsg.id,
          libelle: 'Barème IR à 14 tranches (tranches supérieures)',
          montantAnnuel: montant,
          note: 'La CSG progressive NFP 2024 est présentée pour information sans être chiffrée pour 2027.',
        })
        mesuresTouchees.push(mCsg)
      }
    }

    const mJeunes = trouverMesure(programme.mesures, 'lfi-transf-an1')
    if (
      mJeunes &&
      profilNorm.statutPro === 'etudiant_jeune' &&
      profilNorm.age >= 18 &&
      profilNorm.age <= 25
    ) {
      const phi = coefficientEffectifMesure(mJeunes, scenario, indexAnneeReforme)
      const complement = Math.max(0, p.garantieAutonomieMensuelle * 12 - diagnostic.revenuDisponible2026) * phi
      if (complement > 0) {
        deltaMicro += complement
        details.push({
          mesureId: mJeunes.id,
          libelle: 'Garantie d’autonomie jeunes (1 337 €/mois)',
          montantAnnuel: complement,
        })
        mesuresTouchees.push(mJeunes)
      }
    }
  } else if (programme.id === 'glucksmann') {
    const mCsg = trouverMesure(programme.mesures, 'gluck-csg')
    if (mCsg && estSalarieOuFonct && netMensuelParAdulte > 0 && netMensuelParAdulte <= p.plafondRevenuGlucksmannNetMensuel) {
      const phi = coefficientDroitIndividuel(mCsg, scenario, indexAnneeReforme)
      const ratio = Math.min(1, Math.max(0, (netMensuelParAdulte - 1_400) / (p.plafondRevenuGlucksmannNetMensuel - 1_400)))
      // Gain progressif de 85 € à 150 €/mois centré sur la classe moyenne puis dégressif jusqu'à 4 000 €
      const gainMensuel =
        netMensuelParAdulte <= 2_600
          ? p.gainGlucksmannPlancherMensuel +
            (p.plafondGainGlucksmannNetMensuel - p.gainGlucksmannPlancherMensuel) * Math.min(1, ratio * 2)
          : p.plafondGainGlucksmannNetMensuel *
            (1 - 0.43 * ((netMensuelParAdulte - 2_600) / (p.plafondRevenuGlucksmannNetMensuel - 2_600)))
      const montant = gainMensuel * 12 * nbAdultes * phi
      if (montant > 0) {
        deltaMicro += montant
        details.push({
          mesureId: mCsg.id,
          libelle: 'Baisse de CSG progressive (salariés ≤ 4 000 € net/mois)',
          montantAnnuel: montant,
        })
        mesuresTouchees.push(mCsg)
      }
    }
  } else if (programme.id === 'lepen') {
    const mIr = trouverMesure(programme.mesures, 'rn-ir-menages')
    if (mIr) {
      const phi = coefficientEffectifMesure(mIr, scenario, indexAnneeReforme)
      let gainIr = 0
      if (profilNorm.age < p.ageExonerationIrLePen && irBase > 0) {
        gainIr = irBase
        details.push({
          mesureId: mIr.id,
          libelle: 'Exonération d’impôt sur le revenu des moins de 30 ans',
          montantAnnuel: gainIr * phi,
        })
      } else {
        if (profilNorm.nbEnfants >= 2) {
          const irAvecPart = calculerIrReference(
            rImp,
            diagnostic.partsFiscales + 0.5,
            profilNorm.situationFamiliale,
            profilNorm.nbEnfants,
            profilNorm.caseL,
          )
          const gain2eEnfant = Math.max(0, irBase - irAvecPart.irNet)
          if (gain2eEnfant > 0) {
            gainIr += gain2eEnfant
            details.push({
              mesureId: mIr.id,
              libelle: 'Part fiscale pleine dès le 2e enfant (+0,5 part)',
              montantAnnuel: gain2eEnfant * phi,
            })
          }
        }

        if (profilNorm.situationFamiliale === 'veuf' && profilNorm.nbEnfants === 0) {
          if (profilNorm.caseL) {
            notesPrudence.push(
              'Vous bénéficiez déjà d’une demi-part (case L, plafonnée à 1 079 €) : la généralisation de la demi-part veuf/veuve n’ajoute pas de seconde demi-part. Un éventuel alignement sur le plafond général (1 807 € vs 1 079 €) pourrait représenter un écart marginal non comptabilisé ici.',
            )
          } else {
            const irVeuf = calculerIrReference(
              rImp,
              diagnostic.partsFiscales + 0.5,
              profilNorm.situationFamiliale,
              0,
              false,
            )
            const gainVeuf = Math.max(0, irBase - irVeuf.irNet)
            if (gainVeuf > 0) {
              gainIr += gainVeuf
              details.push({
                mesureId: mIr.id,
                libelle: 'Demi-part fiscale veuf / veuve sans enfant à charge',
                montantAnnuel: gainVeuf * phi,
              })
            }
          }
        }
      }

      if (gainIr > 0) {
        deltaMicro += gainIr * phi
        mesuresTouchees.push(mIr)
      }
    }
  } else if (programme.id === 'philippe') {
    const mParents = trouverMesure(programme.mesures, 'phil-ir-parents')
    if (mParents && profilNorm.aEnfantMoins3Ans && irBase > 0) {
      const phi = coefficientEffectifMesure(mParents, scenario, indexAnneeReforme)
      const montant = Math.min(irBase * p.ratioAnnualisationPhilippe, p.plafondExonerationIrPhilippe) * phi
      if (montant > 0) {
        deltaMicro += montant
        details.push({
          mesureId: mParents.id,
          libelle: 'Exonération d’IR pendant 3 ans à la naissance (annualisée)',
          montantAnnuel: montant,
        })
        mesuresTouchees.push(mParents)
      }
    }
  } else if (programme.id === 'retailleau') {
    const mRet = trouverMesure(programme.mesures, 'ret-menages')
    if (mRet) {
      const phi = coefficientDroitIndividuel(mRet, scenario, indexAnneeReforme)
      let totalRet = 0
      if (estActif && rNet > 0) {
        const gainCotis = p.gainCotisationsMedianRetailleau * nbAdultes
        totalRet += gainCotis
        details.push({
          mesureId: mRet.id,
          libelle: 'Baisse des cotisations salariales',
          montantAnnuel: gainCotis * phi,
        })
      }
      if (profilNorm.nbEnfants >= 1) {
        const nb1a2 = Math.min(2, profilNorm.nbEnfants)
        const nb3Plus = Math.max(0, profilNorm.nbEnfants - 2)
        const revenuFamilialBrut =
          (nb1a2 * p.revenuFamilialMensuelRetailleau +
            nb3Plus * p.revenuFamilialMensuel3eEnfantRetailleau) *
          12
        const netFamille =
          revenuFamilialBrut -
          diagnostic.allocationsFamilialesBase -
          diagnostic.detailIr.avantageQuotientFamilial
        totalRet += netFamille
        details.push({
          mesureId: mRet.id,
          libelle: 'Revenu familial unique (net de la suppression AF et QF)',
          montantAnnuel: netFamille * phi,
        })
      }
      if (Math.abs(totalRet) > 1e-6) {
        deltaMicro += totalRet * phi
        mesuresTouchees.push(mRet)
      }
    }
  } else if (programme.id === 'lisnard') {
    const mIr = trouverMesure(programme.mesures, 'lisn-ir-menages')
    if (mIr && (estSalarieOuFonct || profilNorm.nbEnfants >= 1)) {
      const phi = coefficientEffectifMesure(mIr, scenario, indexAnneeReforme)
      let gainLisn = 0
      if (estSalarieOuFonct && rNet > 0) {
        const baisseCsg =
          Math.min(rNet, 150_000) *
          p.baisseCsgActiviteLisnard *
          (1 - diagnostic.detailIr.tauxMarginal)
        gainLisn += baisseCsg
        details.push({
          mesureId: mIr.id,
          libelle: 'Baisse de 3 pts de la CSG d’activité (nette du retour IR)',
          montantAnnuel: baisseCsg * phi,
        })
      }
      if (profilNorm.nbEnfants >= 1) {
        const deplafQf = Math.max(
          0,
          diagnostic.detailIr.avantageQuotientFamilialNonPlafonne -
            diagnostic.detailIr.avantageQuotientFamilial,
        )
        if (deplafQf > 0) {
          gainLisn += deplafQf
          details.push({
            mesureId: mIr.id,
            libelle: 'Déplafonnement du quotient familial (estimation micro)',
            montantAnnuel: deplafQf * phi,
            note: 'Estimation micro non chiffrée séparément dans le budget global du programme.',
          })
        }
      }
      if (gainLisn > 0) {
        deltaMicro += gainLisn * phi
        mesuresTouchees.push(mIr)
      }
    }

    const mLocale = trouverMesure(programme.mesures, 'lisn-contrib-locale')
    if (mLocale) {
      const phi = coefficientDroitIndividuel(mLocale, scenario, indexAnneeReforme)
      const montant = -p.impotResidentielUniverselLisnard * phi
      deltaMicro += montant
      details.push({
        mesureId: mLocale.id,
        libelle: 'Impôt résidentiel universel',
        montantAnnuel: montant,
      })
      mesuresTouchees.push(mLocale)
    }

    const mRet = trouverMesure(programme.mesures, 'lisn-retraites')
    if (
      mRet &&
      profilNorm.statutPro === 'retraite' &&
      netMensuelParAdulte > p.seuilDesindexationPensionLisnardMensuel
    ) {
      const phi = coefficientEffectifMesure(mRet, scenario, indexAnneeReforme)
      const pertePension =
        -(netMensuelParAdulte - p.seuilDesindexationPensionLisnardMensuel) *
        12 *
        p.tauxDesindexationPensionLisnard *
        nbAdultes *
        phi
      if (Math.abs(pertePension) > 1e-6) {
        deltaMicro += pertePension
        details.push({
          mesureId: mRet.id,
          libelle: 'Désindexation partielle des pensions > 2 200 €/mois',
          montantAnnuel: pertePension,
        })
        mesuresTouchees.push(mRet)
      }
    }
  } else if (programme.id === 'polony') {
    perimetrePartiel = true
    notesPrudence.push(
      'Périmètre partiel : le financement par CSG élargie n’est pas encore chiffré ni simulé — l’impact net réel pour votre foyer sera inférieur une fois le financement publié.',
    )
    const mSal = trouverMesure(programme.mesures, 'polony-salaires-250')
    const salaireBrutMensuel = netMensuelParAdulte * p.ratioBrutSurNetSalarie
    if (
      mSal &&
      estSalarieOuFonct &&
      netMensuelParAdulte > 0 &&
      salaireBrutMensuel <= p.plafondSalaireBrutMensuelPolony
    ) {
      const phi = coefficientDroitIndividuel(mSal, scenario, indexAnneeReforme)
      const gainBrut = p.gainSalaireMensuelPolony * 12 * nbAdultes * phi
      const gainNet = gainBrut * (1 - p.tauxRetourIrPolony)
      margePrudenceBassePolony = p.margePrudenceBorneBassePolony * gainBrut
      deltaMicro += gainNet
      details.push({
        mesureId: mSal.id,
        libelle: 'Hausse de +250 € net/mois (salaires ≤ 4 500 € brut/mois, avant financement CSG)',
        montantAnnuel: gainNet,
        note: 'Borne basse abaissée de −30 % du gain salarial brut par prudence.',
      })
      mesuresTouchees.push(mSal)
    }
  }

  return {
    deltaMicro,
    details,
    notesPrudence,
    perimetrePartiel,
    margePrudenceBassePolony,
    mesuresTouchees,
  }
}

/**
 * Convertit un écart de revenu disponible (`deltaPct`, en %) en Score Impact Foyer borné dans `[0, 100]`.
 * Courbe sigmoïde centrée en 50 avec pente exacte de 5 pts / % autour de 0 % :
 * `50 + 50 × tanh(Δ% / 10)`.
 */
export function convertirDeltaPctEnScoreFoyer(deltaPct: number): number {
  return 50 + 50 * Math.tanh(deltaPct / 10)
}

/**
 * Évalue l'impact financier et fiscal estimé d'un programme pour un foyer donné à l'horizon `t*`.
 */
export function evaluerImpactFoyerProgramme(
  programme: EntreeSimulationProgramme | ProgrammeCandidat,
  profil: ProfilFoyer,
  scenario: ScenarioExecution,
  options: {
    horizon?: HorizonImpact
    base?: readonly PointAnnuel[]
    simulation?: ResultatSimulation
    diagnostic?: DiagnosticFiscalFoyer
    optionsMoteur?: OptionsMoteur
  } = {},
): ImpactFoyerProgramme {
  const horizon: HorizonImpact = options.horizon ?? HORIZON_DEFAUT
  const profilNorm = normaliserProfilFoyer(profil)
  const diagnostic = options.diagnostic ?? diagnostiquerFiscaliteFoyer(profilNorm)
  const base = options.base ?? calculerTrajectoireBase(options.optionsMoteur)
  const sim = options.simulation ?? simulerProgramme(programme, scenario, options.optionsMoteur)

  const pointBase = base.find((pt) => pt.annee === horizon) ?? base[base.length - 1]
  const pointBase2026 = base[0]
  const pointSim = sim.points.find((pt) => pt.annee === horizon) ?? sim.points[sim.points.length - 1]

  const ctxDist = calculerContexteDistributionAnnee(programme, scenario, horizon)
  const decomp = decomposerDistributionAuPoint({
    point: pointSim,
    base: pointBase,
    base2026: pointBase2026,
    fluxDistribution: [], // Flux résiduels calculés explicitement par éligibilité ci-dessous
    smicCiblePct: ctxDist.smicCiblePct,
    indiceChocEnergieCumul: ctxDist.indiceChocEnergieCumul,
    options: options.optionsMoteur,
  })

  const i0 = diagnostic.classeInitiale
  const q0 = diagnostic.quantile
  const uc = diagnostic.unitesConsommation
  const parametresDist = {
    ...PARAMETRES_DISTRIBUTION_CENTRAUX,
    ...options.optionsMoteur?.distribution,
  }

  // Facteur énergie : +30 % de sensibilité si forte dépense énergie/carburant
  let facteurEnergie = decomp.facteursEnergie[i0]
  if (profilNorm.forteDepenseEnergie) {
    const sensibs = sensibilitesEnergie(parametresDist.ratioInflationEnergieBasHaut)
    const sensibBase = interpolerDeciles(sensibs, q0)
    const sensibAjustee = sensibBase * 1.3
    facteurEnergie = Math.pow(
      Math.max(0.01, ctxDist.indiceChocEnergieCumul),
      -(sensibAjustee - 1),
    )
  }

  // Couche 1 : macro, prix, énergie, chômage, SMIC
  const rDispBaseHorizon = diagnostic.revenuDisponible2026 * decomp.indiceRevenuBase
  const facteurRel = decomp.ratioPotentiel * decomp.ratioPrix * facteurEnergie
  const deltaPotentielPrix = rDispBaseHorizon * (facteurRel - 1)

  const chomageEligible =
    profilNorm.statutPro !== 'fonctionnaire' &&
    profilNorm.statutPro !== 'retraite' &&
    profilNorm.statutPro !== 'etudiant_jeune'
  const deltaChomage = chomageEligible ? decomp.chocChomageParUc[i0] * uc : 0

  const smicEligible = profilNorm.statutPro === 'salarie_prive' && q0 < 0.4
  const deltaSmic = smicEligible ? rDispBaseHorizon * facteurRel * (decomp.facteursSmic[i0] - 1) : 0

  const deltaMacroPrix = deltaPotentielPrix + deltaChomage + deltaSmic

  // Couche 2A : mesures micro-simulées (M_micro)
  const micro = calculerCoucheMicro(
    programme,
    profilNorm,
    diagnostic,
    scenario,
    ctxDist.indexAnneeReforme,
  )

  // Couche 2B : flux distributionnels résiduels (M_residuel = M \ M_micro)
  let deltaResiduel = 0
  const mesuresContesteesMap = new Map<string, MesureContesteeFoyer>()
  for (const m of micro.mesuresTouchees) {
    if (m.contestation) {
      mesuresContesteesMap.set(m.id, {
        mesureId: m.id,
        libelle: m.libelle,
        verdict: m.contestation.verdict,
        explication: m.contestation.explication,
      })
    }
  }

  const estEtudiantJeune18a25 =
    profilNorm.statutPro === 'etudiant_jeune' && profilNorm.age >= 18 && profilNorm.age <= 25

  if (ctxDist.indexAnneeReforme >= 0) {
    for (const m of programme.mesures) {
      if (m.transfertInterneApu) continue

      let facteurPartResiduelle = 1
      if (MESURES_MICRO_IDS.has(m.id)) {
        // Pour lfi-transf-an1 (enveloppe mixte garantie jeunes + allocations/APL/chômage),
        // la part résiduelle hors garantie jeunes s'applique aux foyers non-étudiants (zéro double compte).
        if (m.id === 'lfi-transf-an1' && !estEtudiantJeune18a25) {
          facteurPartResiduelle = PARAMETRES_MESURES_MICRO.partResiduelleHorsJeunesLfiTransfAn1
        } else {
          continue
        }
      }

      const regle = regleDistributionMesure(m)
      if (!regle.fluxRevenu) continue

      const coefProfil = profilMesure(m, scenario)[ctxDist.indexAnneeReforme] ?? 1
      const montantEff = montantEffectifMesure(m, scenario) * coefProfil * facteurPartResiduelle
      if (Math.abs(montantEff) < 1e-12) continue

      const poids = poidsEligibiliteResiduelle(
        regle.fluxRevenu.composante,
        regle.fluxRevenu.centileMin,
        profilNorm,
        q0,
      )
      if (poids <= 0) continue

      const sensRevenu = SENS_CATEGORIE[m.categorie] === 'depense' ? 1 : -1
      const flux = {
        composante: regle.fluxRevenu.composante,
        centileMin: regle.fluxRevenu.centileMin,
        centileMax: regle.fluxRevenu.centileMax,
        montantRevenuMdConst: montantEff * regle.fluxRevenu.partRevenuDisponible * sensRevenu,
      }
      const montantClasseUc = repartitionMontant(flux, horizon, parametresDist.croissanceUc)[i0]
      if (Math.abs(montantClasseUc) > 1e-9) {
        deltaResiduel += montantClasseUc * uc * poids
        if (m.contestation) {
          mesuresContesteesMap.set(m.id, {
            mesureId: m.id,
            libelle: m.libelle,
            verdict: m.contestation.verdict,
            explication: m.contestation.explication,
          })
        }
      }
    }
  }

  const deltaTotal = deltaMacroPrix + micro.deltaMicro + deltaResiduel

  // Fourchette d'incertitude arrondie à 50 € près
  const deltaIncert = Math.max(
    150,
    0.15 * Math.abs(deltaMacroPrix) +
      0.2 * Math.abs(deltaResiduel) +
      0.1 * Math.abs(micro.deltaMicro),
  )
  const borneBasse = arrondir50(deltaTotal - deltaIncert - micro.margePrudenceBassePolony)
  const borneHaute = arrondir50(deltaTotal + deltaIncert)

  // Conversion en Score Impact Foyer borné dans [0, 100] (50 + 50 × tanh(Δ% / 10), pente 5 pts / % autour de 0 %)
  const rRef = Math.max(rDispBaseHorizon, 0.6 * medianReelNowcast2026() * uc)
  const deltaPct = rRef > 0 ? (100 * deltaTotal) / rRef : 0
  const scoreFoyer = convertirDeltaPctEnScoreFoyer(deltaPct)

  const repereRetraite = estCandidatId(programme.id)
    ? REPERES_RETRAITE_CANDIDATS[programme.id]
    : null
  const noteTroisEnfantsRetraite =
    profilNorm.aEuTroisEnfantsOuPlus && repereRetraite?.noteTroisEnfants
      ? repereRetraite.noteTroisEnfants
      : null

  return {
    candidatId: programme.id,
    horizon,
    scenario,
    revenuDisponibleBaseHorizon: rDispBaseHorizon,
    revenuReferenceScore: rRef,
    deltaMacroPrix,
    deltaPotentielPrix,
    deltaChomage,
    deltaSmic,
    deltaMicro: micro.deltaMicro,
    deltaResiduel,
    deltaTotal,
    deltaPct,
    scoreFoyer,
    borneBasse,
    borneHaute,
    margePrudenceBassePolony: micro.margePrudenceBassePolony,
    perimetrePartiel: micro.perimetrePartiel,
    detailsMicro: micro.details,
    notesPrudence: micro.notesPrudence,
    mesuresContestees: [...mesuresContesteesMap.values()],
    repereRetraite,
    noteTroisEnfantsRetraite,
  }
}
