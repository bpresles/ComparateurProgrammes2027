import { SOCLE_2026 } from '../data/baseline'
import { calculerTrajectoireBase, simulerProgramme, type EntreeSimulationProgramme } from './moteur'
import type { OptionsMoteur, PointAnnuel, ResultatSimulation } from './types'

const PROFIL_CONSTANT = [1, 1, 1, 1, 1, 1, 1, 1, 1] as const
const PIB_REF = SOCLE_2026.pibNominalMd

export interface ResultatPrecedent {
  simule: ResultatSimulation
  baseline: readonly PointAnnuel[]
}

function rejouerChoc(
  programme: EntreeSimulationProgramme,
  scenario: 'median' | '100',
  options?: OptionsMoteur,
): ResultatPrecedent {
  return {
    simule: simulerProgramme(programme, scenario, options),
    baseline: calculerTrajectoireBase(options),
  }
}

/** H1 : Relance Mauroy (France, 1981–1983). */
export function rejouerH1Mauroy(): ResultatPrecedent {
  return rejouerChoc(
    {
      id: 'h1-mauroy',
      nom: 'H1 Mauroy',
      mesures: [
        {
          id: 'h1-transf',
          libelle: 'Transferts sociaux',
          categorie: 'transferts_menages',
          montantAnneePleine: 0.011 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h1-conso',
          libelle: 'Dépenses publiques et emplois',
          categorie: 'conso_publique_hausse',
          montantAnneePleine: 0.008 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        smicChocReelPct: { pctCible: 10, profil: PROFIL_CONSTANT },
        retraitesDeltaAge: { deltaAnsCible: -2.0, profil: PROFIL_CONSTANT },
        emploisPublicsDelta: { postesMillions: 0.1, profil: [0.5, 1, 1, 1, 1, 1, 1, 1, 1] },
      },
    },
    '100',
  )
}

/** H2 : Consolidation Suède (1993–1998). */
export function rejouerH2Suede(): ResultatPrecedent {
  const profil3Ans = [0.33, 0.67, 1, 1, 1, 1, 1, 1, 1]
  return rejouerChoc(
    {
      id: 'h2-suede',
      nom: 'H2 Suède',
      mesures: [
        {
          id: 'h2-conso',
          libelle: 'Réduction dépenses publiques',
          categorie: 'conso_publique_baisse',
          montantAnneePleine: -0.025 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h2-transf',
          libelle: 'Réduction transferts',
          categorie: 'transferts_menages',
          montantAnneePleine: -0.02 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h2-ret',
          libelle: 'Réforme retraites',
          categorie: 'retraites_pensions',
          montantAnneePleine: -0.015 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h2-prod',
          libelle: 'Allègement impôts de production',
          categorie: 'impots_production_is',
          montantAnneePleine: -0.01 * PIB_REF,
          profil: [0, 0.5, 1, 1, 1, 1, 1, 1, 1],
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        offreHeuresPct: { pctCible: 1.5 },
        chomageNairuCible: { deltaPts: -0.6 },
        regleOrOuCredibilite: true,
      },
    },
    '100',
  )
}

/** H3 : Plan Paul Martin (Canada, 1995–1998). */
export function rejouerH3Canada(): ResultatPrecedent {
  const profil3Ans = [0.35, 0.7, 1, 1, 1, 1, 1, 1, 1]
  return rejouerChoc(
    {
      id: 'h3-canada',
      nom: 'H3 Canada',
      mesures: [
        {
          id: 'h3-aides',
          libelle: 'Coupes subventions entreprises',
          categorie: 'aides_entreprises',
          montantAnneePleine: -0.016 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h3-conso',
          libelle: 'Réduction fonctionnement fédéral',
          categorie: 'conso_publique_baisse',
          montantAnneePleine: -0.014 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h3-transf',
          libelle: 'Rationalisation transferts',
          categorie: 'transferts_menages',
          montantAnneePleine: -0.01 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h3-rec',
          libelle: 'Ajustement recettes (~15 %)',
          categorie: 'impots_menages_travail',
          montantAnneePleine: 0.007 * PIB_REF,
          profil: profil3Ans,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        regleOrOuCredibilite: true,
      },
    },
    '100',
  )
}

/** H4 : Agenda 2010 / lois Hartz (Allemagne, 2003–2008). */
export function rejouerH4Hartz(): ResultatPrecedent {
  return rejouerChoc(
    {
      id: 'h4-hartz',
      nom: 'H4 Hartz',
      mesures: [
        {
          id: 'h4-transf',
          libelle: 'Durcissement allocations chômage',
          categorie: 'transferts_menages',
          montantAnneePleine: -0.006 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h4-cotis',
          libelle: 'Modération coût du travail',
          categorie: 'cotisations_cout_travail',
          montantAnneePleine: -0.006 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        chomageNairuCible: { deltaPts: -0.8 },
        offreHeuresPct: { pctCible: 0.5 },
      },
    },
    '100',
  )
}

/** H5 : Austérité en zone euro (bas de cycle vs haut de cycle) et seuil critique de Giraud. */
export function rejouerH5AusteriteCycle(): {
  basDeCycle: ResultatPrecedent
  hautDeCycle: ResultatPrecedent
} {
  const choc: EntreeSimulationProgramme = {
    id: 'h5-austerite',
    nom: 'H5 Austérité',
    mesures: [
      {
        id: 'h5-inv',
        libelle: 'Coupe investissement public',
        categorie: 'inv_public',
        montantAnneePleine: -0.015 * PIB_REF,
        profil: PROFIL_CONSTANT,
        statut: 'hypothese-modelisation',
        refs: [],
      },
    ],
    leviers: {},
  }
  const ogBas = [-2.5, -2.5, -2.0, -1.5, -1.0, -0.5, 0, 0, 0, 0]
  const ogHaut = [2.0, 2.0, 1.5, 1.0, 0.5, 0, 0, 0, 0, 0]

  return {
    basDeCycle: rejouerChoc(choc, '100', { ogBaseOverride: ogBas }),
    hautDeCycle: rejouerChoc(choc, '100', { ogBaseOverride: ogHaut }),
  }
}

/** H6 : Réformes de la fiscalité du capital en France (2017–2023). */
export function rejouerH6FiscaliteCapitalFrance(): ResultatPrecedent {
  return rejouerChoc(
    {
      id: 'h6-france-capital',
      nom: 'H6 Fiscalité capital',
      mesures: [
        {
          id: 'h6-pfu-ifi',
          libelle: 'Baisse fiscalité du capital (-0,3 % PIB)',
          categorie: 'impots_capital_patrimoine',
          montantAnneePleine: -0.003 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {},
    },
    '100',
  )
}

/** H7 : Mini-budget Liz Truss (Royaume-Uni, 2022). */
export function rejouerH7LizTruss(): ResultatPrecedent {
  return rejouerChoc(
    {
      id: 'h7-truss',
      nom: 'H7 Liz Truss',
      mesures: [
        {
          id: 'h7-ir',
          libelle: 'Baisse impôts ménages non financée',
          categorie: 'impots_menages_travail',
          montantAnneePleine: -0.015 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h7-is',
          libelle: 'Baisse IS non financée',
          categorie: 'impots_production_is',
          montantAnneePleine: -0.01 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        risqueConfrontationTraites: true,
      },
    },
    'median',
  )
}

/** H8 : Investissement vert et fonds européens (Espagne / NGEU, 2019–2025). */
export function rejouerH8EspagneNgeu(): ResultatPrecedent {
  return rejouerChoc(
    {
      id: 'h8-ngeu',
      nom: 'H8 NGEU Espagne',
      mesures: [
        {
          id: 'h8-inv-nat',
          libelle: 'Investissement public vert national',
          categorie: 'inv_public',
          montantAnneePleine: 0.005 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        investissementHorsApu: {
          montantAnneePleine: 0.005 * PIB_REF,
          profil: PROFIL_CONSTANT,
          description: 'Fonds européens NGEU',
          refs: [],
        },
        smicChocReelPct: { pctCible: 5, profil: PROFIL_CONSTANT },
      },
    },
    '100',
  )
}

/** H9 : Hausse SMIC Espagne 2019 & distinction Bozio-Wasmer (<= 1,6 SMIC vs 1,6–3,5 SMIC). */
export function rejouerH9SmicEtExonerations(): {
  smic15: ResultatPrecedent
  exoBasSalaires: ResultatPrecedent
  exoHautesTranches: ResultatPrecedent
} {
  return {
    smic15: rejouerChoc(
      {
        id: 'h9-smic',
        nom: 'H9 SMIC +15 %',
        mesures: [
          {
            id: 'h9-demande',
            libelle: 'Demande populaire induite',
            categorie: 'transferts_menages',
            montantAnneePleine: 0.002 * PIB_REF,
            profil: PROFIL_CONSTANT,
            statut: 'hypothese-modelisation',
            refs: [],
          },
        ],
        leviers: {
          smicChocReelPct: { pctCible: 15, profil: [0.6, 1, 1, 1, 1, 1, 1, 1, 1] },
        },
      },
      '100',
    ),
    exoBasSalaires: rejouerChoc(
      {
        id: 'h9-exo-bas',
        nom: 'H9 Exonérations <= 1,6 SMIC',
        mesures: [
          {
            id: 'h9-cotis-bas',
            libelle: 'Hausse cotisations bas salaires (+1 % PIB)',
            categorie: 'cotisations_cout_travail',
            sousType: 'standard',
            montantAnneePleine: 0.01 * PIB_REF,
            profil: PROFIL_CONSTANT,
            statut: 'hypothese-modelisation',
            refs: [],
          },
        ],
        leviers: {},
      },
      '100',
    ),
    exoHautesTranches: rejouerChoc(
      {
        id: 'h9-exo-haut',
        nom: 'H9 Exonérations 1,6–3,5 SMIC',
        mesures: [
          {
            id: 'h9-cotis-haut',
            libelle: 'Hausse cotisations 1,6–3,5 SMIC (+1 % PIB)',
            categorie: 'cotisations_cout_travail',
            sousType: 'exonerations_hautes',
            montantAnneePleine: 0.01 * PIB_REF,
            profil: PROFIL_CONSTANT,
            statut: 'hypothese-modelisation',
            refs: [],
          },
        ],
        leviers: {},
      },
      '100',
    ),
  }
}

/** H10 : Impôt sur la fortune Norvège (2022–2024) et mobilité fiscale en scénario médian. */
export function rejouerH10Norvege(): ResultatPrecedent & { montantAnnonceConstMd: number } {
  const montantAnnonceConstMd = 0.005 * PIB_REF
  const res = rejouerChoc(
    {
      id: 'h10-norvege',
      nom: 'H10 Norvège',
      mesures: [
        {
          id: 'h10-fortune',
          libelle: 'Impôt ciblé très hauts patrimoines (+0,5 % PIB)',
          categorie: 'impots_capital_patrimoine',
          montantAnneePleine: montantAnnonceConstMd,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {},
    },
    'median',
  )
  return { ...res, montantAnnonceConstMd }
}

/** H11 : Théorème de Haavelmo (1945) et mécanisme ibérique de régulation des prix (2022–2023). */
export function rejouerH11HaavelmoEtIberique(): ResultatPrecedent {
  return rejouerChoc(
    {
      id: 'h11-haavelmo',
      nom: 'H11 Haavelmo & Ibérique',
      mesures: [
        {
          id: 'h11-inv',
          libelle: 'Investissement public (+1 % PIB)',
          categorie: 'inv_public',
          montantAnneePleine: 0.01 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
        {
          id: 'h11-cap',
          libelle: 'Financement hauts patrimoines (+1 % PIB)',
          categorie: 'impots_capital_patrimoine',
          montantAnneePleine: 0.01 * PIB_REF,
          profil: PROFIL_CONSTANT,
          statut: 'hypothese-modelisation',
          refs: [],
        },
      ],
      leviers: {
        regulationPrixEnergie: {
          profilImpactInflationPts: [-0.4, -0.4, -0.15, 0, 0, 0, 0, 0, 0],
        },
      },
    },
    '100',
  )
}
