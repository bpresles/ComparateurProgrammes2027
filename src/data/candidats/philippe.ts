import type { ProgrammeCandidat } from '../../model/types'

/**
 * Programme Édouard Philippe (Horizons). Montants en Md€ constants 2026 (flux annuels à plein régime 2032).
 * Note de bouclage documentaire : le plan affiché « près de 150 Md€ d'économies » pour ramener le déficit sous 2,5 %
 * en 2032 est ventilé par Horizons en 50 % dépenses sociales / 25 % État-collectivités / 25 % croissance, séparément
 * du « deal fiscal » neutre (−50 Md€ aides / −50 Md€ impôts de production). Les seules économies concrètement
 * documentées hors deal fiscal totalisent −45 Md€/an en 2032 (−20 retraites, −10 chômage/maladie, −15 État/250 000
 * postes, soit ~140 Md€ cumulés sur 2027–2031), ce qui laisse ~65 Md€/an d'économies supplémentaires non ventilées à
 * fin novembre 2026 : par fidélité documentaire, seules les mesures chiffrées sont codées (déficit 2032 à 5,4 % en
 * Programme à 100 % et 6,1 % en Médian).
 */
export const PROGRAMME_PHILIPPE: ProgrammeCandidat = {
  id: 'philippe',
  nom: 'Édouard Philippe',
  nomCourt: 'É. Philippe',
  nomFamille: 'Philippe',
  parti: 'Horizons',
  couleurVar: 'var(--color-cand-philippe)',
  couleurClair: '#a16207',
  couleurSombre: '#facc15',
  resumePoints: [
    '« Deal fiscal » avec les entreprises : −50 Md€ d’impôts de production en échange de la suppression de −50 Md€ d’aides publiques.',
    'Report progressif de la retraite à 65 ans (45 annuités), création d’une part de capitalisation (500 € au 1er emploi) et contribution des retraités aisés.',
    'Non-remplacement d’1 fonctionnaire sur 3 (−250 000 postes de bureau d’ici 2032) et renforcement du régalien (+3 Md€).',
    'Chômage plafonné à 12 mois, liberté du temps de travail au-delà des 35 h et exonération des heures supplémentaires.',
    'Allocation familiale unique de 350 € dès le 1er enfant et règle d’or constitutionnelle.',
  ],
  refsPrincipales: ['PHIL_PROG', 'PHIL_LCP_SENAT', 'COR_RAPPORT', 'FIPECO', 'CAE'],
  mesures: [
    {
      id: 'phil-aides-ent',
      libelle: 'Suppression d’aides publiques aux entreprises (volet dépenses du « deal fiscal »)',
      categorie: 'aides_entreprises',
      montantAnneePleine: -50.0,
      profil: [0.25, 0.55, 0.75, 0.90, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['PHIL_PROG', 'PHIL_LCP_SENAT'],
    },
    {
      id: 'phil-retraites',
      libelle: 'Retraite à 65 ans (45 annuités) et contribution ciblée des retraités aisés',
      categorie: 'retraites_pensions',
      montantAnneePleine: -20.0,
      profil: [0.15, 0.35, 0.55, 0.75, 0.90, 1, 1, 1, 1],
      statut: 'evaluation-externe',
      refs: ['PHIL_LCP_SENAT', 'COR_RAPPORT', 'IPP_RETRAITES_2026'],
    },
    {
      id: 'phil-fonc',
      libelle: 'Non-remplacement d’1 fonctionnaire sur 3 (−250 000 postes) et simplification',
      categorie: 'conso_publique_baisse',
      montantAnneePleine: -15.0,
      profil: [0.20, 0.45, 0.65, 0.85, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['PHIL_PROG', 'PHIL_LCP_SENAT'],
    },
    {
      id: 'phil-chomage',
      libelle: 'Assurance chômage limitée à 12 mois et maîtrise des arrêts maladie',
      categorie: 'transferts_menages',
      montantAnneePleine: -10.0,
      profil: [0.30, 0.70, 0.90, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['PHIL_PROG', 'UNEDIC', 'UNEDIC_DEGRESSIVITE_2025'],
      ciblageDistribution: { composante: 'allocations_chomage' },
    },
    {
      id: 'phil-alloc-fam',
      libelle: 'Allocation familiale unique (350 € dès le 1er enfant) et prime PER 1er emploi',
      categorie: 'transferts_menages',
      montantAnneePleine: 6.0,
      profil: [0.25, 0.75, 1, 1, 1, 1, 1, 1, 1],
      statut: 'evaluation-externe',
      refs: ['PHIL_PROG', 'FIPECO'],
      ciblageDistribution: { composante: 'prestations_familiales_prime_activite' },
    },
    {
      id: 'phil-regalien',
      libelle: 'Renforcement des moyens régaliens et de défense',
      categorie: 'conso_publique_hausse',
      montantAnneePleine: 3.0,
      profil: [0.40, 0.80, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['PHIL_PROG'],
    },
    {
      id: 'phil-impots-prod',
      libelle: 'Baisse massive des impôts de production (volet fiscal du « deal fiscal »)',
      categorie: 'impots_production_is',
      montantAnneePleine: -50.0,
      profil: [0.25, 0.55, 0.75, 0.90, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['PHIL_PROG', 'PHIL_LCP_SENAT', 'CAE'],
    },
    {
      id: 'phil-heures-sup',
      libelle: 'Exonération d’impôt et de cotisations sur les heures supplémentaires',
      categorie: 'impots_menages_travail',
      montantAnneePleine: -5.0,
      profil: [0.30, 0.75, 1, 1, 1, 1, 1, 1, 1],
      statut: 'officiel-programme',
      refs: ['PHIL_PROG', 'CAHUC_CARCILLO_2014', 'PFL_2026'],
      ciblageDistribution: { composante: 'salaires' },
      note: 'Les évaluations empiriques de la défiscalisation des heures supplémentaires (Cahuc & Carcillo 2014) ne mettent pas en évidence d’effet significatif sur le volume total d’heures travaillées ; l’effet offre retenu ci-dessous correspond uniquement à la flexibilité des accords d’entreprise sur le temps de travail.',
    },
  ],
  leviers: {
    retraitesDeltaAge: {
      deltaAnsCible: 1.2,
      profil: [0.20, 0.45, 0.70, 0.90, 1, 1, 1, 1, 1],
    },
    chomageNairuCible: {
      deltaPts: -0.45,
    },
    offreHeuresPct: {
      pctCible: 0.5,
    },
    emploisPublicsDelta: {
      postesMillions: -0.25,
      profil: [0.17, 0.35, 0.55, 0.75, 0.90, 1, 1, 1, 1],
    },
    regleOrOuCredibilite: true,
  },
}
