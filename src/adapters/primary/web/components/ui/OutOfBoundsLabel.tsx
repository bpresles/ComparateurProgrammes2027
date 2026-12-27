import { outOfBoundsText } from '../../formatting/format'

/** Mention visible sous une note qui sort de sa graduation ; rien sinon. */
export function OutOfBoundsLabel({ note, max = 100 }: { note: number; max?: number }) {
  const libelle = outOfBoundsText(note, max)
  return libelle ? (
    <span className="block text-[10px] font-semibold text-attention">{libelle}</span>
  ) : null
}
