import { useId } from 'react'
import { examResultLabel } from '../../formatting/format'

const FONT_TAMPON = '"Stencil Std", Stencil, "Rockwell Extra Bold", "Arial Black", Georgia, serif'

/**
 * Tampon rouge « ADMIS » (ou « ADMIS AVEC MENTION » / « ADMIS AVEC FÉLICITATIONS ») : case cochée, capitales épaisses, filet en dessous,
 * encre légèrement irrégulière. Sous 10/20, le tampon devient « RECALÉ » (case barrée d'une croix).
 */
export function PassStamp({
  scoreOutOf100,
  sizeClassName = 'w-44 sm:w-56',
}: {
  scoreOutOf100: number
  sizeClassName?: string
}) {
  const idFiltre = `${useId()}-encre`
  const resultat = examResultLabel(scoreOutOf100)
  const recale = resultat === 'recale'
  const sousTitre =
    resultat === 'admis-felicitations'
      ? 'AVEC FÉLICITATIONS'
      : resultat === 'admis-mention'
        ? 'AVEC MENTION'
        : null
  const avecMention = sousTitre !== null
  const libelle = recale ? 'Recalé' : sousTitre ? `Admis ${sousTitre.toLowerCase()}` : 'Admis'

  return (
    <svg
      viewBox="0 0 320 150"
      role="img"
      aria-label={libelle}
      className={`${sizeClassName} shrink-0 -rotate-6 text-mention-rouge`}
    >
      <title>{libelle}</title>
      <defs>
        {/* Bords légèrement rongés, comme une encre qui ne prend pas partout */}
        <filter id={idFiltre} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="7" result="bruit" />
          <feDisplacementMap in="SourceGraphic" in2="bruit" scale="1.6" />
        </filter>
      </defs>

      <g
        filter={`url(#${idFiltre})`}
        fill="currentColor"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.92"
      >
        {/* Case ouverte à droite, avec coche */}
        <path d="M 88 22 H 12 V 122 H 88" fill="none" strokeWidth="6" />
        {recale ? (
          <path d="M 28 46 L 72 98 M 72 46 L 28 98" fill="none" strokeWidth="11" />
        ) : (
          <path d="M 28 72 L 46 96 L 74 44" fill="none" strokeWidth="11" />
        )}
        {/* Filet sous le texte */}
        <path d="M 12 136 L 312 136" fill="none" strokeWidth="6" />

        <g stroke="none" fontFamily={FONT_TAMPON} fontWeight="900" textAnchor="start">
          <text
            x="104"
            y={avecMention ? 84 : 102}
            fontSize={avecMention ? 62 : 80}
            textLength="208"
            lengthAdjust="spacingAndGlyphs"
          >
            {recale ? 'RECALÉ' : 'ADMIS'}
          </text>
          {avecMention && (
            <text x="104" y="118" fontSize="24" textLength="208" lengthAdjust="spacingAndGlyphs">
              {sousTitre}
            </text>
          )}
        </g>
      </g>
    </svg>
  )
}
