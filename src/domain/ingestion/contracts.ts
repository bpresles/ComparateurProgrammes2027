/** Contrats de données offline pour l’ingestion et la reformulation de propositions. */

export interface ReformulationLexicons {
  readonly aspiratedHWords: ReadonlySet<string>
  readonly preservedProperNouns: ReadonlySet<string>
  readonly nonInfinitiveExceptions: ReadonlySet<string>
  readonly nominalArticleLexicon: Readonly<Record<string, string>>
}
