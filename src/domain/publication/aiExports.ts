/** Pure generation of AI and Open Data exports (llms.txt, llms-full.txt, Markdown, JSON). */
import type { FullComparison } from '../macroeconomics/comparator'
import {
  SLUG_BY_CANDIDATE,
  SLUG_BY_CATEGORY,
  homeUrl,
  candidateUrl,
  programCategoryUrl,
  rankingUrl,
  domainRankingUrl,
  macroRankingUrl,
  comparatorUrl,
  legalNoticeUrl,
  methodologyUrl,
  myCandidateUrl,
  sourcesUrl,
} from '../navigation/routes'
import { createReportCardModule } from '../programs/reportCard'
import { createRankingModule, RANKING_CRITERIA } from '../programs/ranking'
import { createDomainRankingModule } from '../programs/domainRanking'
import { degreeGradeLabel } from '../programs/scoringGrade'
import type {
  ExecutionCapacity,
  CostingLevel,
  PrecisionLevel,
  LegalVector,
} from '../programs/types'
import type {
  ExecutionScenarioMetadata,
  MacroContext,
  ProgramsContext,
} from '../shared/dataContracts'
import { formatBn, formatNumber, formatPct } from '../shared/formatting'
import type {
  CandidateId,
  AnnualPoint,
  HistoricalPrecedent,
  ExecutionScenario,
  SeriesId,
  SourceId,
  SourceReference,
} from '../shared/types'
import {
  convertFrDateToIso,
  PUBLICATION_DATE_ISO,
  LICENSE_URL,
  PARENT_SITE_URL,
  SITE_LABEL,
  SITE_NAME,
} from './siteConstants'

export type ComparisonsByScenario = Record<ExecutionScenario, FullComparison>

/** Preserved wire schema for `dist/data/comparateur-2027.json` (zero diff vs baseline). */
interface WireAnnualPoint {
  annee: number
  pibNominal: number
  pibReel: number
  pibPotentiel: number
  deflateur: number
  outputGap: number
  croissanceReelle: number
  croissancePotentielle: number
  inflation: number
  inflationConso: number
  indicePrixConso: number
  chomageBit: number
  nairu: number
  recettesMd: number
  depensesPrimairesMd: number
  chargeInteretsMd: number
  depensesTotalesMd: number
  deficitMd: number
  achatsTitresMd: number
  detteMd: number
  recettesPct: number
  depensesPct: number
  deficitPct: number
  dettePct: number
  spreadSouverain: number
  tauxMarche: number
  tauxApparent: number
  recettesNouvellesDirectesMd: number
  fuiteExterieureActive: boolean
  ogFiscalBrut: number
  giniNiveauVie: number
  tauxPauvrete: number
  niveauVieMedianReel: number
  pouvoirAchatMedian: number
}

interface WireScenarioMetadata {
  id: ExecutionScenario
  label: string
  labelCourt: string
  legende: string
  infobulle: string
}

export interface AiExportJsonData {
  schemaVersion: string
  dateVerification: string
  datePublication: string
  dateModification: string
  siteUrl: string
  parentSiteUrl: string
  license: string
  disclaimer: string
  registreIndexUrl: string
  registreUrlTemplate: string
  scenarios: readonly WireScenarioMetadata[]
  candidats: readonly {
    id: CandidateId
    slug: string
    nom: string
    nomCourt: string
    parti: string
    urlHtml: string
    urlMarkdown: string
    rangFondMedian: number
    noteFondSur20Median: number
    noteFormeSur20: number
    mentionFond: string
    resumePoints: readonly string[]
    chiffrageSynthese: {
      nbMesures: number
      depensesAnneePleineMd: number
      recettesAnneePleineMd: number
    }
  }[]
  domaines: readonly {
    id: string
    slug: string
    label: string
    description: string
    urlHtml: string
    urlMarkdown: string
    nbAxes: number
    axes: readonly { id: string; libelle: string; descriptionCourte: string }[]
    dimensionsFond: readonly { id: string; code: string; libelle: string; poids: number }[]
  }[]
  classementGlobal: {
    fondMedian: readonly {
      rang: number
      candidatId: CandidateId
      nom: string
      parti: string
      noteSur20: number
      scoreSur100: number
    }[]
    forme: readonly {
      rang: number
      candidatId: CandidateId
      nom: string
      parti: string
      noteSur20: number
      scoreSur100: number
    }[]
    macroGlobal2027_2035: Record<
      ExecutionScenario,
      readonly {
        rang: number | null
        id: SeriesId
        nom: string
        scoreGlobal: number
        croissanceMoyPct: number
        chomageMoyPct: number
        deficitMoyPct: number
        dette2035Pct: number
        pouvoirAchat2035: number
      }[]
    >
  }
  classementsParDomaine: Record<
    string,
    readonly {
      rang: number
      candidatId: CandidateId
      nom: string
      noteFondSur20: number
      noteFormeSur20: number
    }[]
  >
  trajectoiresMacro: Record<
    ExecutionScenario,
    Record<
      SeriesId,
      {
        nom: string
        points: readonly WireAnnualPoint[]
      }
    >
  >
}

export interface AiExportsContext {
  readonly macroContext: MacroContext
  readonly programsContext: ProgramsContext
  readonly historicalPrecedents: readonly HistoricalPrecedent[]
  readonly sources: Readonly<Record<SourceId, SourceReference>>
  readonly sourceCategoryLabels: Readonly<Record<SourceReference['category'], string>>
  readonly verificationDate: string
  readonly axesPerCategoryLabel: string
  readonly totalAxesCount: number
  readonly categoriesCount: number
}

function serializeScenario(sc: ExecutionScenarioMetadata): WireScenarioMetadata {
  return {
    id: sc.id,
    label: sc.label,
    labelCourt: sc.shortLabel,
    legende: sc.legend,
    infobulle: sc.tooltip,
  }
}

function serializeAnnualPoint(p: AnnualPoint): WireAnnualPoint {
  return {
    annee: p.year,
    pibNominal: p.nominalGdp,
    pibReel: p.realGdp,
    pibPotentiel: p.potentialGdp,
    deflateur: p.deflator,
    outputGap: p.outputGap,
    croissanceReelle: p.realGrowth,
    croissancePotentielle: p.potentialGrowth,
    inflation: p.inflation,
    inflationConso: p.cpiInflation,
    indicePrixConso: p.cpiIndex,
    chomageBit: p.iloUnemployment,
    nairu: p.nairu,
    recettesMd: p.revenueBn,
    depensesPrimairesMd: p.primarySpendingBn,
    chargeInteretsMd: p.interestExpenseBn,
    depensesTotalesMd: p.totalSpendingBn,
    deficitMd: p.deficitBn,
    achatsTitresMd: p.equityPurchasesBn,
    detteMd: p.debtBn,
    recettesPct: p.revenuePct,
    depensesPct: p.spendingPct,
    deficitPct: p.deficitPct,
    dettePct: p.debtPct,
    spreadSouverain: p.sovereignSpread,
    tauxMarche: p.marketRate,
    tauxApparent: p.implicitRate,
    recettesNouvellesDirectesMd: p.directNewRevenueBn,
    fuiteExterieureActive: p.externalLeakageActive,
    ogFiscalBrut: p.rawFiscalOg,
    giniNiveauVie: p.livingStandardGini,
    tauxPauvrete: p.povertyRate,
    niveauVieMedianReel: p.realMedianLivingStandard,
    pouvoirAchatMedian: p.medianPurchasingPower,
  }
}

