import { CATEGORIES_PROGRAMMES_PAR_ID, PROGRAMMES_THEMATIQUES } from '../data/programmesThematiques'
import { fmtNombre, fmtPct, fmtPts } from '../lib/format'
import { calculerClassement, ECHELLES_OBJECTIVES_CLASSEMENT } from './classement'
import type { ComparaisonComplete } from './comparateur'
import type {
  CapaciteExecution,
  CategorieProgrammeId,
  EvaluationCategorie,
  MesureThematique,
  NiveauChiffrage,
  NiveauPrecision,
  SousNoteCritere,
  SousNotePilier,
  VecteurJuridique,
} from './programmesTypes'
import type { CandidatId, ScenarioExecution } from './types'

const SCORE_PRECISION: Record<NiveauPrecision, number> = {
  'chiffre-calendrier': 1.0,
  'mesure-concrete': 0.7,
  orientation: 0.3,
  'non-precise': 0.0,
}

const SCORE_CHIFFRAGE: Record<Exclude<NiveauChiffrage, 'sans-objet'>, number> = {
  'chiffre-finance': 1.0,
  'chiffre-partiel': 0.5,
  'non-chiffre': 0.0,
}

const SCORE_JURIDIQUE: Record<ScenarioExecution, Record<VecteurJuridique, number>> = {
  median: {
    'loi-ordinaire-decret': 1.0,
    'accord-social-ou-lo': 0.7,
    'revision-constitution': 0.4,
    'accord-ue-ou-traite': 0.3,
    'non-applicable': 0.0,
  },
  '100': {
    'loi-ordinaire-decret': 1.0,
    'accord-social-ou-lo': 0.85,
    'revision-constitution': 0.6,
    'accord-ue-ou-traite': 0.55,
    'non-applicable': 0.0,
  },
}

const SCORE_CAPACITE: Record<ScenarioExecution, Record<CapaciteExecution, number>> = {
  median: {
    directe: 1.0,
    'tensions-capacite': 0.65,
    'contrainte-majeure': 0.35,
    'non-applicable': 0.0,
  },
  '100': {
    directe: 1.0,
    'tensions-capacite': 0.8,
    'contrainte-majeure': 0.55,
    'non-applicable': 0.0,
  },
}

function clamp01(valeur: number): number {
  return Math.max(0, Math.min(1, valeur))
}

function calculerRatiosMesures(
  mesures: readonly MesureThematique[],
  scenario: ScenarioExecution,
) {
  const nbAxes = mesures.length
  let sommePrecision = 0
  let sommeChiffrage = 0
  let nbBudgetaires = 0
  let sommeFaisabilite = 0
  let axesDocumentes = 0
  let axesChiffres = 0

  for (const m of mesures) {
    sommePrecision += SCORE_PRECISION[m.niveauPrecision]
    if (m.niveauPrecision !== 'non-precise') {
      axesDocumentes += 1
    }
    if (m.niveauChiffrage !== 'sans-objet') {
      nbBudgetaires += 1
      sommeChiffrage += SCORE_CHIFFRAGE[m.niveauChiffrage]
      if (m.niveauChiffrage !== 'non-chiffre') {
        axesChiffres += 1
      }
    }
    if (m.niveauPrecision !== 'non-precise') {
      const j = SCORE_JURIDIQUE[scenario][m.vecteurJuridique]
      const k = SCORE_CAPACITE[scenario][m.capaciteExecution]
      sommeFaisabilite += 0.6 * j + 0.4 * k
    }
  }

  const precision = nbAxes > 0 ? sommePrecision / nbAxes : 0
  const chiffrage = nbBudgetaires > 0 ? sommeChiffrage / nbBudgetaires : 0
  const faisabilite = nbAxes > 0 ? sommeFaisabilite / nbAxes : 0

  return {
    precision,
    chiffrage,
    faisabilite,
    axesDocumentes,
    axesChiffres,
  }
}

function construireCriteresReferentiel(
  categorieId: CategorieProgrammeId,
  candidatId: CandidatId,
): readonly SousNoteCritere[] {
  const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[categorieId]
  const donnees = PROGRAMMES_THEMATIQUES[categorieId]
  const evalRef = donnees.referentielParCandidat?.[candidatId]
  if (!evalRef) return []

  return rubrique.criteresReferentiel.map((meta) => {
    const trouve = evalRef.criteres.find((c) => c.critereId === meta.id)
    const scoreBrut = trouve ? trouve.score : 0
    return {
      id: meta.id,
      libelle: meta.libelle,
      score: scoreBrut * 5,
      max: 5,
      detail: trouve?.justification ?? 'Critère non renseigné.',
      refs: trouve?.refs,
    }
  })
}

