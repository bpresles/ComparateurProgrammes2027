import { libelleHorsRepere } from '../../lib/format'

/** Mention visible sous une note qui sort de sa graduation ; rien sinon. */
export function MentionHorsRepere({ note, max = 100 }: { note: number; max?: number }) {
  const libelle = libelleHorsRepere(note, max)
  return libelle ? (
    <span className="block text-[10px] font-semibold text-attention">{libelle}</span>
  ) : null
}
