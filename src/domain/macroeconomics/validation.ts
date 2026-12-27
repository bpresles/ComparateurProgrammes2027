/** Rejeu pur des 11 précédents historiques et propriétés empiriques (H1–H11). */
import type { MacroContext } from '../shared/dataContracts'
import type { EngineOptions, AnnualPoint, SimulationResult } from '../shared/types'
import { createMacroEngine, type ProgramSimulationInput, type MacroEngine } from './engine'

export interface PrecedentResult {
  simulated: SimulationResult
  baseline: readonly AnnualPoint[]
}

export function createValidationModule(ctx: MacroContext, moteurOverride?: MacroEngine) {
  const BASELINE_2026 = ctx.baseline2026
  const moteur = moteurOverride ?? createMacroEngine(ctx)
  const { computeBaselineTrajectory: computeBaselineTrajectory, simulateProgram: simulateProgram } = moteur

  const PROFIL_CONSTANT = [1, 1, 1, 1, 1, 1, 1, 1, 1] as const
  const PIB_REF = BASELINE_2026.nominalGdpBn

  function replayShock(
    programme: ProgramSimulationInput,
    scenario: 'median' | 'rupture' | '100',
    options?: EngineOptions,
  ): PrecedentResult {
    return {
      simulated: simulateProgram(programme, scenario, options),
      baseline: computeBaselineTrajectory(options),
    }
  }

  /** H1 : Relance Mauroy (France, 1981–1983). */
  function replayH1Mauroy(): PrecedentResult {
    return replayShock(
      {
        id: 'h1-mauroy',
        name: 'H1 Mauroy',
        measures: [
          {
            id: 'h1-transf',
            label: 'Transferts sociaux',
            category: 'transferts_menages',
            fullYearAmount: 0.011 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h1-conso',
            label: 'Dépenses publiques et emplois',
            category: 'conso_publique_hausse',
            fullYearAmount: 0.008 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {
          minWageRealShockPct: { targetPct: 10, profile: PROFIL_CONSTANT },
          pensionsAgeDelta: { targetYearsDelta: -2.0, profile: PROFIL_CONSTANT },
          publicJobsDelta: { positionsMillions: 0.1, profile: [0.5, 1, 1, 1, 1, 1, 1, 1, 1] },
        },
      },
      '100',
    )
  }

  /** H2 : Consolidation Suède (1993–1998). */
  function replayH2Sweden(): PrecedentResult {
    const profil3Ans = [0.33, 0.67, 1, 1, 1, 1, 1, 1, 1]
    return replayShock(
      {
        id: 'h2-suede',
        name: 'H2 Suède',
        measures: [
          {
            id: 'h2-conso',
            label: 'Réduction dépenses publiques',
            category: 'conso_publique_baisse',
            fullYearAmount: -0.025 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h2-transf',
            label: 'Réduction transferts',
            category: 'transferts_menages',
            fullYearAmount: -0.02 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h2-ret',
            label: 'Réforme retraites',
            category: 'retraites_pensions',
            fullYearAmount: -0.015 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h2-prod',
            label: 'Allègement impôts de production',
            category: 'impots_production_is',
            fullYearAmount: -0.01 * PIB_REF,
            profile: [0, 0.5, 1, 1, 1, 1, 1, 1, 1],
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {
          hoursSupplyPct: { targetPct: 1.5 },
          targetNairuUnemployment: { deltaPts: -0.6 },
          goldenRuleOrCredibility: true,
        },
      },
      '100',
    )
  }

  /** H3 : Plan Paul Martin (Canada, 1995–1998). */
  function replayH3Canada(): PrecedentResult {
    const profil3Ans = [0.35, 0.7, 1, 1, 1, 1, 1, 1, 1]
    return replayShock(
      {
        id: 'h3-canada',
        name: 'H3 Canada',
        measures: [
          {
            id: 'h3-aides',
            label: 'Coupes subventions entreprises',
            category: 'aides_entreprises',
            fullYearAmount: -0.016 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h3-conso',
            label: 'Réduction fonctionnement fédéral',
            category: 'conso_publique_baisse',
            fullYearAmount: -0.014 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h3-transf',
            label: 'Rationalisation transferts',
            category: 'transferts_menages',
            fullYearAmount: -0.01 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h3-rec',
            label: 'Ajustement recettes (~15 %)',
            category: 'impots_menages_travail',
            fullYearAmount: 0.007 * PIB_REF,
            profile: profil3Ans,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {
          goldenRuleOrCredibility: true,
        },
      },
      '100',
    )
  }

  /** H4 : Agenda 2010 / lois Hartz (Allemagne, 2003–2008). */
  function replayH4Hartz(): PrecedentResult {
    return replayShock(
      {
        id: 'h4-hartz',
        name: 'H4 Hartz',
        measures: [
          {
            id: 'h4-transf',
            label: 'Durcissement allocations chômage',
            category: 'transferts_menages',
            fullYearAmount: -0.006 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h4-cotis',
            label: 'Modération coût du travail',
            category: 'cotisations_cout_travail',
            fullYearAmount: -0.006 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {
          targetNairuUnemployment: { deltaPts: -0.8 },
          hoursSupplyPct: { targetPct: 0.5 },
        },
      },
      '100',
    )
  }

  /** H5 : Austérité en zone euro (bas de cycle vs haut de cycle) et seuil critique Eyraud & Weber (2013). */
  function replayH5CyclicalAusterity(): {
    downturn: PrecedentResult
    expansion: PrecedentResult
  } {
    const choc: ProgramSimulationInput = {
      id: 'h5-austerite',
      name: 'H5 Austérité',
      measures: [
        {
          id: 'h5-inv',
          label: 'Coupe investissement public',
          category: 'inv_public',
          fullYearAmount: -0.015 * PIB_REF,
          profile: PROFIL_CONSTANT,
          status: 'hypothese-modelisation',
          refs: [],
        },
      ],
      levers: {},
    }
    const ogBas = [-2.5, -2.5, -2.0, -1.5, -1.0, -0.5, 0, 0, 0, 0]
    const ogHaut = [2.0, 2.0, 1.5, 1.0, 0.5, 0, 0, 0, 0, 0]

    return {
      downturn: replayShock(choc, '100', { ogBaseOverride: ogBas }),
      expansion: replayShock(choc, '100', { ogBaseOverride: ogHaut }),
    }
  }

  /** H6 : Réformes de la fiscalité du capital en France (2017–2023). */
  function replayH6FranceCapitalTax(): PrecedentResult {
    return replayShock(
      {
        id: 'h6-france-capital',
        name: 'H6 Fiscalité capital',
        measures: [
          {
            id: 'h6-pfu-ifi',
            label: 'Baisse fiscalité du capital (-0,3 % PIB)',
            category: 'impots_capital_patrimoine',
            fullYearAmount: -0.003 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      '100',
    )
  }

  /** H7 : Mini-budget Liz Truss (Royaume-Uni, 2022). */
  function replayH7LizTruss(): PrecedentResult {
    return replayShock(
      {
        id: 'h7-truss',
        name: 'H7 Liz Truss',
        measures: [
          {
            id: 'h7-ir',
            label: 'Baisse impôts ménages non financée',
            category: 'impots_menages_travail',
            fullYearAmount: -0.015 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h7-is',
            label: 'Baisse IS non financée',
            category: 'impots_production_is',
            fullYearAmount: -0.01 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      'median',
    )
  }

  /** H8 : Investissement vert et fonds européens (Espagne / NGEU, 2019–2025). */
  function replayH8SpainNgeu(): PrecedentResult {
    return replayShock(
      {
        id: 'h8-ngeu',
        name: 'H8 NGEU Espagne',
        measures: [
          {
            id: 'h8-inv-nat',
            label: 'Investissement public vert national',
            category: 'inv_public',
            fullYearAmount: 0.005 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {
          offGovernmentInvestment: {
            fullYearAmount: 0.005 * PIB_REF,
            profile: PROFIL_CONSTANT,
            description: 'Fonds européens NGEU',
            refs: [],
          },
          minWageRealShockPct: { targetPct: 5, profile: PROFIL_CONSTANT },
        },
      },
      '100',
    )
  }

  /** H9 : Hausse SMIC Espagne 2019 & distinction Bozio-Wasmer (<= 1,6 SMIC vs 1,6–3,5 SMIC). */
  function replayH9MinWageAndExemptions(): {
    smic15: PrecedentResult
    lowWageExemptions: PrecedentResult
    highBracketExemptions: PrecedentResult
  } {
    return {
      smic15: replayShock(
        {
          id: 'h9-smic',
          name: 'H9 SMIC +15 %',
          measures: [
            {
              id: 'h9-demande',
              label: 'Demande populaire induite',
              category: 'transferts_menages',
              fullYearAmount: 0.002 * PIB_REF,
              profile: PROFIL_CONSTANT,
              status: 'hypothese-modelisation',
              refs: [],
            },
          ],
          levers: {
            minWageRealShockPct: { targetPct: 15, profile: [0.6, 1, 1, 1, 1, 1, 1, 1, 1] },
          },
        },
        '100',
      ),
      lowWageExemptions: replayShock(
        {
          id: 'h9-exo-bas',
          name: 'H9 Exonérations <= 1,6 SMIC',
          measures: [
            {
              id: 'h9-cotis-bas',
              label: 'Hausse cotisations bas salaires (+1 % PIB)',
              category: 'cotisations_cout_travail',
              subType: 'standard',
              fullYearAmount: 0.01 * PIB_REF,
              profile: PROFIL_CONSTANT,
              status: 'hypothese-modelisation',
              refs: [],
            },
          ],
          levers: {},
        },
        '100',
      ),
      highBracketExemptions: replayShock(
        {
          id: 'h9-exo-haut',
          name: 'H9 Exonérations 1,6–3,5 SMIC',
          measures: [
            {
              id: 'h9-cotis-haut',
              label: 'Hausse cotisations 1,6–3,5 SMIC (+1 % PIB)',
              category: 'cotisations_cout_travail',
              subType: 'exonerations_hautes',
              fullYearAmount: 0.01 * PIB_REF,
              profile: PROFIL_CONSTANT,
              status: 'hypothese-modelisation',
              refs: [],
            },
          ],
          levers: {},
        },
        '100',
      ),
    }
  }

  /** H10 : Impôt sur la fortune Norvège (2022–2024) et mobilité fiscale en scénario médian. */
  function replayH10Norway(): PrecedentResult & { announcedAmountConstBn: number } {
    const montantAnnonceConstMd = 0.005 * PIB_REF
    const res = replayShock(
      {
        id: 'h10-norvege',
        name: 'H10 Norvège',
        measures: [
          {
            id: 'h10-fortune',
            label: 'Impôt ciblé très hauts patrimoines (+0,5 % PIB)',
            category: 'impots_capital_patrimoine',
            fullYearAmount: montantAnnonceConstMd,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {},
      },
      'median',
    )
    return { ...res, announcedAmountConstBn: montantAnnonceConstMd }
  }

  /** H11 : Théorème de Haavelmo (1945) et mécanisme ibérique de régulation des prix (2022–2023). */
  function replayH11HaavelmoAndIberian(): PrecedentResult {
    return replayShock(
      {
        id: 'h11-haavelmo',
        name: 'H11 Haavelmo & Ibérique',
        measures: [
          {
            id: 'h11-inv',
            label: 'Investissement public (+1 % PIB)',
            category: 'inv_public',
            fullYearAmount: 0.01 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
          {
            id: 'h11-cap',
            label: 'Financement hauts patrimoines (+1 % PIB)',
            category: 'impots_capital_patrimoine',
            fullYearAmount: 0.01 * PIB_REF,
            profile: PROFIL_CONSTANT,
            status: 'hypothese-modelisation',
            refs: [],
          },
        ],
        levers: {
          energyPriceRegulation: {
            inflationImpactProfilePts: [-0.4, -0.4, -0.15, 0, 0, 0, 0, 0, 0],
          },
        },
      },
      '100',
    )
  }

  return {
    rejouerH1Mauroy: replayH1Mauroy,
    rejouerH2Suede: replayH2Sweden,
    rejouerH3Canada: replayH3Canada,
    rejouerH4Hartz: replayH4Hartz,
    rejouerH5AusteriteCycle: replayH5CyclicalAusterity,
    rejouerH6FiscaliteCapitalFrance: replayH6FranceCapitalTax,
    rejouerH7LizTruss: replayH7LizTruss,
    rejouerH8EspagneNgeu: replayH8SpainNgeu,
    rejouerH9SmicEtExonerations: replayH9MinWageAndExemptions,
    rejouerH10Norvege: replayH10Norway,
    rejouerH11HaavelmoEtIberique: replayH11HaavelmoAndIberian
  }
}
