import type { KeyboardEvent as ReactKeyboardEvent, RefObject } from 'react'

export type RovingOrientation = 'horizontal' | 'vertical' | 'both'

export interface RovingIndexOptions {
  orientation?: RovingOrientation
  loop?: boolean
  disabledIndices?: readonly number[]
}

function isDisabled(index: number, disabledIndices: readonly number[] | undefined): boolean {
  return disabledIndices?.includes(index) ?? false
}

function firstEnabledIndex(count: number, disabledIndices?: readonly number[]): number | null {
  for (let index = 0; index < count; index++) {
    if (!isDisabled(index, disabledIndices)) return index
  }
  return null
}

function lastEnabledIndex(count: number, disabledIndices?: readonly number[]): number | null {
  for (let index = count - 1; index >= 0; index--) {
    if (!isDisabled(index, disabledIndices)) return index
  }
  return null
}

/** Index tabbable d’un groupe roving : l’élément sélectionné s’il est actif, sinon le premier actif. */
export function resolveTabbableIndex(
  selectedIndex: number,
  count: number,
  disabledIndices?: readonly number[],
): number {
  if (count <= 0) return 0
  if (
    selectedIndex >= 0 &&
    selectedIndex < count &&
    !isDisabled(selectedIndex, disabledIndices)
  ) {
    return selectedIndex
  }
  return firstEnabledIndex(count, disabledIndices) ?? 0
}

/**
 * Calcule l’index cible d’une flèche (ou Home/End) dans un groupe roving.
 * Retourne null si la touche n’est pas prise en charge ou si aucun déplacement n’est possible.
 */
export function nextRovingIndex(
  currentIndex: number,
  key: string,
  count: number,
  options: RovingIndexOptions = {},
): number | null {
  if (count <= 0) return null
  const { orientation = 'both', loop = true, disabledIndices } = options
  if (key === 'Home') return firstEnabledIndex(count, disabledIndices)
  if (key === 'End') return lastEnabledIndex(count, disabledIndices)

  const horizontal = orientation === 'horizontal' || orientation === 'both'
  const vertical = orientation === 'vertical' || orientation === 'both'
  let delta = 0
  if ((key === 'ArrowRight' && horizontal) || (key === 'ArrowDown' && vertical)) delta = 1
  else if ((key === 'ArrowLeft' && horizontal) || (key === 'ArrowUp' && vertical)) delta = -1
  if (delta === 0) return null

  const current = resolveTabbableIndex(currentIndex, count, disabledIndices)
  for (let step = 1; step <= count; step++) {
    const candidate = current + delta * step
    if (!loop && (candidate < 0 || candidate >= count)) return null
    const wrapped = ((candidate % count) + count) % count
    if (!isDisabled(wrapped, disabledIndices)) return wrapped
  }
  return current
}

/** Déplace le focus DOM sur l’élément roving marqué `data-roving-index`. */
export function focusRovingItem(container: HTMLElement | null, index: number): void {
  const item = container?.querySelector<HTMLElement>(`[data-roving-index="${index}"]`)
  item?.focus()
}

export interface UseRovingFocusOptions<T extends HTMLElement = HTMLElement> {
  containerRef: RefObject<T | null>
  count: number
  activeIndex: number
  onSelect: (index: number) => void
  orientation?: RovingOrientation
  loop?: boolean
  disabledIndices?: readonly number[]
}

export function useRovingFocus<T extends HTMLElement = HTMLElement>({
  containerRef,
  count,
  activeIndex,
  onSelect,
  orientation = 'both',
  loop = true,
  disabledIndices,
}: UseRovingFocusOptions<T>) {
  const tabbableIndex = resolveTabbableIndex(activeIndex, count, disabledIndices)

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLElement>, currentIndex: number) => {
    const target = nextRovingIndex(currentIndex, event.key, count, {
      orientation,
      loop,
      disabledIndices,
    })
    if (target === null) return
    event.preventDefault()
    if (target !== currentIndex) onSelect(target)
    focusRovingItem(containerRef.current, target)
  }

  return { tabbableIndex, handleKeyDown }
}
