import type { AnchorHTMLAttributes, MouseEvent, ReactNode } from 'react'
import { estClicNavigationInterne } from '../../seo/routes'

interface Props extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'onClick'> {
  href: string
  onNaviguer: (href: string) => void
  onClick?: (e: MouseEvent<HTMLAnchorElement>) => void
  children: ReactNode
}

/**
 * Lien interne <a href="..."> indexable par les moteurs tout en conservant
 * une navigation SPA fluide au clic gauche simple.
 */
export function LienInterne({ href, onNaviguer, onClick, children, ...rest }: Props) {
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (estClicNavigationInterne(e)) {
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