export function createAiExportsModule(ctx: AiExportsContext) {
  const BASELINE_2026 = ctx.macroContext.baseline2026
  const cal = ctx.macroContext.distributionCalibration
  const PRICE_FACTOR_2026_OVER_2024 = cal.priceFactor2026Over2024
  const LIVING_STANDARD_GINI_2024 = cal.livingStandardGini2024
  const MEDIAN_LIVING_STANDARD_2024 = cal.medianLivingStandard2024
  const CENTRAL_DISTRIBUTION_PARAMS = cal.centralDistributionParams
  const POVERTY_RATE_2024 = cal.povertyRate2024
  const EXECUTION_SCENARIOS = ctx.macroContext.modelParameters.executionScenarios
  const CATEGORY_DIRECTION = ctx.macroContext.modelParameters.categoryDirection
  const HISTORICAL_PRECEDENTS = ctx.historicalPrecedents
  const CANDIDATES = ctx.programsContext.candidates
  const PROGRAM_CATEGORIES = ctx.programsContext.categories
  const THEMATIC_PROGRAMS = ctx.programsContext.thematicPrograms
  const AXES_PER_CATEGORY_LABEL = ctx.axesPerCategoryLabel
  const TOTAL_AXES_COUNT = ctx.totalAxesCount
  const CATEGORIES_COUNT = ctx.categoriesCount
  const SOURCE_CATEGORY_LABELS = ctx.sourceCategoryLabels
  const VERIFICATION_DATE = ctx.verificationDate
  const SOURCES = ctx.sources
  const getModificationDateIso = () => convertFrDateToIso(ctx.verificationDate)

  const { buildReportCard } = createReportCardModule(ctx.programsContext)
  const { computeRanking } = createRankingModule(ctx.programsContext.allSeries)
  const {
    computeDomainRanking,
    computeGlobalDomainRanking,
  } = createDomainRankingModule(ctx.programsContext)

  const EXPORT_NEUTRALITY_NOTICE =
    'Comparateur indépendant et neutre, sans affiliation partisane. Outil d’information et de simulation pédagogique, pas une prévision officielle.'

  const PRECISION_LABELS: Record<PrecisionLevel, string> = {
    'chiffre-calendrier': 'Chiffré avec calendrier/mécanisme',
    'mesure-concrete': 'Mesure concrète',
    orientation: 'Orientation générale',
    'non-precise': 'Non précisé à ce stade',
  }

  const COSTING_LABELS: Record<CostingLevel, string> = {
    'chiffre-finance': 'Chiffré et financé',
    'chiffre-partiel': 'Chiffrage partiel',
    'non-chiffre': 'Non chiffré',
    'sans-objet': 'Sans incidence budgétaire directe',
  }

  const VECTOR_LABELS: Record<LegalVector, string> = {
    'loi-ordinaire-decret': 'Loi ordinaire / décret',
    'accord-social-ou-lo': 'Accord social / loi organique',
    'revision-constitution': 'Révision constitutionnelle',
    'accord-ue-ou-traite': 'Accord UE / traité',
    'non-applicable': 'Non applicable',
  }

  const EXECUTION_LABELS: Record<ExecutionCapacity, string> = {
    directe: 'Exécution directe',
    'tensions-capacite': 'Tensions de capacité RH/industrielles',
    'contrainte-majeure': 'Contrainte structurelle majeure',
    'non-applicable': 'Non applicable',
  }

  function absoluteUrl(siteUrl: string, path: string): string {
    const base = siteUrl.replace(/\/+$/, '')
    if (!path || path === '/') return `${base}/`
    return `${base}${path}`
  }

  function avgGrowth27_35(points: readonly AnnualPoint[]): number {
    const p2026 = points[0]!
    const p2035 = points[points.length - 1]!
    return (Math.pow(p2035.realGdp / p2026.realGdp, 1 / 9) - 1) * 100
  }

  function yearPoint(points: readonly AnnualPoint[], year: number): AnnualPoint {
    return (points.find((p) => p.year === year) ?? points[points.length - 1])!
  }

  function nb(v: number, dec = 1, sign = false): string {
    return formatNumber(v, dec, sign).replace(/\u00A0/g, ' ')
  }

  function pct(v: number, dec = 1, sign = false): string {
    return formatPct(v, dec, sign).replace(/\u00A0/g, ' ')
  }

  function bn(v: number, sign = true): string {
    return formatBn(v, { sign }).replace(/\u00A0/g, ' ')
  }

  function escapeCell(text: string): string {
    return text.replace(/\|/g, '\\|').replace(/\r?\n+/g, ' ').trim()
  }

  function scenarioShortLabel(sc: ExecutionScenario): string {
    return EXECUTION_SCENARIOS.find((s) => s.id === sc)?.shortLabel ?? sc
  }

  function candidatesSummaryMarkdownTable(comparison: FullComparison): string[] {
    const globalRanking = computeGlobalDomainRanking(comparison, 'fond')
    const lines: string[] = [
      '| Candidat | Parti | Rang | Fond (/20) | Qualité formelle et crédibilité (/20) | Croissance moy. 2027–2035 | Chômage 2032 | Déficit 2032 | Dette 2032 | Pouvoir d’achat 2032 |',
      '| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ]

    for (const row of globalRanking.rows) {
      const sim = comparison.byId[row.id]
      const p2032 = yearPoint(sim.points, 2032)
      const avgGrowth = avgGrowth27_35(sim.points)
      lines.push(
        `| ${escapeCell(row.name)} | ${escapeCell(row.party)} | ${row.rank} | ${nb(row.exactSubstanceScore / 5, 1)}/20 | ${nb(row.exactFormalScore / 5, 1)}/20 | ${pct(avgGrowth, 2, true)} | ${pct(p2032.iloUnemployment, 1)} | ${pct(p2032.deficitPct, 1)} | ${pct(p2032.debtPct, 1)} | ${nb(p2032.medianPurchasingPower, 1)} |`,
      )
    }

    return lines
  }

  /** Generates `/llms.txt` (and `/.well-known/llms.txt`) with direct AI links and summary. */
  function buildLlmsTxt(comparison: FullComparison, siteUrl: string): string {
    const base = siteUrl.replace(/\/+$/, '')
    const candidateIds = CANDIDATES.map((c) => c.id).join(', ')
    const domainIds = PROGRAM_CATEGORIES.map((c) => c.id).join(', ')

    const lines: string[] = [
      `# ${SITE_LABEL} (${SITE_NAME})`,
      '',
      `> Comparateur indépendant et sourcé des ${CANDIDATES.length} programmes économiques de l’élection présidentielle française 2027 (${CATEGORIES_COUNT} thèmes × ${AXES_PER_CATEGORY_LABEL} axes, ${TOTAL_AXES_COUNT} axes au total, trajectoires macroéconomiques et distributionnelles 2026–2035 et bulletins de notes). Vérification des données : ${VERIFICATION_DATE}.`,
      '',
      '## Accès directs IA & Données structurées',
      `- [Dossier complet Markdown (llms-full.txt)](${base}/llms-full.txt) : synthèse complète (méthodologie, matrice 18×7, trajectoires 2026–2035 sur les 3 scénarios, bulletins et chiffrages)`,
      `- [Export JSON structuré (comparateur-2027.json)](${base}/data/comparateur-2027.json) : données complètes machine-readable (candidats, 18 domaines, classements, trajectoires 3 scénarios)`,
      `- [Index du registre des mesures sourcées (registre/index.json)](${base}/registre/index.json) : recensement atomique des mesures et citations vérifiées`,
      `- Patron d’URL du registre : \`${base}/registre/{candidatId}/{domaineId}.json\``,
      `  - \`candidatId\` (${CANDIDATES.length}) : \`${candidateIds}\``,
      `  - \`domaineId\` (${CATEGORIES_COUNT}) : \`${domainIds}\``,
      '',
      `## Synthèse des 7 candidats (${scenarioShortLabel(comparison.scenario)})`,
      '',
      ...candidatesSummaryMarkdownTable(comparison),
      '',
      '## Scénarios d’exécution modélisés',
    ]

    for (const sc of EXECUTION_SCENARIOS) {
      lines.push(`- **${sc.label}** (\`${sc.id}\`) : ${sc.legend}. ${sc.tooltip}`)
    }

    lines.push(
      '',
      '## Pages principales (HTML & miroirs Markdown)',
      `- [Comparateur de programmes — Économie (Accueil)](${absoluteUrl(base, homeUrl())}) · [Markdown](${base}/llms/programmes/economie.md)`,
      `- [Comparateur macro-économique 2026–2035](${absoluteUrl(base, comparatorUrl())}) · [Markdown](${base}/llms/comparateur.md)`,
      `- [Classement général des programmes](${absoluteUrl(base, rankingUrl())}) · [Markdown](${base}/llms/classement.md)`,
      `- [Qui veut être mon président ? — Simulation 2027](${absoluteUrl(base, myCandidateUrl())}) · [Markdown](${base}/llms/qui-veut-etre-mon-president.md)`,
      `- [Méthode, validation historique et sources](${absoluteUrl(base, methodologyUrl())}) · [Markdown](${base}/llms/methode.md)`,
      `- [Registre complet des ${Object.keys(SOURCES).length} sources](${absoluteUrl(base, sourcesUrl())}) · [Markdown](${base}/llms/sources.md)`,
      `- [Mentions légales](${absoluteUrl(base, legalNoticeUrl())})`,
      '',
      '## Candidats (bulletins détaillés, chiffrage et miroirs Markdown)',
    )

    for (const cand of CANDIDATES) {
      const reportCard = buildReportCard(comparison, cand.id, 'fond')
      const slug = SLUG_BY_CANDIDATE[cand.id]
      lines.push(
        `- [${cand.name} (${cand.party}) — ${nb(reportCard.scoreOutOf20, 1)}/20](${absoluteUrl(base, candidateUrl(cand.id))}) · [Markdown](${base}/llms/candidats/${slug}.md)`,
      )
    }

    lines.push(
      '',
      `## Thèmes du comparateur de programmes (${CATEGORIES_COUNT} thèmes, ${TOTAL_AXES_COUNT} axes)`,
    )
    for (const cat of PROGRAM_CATEGORIES) {
      const slug = SLUG_BY_CATEGORY[cat.id]
      lines.push(
        `- [${cat.label}](${absoluteUrl(base, programCategoryUrl(cat.id))}) · [Markdown](${base}/llms/programmes/${slug}.md) : ${cat.description}`,
      )
    }

    lines.push(
      '',
      '## Classements par domaine et indicateur macro',
      `- [Synthèse complète des classements (Markdown)](${base}/llms/classement.md)`,
      `- [Trajectoires macroéconomiques complètes (Markdown)](${base}/llms/comparateur.md)`,
      `- [Méthodologie et sources (Markdown)](${base}/llms/methode.md)`,
    )
    for (const cat of PROGRAM_CATEGORIES) {
      lines.push(`- [Classement ${cat.label}](${absoluteUrl(base, domainRankingUrl(cat.id))})`)
    }
    for (const crit of RANKING_CRITERIA) {
      lines.push(
        `- [Classement macro : ${crit.label}](${absoluteUrl(base, macroRankingUrl(crit.id))})`,
      )
    }

    return `${lines.join('\n')}\n`
  }

  function scenarioTrajectoriesMarkdownBlock(comparison: FullComparison): string[] {
    const scMeta = EXECUTION_SCENARIOS.find((s) => s.id === comparison.scenario)!
    const series = [comparison.baseline, ...comparison.candidates]

    const lines: string[] = [
      `### Scénario : ${scMeta.label} (\`${scMeta.id}\`)`,
      '',
      `> ${scMeta.legend} — ${scMeta.tooltip}`,
      '',
      '| Série | Croiss. moy. 27–35 | 2026 PIB % | 2027 PIB % | 2030 PIB % | 2032 PIB % | 2035 PIB % | Chôm. 2032 | Déficit 2032 | Dette 2032 | Dette 2035 | Gini 2032 | Pauvreté 2032 | Pouvoir d’achat 2032 | Pouvoir d’achat 2035 |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    ]

    for (const s of series) {
      const pts = {
        2026: yearPoint(s.points, 2026),
        2027: yearPoint(s.points, 2027),
        2030: yearPoint(s.points, 2030),
        2032: yearPoint(s.points, 2032),
        2035: yearPoint(s.points, 2035),
      }
      const avgGrowth = avgGrowth27_35(s.points)
      lines.push(
        `| ${escapeCell(s.name)} | ${pct(avgGrowth, 2, true)} | ${pct(pts[2026].realGrowth, 1, true)} | ${pct(pts[2027].realGrowth, 1, true)} | ${pct(pts[2030].realGrowth, 1, true)} | ${pct(pts[2032].realGrowth, 1, true)} | ${pct(pts[2035].realGrowth, 1, true)} | ${pct(pts[2032].iloUnemployment, 1)} | ${pct(pts[2032].deficitPct, 1)} | ${pct(pts[2032].debtPct, 1)} | ${pct(pts[2035].debtPct, 1)} | ${nb(pts[2032].livingStandardGini, 3)} | ${pct(pts[2032].povertyRate, 1)} | ${nb(pts[2032].medianPurchasingPower, 1)} | ${nb(pts[2035].medianPurchasingPower, 1)} |`,
      )
    }

    lines.push('')
    return lines
  }

  function candidateCostingMarkdownSection(candId: CandidateId): string[] {
    const cand = CANDIDATES.find((c) => c.id === candId)!
    const spending = cand.measures.filter(
      (m) => !m.internalGovTransfer && CATEGORY_DIRECTION[m.category] === 'depense',
    )
    const revenue = cand.measures.filter(
      (m) => !m.internalGovTransfer && CATEGORY_DIRECTION[m.category] === 'recette',
    )
    const transfers = cand.measures.filter((m) => m.internalGovTransfer)

    const lines: string[] = ['#### Chiffrage budgétaire (Md€ constants 2026 en année pleine)', '']
    if (spending.length > 0) {
      lines.push('**Dépenses et économies :**')
      for (const m of spending) {
        const tier = m.legalTier && m.legalTier !== 'A' ? ` [Palier ${m.legalTier}]` : ''
        const audit = m.dispute
          ? ` — Audit : ${m.dispute.verdict} (estimation centrale ${bn(m.dispute.central, false)})`
          : ''
        lines.push(`- ${m.label}${tier} : **${bn(m.fullYearAmount)}** (${m.status})${audit}`)
      }
      lines.push('')
    }
    if (revenue.length > 0) {
      lines.push('**Recettes, impôts et cotisations :**')
      for (const m of revenue) {
        const tier = m.legalTier && m.legalTier !== 'A' ? ` [Palier ${m.legalTier}]` : ''
        const audit = m.dispute
          ? ` — Audit : ${m.dispute.verdict} (estimation centrale ${bn(m.dispute.central, false)})`
          : ''
        lines.push(`- ${m.label}${tier} : **${bn(m.fullYearAmount)}** (${m.status})${audit}`)
      }
      lines.push('')
    }
    if (transfers.length > 0) {
      lines.push('**Transferts internes APU (neutres en solde consolidé SEC 2010) :**')
      for (const t of transfers) {
        lines.push(
          `- ${t.label} : 0 Md€ consolidé (réallocation interne ${t.internalScope ?? 'APU'} : ${bn(t.fullYearAmount)}/an)`,
        )
      }
      lines.push('')
    }
    if (
      cand.levers.offGovernmentInvestment ||
      cand.levers.monetaryInterestLevers ||
      cand.levers.equityPurchasesDebtBn ||
      cand.levers.migrationActivePopulationM
    ) {
      lines.push('**Leviers hors budget direct et opérations financières :**')
      if (cand.levers.offGovernmentInvestment) {
        lines.push(
          `- ${cand.levers.offGovernmentInvestment.description} : ${bn(cand.levers.offGovernmentInvestment.fullYearAmount)}/an`,
        )
      }
      if (cand.levers.monetaryInterestLevers) {
        lines.push(
          `- ${cand.levers.monetaryInterestLevers.description} : jusqu’à ${bn(cand.levers.monetaryInterestLevers.maxFullYearAmount, false)}/an`,
        )
      }
      if (cand.levers.equityPurchasesDebtBn) {
        for (const [yr, val] of Object.entries(cand.levers.equityPurchasesDebtBn)) {
          lines.push(`- Acquisition de titres publics en ${yr} (dette hors déficit) : ${bn(val)}`)
        }
      }
      if (cand.levers.migrationActivePopulationM) {
        lines.push(
          `- ${cand.levers.migrationActivePopulationM.description} : ${nb(cand.levers.migrationActivePopulationM.targetActiveMillions, 2, true)} M actifs à horizon 2035`,
        )
      }
      lines.push('')
    }
    return lines
  }

  /** Generates the full Markdown dossier `dist/llms-full.txt`. */
  function buildLlmsFullTxt(comparisons: ComparisonsByScenario, siteUrl: string): string {
    const base = siteUrl.replace(/\/+$/, '')
    const fondRef = comparisons.rupture
    const globalRanking = computeGlobalDomainRanking(fondRef, 'fond')

    const lines: string[] = [
      `# ${SITE_LABEL} — Dossier complet (${SITE_NAME})`,
      '',
      `> ${EXPORT_NEUTRALITY_NOTICE}`,
      '',
      `- **Site comparateur :** ${base}/`,
      `- **Site éditeur :** ${PARENT_SITE_URL}/`,
      `- **Licence des données :** ${LICENSE_URL}`,
      `- **Date de publication :** ${PUBLICATION_DATE_ISO} · **Dernière vérification :** ${VERIFICATION_DATE}`,
      `- **Export JSON structuré :** ${base}/data/comparateur-2027.json`,
      `- **Registre atomique JSON :** ${base}/registre/index.json (patron \`${base}/registre/{candidatId}/{domaineId}.json\`)`,
      `- **Registre des sources (${Object.keys(SOURCES).length} références) :** ${absoluteUrl(base, sourcesUrl())} · [Markdown](${base}/llms/sources.md)`,
      '',
      '## 1. Méthodologie, socle Insee fin 2026 et limites',
      '',
      `- **Socle 2026 commun :** comptes nationaux Insee du 27/11/2026 (croissance 2026 ${pct(BASELINE_2026.realGrowthPct, 1, true)}, chômage BIT ${pct(BASELINE_2026.iloUnemploymentPct, 1)}) et prévisions d’automne Commission européenne du 17/11/2026 (recettes ${pct(BASELINE_2026.revenuePctGdp, 1)}, dépenses ${pct(BASELINE_2026.spendingPctGdp, 1)}, déficit ${pct(BASELINE_2026.deficitPctGdp, 1)}, dette ${pct(BASELINE_2026.debtPctGdp, 1)} du PIB).`,
      '- **Grille juridique à 4 paliers :** Palier A (droit national interne), Palier B (droit UE existant / institution indépendante, 15–20 % à traités constants), Palier C (négociation UE à majorité qualifiée / cofinancement, 35 % à traités constants), Palier D (unanimité UE ou rupture unilatérale, strictement 0 % à traités constants).',
      '- **Trois scénarios symétriques :**',
      ...EXECUTION_SCENARIOS.map((s) => `  - **${s.label}** (\`${s.id}\`) : ${s.legend}.`),
      '- **Notation double étanche :** Impact sur le fond (/100, converti /20, 2 à 4 dimensions empiriques par secteur sur chiffrages crédibles hors verrous juridiques ; un volet non encore publié reste neutre à 50 % sur le fond) et Qualité formelle et crédibilité (/100 : F1 précision/couverture 35 pts, F2 rigueur et crédibilité du chiffrage 35 pts avec plafonds d’audit, F3 faisabilité juridique et opérationnelle à droit existant 30 pts).',
      '- **Limite de périmètre (Natacha Polony) :** programme intégralement chiffré et trajectoire budgétaire attendus pour janvier 2027. La simulation actuelle repose sur un périmètre documentaire partiel non bouclé (recettes CSG/IA/État et coûts non documentés exclus) et ne constitue pas une prévision du programme complet.',
      '',
      `## 2. Tableau récapitulatif des 7 candidats (${scenarioShortLabel(fondRef.scenario)})`,
      '',
      ...candidatesSummaryMarkdownTable(fondRef),
      '',
      '## 3. Matrice complète 18 domaines × 7 candidats (Fond /20 et Qualité formelle et crédibilité /20)',
      '',
    ]

    const matrixHeader = ['Domaine', ...CANDIDATES.map((c) => c.shortName)]
    lines.push(`| ${matrixHeader.join(' | ')} |`)
    lines.push(`| --- | ${CANDIDATES.map(() => '---:').join(' | ')} |`)

    for (const cat of PROGRAM_CATEGORIES) {
      const cells = CANDIDATES.map((cand) => {
        const candRow = globalRanking.rows.find((l) => l.id === cand.id)!
        const ev = candRow.byCategory[cat.id]
        const subst20 = nb(ev.substanceEvaluation.exactSum / 5, 1)
        const form20 = nb(ev.formalEvaluation.exactSum / 5, 1)
        return `${subst20} (F: ${form20})`
      })
      lines.push(`| ${escapeCell(cat.label)} | ${cells.join(' | ')} |`)
    }
    lines.push('')
    lines.push('*Légende : note Impact sur le fond /20 (F : Qualité formelle et crédibilité /20).*')
    lines.push('')

    lines.push('## 4. Trajectoires macroéconomiques et distributionnelles (3 scénarios)', '')
    for (const scId of ['rupture', 'median', '100'] as const) {
      lines.push(...scenarioTrajectoriesMarkdownBlock(comparisons[scId]))
    }

    lines.push('## 5. Synthèse détaillée par candidat', '')
    for (const cand of CANDIDATES) {
      const rSubst = buildReportCard(fondRef, cand.id, 'fond')
      const rForm = buildReportCard(comparisons.median, cand.id, 'forme')
      const sorted = [...rSubst.domains].sort((a, b) => b.scoreOutOf100 - a.scoreOutOf100)
      const strengths = sorted.slice(0, 3)
      const weaknesses = sorted.slice(-3).reverse()
      const slug = SLUG_BY_CANDIDATE[cand.id]

      lines.push(
        `### ${cand.name} (${cand.party}) — Rang #${rSubst.rank} · ${nb(rSubst.scoreOutOf20, 1)}/20 (Fond) · ${nb(rForm.scoreOutOf20, 1)}/20 (Forme)`,
        '',
        `- **Fiche HTML :** ${absoluteUrl(base, candidateUrl(cand.id))}`,
        `- **Miroir Markdown :** ${base}/llms/candidats/${slug}.md`,
        `- **Mention :** ${rSubst.notice.label}`,
        `**Appréciation :**`,
        '',
        rSubst.reportCard,
        '',
        '**Points clés du programme :**',
        ...cand.summaryPoints.map((p) => `- ${p}`),
        '',
        '**Meilleurs domaines (fond) :**',
        ...strengths.map((d) => `- ${d.label} : ${nb(d.scoreOutOf20, 1)}/20 (${d.notice.short})`),
        '',
        '**Domaines les plus faibles (fond) :**',
        ...weaknesses.map((d) => `- ${d.label} : ${nb(d.scoreOutOf20, 1)}/20 (${d.notice.short})`),
        '',
        ...candidateCostingMarkdownSection(cand.id),
        '**Sources principales :**',
        ...cand.primaryRefs.map((refId) => {
          const s = SOURCES[refId]
          return `- ${s.author} — ${s.title} (${s.date}) : ${s.url}`
        }),
        '',
      )
    }

    lines.push('## 6. Miroirs Markdown par thème et accès registre JSON', '')
    for (const cat of PROGRAM_CATEGORIES) {
      const slug = SLUG_BY_CATEGORY[cat.id]
      lines.push(
        `- **${cat.label}** : [Markdown](${base}/llms/programmes/${slug}.md) · [HTML](${absoluteUrl(base, programCategoryUrl(cat.id))})`,
      )
    }
    lines.push('')
    lines.push(`Registre JSON par candidat et domaine : \`${base}/registre/{candidatId}/{domaineId}.json\``)

    return `${lines.join('\n')}\n`
  }

  function buildCandidateMdPage(
    comparisons: ComparisonsByScenario,
    candidateId: CandidateId,
    base: string,
  ): string {
    const cand = CANDIDATES.find((c) => c.id === candidateId)!
    const rSubst = buildReportCard(comparisons.rupture, candidateId, 'fond')
    const rForm = buildReportCard(comparisons.median, candidateId, 'forme')
    const slug = SLUG_BY_CANDIDATE[candidateId]

    const lines: string[] = [
      `# ${cand.name} (${cand.party}) — Programme présidentielle 2027`,
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, candidateUrl(candidateId))}`,
      `- **Note Impact sur le fond (chiffrage crédible hors verrous juridiques) :** ${nb(rSubst.scoreOutOf20, 1)}/20 (${nb(rSubst.scoreOutOf100, 1)}/100) — ${rSubst.notice.label}`,
      `- **Note Qualité formelle et crédibilité (à droit existant) :** ${nb(rForm.scoreOutOf20, 1)}/20 (${nb(rForm.scoreOutOf100, 1)}/100) — ${rForm.notice.label}`,
      `- **Rang général (fond) :** ${rSubst.rank} / ${CANDIDATES.length}`,
      `- **Dernière vérification :** ${VERIFICATION_DATE}`,
      '',
      '## Appréciation générale',
      '',
      rSubst.reportCard,
      '',
      '## Synthèse du programme',
      '',
      ...cand.summaryPoints.map((p) => `- ${p}`),
      '',
      '## Bulletin par domaine (18 domaines)',
      '',
      '| Domaine | Impact fond (/20) | Qualité formelle et crédibilité (/20) | Mention (fond) | Registre JSON |',
      '| --- | ---: | ---: | --- | --- |',
    ]

    for (let i = 0; i < rSubst.domains.length; i++) {
      const df = rSubst.domains[i]!
      const dfo = rForm.domains[i]!
      lines.push(
        `| ${escapeCell(df.label)} | ${nb(df.scoreOutOf20, 1)}/20 | ${nb(dfo.scoreOutOf20, 1)}/20 | ${escapeCell(df.notice.short)} | ${base}/registre/${candidateId}/${df.id}.json |`,
      )
    }

    lines.push('', '## Détail des appréciations par domaine', '')
    for (const df of rSubst.domains) {
      const domSlug = SLUG_BY_CATEGORY[df.id]
      lines.push(
        `### ${df.label} — ${nb(df.scoreOutOf20, 1)}/20 (${df.notice.short})`,
        '',
        df.reportCard,
        '',
        `- Comparatif thématique : [Markdown](${base}/llms/programmes/${domSlug}.md) · [HTML](${absoluteUrl(base, programCategoryUrl(df.id))})`,
        `- Registre mesures : ${base}/registre/${candidateId}/${df.id}.json`,
        '',
      )
      if (df.positives.length > 0) {
        lines.push('**Points positifs :**')
        for (const p of df.positives) {
          lines.push(`- ${p.title}${p.detail ? ` — ${p.detail}` : ''}`)
        }
        lines.push('')
      }
      if (df.negative.length > 0) {
        lines.push('**Points négatifs :**')
        for (const p of df.negative) {
          lines.push(`- ${p.title}${p.detail ? ` — ${p.detail}` : ''}`)
        }
        lines.push('')
      }
    }

    lines.push(
      '## Chiffrage budgétaire et leviers',
      '',
      ...candidateCostingMarkdownSection(candidateId),
      '## Trajectoires macroéconomiques simulées (2026–2035)',
      '',
      '| Scénario | Croiss. moy. 27–35 | Chômage 2032 | Déficit 2032 | Dette 2032 | Dette 2035 | Gini 2032 | Pauvreté 2032 | Pouvoir d’achat 2032 |',
      '| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
    )

    for (const sc of EXECUTION_SCENARIOS) {
      const sim = comparisons[sc.id].byId[candidateId]
      const p2032 = yearPoint(sim.points, 2032)
      const p2035 = yearPoint(sim.points, 2035)
      lines.push(
        `| ${escapeCell(sc.label)} | ${pct(avgGrowth27_35(sim.points), 2, true)} | ${pct(p2032.iloUnemployment, 1)} | ${pct(p2032.deficitPct, 1)} | ${pct(p2032.debtPct, 1)} | ${pct(p2035.debtPct, 1)} | ${nb(p2032.livingStandardGini, 3)} | ${pct(p2032.povertyRate, 1)} | ${nb(p2032.medianPurchasingPower, 1)} |`,
      )
    }

    lines.push('', '## Sources principales', '')
    for (const refId of cand.primaryRefs) {
      const s = SOURCES[refId]
      lines.push(`- **${s.author}** — ${s.title} (${s.date}) : ${s.url}`)
    }
    lines.push('', `*Miroir Markdown : ${base}/llms/candidats/${slug}.md*`)

    return `${lines.join('\n')}\n`
  }

  function buildProgramMdPage(
    comparison: FullComparison,
    cat: (typeof PROGRAM_CATEGORIES)[number],
    base: string,
  ): string {
    const slug = SLUG_BY_CATEGORY[cat.id]
    const data = THEMATIC_PROGRAMS[cat.id]
    const ranking = computeDomainRanking(comparison, cat.id, 'fond')

    const lines: string[] = [
      `# ${cat.label} — Comparatif des programmes 2027`,
      '',
      `> ${cat.description}`,
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, programCategoryUrl(cat.id))}`,
      `- **Miroir Markdown :** ${base}/llms/programmes/${slug}.md`,
      `- **Nombre d’axes comparés :** ${cat.axes.length}`,
      `- **Dernière vérification :** ${VERIFICATION_DATE}`,
      '',
      `## Classement du domaine (${scenarioShortLabel(comparison.scenario)})`,
      '',
      '| Rang | Candidat | Parti | Impact fond (/20) | Qualité formelle et crédibilité (/20) | Mention (fond) |',
      '| ---: | --- | --- | ---: | ---: | --- |',
    ]

    for (const l of ranking.rows) {
      const notice = degreeGradeLabel(l.exactSubstanceScore)
      lines.push(
        `| ${l.rank} | ${escapeCell(l.name)} | ${escapeCell(l.party)} | ${nb(l.exactSubstanceScore / 5, 1)}/20 | ${nb(l.exactFormalScore / 5, 1)}/20 | ${escapeCell(notice.short)} |`,
      )
    }

    lines.push('', '## Dimensions d’impact sur le fond', '')
    for (const dim of cat.substanceDimensions) {
      lines.push(
        `- **${dim.code} — ${dim.label} (${dim.weight} pts)** : ${dim.description} *Ancrage : ${dim.empiricalAnchor}.*`,
      )
    }

    if (cat.institutionalFrameworks.length > 0) {
      lines.push('', '## Référentiels institutionnels et académiques', '')
      for (const refId of cat.institutionalFrameworks) {
        const s = SOURCES[refId]
        lines.push(`- **${s.author}** — ${s.title} (${s.date}) : ${s.url}`)
      }
    }

    lines.push('', `## Comparatif détaillé par axe (${cat.axes.length} axes × ${CANDIDATES.length} candidats)`, '')

    for (const axis of cat.axes) {
      lines.push(`### ${axis.label}`, '', `*${axis.shortDescription}*`, '')
      for (const cand of CANDIDATES) {
        const measure = data.measuresByCandidate[cand.id].find((m) => m.axisId === axis.id)
        if (!measure) continue
        const badge = measure.numericBadge ? ` [${measure.numericBadge}]` : ''
        lines.push(`#### ${cand.name} (${cand.party}) — ${measure.title}${badge}`)
        lines.push('')
        lines.push(measure.summary)
        lines.push('')
        lines.push(
          `- **Précision :** ${PRECISION_LABELS[measure.precisionLevel]} · **Chiffrage :** ${COSTING_LABELS[measure.costingLevel]} · **Vecteur juridique :** ${VECTOR_LABELS[measure.legalVector]} · **Exécution :** ${EXECUTION_LABELS[measure.executionCapacity]}`,
        )
        if (measure.substanceImpacts && measure.substanceImpacts.length > 0) {
          for (const imp of measure.substanceImpacts) {
            lines.push(
              `- **Impact fond (${imp.dimensionId}, amplitude ${imp.amplitude >= 0 ? '+' : ''}${imp.amplitude}, ${imp.horizon}, ${imp.evidenceLevel}) :** ${imp.justification}`,
            )
          }
        }
        if (measure.refs.length > 0) {
          const sourcesText = measure.refs
            .map((refId) => {
              const s = SOURCES[refId]
              return `[${s.author}](${s.url})`
            })
            .join(' · ')
          lines.push(`- **Sources :** ${sourcesText}`)
        }
        lines.push('')
      }
    }

    return `${lines.join('\n')}\n`
  }

  function buildRankingMdPage(comparison: FullComparison, base: string): string {
    const globalSubst = computeGlobalDomainRanking(comparison, 'fond')
    const globalForm = computeGlobalDomainRanking(comparison, 'forme')

    const lines: string[] = [
      '# Classement des programmes — Présidentielle 2027',
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, rankingUrl())}`,
      `- **Miroir Markdown :** ${base}/llms/classement.md`,
      `- **Scénario de référence :** ${scenarioShortLabel(comparison.scenario)} · **Vérification :** ${VERIFICATION_DATE}`,
      '',
      '## Classement général (moyenne des 18 domaines)',
      '',
      '| Rang (fond) | Candidat | Parti | Impact fond (/20) | Qualité formelle et crédibilité (/20) | Mention (fond) | Rang (forme) |',
      '| ---: | --- | --- | ---: | ---: | --- | ---: |',
    ]

    for (const lf of globalSubst.rows) {
      const lfo = globalForm.rows.find((x) => x.id === lf.id)!
      const notice = degreeGradeLabel(lf.exactScore)
      lines.push(
        `| ${lf.rank} | ${escapeCell(lf.name)} | ${escapeCell(lf.party)} | ${nb(lf.exactScore / 5, 1)}/20 | ${nb(lf.exactFormalScore / 5, 1)}/20 | ${escapeCell(notice.short)} | ${lfo.rank} |`,
      )
    }

    lines.push('', '## Classements par domaine (18 domaines, Impact sur le fond)', '')
    for (const cat of PROGRAM_CATEGORIES) {
      const res = computeDomainRanking(comparison, cat.id, 'fond')
      lines.push(
        `### ${cat.label} — [HTML](${absoluteUrl(base, domainRankingUrl(cat.id))})`,
        '',
        '| Rang | Candidat | Fond (/20) | Forme (/20) |',
        '| ---: | --- | ---: | ---: |',
        ...res.rows.map(
          (l) =>
            `| ${l.rank} | ${escapeCell(l.name)} | ${nb(l.exactSubstanceScore / 5, 1)}/20 | ${nb(l.exactFormalScore / 5, 1)}/20 |`,
        ),
        '',
      )
    }

    lines.push('## Classements macroéconomiques et distributionnels (horizon 2027–2035)', '')
    for (const crit of RANKING_CRITERIA) {
      const res = computeRanking(comparison, crit.id, '2027-2035')
      lines.push(
        `### ${crit.label} — [HTML](${absoluteUrl(base, macroRankingUrl(crit.id))})`,
        '',
        `*${crit.description} (${crit.directionText})*`,
        '',
        '| Rang | Série | Valeur | Écart vs Sans réforme |',
        '| ---: | --- | ---: | ---: |',
      )
      for (const l of res.rows) {
        const valStr =
          crit.id === 'gini'
            ? nb(l.primaryValue, 3)
            : crit.id === 'global' || crit.id === 'purchasingPower'
              ? nb(l.primaryValue, 1)
              : pct(l.primaryValue, crit.id === 'growth' ? 2 : 1, crit.id === 'growth')
        const gapStr = l.isBaseline
          ? 'Référence'
          : crit.id === 'gini'
            ? nb(l.baselineGap, 3, true)
            : nb(l.baselineGap, crit.id === 'growth' ? 2 : 1, true)
        lines.push(`| ${l.rank ?? '—'} | ${escapeCell(l.name)} | ${valStr} | ${gapStr} |`)
      }
      lines.push('')
    }

    return `${lines.join('\n')}\n`
  }

  function buildComparatorMdPage(comparisons: ComparisonsByScenario, base: string): string {
    const lines: string[] = [
      '# Comparateur macro-économique — Trajectoires France 2026–2035',
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, comparatorUrl())}`,
      `- **Miroir Markdown :** ${base}/llms/comparateur.md`,
      `- **Vérification :** ${VERIFICATION_DATE}`,
      '',
      'Neuf indicateurs annuels (2026–2035) pour la trajectoire tendancielle « Sans réforme » et les 7 programmes, sur les trois scénarios (`median`, `rupture`, `100`).',
      '',
    ]

    for (const sc of EXECUTION_SCENARIOS) {
      const comp = comparisons[sc.id]
      lines.push(`## Scénario : ${sc.label} (\`${sc.id}\`)`, '', `> ${sc.legend}`, '')
      const series = [comp.baseline, ...comp.candidates]
      for (const s of series) {
        lines.push(
          `### ${s.name}`,
          '',
          '| Année | Croissance PIB | Chômage BIT | Recettes (% PIB) | Dépenses (% PIB) | Déficit (% PIB) | Dette (% PIB) | Gini | Pauvreté relative | Pouvoir d’achat médian |',
          '| ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |',
        )
        for (const p of s.points) {
          lines.push(
            `| ${p.year} | ${pct(p.realGrowth, 2, true)} | ${pct(p.iloUnemployment, 1)} | ${pct(p.revenuePct, 1)} | ${pct(p.spendingPct, 1)} | ${pct(p.deficitPct, 1)} | ${pct(p.debtPct, 1)} | ${nb(p.livingStandardGini, 3)} | ${pct(p.povertyRate, 1)} | ${nb(p.medianPurchasingPower, 1)} |`,
          )
        }
        lines.push('')
      }
    }

    return `${lines.join('\n')}\n`
  }

  function buildMethodologyMdPage(base: string): string {
    const lines: string[] = [
      '# Méthode, validation historique et sources — Comparateur 2027',
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, methodologyUrl())}`,
      `- **Miroir Markdown :** ${base}/llms/methode.md`,
      `- **Dernière vérification :** ${VERIFICATION_DATE}`,
      '',
      '## 1. Socle économique fin 2026',
      '',
      `- PIB nominal 2026 estimé : ${nb(BASELINE_2026.nominalGdpBn, 1)} Md€ (acquis croissance réelle ${pct(BASELINE_2026.realGrowthPct, 1, true)}, déflateur ${pct(BASELINE_2026.deflatorPct, 2)}, IPC ${pct(BASELINE_2026.cpiInflationPct, 1)})`,
      `- Chômage BIT fin 2026 : ${pct(BASELINE_2026.iloUnemploymentPct, 1)} · Population active : ${nb(BASELINE_2026.activePopulationM, 3)} M`,
      `- Finances publiques 2026 : recettes ${pct(BASELINE_2026.revenuePctGdp, 1)}, dépenses ${pct(BASELINE_2026.spendingPctGdp, 1)}, déficit ${pct(BASELINE_2026.deficitPctGdp, 1)}, dette Maastricht ${pct(BASELINE_2026.debtPctGdp, 1)} du PIB`,
      `- Neutralité comptable CADES (SEC 2010) : toute réaffectation interne entre administrations publiques vaut 0 Md€ en solde APU consolidé et en dette Maastricht dans tous les scénarios.`,
      '',
      '## 2. Paliers juridiques et 3 scénarios',
      '',
      '- **Palier A** : droit national interne (loi ordinaire / PLF / LFSS).',
      '- **Palier B** : droit UE existant, institution indépendante (BCE marché secondaire) ou règles prudentielles (15–20 % à traités et droit constants).',
      '- **Palier C** : négociation européenne à majorité qualifiée / cofinancement UE (35 % à traités et droit constants).',
      '- **Palier D** : unanimité des 27 ou rupture unilatérale avec le droit UE (0 % à traités et droit constants, débloqué hors verrous juridiques et à 100 %).',
      '',
      ...EXECUTION_SCENARIOS.map((s) => `- **${s.label}** (\`${s.id}\`) : ${s.legend}. ${s.tooltip}`),
      '',
      '## 3. Règles d’évaluation et audit de crédibilité',
      '',
      '- **Impact sur le fond (/100)** : 2 à 4 dimensions empiriques par domaine (zéro décote juridique/capacitaire, zéro pénalité `euLegalRisk`, symétrie stricte `+`/`-`) ; un volet non publié reste neutre à 50 % sur le fond.',
      '- **Qualité formelle et crédibilité (/100)** : F1 complétude et précision des axes (35 pts), F2 rigueur et crédibilité du chiffrage budgétaire avec plafonds d’audit (35 pts : `0,0` hors fourchette confiance haute, `0,15` hors fourchette confiance moyenne/basse, `0,50` contesté), F3 réalisme juridique et opérationnel évalué à droit existant sur les axes documentés (30 pts).',
      '- **Audit de crédibilité des chiffrages** : les montants annoncés sont conservés dans le scénario « Chiffrage annoncé brut (100 %) », et comparés à des fourchettes institutionnelles/académiques (`hors-fourchette`, `conteste`, `annonce-confirmee`) dans les scénarios « Chiffrage crédible (hors verrous juridiques) » et « À traités et droit constants » sans double décote.',
      '',
      '## 4. Module distributionnel (estimations conditionnelles)',
      '',
      `- Calé sur l’ERFS Insee (niveau de vie médian 2024 : ${MEDIAN_LIVING_STANDARD_2024} €/UC, facteur prix 2026/2024 : ${PRICE_FACTOR_2026_OVER_2024}, Gini 2024 : ${LIVING_STANDARD_GINI_2024}, taux de pauvreté à 60 % : ${POVERTY_RATE_2024} %).`,
      `- Paramètres centraux : croissance UC ${CENTRAL_DISTRIBUTION_PARAMS.cuGrowth}, absorption choc chômage ${CENTRAL_DISTRIBUTION_PARAMS.unemploymentShockAbsorption}, ratio exposition énergie bas/haut ${CENTRAL_DISTRIBUTION_PARAMS.energyInflationLowHighRatio}.`,
      '',
      '## 5. Les 11 précédents historiques de validation du moteur',
      '',
    ]

    for (const p of HISTORICAL_PRECEDENTS) {
      lines.push(
        `### ${p.id} — ${p.title} (${p.period})`,
        '',
        `- **Choc :** ${p.shock}`,
        `- **Mécanisme :** ${p.mechanism}`,
        `- **Enseignement :** ${p.lesson}`,
        '',
      )
    }

    return `${lines.join('\n')}\n`
  }

  function buildMyCandidateMdPage(base: string): string {
    return [
      '# Qui veut être mon président ? — Simulateur 2027',
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, myCandidateUrl())}`,
      `- **Miroir Markdown :** ${base}/llms/qui-veut-etre-mon-president.md`,
      '',
      'Simulateur citoyen non partisan fonctionnant à 100 % dans le navigateur (zéro envoi serveur, zéro traceur).',
      '',
      '## Les 3 piliers croisés',
      '',
      '1. **Pilier A — Impact estimé sur votre foyer (40 %)** : simulation fiscale et sociale sur votre revenu net imposable, composition familiale, tranche d’âge, statut professionnel, logement et patrimoine.',
      `2. **Pilier B — Vos priorités sur les ${CATEGORIES_COUNT} domaines (30 %)** : classement personnel des ${CATEGORIES_COUNT} thèmes pondéré sur la solidité évaluée des programmes dans chaque domaine.`,
      '3. **Pilier C — Vos souhaits et choix de société (30 %)** : évaluation en aveugle sur 126 propositions réelles anonymisées (7 propositions par domaine, une par programme) avec transparence a posteriori vers les mesures et sources d’origine.',
      '',
      '## Liens complémentaires',
      '',
      `- [Comparateur macro-économique 2026–2035](${absoluteUrl(base, comparatorUrl())})`,
      `- [Classement général des programmes](${absoluteUrl(base, rankingUrl())})`,
      `- [Méthode et sources](${absoluteUrl(base, methodologyUrl())})`,
      `- [Registre complet des sources](${absoluteUrl(base, sourcesUrl())})`,
      '',
    ].join('\n')
  }

  const SOURCE_CATEGORIES_ORDER_MD = [
    'programme',
    'institution',
    'institution-sectorielle',
    'academique-sectoriel',
    'academique-macro-dette',
    'academique-distribution',
    'academique-salaire-emploi',
    'academique-fiscalite-patrimoine',
    'academique-retraites',
    'academique-prix-marches',
  ] as const

  function buildSourcesMdPage(base: string): string {
    const all = Object.values(SOURCES)
    const byCat = new Map<string, typeof all>()
    for (const cat of SOURCE_CATEGORIES_ORDER_MD) byCat.set(cat, [])
    for (const s of all) byCat.get(s.category)?.push(s)

    const lines: string[] = [
      `# Registre complet des sources (${all.length} références) — Comparateur 2027`,
      '',
      `- **Page canonique HTML :** ${absoluteUrl(base, sourcesUrl())}`,
      `- **Miroir Markdown :** ${base}/llms/sources.md`,
      `- **Méthodologie :** ${absoluteUrl(base, methodologyUrl())}`,
      `- **Dernière vérification :** ${VERIFICATION_DATE}`,
      '',
    ]

    for (const cat of SOURCE_CATEGORIES_ORDER_MD) {
      const list = byCat.get(cat) ?? []
      if (list.length === 0) continue
      lines.push(`## ${SOURCE_CATEGORY_LABELS[cat]} (${list.length})`, '')
      for (const s of list) {
        const prec = s.precision ? ` — ${s.precision}` : ''
        lines.push(`- **${s.author}** — ${s.title} (${s.date}) : ${s.url}${prec}`)
      }
      lines.push('')
    }

    return `${lines.join('\n')}\n`
  }

  /** Generates all Markdown mirrors destined for `dist/llms/`. */
  function buildMarkdownPages(
    comparisons: ComparisonsByScenario,
    siteUrl: string,
  ): Record<string, string> {
    const base = siteUrl.replace(/\/+$/, '')
    const pages: Record<string, string> = {}

    for (const cand of CANDIDATES) {
      const slug = SLUG_BY_CANDIDATE[cand.id]
      pages[`candidats/${slug}.md`] = buildCandidateMdPage(comparisons, cand.id, base)
    }

    for (const cat of PROGRAM_CATEGORIES) {
      const slug = SLUG_BY_CATEGORY[cat.id]
      pages[`programmes/${slug}.md`] = buildProgramMdPage(comparisons.rupture, cat, base)
    }

    pages['classement.md'] = buildRankingMdPage(comparisons.rupture, base)
    pages['comparateur.md'] = buildComparatorMdPage(comparisons, base)
    pages['methode.md'] = buildMethodologyMdPage(base)
    pages['sources.md'] = buildSourcesMdPage(base)
    pages['qui-veut-etre-mon-president.md'] = buildMyCandidateMdPage(base)

    return pages
  }

  /** Generates the self-documented JSON export for `dist/data/comparateur-2027.json`. */
  function buildJsonData(comparisons: ComparisonsByScenario, siteUrl: string): AiExportJsonData {
    const base = siteUrl.replace(/\/+$/, '')
    const median = comparisons.median
    const globalSubst = computeGlobalDomainRanking(median, 'fond')
    const globalForm = computeGlobalDomainRanking(median, 'forme')

    const candidats = CANDIDATES.map((cand) => {
      const slug = SLUG_BY_CANDIDATE[cand.id]
      const row = globalSubst.rows.find((l) => l.id === cand.id)!
      const notice = degreeGradeLabel(row.exactSubstanceScore)
      const spending = cand.measures
        .filter((m) => !m.internalGovTransfer && CATEGORY_DIRECTION[m.category] === 'depense')
        .reduce((s, m) => s + m.fullYearAmount, 0)
      const revenue = cand.measures
        .filter((m) => !m.internalGovTransfer && CATEGORY_DIRECTION[m.category] === 'recette')
        .reduce((s, m) => s + m.fullYearAmount, 0)

      return {
        id: cand.id,
        slug,
        nom: cand.name,
        nomCourt: cand.shortName,
        parti: cand.party,
        urlHtml: absoluteUrl(base, candidateUrl(cand.id)),
        urlMarkdown: `${base}/llms/candidats/${slug}.md`,
        rangFondMedian: row.rank,
        noteFondSur20Median: Number((row.exactSubstanceScore / 5).toFixed(2)),
        noteFormeSur20: Number((row.exactFormalScore / 5).toFixed(2)),
        mentionFond: notice.label,
        resumePoints: cand.summaryPoints,
        chiffrageSynthese: {
          nbMesures: cand.measures.length,
          depensesAnneePleineMd: Number(spending.toFixed(2)),
          recettesAnneePleineMd: Number(revenue.toFixed(2)),
        },
      }
    })

    const domaines = PROGRAM_CATEGORIES.map((cat) => {
      const slug = SLUG_BY_CATEGORY[cat.id]
      return {
        id: cat.id,
        slug,
        label: cat.label,
        description: cat.description,
        urlHtml: absoluteUrl(base, programCategoryUrl(cat.id)),
        urlMarkdown: `${base}/llms/programmes/${slug}.md`,
        nbAxes: cat.axes.length,
        axes: cat.axes.map((a) => ({
          id: a.id,
          libelle: a.label,
          descriptionCourte: a.shortDescription,
        })),
        dimensionsFond: cat.substanceDimensions.map((d) => ({
          id: d.id,
          code: d.code,
          libelle: d.label,
          poids: d.weight,
        })),
      }
    })

    const macroGlobal = (sc: ExecutionScenario) =>
      computeRanking(comparisons[sc], 'global', '2027-2035').rows.map((l) => ({
        rang: l.rank,
        id: l.id,
        nom: l.name,
        scoreGlobal: Number(l.primaryValue.toFixed(2)),
        croissanceMoyPct: Number(l.metrics.growth.toFixed(3)),
        chomageMoyPct: Number(l.metrics.unemployment.toFixed(2)),
        deficitMoyPct: Number(l.metrics.deficit.toFixed(2)),
        dette2035Pct: Number(l.metrics.debt.toFixed(2)),
        pouvoirAchat2035: Number(l.metrics.purchasingPower.toFixed(2)),
      }))

    const classementsParDomaine: AiExportJsonData['classementsParDomaine'] = {}
    for (const cat of PROGRAM_CATEGORIES) {
      const res = computeDomainRanking(median, cat.id, 'fond')
      classementsParDomaine[cat.id] = res.rows.map((l) => ({
        rang: l.rank,
        candidatId: l.id,
        nom: l.name,
        noteFondSur20: Number((l.exactSubstanceScore / 5).toFixed(2)),
        noteFormeSur20: Number((l.exactFormalScore / 5).toFixed(2)),
      }))
    }

    const trajectories = (sc: ExecutionScenario) => {
      const comp = comparisons[sc]
      const entries = [comp.baseline, ...comp.candidates].map((s) => [
        s.id as SeriesId,
        { nom: s.name, points: s.points.map(serializeAnnualPoint) },
      ])
      return Object.fromEntries(entries) as Record<
        SeriesId,
        { nom: string; points: readonly WireAnnualPoint[] }
      >
    }

    return {
      schemaVersion: '1.0.0',
      dateVerification: VERIFICATION_DATE,
      datePublication: PUBLICATION_DATE_ISO,
      dateModification: getModificationDateIso(),
      siteUrl: base,
      parentSiteUrl: PARENT_SITE_URL,
      license: LICENSE_URL,
      disclaimer: EXPORT_NEUTRALITY_NOTICE,
      registreIndexUrl: `${base}/registre/index.json`,
      registreUrlTemplate: `${base}/registre/{candidatId}/{domaineId}.json`,
      scenarios: EXECUTION_SCENARIOS.map(serializeScenario),
      candidats,
      domaines,
      classementGlobal: {
        fondMedian: globalSubst.rows.map((l) => ({
          rang: l.rank,
          candidatId: l.id,
          nom: l.name,
          parti: l.party,
          noteSur20: Number((l.exactScore / 5).toFixed(2)),
          scoreSur100: Number(l.exactScore.toFixed(2)),
        })),
        forme: globalForm.rows.map((l) => ({
          rang: l.rank,
          candidatId: l.id,
          nom: l.name,
          parti: l.party,
          noteSur20: Number((l.exactScore / 5).toFixed(2)),
          scoreSur100: Number(l.exactScore.toFixed(2)),
        })),
        macroGlobal2027_2035: {
          median: macroGlobal('median'),
          rupture: macroGlobal('rupture'),
          '100': macroGlobal('100'),
        },
      },
      classementsParDomaine,
      trajectoiresMacro: {
        median: trajectories('median'),
        rupture: trajectories('rupture'),
        '100': trajectories('100'),
      },
    }
  }

  return {
    buildLlmsTxt,
    buildLlmsFullTxt,
    buildMarkdownPages,
    buildJsonData,
  }
}

export type AiExportsModule = ReturnType<typeof createAiExportsModule>
