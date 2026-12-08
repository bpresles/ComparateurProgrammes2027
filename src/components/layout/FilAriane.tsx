import { ChevronRight } from 'lucide-react'
import type { FilArianeItem } from '../../seo/metadata'
import { LienInterne } from '../ui/LienInterne'

interface Props {
  breadcrumbs: readonly FilArianeItem[]
  onNaviguer: (href: string) => void
}

export function FilAriane({ breadcrumbs, onNaviguer }: Props) {
  if (breadcrumbs.length <= 1) return null

  return (
    <nav aria-label="Fil d’Ariane" className="text-xs text-ink-soft">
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
                <LienInterne
                  href={item.path}
                  onNaviguer={onNaviguer}
                  className="font-medium text-brand hover:underline"
                >
                  {item.name}
                </LienInterne>
              )}
            </li>
          )
        })}
      </ol>
    </nav>
  )
}