function calculerPilierAMacro(
  categorieId: 'economie' | 'emploi' | 'retraite' | 'finances_publiques',
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): SousNotePilier {
  const classement = calculerClassement(comparaison, 'global', '2027-2035')
  const ligne = classement.lignes.find((l) => l.id === candidatId)!
  const ptsCand = comparaison.parId[candidatId].points
  const ptsBase = comparaison.baseline.points
  const p2026 = ptsCand[0]
  const p2035 = ptsCand[ptsCand.length - 1]
  const base2035 = ptsBase[ptsBase.length - 1]

  if (categorieId === 'economie') {
    const scoreCroiss = ligne.sousScores.croissance * 0.2
    const gainPibPotentielPct = (p2035.pibPotentiel / base2035.pibPotentiel - 1) * 100
    const scorePotentiel = clamp01((gainPibPotentielPct - -3.0) / (4.0 - -3.0)) * 15
    const score = scoreCroiss + scorePotentiel
    return {
      id: 'A',
      titre: 'Impact macroéconomique & croissance',
      description: 'Calculé en direct à partir des trajectoires simulées 2027–2035.',
      score,
      max: 35,
      criteres: [
        {
          id: 'eco-m1',
          libelle: `Croissance réelle moy. 2027–2035 (${fmtNombre(ligne.metriques.croissance, 2, true)}\u00A0%/an)`,
          score: scoreCroiss,
          max: 20,
          detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.croissance.labelReference}.`,
        },
        {
          id: 'eco-m2',
          libelle: `Gain de PIB potentiel 2035 vs tendanciel (${fmtPct(gainPibPotentielPct, 2, true)})`,
          score: scorePotentiel,
          max: 15,
          detail: 'Repère absolu de −3,0 % à +4,0 % de PIB potentiel cumulé en 2035.',
        },
      ],
    }
  }

  if (categorieId === 'emploi') {
    const scoreChom = ligne.sousScores.chomage * 0.2
    const deltaChomage = p2035.chomageBit - p2026.chomageBit
    const scoreBaisse = clamp01((1.5 - deltaChomage) / 4.0) * 15
    const score = scoreChom + scoreBaisse
    return {
      id: 'A',
      titre: 'Impact emploi & chômage BIT',
      description: 'Calculé en direct à partir des trajectoires de chômage BIT 2026–2035.',
      score,
      max: 35,
      criteres: [
        {
          id: 'emp-m1',
          libelle: `Chômage BIT moy. 2027–2035 (${fmtPct(ligne.metriques.chomage, 1)})`,
          score: scoreChom,
          max: 20,
          detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.chomage.labelReference}.`,
        },
        {
          id: 'emp-m2',
          libelle: `Évolution du chômage en 2035 vs 2026 (${fmtPts(deltaChomage, 1, true)})`,
          score: scoreBaisse,
          max: 15,
          detail: 'Repère absolu de +1,5 pt (0) à −2,5 pts (15) par rapport au socle 2026 (8,2 %).',
        },
      ],
    }
  }

  if (categorieId === 'retraite') {
    const scoreSout = ((ligne.sousScores.deficit + ligne.sousScores.dette) / 2) * 0.15
    const criteresCor = construireCriteresReferentiel('retraite', candidatId)
    const scoreCor = criteresCor.reduce((s, c) => s + c.score, 0)
    const score = scoreSout + scoreCor
    return {
      id: 'A',
      titre: 'Soutenabilité budgétaire & critères COR',
      description: 'Combine équilibre macro-budgétaire (15 pts) et couverture des 4 paramètres du COR (20 pts).',
      score,
      max: 35,
      criteres: [
        {
          id: 'ret-m1',
          libelle: `Soutenabilité macro-budgétaire (déficit moy. ${fmtPct(ligne.metriques.deficit, 1)}, dette 2035 ${fmtPct(ligne.metriques.dette, 1)})`,
          score: scoreSout,
          max: 15,
          detail: 'Moyenne des scores objectifs déficit et dette du simulateur.',
        },
        ...criteresCor,
      ],
    }
  }

  // finances_publiques
  const scoreDef = ligne.sousScores.deficit * 0.18
  const scoreDet = ligne.sousScores.dette * 0.17
  const score = scoreDef + scoreDet
  return {
    id: 'A',
    titre: 'Trajectoire déficit & dette publique',
    description: 'Calculé en direct sur les trajectoires budgétaires 2027–2035.',
    score,
    max: 35,
    criteres: [
      {
        id: 'fin-m1',
        libelle: `Déficit public moy. 2027–2035 (${fmtPct(ligne.metriques.deficit, 1)})`,
        score: scoreDef,
        max: 18,
        detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.deficit.labelReference}.`,
      },
      {
        id: 'fin-m2',
        libelle: `Dette publique en 2035 (${fmtPct(ligne.metriques.dette, 1)})`,
        score: scoreDet,
        max: 17,
        detail: `Repère absolu ${ECHELLES_OBJECTIVES_CLASSEMENT.dette.labelReference}.`,
      },
    ],
  }
}

/**
 * Calcule dynamiquement l'évaluation objective sur 100 d'un candidat dans une catégorie et un scénario donnés.
 * La note finale est la somme arithmétique exacte (arrondie à l'entier) des 4 piliers, sans aucun plafonnement artificiel.
 */
export function calculerEvaluationCategorie(
  categorieId: CategorieProgrammeId,
  candidatId: CandidatId,
  comparaison: ComparaisonComplete,
): EvaluationCategorie {
  const rubrique = CATEGORIES_PROGRAMMES_PAR_ID[categorieId]
  const donnees = PROGRAMMES_THEMATIQUES[categorieId]
  const mesures = donnees.mesuresParCandidat[candidatId]
  const ratios = calculerRatiosMesures(mesures, comparaison.scenario)

  let piliers: readonly SousNotePilier[]

  if (rubrique.estMacro) {
    const pilierA = calculerPilierAMacro(
      categorieId as 'economie' | 'emploi' | 'retraite' | 'finances_publiques',
      candidatId,
      comparaison,
    )
    const pilierB: SousNotePilier = {
      id: 'B',
      titre: 'Précision & couverture des 15 axes',
      description: `${ratios.axesDocumentes} / 15 axes documentés dans les sources publiques.`,
      score: 25 * ratios.precision,
      max: 25,
    }
    const pilierC: SousNotePilier = {
      id: 'C',
      titre: 'Rigueur du chiffrage & financement',
      description: `${ratios.axesChiffres} axes chiffrés sur les axes à incidence budgétaire.`,
      score: 20 * ratios.chiffrage,
      max: 20,
    }
    const pilierD: SousNotePilier = {
      id: 'D',
      titre: 'Faisabilité juridique & matérielle',
      description:
        comparaison.scenario === 'median'
          ? 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario médian.'
          : 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario 100 %.',
      score: 20 * ratios.faisabilite,
      max: 20,
    }
    piliers = [pilierA, pilierB, pilierC, pilierD]
  } else {
    const criteresRef = construireCriteresReferentiel(categorieId, candidatId)
    const scoreRef = criteresRef.reduce((s, c) => s + c.score, 0)

    const pilierA: SousNotePilier = {
      id: 'A',
      titre: 'Précision & couverture des 15 axes',
      description: `${ratios.axesDocumentes} / 15 axes documentés dans les sources publiques.`,
      score: 25 * ratios.precision,
      max: 25,
    }
    const pilierB: SousNotePilier = {
      id: 'B',
      titre: 'Chiffrage budgétaire & moyens',
      description: `${ratios.axesChiffres} axes chiffrés sur les axes à incidence budgétaire.`,
      score: 25 * ratios.chiffrage,
      max: 25,
    }
    const pilierC: SousNotePilier = {
      id: 'C',
      titre: 'Adéquation aux référentiels institutionnels',
      description: '6 critères objectifs non partisans (5 pts chacun) vérifiés sur les organismes publics.',
      score: scoreRef,
      max: 30,
      criteres: criteresRef,
    }
    const pilierD: SousNotePilier = {
      id: 'D',
      titre: 'Faisabilité juridique, UE & opérationnelle',
      description:
        comparaison.scenario === 'median'
          ? 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario médian.'
          : 'Vecteur juridique (60 %) et capacités RH/industrielles (40 %) en scénario 100 %.',
      score: 20 * ratios.faisabilite,
      max: 20,
    }
    piliers = [pilierA, pilierB, pilierC, pilierD]
  }

  const sommeExacte = piliers.reduce((acc, p) => acc + p.score, 0)
  const noteFinale = Math.round(sommeExacte)

  return {
    candidatId,
    categorieId,
    scenario: comparaison.scenario,
    sommeExacte,
    noteFinale,
    piliers,
    ratios,
  }
}

export function calculerComparatifCategorie(
  categorieId: CategorieProgrammeId,
  candidatsIds: readonly CandidatId[],
  comparaison: ComparaisonComplete,
): readonly EvaluationCategorie[] {
  return candidatsIds.map((id) => calculerEvaluationCategorie(categorieId, id, comparaison))
}
