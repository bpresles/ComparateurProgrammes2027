/** Cas d’usage macroéconomiques : simulation (cache d’instance), référence, export CSV, H1–H11. */
import { computeComparison, type FullComparison } from '../../../domain/macroeconomics/comparator'
import {
  createDistributionModule,
  type DistributionModule,
} from '../../../domain/macroeconomics/distribution'
import { buildComparisonCsv } from '../../../domain/macroeconomics/csvExport'
import { createMacroEngine, type MacroEngine } from '../../../domain/macroeconomics/engine'
import type { AnnualPoint, ExecutionScenario, SeriesId } from '../../../domain/shared/types'
import type { FileExportPort } from '../../ports/sharing'
import type { CandidateRepositoryPort, MacroRepositoryPort } from '../../ports/repositories'

export class SimulateComparison {
  private readonly cache = new Map<ExecutionScenario, FullComparison>()
  private readonly candidates: CandidateRepositoryPort
  private readonly macro: MacroRepositoryPort
  readonly distribution: DistributionModule
  readonly engine: MacroEngine

  constructor(deps: {
    candidates: CandidateRepositoryPort
    macro: MacroRepositoryPort
    distribution?: DistributionModule
    engine?: MacroEngine
  }) {
    this.candidates = deps.candidates
    this.macro = deps.macro
    const ctx = this.macro.getMacroContext()
    this.distribution =
      deps.distribution ?? createDistributionModule(ctx.distributionCalibration)
    this.engine = deps.engine ?? createMacroEngine(ctx, this.distribution)
  }

  execute(scenario: ExecutionScenario): FullComparison {
    const existant = this.cache.get(scenario)
    if (existant) return existant
    const calcule = computeComparison(scenario, {
      baselineSeries: this.candidates.getBaseline(),
      candidates: this.candidates.listCandidates(),
      macroContext: this.macro.getMacroContext(),
      engine: this.engine,
    })
    this.cache.set(scenario, calcule)
    return calcule
  }

  getAll(): Record<ExecutionScenario, FullComparison> {
    return {
      median: this.execute('median'),
      rupture: this.execute('rupture'),
      '100': this.execute('100'),
    }
  }
}

export interface BaselineTrajectory {
  readonly points: readonly AnnualPoint[]
  readonly avgGrowth27_35: number
  readonly medianNowcast2026: number
}

export class GetBaselineTrajectory {
  private readonly distribution: DistributionModule
  private readonly engine: MacroEngine

  constructor(
    macro: MacroRepositoryPort,
    deps: { distribution?: DistributionModule; engine?: MacroEngine } = {},
  ) {
    const ctx = macro.getMacroContext()
    this.distribution =
      deps.distribution ?? createDistributionModule(ctx.distributionCalibration)
    this.engine = deps.engine ?? createMacroEngine(ctx, this.distribution)
  }

  execute(): BaselineTrajectory {
    const points = this.engine.computeBaselineTrajectory()
    const p2026 = points[0]!
    const p2035 = points[points.length - 1]!
    return {
      points,
      avgGrowth27_35: (Math.pow(p2035.realGdp / p2026.realGdp, 1 / 9) - 1) * 100,
      medianNowcast2026: this.distribution.medianReelNowcast2026(),
    }
  }
}

export class ExportComparisonCsv {
  private readonly candidates: CandidateRepositoryPort
  private readonly macro: MacroRepositoryPort
  private readonly fileExport: FileExportPort

  constructor(deps: {
    candidates: CandidateRepositoryPort
    macro: MacroRepositoryPort
    fileExport: FileExportPort
  }) {
    this.candidates = deps.candidates
    this.macro = deps.macro
    this.fileExport = deps.fileExport
  }

  execute(params: {
    comparison: FullComparison
    activeSeries: readonly SeriesId[]
  }): { fileName: string; content: string } {
    const metasActives = this.candidates
      .listAllSeries()
      .filter((m) => params.activeSeries.includes(m.id))
    const labelScenario =
      this.macro.getMacroContext().modelParameters.scenarioMeta[params.comparison.scenario]
        .label
    const fichier = buildComparisonCsv({
      comparison: params.comparison,
      activeMetas: metasActives,
      scenarioLabel: labelScenario,
    })
    this.fileExport.downloadText(fichier.fileName, fichier.content)
    return fichier
  }
}
