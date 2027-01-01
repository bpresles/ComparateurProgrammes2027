import { useId } from 'react'
import { degreeGradeLabel, type DegreeGrade, type GradeLevel } from '../../formatting/format'

const COULEURS: Record<DegreeGrade['color'], string> = {
  vert: 'text-mention-vert',
  orange: 'text-mention-orange',
  rouge: 'text-mention-rouge',
}

interface TexteTampon {
  /** Texte courbé en haut du tampon. */
  high: string
  /** Lignes affichées au centre. */
  center: string[]
}

const TEXTES: Record<GradeLevel, TexteTampon> = {
  felicitations: { high: 'FÉLICITATIONS', center: ['TRÈS BIEN'] },
  'tres-bien': { high: 'ÉVALUATION', center: ['TRÈS BIEN'] },
  bien: { high: 'ÉVALUATION', center: ['BIEN'] },
  'assez-bien': { high: 'ÉVALUATION', center: ['ASSEZ', 'BIEN'] },
  passable: { high: 'ÉVALUATION', center: ['PASSABLE'] },
  insuffisant: { high: 'ÉVALUATION', center: ['INSUFFISANT'] },
  'tres-insuffisant': { high: 'ÉVALUATION', center: ['TRÈS', 'INSUFFISANT'] },
}

/** Largeur disponible (unités du viewBox) pour une ligne centrale selon son nombre de caractères. */
function lineWidth(texte: string): number {
  return Math.min(52, 8 + texte.length * 5)
}

/**
 * Tampon de diplôme illustrant la mention du Baccalauréat (vert : très bien / bien,
 * orange : assez bien / passable, rouge : insuffisant / très insuffisant).
 */
export function GradeStamp({
  scoreOutOf100,
  sizeClassName = 'h-20 w-20 sm:h-24 sm:w-24',
}: {
  scoreOutOf100: number
  sizeClassName?: string
}) {
  const idUnique = useId()
  const idHaut = `${idUnique}-haut`
  const idBas = `${idUnique}-bas`
  const mention = degreeGradeLabel(scoreOutOf100)
  const { high, center } = TEXTES[mention.level]
  const hauteurLigne = center.length === 1 ? 0 : 11
  const yDepart = 50 + 4 - ((center.length - 1) * hauteurLigne) / 2

  return (
    <svg
      viewBox="0 0 100 100"
      role="img"
      aria-label={mention.label}
      className={`${sizeClassName} shrink-0 -rotate-[10deg] ${COULEURS[mention.color]}`}
    >
      <title>{mention.label}</title>
      <defs>
        <path id={idHaut} d="M 15,50 A 35,35 0 0 1 85,50" />
        <path id={idBas} d="M 9,50 A 41,41 0 0 0 91,50" />
      </defs>

      {/* Fond légèrement teinté + double filet extérieur, comme un tampon encreur */}
      <circle cx="50" cy="50" r="47" fill="currentColor" fillOpacity="0.08" />
      <circle cx="50" cy="50" r="47" fill="none" stroke="currentColor" strokeWidth="2.6" />
      <circle cx="50" cy="50" r="43.5" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="50" cy="50" r="28" fill="none" stroke="currentColor" strokeWidth="1.2" />

      <g fill="currentColor" fontWeight="800" fontFamily="inherit" textAnchor="middle">
        <text fontSize="7.4" letterSpacing="1.2">
          <textPath href={`#${idHaut}`} startOffset="50%">
            {high}
          </textPath>
        </text>
        <text fontSize="6.6" letterSpacing="0.9">
          <textPath href={`#${idBas}`} startOffset="50%">
            BALIVERNOLOGIE
          </textPath>
        </text>
        <text x="13.5" y="52.6" fontSize="7">★</text>
        <text x="86.5" y="52.6" fontSize="7">★</text>

        {center.map((ligne, i) => (
          <text
            key={ligne}
            x="50"
            y={yDepart + i * hauteurLigne}
            fontSize={center.length === 1 ? 11 : 10}
            textLength={lineWidth(ligne)}
            lengthAdjust="spacingAndGlyphs"
          >
            {ligne}
          </text>
        ))}
      </g>
    </svg>
  )
}

const FONDS_POINT: Record<DegreeGrade['color'], string> = {
  vert: 'bg-mention-vert',
  orange: 'bg-mention-orange',
  rouge: 'bg-mention-rouge',
}

/**
 * Mention d'une puce de domaine : petit cercle coloré suivi du libellé complet.
 * À placer dans un conteneur `@container` : sur les puces trop étroites, seul le cercle reste
 * (le libellé est alors dans l'infobulle et pour les lecteurs d'écran).
 */
export function GradeBadge({ scoreOutOf100 }: { scoreOutOf100: number }) {
  const mention = degreeGradeLabel(scoreOutOf100)
  return (
    <span
      title={mention.label}
      className={`hidden min-w-max flex-1 items-center justify-center gap-1 self-center whitespace-nowrap text-[10px] font-bold leading-none @min-[6.5rem]:flex ${COULEURS[mention.color]}`}
    >
      <span aria-hidden="true" className={`h-2 w-2 shrink-0 rounded-full ${FONDS_POINT[mention.color]}`} />
      <span className="sr-only @min-[10rem]:not-sr-only">{mention.short}</span>
    </span>
  )
}
