/**
 * Indexation stable par identifiant, avec vérification runtime de tous les identifiants attendus.
 * Évite les mappings positionnels qui attribueraient silencieusement une série à un autre candidat.
 */
export function indexerParId<T, Id extends string>(
  elements: readonly T[],
  getId: (element: T) => Id,
  idsAttendus: readonly Id[],
): Record<Id, T> {
  const index: Partial<Record<Id, T>> = {}
  for (const element of elements) {
    index[getId(element)] = element
  }
  for (const id of idsAttendus) {
    if (index[id] === undefined) {
      throw new Error(`Identifiant absent de l’index : ${id}`)
    }
  }
  return index as Record<Id, T>
}

/** Construit l’ordre de départage directement depuis la liste ordonnée des identifiants. */
export function creerOrdreParId<Id extends string>(ids: readonly Id[]): Record<Id, number> {
  return Object.fromEntries(ids.map((id, index) => [id, index] as const)) as Record<Id, number>
}
