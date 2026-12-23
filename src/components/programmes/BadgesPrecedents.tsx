import { PRECEDENTS_SECTORIELS_PAR_ID } from '../../data/precedentsSectoriels'

/** Précédents cités par un impact, désignés par leur nom : l’identifiant interne n’est jamais affiché. */
export function BadgesPrecedents({ ids = [], className }: { ids?: readonly string[]; className: string }) {
  return ids.map((id) => {
    const precedent = PRECEDENTS_SECTORIELS_PAR_ID[id]
    if (!precedent) return null
    return (
      <span
        key={id}
        title={`${precedent.titre} (${precedent.periode}) — ${precedent.enseignement}`}
        className={`rounded border border-line text-[10px] font-bold text-ink-soft ${className}`}
      >
        Précédent : {precedent.titre}
      </span>
    )
  })
}
