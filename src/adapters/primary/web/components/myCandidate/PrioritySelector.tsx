import {
  ArrowDown,
  ArrowUp,
  ChevronsUp,
  Factory,
  GripVertical,
  RotateCcw,
} from 'lucide-react'
import { useCallback, useEffect, useId, useRef, useState } from 'react'
import { useAppContainer, useMyCandidateContainer } from '../../context/AppContainerContext'
import { formatNumber } from '../../formatting/format'
import { useIsomorphicLayoutEffect } from '../../hooks/useIsomorphicLayoutEffect'
import type { ProgramCategoryId } from '../../../../../domain/programs/types'
import { PROGRAM_CATEGORY_ICONS } from '../programCategoryIcons'

const SEUIL_SOURIS_PX = 4
const SEUIL_ANNULATION_TACTILE_PX = 8
const DELAI_APPUI_LONG_MS = 220
const ZONE_AUTOSCROLL_PX = 72

/**
 * Calcule l'index cible pour `reordonnerPriorites` à partir de l'index d'insertion visuel
 * (`0` = avant #1, `longueur` = après le dernier élément).
 * Ainsi `insertIndex = 0` renvoie toujours `0` (#1) quelle que soit la ligne d'origine.
 */
export function computeInsertionTargetIndex(
  fromIdx: number,
  insertIndex: number,
  longueur: number,
): number {
  if (insertIndex <= fromIdx) return Math.max(0, insertIndex)
  return Math.min(longueur - 1, insertIndex - 1)
}

interface Props {
  priorities: readonly ProgramCategoryId[]
  onChange: (priorites: ProgramCategoryId[]) => void
}

interface EtatDragActif {
  id: ProgramCategoryId
  fromIdx: number
  pointerId: number
  insertIndex: number
  clientY: number
  left: number
  width: number
  offsetY: number
}

interface EtatAppuiEnAttente {
  id: ProgramCategoryId
  fromIdx: number
  pointerId: number
  pointerType: string
  startX: number
  startY: number
  lastClientY: number
  rowEl: HTMLElement
  timerId: number | null
}

interface SessionPointerDrag {
  pending: EtatAppuiEnAttente | null
  active: EtatDragActif | null
  rafId: number | null
  cleanupListeners: (() => void) | null
}

function InsertionBar({ targetRank }: { targetRank: number }) {
  return (
    <div aria-hidden="true" className="relative flex h-2 items-center">
      <div className="h-2.5 w-2.5 shrink-0 rounded-full bg-brand" />
      <div className="h-1 flex-1 rounded-full bg-brand" />
      <span className="nombre ml-1.5 shrink-0 rounded bg-brand px-1.5 py-0.5 text-[10px] font-bold leading-none text-on-brand">
        → #{targetRank}
      </span>
    </div>
  )
}

