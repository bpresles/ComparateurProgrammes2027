import {
  ArrowDown,
  ArrowUp,
  Baby,
  Briefcase,
  ChevronsUp,
  Factory,
  Gavel,
  Globe,
  GraduationCap,
  GripVertical,
  HeartPulse,
  Hourglass,
  House,
  Landmark,
  Leaf,
  Map,
  Palette,
  RotateCcw,
  Scale,
  Shield,
  ShieldAlert,
  Stamp,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { useId, useRef, useState } from 'react'
import { CATEGORIES_PROGRAMMES_PAR_ID } from '../../data/programmesThematiques/categories'
import { fmtNombre } from '../../lib/format'
import {
  ORDRE_PRIORITES_DEFAUT,
  POIDS_PRIORITES,
  reordonnerPriorites,
} from '../../model/monCandidat'
import type { CategorieProgrammeId } from '../../model/programmesTypes'

const ICONES_PAR_NOM: Readonly<Record<string, LucideIcon>> = {
  Factory,
  Briefcase,
  Leaf,
  GraduationCap,
  HeartPulse,
  Hourglass,
  Scale,
  Landmark,
  Palette,
  Shield,
  ShieldAlert,
  Gavel,
  Stamp,
  Baby,
  Users,
  House,
  Map,
  Globe,
}

/**
 * Calcule l'index cible pour `reordonnerPriorites` à partir de l'index d'insertion visuel
 * (`0` = avant #1, `longueur` = après le dernier élément).
 * Ainsi `insertIndex = 0` renvoie toujours `0` (#1) quelle que soit la ligne d'origine.
 */
export function calculerIndexCibleInsertion(
  fromIdx: number,
  insertIndex: number,
  longueur: number,
): number {
  if (insertIndex <= fromIdx) return Math.max(0, insertIndex)
  return Math.min(longueur - 1, insertIndex - 1)
}

interface Props {
  priorites: readonly CategorieProgrammeId[]
  onChange: (priorites: CategorieProgrammeId[]) => void
}

function BarreInsertion({ rangCible }: { rangCible: number }) {
  return (
    <div
      aria-hidden="true"
      className="relative flex h-2 items-center"
    >
      <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />
      <div className="h-1 flex-1 rounded-full bg-brand" />
      <span className="nombre ml-1.5 shrink-0 rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold leading-none text-on-brand">
        → #{rangCible}
      </span>
    </div>
  )
}

export function SelecteurPriorites({ priorites, onChange }: Props) {
  const titreId = useId()
  const olRef = useRef<HTMLOListElement | null>(null)
  const [draggedId, setDraggedId] = useState<CategorieProgrammeId | null>(null)
  const [insertIndex, setInsertIndex] = useState<number | null>(null)
  const [annonce, setAnnonce] = useState('')

  const estOrdreAlphabetique =
    priorites.length === ORDRE_PRIORITES_DEFAUT.length &&
    priorites.every((id, i) => id === ORDRE_PRIORITES_DEFAUT[i])

  const deplacer = (deIndex: number, versIndex: number) => {
    if (deIndex === versIndex || versIndex < 0 || versIndex >= priorites.length) return
    const nouvelleListe = reordonnerPriorites(priorites, deIndex, versIndex)
    const idDeplace = priorites[deIndex]
    const label = CATEGORIES_PROGRAMMES_PAR_ID[idDeplace]?.label ?? idDeplace
    const poidsPct = fmtNombre((POIDS_PRIORITES[versIndex] ?? 0) * 100, 1)
    onChange(nouvelleListe)
    setAnnonce(`${label} déplacé au rang #${versIndex + 1} (${poidsPct} %)`)
  }

  const reinitialiserOrdre = () => {
    onChange([...ORDRE_PRIORITES_DEFAUT])
    setAnnonce('Les 18 domaines ont été remis en ordre alphabétique.')
  }

  const calculerInsertDepuisClientY = (clientY: number): number => {
    const ol = olRef.current
    if (!ol) return priorites.length
    const items = ol.querySelectorAll<HTMLLIElement>(':scope > li[data-prio-id]')
    for (let i = 0; i < items.length; i++) {
      const rect = items[i].getBoundingClientRect()
      const milieu = rect.top + rect.height / 2
      if (clientY < milieu) return i
    }
    return items.length
  }

  const gererDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault()
    const idText = e.dataTransfer.getData('text/plain') as CategorieProgrammeId
    const idSource = draggedId ?? (priorites.includes(idText) ? idText : null)
    if (idSource !== null) {
      const fromIdx = priorites.indexOf(idSource)
      const ins = insertIndex ?? calculerInsertDepuisClientY(e.clientY)
      if (fromIdx !== -1) {
        const cible = calculerIndexCibleInsertion(fromIdx, ins, priorites.length)
        deplacer(fromIdx, cible)
      }
    }
    setDraggedId(null)
    setInsertIndex(null)
  }

  const rangApercu = (ins: number): number => {
    if (draggedId === null) return ins + 1
    const fromIdx = priorites.indexOf(draggedId)
    if (fromIdx === -1) return ins + 1
    return calculerIndexCibleInsertion(fromIdx, ins, priorites.length) + 1
  }

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
            2. Vos priorités ({priorites.length} domaines classés)
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Classez les 18 domaines par ordre d’importance (du #1 au #18) par glisser-déposer ou à
            l’aide des flèches ↑ / ↓. Pondération décroissante : #1 pèse{' '}
            <span className="nombre font-semibold text-ink">10,5 %</span> (18× plus que #18 à{' '}
            <span className="nombre font-semibold text-ink">0,6 %</span>).
          </p>
        </div>
        {!estOrdreAlphabetique && (
          <button
            type="button"
            onClick={reinitialiserOrdre}
            className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-line bg-surface-alt px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-brand/60"
          >
            <RotateCcw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Ordre alphabétique</span>
          </button>
        )}
      </div>

      <p className="sr-only" aria-live="polite">
        {annonce}
      </p>

      {/* Conteneur global sans zone morte avec marges haut/bas pour déposer en #1 ou #18 */}
      <div
        className="mt-2 py-2"
        onDragOver={(e) => {
          e.preventDefault()
          e.dataTransfer.dropEffect = 'move'
          const ins = calculerInsertDepuisClientY(e.clientY)
          if (ins !== insertIndex) setInsertIndex(ins)
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node)) {
            setInsertIndex(null)
          }
        }}
        onDrop={gererDrop}
      >
        <ol
          ref={olRef}
          className="space-y-1.5"
          aria-label="Classement des 18 domaines par ordre d’importance"
        >
          {priorites.map((id, idx) => {
            const cat = CATEGORIES_PROGRAMMES_PAR_ID[id]
            if (!cat) return null
            const Icone = ICONES_PAR_NOM[cat.icone] ?? Factory
            const poids = POIDS_PRIORITES[idx] ?? 0
            const estEnCoursDrag = draggedId === id
            const afficherBarreAvant =
              draggedId !== null && insertIndex === idx

            return (
              <li
                key={id}
                data-prio-id={id}
                className="space-y-1"
              >
                {afficherBarreAvant && <BarreInsertion rangCible={rangApercu(idx)} />}
                <div
                  draggable="true"
                  onDragStart={(e) => {
                    setDraggedId(id)
                    setInsertIndex(idx)
                    e.dataTransfer.effectAllowed = 'move'
                    e.dataTransfer.setData('text/plain', id)
                  }}
                  onDragEnd={() => {
                    setDraggedId(null)
                    setInsertIndex(null)
                  }}
                  className={`flex cursor-grab select-none items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors active:cursor-grabbing sm:px-3 ${
                    estEnCoursDrag
                      ? 'border-dashed border-brand bg-brand-soft/30 opacity-40'
                      : 'border-line bg-surface-alt hover:border-brand/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <span aria-hidden="true" className="shrink-0 text-ink-soft">
                      <GripVertical className="h-4 w-4" />
                    </span>
                    <span className="nombre w-8 shrink-0 rounded bg-brand px-1.5 py-0.5 text-center text-[11px] font-bold text-on-brand">
                      #{idx + 1}
                    </span>
                    <Icone aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
                    <span className="truncate font-semibold text-ink sm:text-sm">{cat.label}</span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <span className="nombre w-12 text-right text-xs font-semibold text-ink-soft">
                      {fmtNombre(poids * 100, 1)}&nbsp;%
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        aria-label={`Placer ${cat.label} en tête (#1)`}
                        disabled={idx === 0}
                        onClick={() => deplacer(idx, 0)}
                        className="rounded p-1 text-ink-soft hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ChevronsUp aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Monter ${cat.label}`}
                        disabled={idx === 0}
                        onClick={() => deplacer(idx, idx - 1)}
                        className="rounded p-1 text-ink-soft hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Descendre ${cat.label}`}
                        disabled={idx === priorites.length - 1}
                        onClick={() => deplacer(idx, idx + 1)}
                        className="rounded p-1 text-ink-soft hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ArrowDown aria-hidden="true" className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ol>
        {draggedId !== null && insertIndex === priorites.length && (
          <div className="mt-1">
            <BarreInsertion rangCible={rangApercu(priorites.length)} />
          </div>
        )}
      </div>
    </section>
  )
}
