import { ChevronRight } from 'lucide-react'
import type { BreadcrumbItem } from '../../../../../domain/publication/seoMetadata'
import { InternalLink } from '../ui/InternalLink'

interface Props {
  breadcrumbs: readonly BreadcrumbItem[]
  onNavigate: (href: string) => void
  hideInPrint?: boolean
}

export function Breadcrumbs({ breadcrumbs, onNavigate, hideInPrint = false }: Props) {
  if (breadcrumbs.length <= 1) return null

  return (
    <nav
      aria-label="Fil d’Ariane"
      className={`text-xs text-ink-soft${hideInPrint ? ' print:hidden' : ''}`}
    >
      <ol className="flex flex-wrap items-center gap-1">
        {breadcrumbs.map((item, idx) => {
          const dernier = idx === breadcrumbs.length - 1
          return (
            <li key={item.path} className="inline-flex items-center gap-1">
              {idx > 0 && <ChevronRight aria-hidden="true" className="h-3.5 w-3.5 text-ink-soft/70" />}
              {dernier ? (
                <span aria-current="page" className="font-semibold text-ink">
                  {item.name}
                </span>
              ) : (
                <InternalLink
                  href={item.path}
                  onNavigate={onNavigate}
                  className="font-medium text-brand hover:underline"
                >
                  {item.name}
                </InternalLink>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