export function PrioritySelector({ priorities, onChange }: Props) {
  const { repositories } = useAppContainer()
  const { computeMyCandidateResult } = useMyCandidateContainer()
  const DEFAULT_PRIORITY_ORDER = computeMyCandidateResult.getDefaultPriorityOrder()
  const POIDS_PRIORITES = computeMyCandidateResult.getPriorityWeights()
  const PROGRAM_CATEGORIES_BY_ID = repositories.programs.getCategoriesById()
  const titreId = useId()
  const olRef = useRef<HTMLOListElement | null>(null)
  const ghostRef = useRef<HTMLDivElement | null>(null)
  const [dragActif, setDragActif] = useState<EtatDragActif | null>(null)
  const [annonce, setAnnonce] = useState('')

  const sessionRef = useRef<SessionPointerDrag>({
    pending: null,
    active: null,
    rafId: null,
    cleanupListeners: null,
  })

  const estOrdreAlphabetique =
    priorities.length === DEFAULT_PRIORITY_ORDER.length &&
    priorities.every((id, i) => id === DEFAULT_PRIORITY_ORDER[i])

  const deplacer = useCallback(
    (deIndex: number, versIndex: number) => {
      if (deIndex === versIndex || versIndex < 0 || versIndex >= priorities.length) return
      const nouvelleListe = computeMyCandidateResult.reorderPriorities(
        priorities,
        deIndex,
        versIndex,
      )
      const idDeplace = priorities[deIndex]
      if (idDeplace === undefined) return
      const label = PROGRAM_CATEGORIES_BY_ID[idDeplace]?.label ?? idDeplace
      const poidsPct = formatNumber((POIDS_PRIORITES[versIndex] ?? 0) * 100, 1)
      onChange(nouvelleListe)
      setAnnonce(`${label} déplacé au rang #${versIndex + 1} (${poidsPct} %)`)
    },
    [
      PROGRAM_CATEGORIES_BY_ID,
      POIDS_PRIORITES,
      computeMyCandidateResult,
      priorities,
      onChange,
    ],
  )

  const prioritesRef = useRef(priorities)
  const deplacerRef = useRef(deplacer)
  useEffect(() => {
    prioritesRef.current = priorities
    deplacerRef.current = deplacer
  }, [priorities, deplacer])

  const reinitialiserOrdre = () => {
    onChange([...DEFAULT_PRIORITY_ORDER])
    setAnnonce('Les 18 domaines ont été remis en ordre alphabétique.')
  }

  const calculerInsertDepuisClientY = useCallback((clientY: number): number => {
    const ol = olRef.current
    if (!ol) return prioritesRef.current.length
    const items = ol.querySelectorAll<HTMLLIElement>(':scope > li[data-prio-id]')
    for (let i = 0; i < items.length; i++) {
      const rect = items[i]!.getBoundingClientRect()
      const milieu = rect.top + rect.height / 2
      if (clientY < milieu) return i
    }
    return items.length
  }, [])

  const nettoyerRessources = useCallback(() => {
    if (typeof window === 'undefined') return
    const s = sessionRef.current
    if (s.pending?.timerId !== null && s.pending?.timerId !== undefined) {
      window.clearTimeout(s.pending.timerId)
    }
    if (s.rafId !== null) {
      window.cancelAnimationFrame(s.rafId)
    }
    if (s.cleanupListeners) {
      s.cleanupListeners()
    }
    s.pending = null
    s.active = null
    s.rafId = null
    s.cleanupListeners = null
  }, [])

  const terminerInteraction = useCallback(() => {
    nettoyerRessources()
    setDragActif(null)
  }, [nettoyerRessources])

  useEffect(() => {
    return () => {
      nettoyerRessources()
    }
  }, [nettoyerRessources])

  const lancerBoucleAutoscroll = useCallback(() => {
    if (typeof window === 'undefined') return
    const s = sessionRef.current
    if (s.rafId !== null) return

    const step = () => {
      const actif = sessionRef.current.active
      if (!actif) {
        sessionRef.current.rafId = null
        return
      }
      const h = window.innerHeight
      let dy = 0
      if (actif.clientY < ZONE_AUTOSCROLL_PX) {
        dy = -Math.max(4, Math.round(((ZONE_AUTOSCROLL_PX - actif.clientY) / ZONE_AUTOSCROLL_PX) * 16))
      } else if (actif.clientY > h - ZONE_AUTOSCROLL_PX) {
        dy = Math.max(
          4,
          Math.round(((actif.clientY - (h - ZONE_AUTOSCROLL_PX)) / ZONE_AUTOSCROLL_PX) * 16),
        )
      }

      if (dy !== 0) {
        window.scrollBy(0, dy)
        const ins = calculerInsertDepuisClientY(actif.clientY)
        if (ins !== actif.insertIndex) {
          actif.insertIndex = ins
          setDragActif({ ...actif })
        }
      }

      sessionRef.current.rafId = window.requestAnimationFrame(step)
    }

    s.rafId = window.requestAnimationFrame(step)
  }, [calculerInsertDepuisClientY])

  const activerDragDepuisElement = useCallback(
    (
      id: ProgramCategoryId,
      fromIdx: number,
      pointerId: number,
      clientY: number,
      rowEl: HTMLElement,
    ) => {
      const rect = rowEl.getBoundingClientRect()
      const actif: EtatDragActif = {
        id,
        fromIdx,
        pointerId,
        insertIndex: calculerInsertDepuisClientY(clientY),
        clientY,
        left: rect.left,
        width: rect.width,
        offsetY: Math.max(0, Math.min(rect.height, clientY - rect.top)),
      }
      sessionRef.current.pending = null
      sessionRef.current.active = actif
      setDragActif({ ...actif })
      lancerBoucleAutoscroll()
    },
    [calculerInsertDepuisClientY, lancerBoucleAutoscroll],
  )

  const attacherEcouteursFenetre = useCallback(() => {
    if (typeof window === 'undefined') return

    const surPointerMove = (ev: PointerEvent) => {
      const s = sessionRef.current
      if (s.active && ev.pointerId === s.active.pointerId) {
        s.active.clientY = ev.clientY
        s.active.insertIndex = calculerInsertDepuisClientY(ev.clientY)
        setDragActif({ ...s.active })
        return
      }
      if (s.pending && ev.pointerId === s.pending.pointerId) {
        const attente = s.pending
        attente.lastClientY = ev.clientY
        if (attente.pointerType === 'mouse') {
          if (Math.abs(ev.clientY - attente.startY) > SEUIL_SOURIS_PX) {
            activerDragDepuisElement(
              attente.id,
              attente.fromIdx,
              attente.pointerId,
              ev.clientY,
              attente.rowEl,
            )
          }
        } else {
          const dist = Math.hypot(ev.clientX - attente.startX, ev.clientY - attente.startY)
          if (dist > SEUIL_ANNULATION_TACTILE_PX) {
            terminerInteraction()
          }
        }
      }
    }

    const surTouchMove = (ev: TouchEvent) => {
      if (sessionRef.current.active !== null) {
        ev.preventDefault()
      }
    }

    const surPointerUp = (ev: PointerEvent) => {
      const s = sessionRef.current
      if (s.active && ev.pointerId === s.active.pointerId) {
        const fromIdx = s.active.fromIdx
        const finalInsert = calculerInsertDepuisClientY(ev.clientY)
        const longueur = prioritesRef.current.length
        terminerInteraction()
        const cible = computeInsertionTargetIndex(fromIdx, finalInsert, longueur)
        deplacerRef.current(fromIdx, cible)
        return
      }
      if (s.pending && ev.pointerId === s.pending.pointerId) {
        terminerInteraction()
      }
    }

    const surPointerCancel = (ev: PointerEvent) => {
      const s = sessionRef.current
      if (
        (s.active && ev.pointerId === s.active.pointerId) ||
        (s.pending && ev.pointerId === s.pending.pointerId)
      ) {
        terminerInteraction()
      }
    }

    window.addEventListener('pointermove', surPointerMove)
    window.addEventListener('pointerup', surPointerUp)
    window.addEventListener('pointercancel', surPointerCancel)
    window.addEventListener('touchmove', surTouchMove, { passive: false })

    sessionRef.current.cleanupListeners = () => {
      window.removeEventListener('pointermove', surPointerMove)
      window.removeEventListener('pointerup', surPointerUp)
      window.removeEventListener('pointercancel', surPointerCancel)
      window.removeEventListener('touchmove', surTouchMove)
    }
  }, [activerDragDepuisElement, calculerInsertDepuisClientY, terminerInteraction])

  const gererPointerDownPoignee = (
    e: React.PointerEvent<HTMLDivElement>,
    id: ProgramCategoryId,
    idx: number,
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.stopPropagation()
    e.preventDefault()
    const rowEl = e.currentTarget.closest<HTMLElement>('[data-prio-row="true"]')
    if (!rowEl || typeof window === 'undefined') return
    nettoyerRessources()
    attacherEcouteursFenetre()
    activerDragDepuisElement(id, idx, e.pointerId, e.clientY, rowEl)
  }

  const gererPointerDownLigne = (
    e: React.PointerEvent<HTMLDivElement>,
    id: ProgramCategoryId,
    idx: number,
  ) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    const cible = e.target as HTMLElement | null
    if (cible?.closest('[data-prio-action="true"]') || cible?.closest('[data-drag-handle="true"]')) {
      return
    }
    if (typeof window === 'undefined') return
    const rowEl = e.currentTarget
    nettoyerRessources()
    attacherEcouteursFenetre()

    let timerId: number | null = null
    if (e.pointerType !== 'mouse') {
      const pointerId = e.pointerId
      timerId = window.setTimeout(() => {
        const attente = sessionRef.current.pending
        if (!attente || attente.pointerId !== pointerId) return
        if (typeof navigator !== 'undefined') {
          navigator.vibrate?.(10)
        }
        activerDragDepuisElement(
          attente.id,
          attente.fromIdx,
          attente.pointerId,
          attente.lastClientY,
          attente.rowEl,
        )
      }, DELAI_APPUI_LONG_MS)
    }

    sessionRef.current.pending = {
      id,
      fromIdx: idx,
      pointerId: e.pointerId,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      lastClientY: e.clientY,
      rowEl,
      timerId,
    }
  }

  const rangApercu = (ins: number): number => {
    if (dragActif === null) return ins + 1
    return computeInsertionTargetIndex(dragActif.fromIdx, ins, priorities.length) + 1
  }

  const catFlottante = dragActif ? PROGRAM_CATEGORIES_BY_ID[dragActif.id] : undefined
  const IconeFlottante = catFlottante ? PROGRAM_CATEGORY_ICONS[catFlottante.icon] : Factory
  const rangFlottant = dragActif
    ? computeInsertionTargetIndex(dragActif.fromIdx, dragActif.insertIndex, priorities.length)
    : 0
  const poidsFlottant = POIDS_PRIORITES[rangFlottant] ?? 0

  // Aperçu de glisser client-only : positions et largeur mutées via CSSOM (aucun attribut style SSR).
  useIsomorphicLayoutEffect(() => {
    const el = ghostRef.current
    if (!el || !dragActif) return
    el.style.top = `${dragActif.clientY - dragActif.offsetY}px`
    el.style.left = `${dragActif.left}px`
    el.style.width = `${dragActif.width}px`
  }, [dragActif])

  return (
    <section
      aria-labelledby={titreId}
      className="rounded-xl border border-line bg-surface p-4 shadow-xs sm:p-5"
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 id={titreId} className="text-sm font-extrabold uppercase tracking-wide text-ink">
            2. Vos priorités ({priorities.length} domaines classés)
          </h2>
          <p className="mt-0.5 text-xs text-ink-soft">
            Classez les 18 domaines par ordre d’importance (du #1 au #18) en glissant la poignée
            (ou par appui long sur mobile), ou à l’aide des flèches ↑ / ↓. Pondération décroissante :
            #1 pèse <span className="nombre font-semibold text-ink">10,5 %</span> (18× plus que #18
            à <span className="nombre font-semibold text-ink">0,6 %</span>).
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

      <div className="mt-2 py-2">
        <ol
          ref={olRef}
          className="space-y-1.5"
          aria-label="Classement des 18 domaines par ordre d’importance"
        >
          {priorities.map((id, idx) => {
            const cat = PROGRAM_CATEGORIES_BY_ID[id]
            if (!cat) return null
            const Icone = PROGRAM_CATEGORY_ICONS[cat.icon]
            const poids = POIDS_PRIORITES[idx] ?? 0
            const estEnCoursDrag = dragActif?.id === id
            const afficherBarreAvant = dragActif !== null && dragActif.insertIndex === idx

            return (
              <li key={id} data-prio-id={id} className="space-y-1">
                {afficherBarreAvant && <InsertionBar targetRank={rangApercu(idx)} />}
                <div
                  data-prio-row="true"
                  onPointerDown={(e) => gererPointerDownLigne(e, id, idx)}
                  className={`flex select-none items-center justify-between gap-2 rounded-lg border px-2.5 py-2 text-xs transition-colors sm:px-3 ${
                    estEnCoursDrag
                      ? 'border-dashed border-brand bg-brand-soft/30 opacity-40'
                      : 'border-line bg-surface-alt hover:border-brand/50'
                  }`}
                >
                  <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
                    <div
                      data-drag-handle="true"
                      onPointerDown={(e) => gererPointerDownPoignee(e, id, idx)}
                      aria-hidden="true"
                      className="flex shrink-0 cursor-grab touch-none items-center gap-1.5 py-0.5 pr-1 active:cursor-grabbing"
                    >
                      <span className="shrink-0 text-ink-soft">
                        <GripVertical className="h-4 w-4" />
                      </span>
                      <span className="nombre w-8 shrink-0 rounded bg-brand px-1.5 py-0.5 text-center text-[11px] font-bold text-on-brand">
                        #{idx + 1}
                      </span>
                    </div>
                    <Icone aria-hidden="true" className="h-4 w-4 shrink-0 text-brand" />
                    <span className="truncate font-semibold text-ink sm:text-sm">{cat.label}</span>
                  </div>

                  <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
                    <span className="nombre w-12 text-right text-xs font-semibold text-ink-soft">
                      {formatNumber(poids * 100, 1)}&nbsp;%
                    </span>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        data-prio-action="true"
                        aria-label={`Placer ${cat.label} en tête (#1)`}
                        disabled={idx === 0}
                        onClick={() => deplacer(idx, 0)}
                        className="rounded p-1 text-ink-soft hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ChevronsUp aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        data-prio-action="true"
                        aria-label={`Monter ${cat.label}`}
                        disabled={idx === 0}
                        onClick={() => deplacer(idx, idx - 1)}
                        className="rounded p-1 text-ink-soft hover:bg-surface hover:text-ink disabled:opacity-30"
                      >
                        <ArrowUp aria-hidden="true" className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        data-prio-action="true"
                        aria-label={`Descendre ${cat.label}`}
                        disabled={idx === priorities.length - 1}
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
        {dragActif !== null && dragActif.insertIndex === priorities.length && (
          <div className="mt-1">
            <InsertionBar targetRank={rangApercu(priorities.length)} />
          </div>
        )}
      </div>

      {/* Aperçu flottant fixe suivant clientY pendant le glisser */}
      {dragActif && catFlottante && (
        <div
          ref={ghostRef}
          aria-hidden="true"
          className="pointer-events-none fixed z-50 flex items-center justify-between gap-2 rounded-lg border border-brand bg-surface px-2.5 py-2 text-xs shadow-lg ring-2 ring-brand sm:px-3"
        >
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <span className="shrink-0 text-ink-soft">
              <GripVertical className="h-4 w-4" />
            </span>
            <span className="nombre w-8 shrink-0 rounded bg-brand px-1.5 py-0.5 text-center text-[11px] font-bold text-on-brand">
              #{rangFlottant + 1}
            </span>
            <IconeFlottante className="h-4 w-4 shrink-0 text-brand" />
            <span className="truncate font-semibold text-ink sm:text-sm">
              {catFlottante.label}
            </span>
          </div>
          <span className="nombre w-12 shrink-0 text-right text-xs font-semibold text-ink-soft">
            {formatNumber(poidsFlottant * 100, 1)}&nbsp;%
          </span>
        </div>
      )}
    </section>
  )
}
