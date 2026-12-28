/** Cas d’usage CLI : export du registre des mesures et synchronisation du dictionnaire Pilier C. */
import {
  computeDictionarySummary,
  buildProposalDictionary,
  splitProposalDictionary,
  type DictionarySyncSummary,
  type RegistryDataByPair,
} from '../../../domain/ingestion/proposalDictionary'
import { createReformulationModule } from '../../../domain/ingestion/proposalReformulation'
import type { ProgramCategoryId } from '../../../domain/programs/types'
import { parseWireMeasuresByAxis, type MeasuresByAxis, type WireMeasuresByAxis } from '../../../domain/registry/registry'
import { prepareExport, type ExportInput } from '../../../domain/registry/registryExport'
import type { CandidateId } from '../../../domain/shared/types'
import type { FileSystemPort } from '../../ports/cli'
import type { LexiconRepositoryPort, ProgramRepositoryPort } from '../../ports/repositories'

function joinPath(...segments: string[]): string {
  return segments
    .map((s, idx) => (idx === 0 ? s.replace(/\/+$/, '') : s.replace(/^\/+|\/+$/g, '')))
    .filter((s) => s.length > 0)
    .join('/')
}

export class ExportMeasureRegistry {
  private readonly files: FileSystemPort
  private readonly programs: ProgramRepositoryPort

  constructor(deps: {
    files: FileSystemPort
    programs: ProgramRepositoryPort
  }) {
    this.files = deps.files
    this.programs = deps.programs
  }

  async execute({
    source,
    destination,
  }: {
    source: string | undefined
    destination: string
  }): Promise<{ published: number; excluded: number }> {
    if (!source) {
      throw new Error('Indiquez le dossier des données (argument ou variable REGISTRE_DIR).')
    }

    const dossierRegistre = joinPath(source, 'registre')
    const noms = (await this.files.list(dossierRegistre))
      .filter((n) => n.endsWith('.json'))
      .sort()
    const entrees = await Promise.all(
      noms.map(async (nom) => [
        nom.slice(0, -'.json'.length),
        JSON.parse(await this.files.read(joinPath(dossierRegistre, nom))),
      ]),
    )
    const registres = Object.fromEntries(entrees) as ExportInput['registries']
    const affectation = JSON.parse(
      await this.files.read(joinPath(source, 'axes', 'affectation-finale.json')),
    )

    const resultat = prepareExport({
      registries: registres,
      assignment: affectation,
      domains: this.programs.listCategories(),
    })

    // La destination n’est vidée qu’après validation complète des données.
    await this.files.empty(destination)
    const sorties = { ...resultat.files, index: resultat.index }
    for (const [nom, contenu] of Object.entries(sorties)) {
      await this.files.write(joinPath(destination, `${nom}.json`), JSON.stringify(contenu))
    }

    const publiees = Object.values(resultat.index)
      .flatMap((comptes) => Object.values(comptes))
      .reduce((total, n) => total + n, 0)
    return { published: publiees, excluded: resultat.excluded }
  }
}

export class SyncProposalDictionary {
  private readonly files: FileSystemPort
  private readonly programs: ProgramRepositoryPort
  private readonly reformulation: ReturnType<typeof createReformulationModule>

  constructor(deps: {
    files: FileSystemPort
    programs: ProgramRepositoryPort
    lexicons: LexiconRepositoryPort
  }) {
    this.files = deps.files
    this.programs = deps.programs
    this.reformulation = createReformulationModule(deps.lexicons.getReformulationLexicons())
  }

  async execute(params: {
    candidateIds: readonly CandidateId[]
    registryDir: string
    statementsPath: string
    explanationsPath: string
    outputPath: string
  }): Promise<DictionarySyncSummary> {
    const domaines = this.programs.listCategories().map((c) => c.id)
    const donnees: RegistryDataByPair = {}
    let totalCatalogue = 0

    for (const candidatId of params.candidateIds) {
      const parDomaine: Partial<Record<ProgramCategoryId, MeasuresByAxis>> = {}
      for (const domaine of domaines) {
        const chemin = joinPath(params.registryDir, candidatId, `${domaine}.json`)
        const parsed = parseWireMeasuresByAxis(
          JSON.parse(await this.files.read(chemin)) as WireMeasuresByAxis,
        )
        parDomaine[domaine] = parsed
        for (const arr of Object.values(parsed)) {
          totalCatalogue += arr.length
        }
      }
      donnees[candidatId] = parDomaine
    }

    const affirmations = JSON.parse(
      await this.files.read(params.statementsPath),
    ) as Record<string, string>
    const explications = JSON.parse(
      await this.files.read(params.explanationsPath),
    ) as Record<string, string>

    const dictionnaire = buildProposalDictionary({
      domains: domaines,
      candidates: params.candidateIds,
      data: donnees,
      statements: affirmations,
      explanations: explications,
      reformulation: this.reformulation,
    })

    const { index, fragments } = splitProposalDictionary(dictionnaire)
    const directory = params.outputPath.slice(0, Math.max(0, params.outputPath.lastIndexOf('/')))
    const detailsDirectory = joinPath(directory, 'proposalDictionaryDetails')

    await this.files.write(params.outputPath, JSON.stringify(dictionnaire))
    await this.files.write(
      joinPath(directory, 'proposalDictionaryIndex.json'),
      JSON.stringify(index),
    )
    await this.files.empty(detailsDirectory)
    for (const fragment of fragments) {
      await this.files.write(
        joinPath(detailsDirectory, `${fragment.group}.json`),
        JSON.stringify(fragment),
      )
    }
    return computeDictionarySummary(dictionnaire, domaines, params.candidateIds, totalCatalogue)
  }
}
