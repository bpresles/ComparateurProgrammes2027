import type { CandidateProgram } from '../../../../../domain/shared/types'
import { DISPUTES } from '../disputes'

/**
 * Programme Édouard Philippe (Horizons). Montants en Md€ constants 2026 (flux annuels à plein régime 2032).
 * Note de bouclage documentaire (site vérifié au 22/12/2026, livret « volume 1 » du 16/11/2026) : près de
 * 150 Md€ d’économies annoncés pour ramener le déficit sous 2,5 % à la fin du quinquennat, répartis en moitié
 * dépenses sociales (~75), un quart État et collectivités (~37,5) et un quart croissance (~37,5), hors « deal » neutre
 * aides / impôts de production (livret p. 16 et 25). Seuls sont codés −20 en 2032 (retraites, 30 à terme), −10
 * (chômage et maladie) et −15 (État), soit −45 Md€/an en 2032 : environ 67 Md€ d’économies annoncées (45 sociaux,
 * 22 État et collectivités) restent non ventilés et ne sont pas codés. Le livret ne ventile pas les 150 Md€ et ne
 * reprend ni les 30 Md€ (retraites) ni les 3 Md€ (impôt sur le revenu des jeunes parents), seuls montants chiffrés
 * poste par poste par la campagne hors du livret ; il ne chiffre pas non plus les postes supprimés, le service
 * national ou le régalien.
 */
