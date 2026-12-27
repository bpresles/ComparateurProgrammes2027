import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { isInternalNavigationClick } from '../../../../../domain/navigation/routes'

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  href: string
  onNavigate: (href: string) => void
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
  children: ReactNode
}

/**
 * Lien interne <a href="..."> indexable par les moteurs tout en conservant
 * une navigation SPA fluide au clic gauche simple.
 */
export function InternalLink({ href, onNavigate: onNaviguer, onClick, children, ...rest }: Props) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (isInternalNavigationClick(e)) {
          e.preventDefault()
          onNaviguer(href)
        }
      }}
      {...rest}
    >
      {children}
    </a>
  )
}
