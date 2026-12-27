import { useAppContainer } from '../../context/AppContainerContext'

/** Précédents cités par un impact, désignés par leur nom : l’identifiant interne n’est jamais affiché. */
export function PrecedentBadges({ ids = [], className }: { ids?: readonly string[]; className: string }) {
  const { repositories: referentiels } = useAppContainer()
  const precedents = referentiels.programs.listSectoralPrecedents()
  return ids.map((id) => {
    const precedent = precedents.find((p) => p.id === id)
    if (!precedent) return null
    return (
      <span
        key={id}
        title={`${precedent.title} (${precedent.period}) — ${precedent.lesson}`}
        className={`rounded border border-line text-[10px] font-bold text-ink-soft ${className}`}
      >
        Précédent : {precedent.title}
      </span>
    )
  })
}
