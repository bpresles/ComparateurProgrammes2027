interface Props {
  className?: string
}

/**
 * Icône CSS ultra-légère (tracé Lucide `external-link` en mask-image) remplaçant les centaines
 * de `<svg>` inline répétés dans les pages pré-rendues.
 */
export function IconeLienExterne({ className = 'h-3 w-3' }: Props) {
  return <span aria-hidden="true" className={`icone-lien-externe ${className}`} />
}