export const PHILIPPE_PROGRAM: CandidateProgram = {
  id: 'philippe',
  name: 'Édouard Philippe',
  shortName: 'É. Philippe',
  lastName: 'Philippe',
  party: 'Horizons',
  colorVar: 'var(--color-cand-philippe)',
  lightColor: '#a16207',
  darkColor: '#facc15',
  summaryPoints: [
    '« Deal fiscal » avec les entreprises : −50 Md€ d’impôts de production en échange de la suppression de −50 Md€ d’aides publiques.',
    'Retraite portée à 65 ans (45 annuités) en moins de dix ans et capitalisation collective généralisée, avec 500 € au premier emploi.',
    'Non-remplacement d’1 fonctionnaire sur 3 (−250 000 postes de bureau d’ici 2032) et renforcement du régalien (+3 Md€).',
    'Chômage plafonné à 12 mois, liberté du temps de travail au-delà des 35 h et exonération des heures supplémentaires.',
    'Impôt sur le revenu supprimé trois ans après une naissance pour les classes moyennes, allocation familiale jusqu’à 350 € à coût constant et règle d’or constitutionnelle.',
  ],
  primaryRefs: ['PHIL_PROG', 'PHIL_LIVRET_V1', 'PHIL_COMPTES', 'PHIL_ENTREPRISES', 'PHIL_RETRAITES', 'COR_RAPPORT', 'FIPECO', 'CAE'],
  measures: [
    {
      id: 'phil-aides-ent',
      label: 'Suppression d’aides publiques aux entreprises (volet dépenses du « deal fiscal »)',
      category: 'aides_entreprises',
      fullYearAmount: -50.0,
      profile: [0.25, 0.55, 0.75, 0.90, 1, 1, 1, 1, 1],
      status: 'officiel-programme',
      refs: ['PHIL_LIVRET_V1', 'PHIL_ENTREPRISES', 'PHIL_COMPTES'],
      dispute: DISPUTES['phil-aides-ent'],
    },
    {
      id: 'phil-retraites',
      label: 'Retraite à 65 ans (45 annuités)',
      category: 'retraites_pensions',
      fullYearAmount: -30.0,
      profile: [0.10, 0.23, 0.37, 0.50, 0.60, 0.67, 0.78, 0.89, 1],
      status: 'officiel-programme',
      refs: ['PHIL_LIVRET_V1', 'PHIL_RETRAITES', 'PHIL_ACTU_AFER', 'COR_RAPPORT', 'IPP_RETRAITES_2026'],
      note: '30 Md€ par an « à terme » (29/09/2026), sans date ni périmètre détaillé ; le livret (p. 17) décrit la réforme sans reprendre ce montant.La montée en charge (20 Md€ en 2032, 30 Md€ en 2035) est une hypothèse ; les recettes induites par l’activité relèvent du levier d’âge.',
    },
    {
      id: 'phil-fonc',
      label: 'Non-remplacement d’1 fonctionnaire sur 3 (−250 000 postes) et simplification',
      category: 'conso_publique_baisse',
      fullYearAmount: -15.0,
      profile: [0.20, 0.45, 0.65, 0.85, 1, 1, 1, 1, 1],
      status: 'hypothese-modelisation',
      refs: ['PHIL_LIVRET_V1', 'PHIL_COMPTES', 'PHIL_ACTU_FRANCEINFO'],
      note: '250 000 postes annoncés ; l’économie de 15 Md€ n’est pas chiffrée officiellement (estimation du comparateur).',
      dispute: DISPUTES['phil-fonc'],
    },
    {
      id: 'phil-chomage',
      label: 'Assurance chômage limitée à 12 mois et maîtrise des arrêts maladie',
      category: 'transferts_menages',
      fullYearAmount: -10.0,
      profile: [0.30, 0.70, 0.90, 1, 1, 1, 1, 1, 1],
      status: 'hypothese-modelisation',
      refs: ['PHIL_LIVRET_V1', 'PHIL_TRAVAIL', 'UNEDIC', 'UNEDIC_DEGRESSIVITE_2025'],
      distributionTargeting: { component: 'allocations_chomage' },
      note: 'Aucun rendement officiel pour les 12 mois (< 50 ans) et les 3 jours de carence (estimation du comparateur). L’objectif de −30 % d’allocataires du RSA n’est pas chiffré ni ajouté.',
      dispute: DISPUTES['phil-chomage'],
    },
    {
      id: 'phil-ir-parents',
      label: 'Impôt sur le revenu supprimé ou réduit 3 ans pour les jeunes parents',
      category: 'impots_menages_travail',
      fullYearAmount: -3.0,
      profile: [0.35, 0.70, 1, 1, 1, 1, 1, 1, 1],
      status: 'officiel-programme',
      refs: ['PHIL_LIVRET_V1', 'PHIL_ACTU_HEURE_VERITE', 'PHIL_FAMILLE'],
      distributionTargeting: { component: 'prelevements_menages', minPercentile: 0.3 },
      note: 'Coût officiel de 3 Md€ par an. L’allocation familiale de 350 € est annoncée à coût constant (aucun montant net) ; le versement de 500 € au premier emploi n’est pas chiffré.',
    },
    {
      id: 'phil-regalien',
      label: 'Renforcement des moyens régaliens et de défense',
      category: 'conso_publique_hausse',
      fullYearAmount: 3.0,
      profile: [0.40, 0.80, 1, 1, 1, 1, 1, 1, 1],
      status: 'hypothese-modelisation',
      refs: ['PHIL_LIVRET_V1', 'PHIL_DEFENSE', 'PHIL_JUSTICE'],
      note: 'Aucun montant régalien publié au 22/12/2026, livret compris ; les 3 Md€ sont une estimation conservatoire pour la massification des armées et les 30 000 places de prison.',
    },
    {
      id: 'phil-impots-prod',
      label: 'Baisse massive des impôts de production (volet fiscal du « deal fiscal »)',
      category: 'impots_production_is',
      fullYearAmount: -50.0,
      profile: [0.25, 0.55, 0.75, 0.90, 1, 1, 1, 1, 1],
      status: 'officiel-programme',
      refs: ['PHIL_LIVRET_V1', 'PHIL_ENTREPRISES', 'PHIL_COMPTES', 'CAE'],
    },
    {
      id: 'phil-heures-sup',
      label: 'Exonération d’impôt et de cotisations sur les heures supplémentaires',
      category: 'impots_menages_travail',
      fullYearAmount: -5.0,
      profile: [0.30, 0.75, 1, 1, 1, 1, 1, 1, 1],
      status: 'hypothese-modelisation',
      refs: ['PHIL_LIVRET_V1', 'PHIL_TRAVAIL', 'CAHUC_CARCILLO_2014', 'PFL_2026'],
      distributionTargeting: { component: 'salaires' },
      note: 'Coût non publié par la campagne (estimation du comparateur, exonération patronale au-delà de 37 h incluse). Les évaluations empiriques de la défiscalisation des heures supplémentaires (Cahuc & Carcillo 2014) ne mettent pas en évidence d’effet significatif sur le volume total d’heures travaillées ; l’effet offre retenu ci-dessous correspond uniquement à la flexibilité des accords d’entreprise sur le temps de travail.',
    },
    {
      id: 'phil-service',
      label: 'Service national obligatoire, civil ou militaire (600 000 jeunes par an)',
      category: 'conso_publique_hausse',
      fullYearAmount: 2.6,
      profile: [0, 0.35, 0.7, 1, 1, 1, 1, 1, 1],
      status: 'evaluation-externe',
      refs: ['PHIL_LIVRET_V1', 'PHIL_DEFENSE', 'COUR_COMPTES_SNU_2024', 'SENAT_SNU_2023'],
      note: 'Ajout de l’audit du 23/12/2026 : 3,5 Md€ (Cour des comptes, 09/2024, pour environ 800 000 jeunes) × 600 000 / 800 000 = 2,6 Md€, plancher. Durée et indemnité non publiées ; montée en charge hypothétique 2028–2030.',
    },
    {
      id: 'phil-enseignants',
      label: 'Hausse de 20 % du salaire moyen des enseignants — estimation en coût employeur',
      category: 'conso_publique_hausse',
      fullYearAmount: 12.2,
      profile: [0.2, 0.4, 0.6, 0.8, 1, 1, 1, 1, 1],
      status: 'evaluation-externe',
      refs: ['PHIL_LIVRET_V1', 'PHIL_ECOLE', 'COUR_COMPTES_RH_EDUCATION_2024'],
      note: '20 % × 61 Md€ de salaires enseignants avec remplaçants (Cour des comptes, LFI 2024, charges incluses) = 12,2 Md€. Le financement par la baisse du nombre d’élèves n’a aucun montant publié : rien n’est déduit. Montée linéaire sur cinq ans hypothétique.',
    },
  ],
  levers: {
    pensionsAgeDelta: {
      targetYearsDelta: 1.2,
      profile: [0.20, 0.45, 0.70, 0.90, 1, 1, 1, 1, 1],
    },
    targetNairuUnemployment: {
      deltaPts: -0.45,
    },
    hoursSupplyPct: {
      targetPct: 0.5,
    },
    migrationActivePopulationM: {
      targetActiveMillions: -0.38,
      profile: [1 / 9, 2 / 9, 3 / 9, 4 / 9, 5 / 9, 6 / 9, 7 / 9, 8 / 9, 1],
      legalTier: 'A',
      description:
        'Contraction cumulée de la population active liée à l’objectif officiel de division par deux de l’immigration légale (~−42 000 actifs/an vs tendance INSEE/COR ; ordre de grandeur aligné sur une restriction comparable, hypothèse de modélisation)',
      refs: ['PHIL_LIVRET_V1', 'PHIL_IMMIGRATION', 'INSEE_COR_DEMO_2026', 'DALBIS_BOUBTANE_2018'],
    },
    publicJobsDelta: {
      positionsMillions: -0.25,
      profile: [0.17, 0.35, 0.55, 0.75, 0.90, 1, 1, 1, 1],
    },
    goldenRuleOrCredibility: true,
  },
}
