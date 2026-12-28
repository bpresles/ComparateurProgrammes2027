import { useEffect, useRef, type RefObject } from 'react'

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'area[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  'iframe',
  'object',
  'embed',
  '[contenteditable="true"]',
  '[tabindex]:not([tabindex="-1"])',
].join(',')

/** Calcule l’index suivant dans le cycle de piège du focus (Tab / Shift+Tab). */
export function nextFocusTrapIndex(
  currentIndex: number,
  count: number,
  shiftKey: boolean,
): number {
  if (count <= 0) return -1
  if (currentIndex < 0 || currentIndex >= count) return shiftKey ? count - 1 : 0
  if (shiftKey) return currentIndex === 0 ? count - 1 : currentIndex - 1
  return currentIndex === count - 1 ? 0 : currentIndex + 1
}

export function getFocusableElements(root: HTMLElement): HTMLElement[] {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) =>
      element.tabIndex >= 0 &&
      !element.closest('[hidden]') &&
      element.getAttribute('aria-hidden') !== 'true',
  )
}

export interface UseModalDialogOptions {
  panelRef: RefObject<HTMLElement | null>
  labelledBy?: string
  onClose: () => void
}

/**
 * Comportement modal complet : focus initial, piège Tab/Shift+Tab, Échap,
 * fond inerte (siblings de body), verrouillage du scroll et restauration du focus.
 */
export function useModalDialog({ panelRef, labelledBy, onClose }: UseModalDialogOptions) {
  const onCloseRef = useRef(onClose)
  useEffect(() => {
    onCloseRef.current = onClose
  }, [onClose])

  useEffect(() => {
    const panel = panelRef.current
    if (!panel) return

    const previousFocus =
      document.activeElement instanceof HTMLElement ? document.activeElement : null
    const title = labelledBy ? document.getElementById(labelledBy) : null
    const initialTarget =
      title && title.hasAttribute('tabindex') ? title : (getFocusableElements(panel)[0] ?? panel)
    initialTarget.focus()

    let portalRoot: Element | null = panel
    while (portalRoot && portalRoot.parentElement !== document.body) {
      portalRoot = portalRoot.parentElement
    }

    const siblings: {
      element: Element
      hadInert: boolean
      previousAriaHidden: string | null
    }[] = []
    for (const child of Array.from(document.body.children)) {
      if (child === portalRoot) continue
      siblings.push({
        element: child,
        hadInert: child.hasAttribute('inert'),
        previousAriaHidden: child.getAttribute('aria-hidden'),
      })
      child.setAttribute('inert', '')
      child.setAttribute('aria-hidden', 'true')
    }

    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current()
        return
      }
      if (event.key !== 'Tab') return
      const currentPanel = panelRef.current
      if (!currentPanel) return
      const focusables = getFocusableElements(currentPanel)
      event.preventDefault()
      if (focusables.length === 0) {
        currentPanel.focus()
        return
      }
      const activeIndex = focusables.indexOf(document.activeElement as HTMLElement)
      const targetIndex = nextFocusTrapIndex(activeIndex, focusables.length, event.shiftKey)
      focusables[targetIndex]?.focus()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      for (const sibling of siblings) {
        if (!sibling.hadInert) sibling.element.removeAttribute('inert')
        if (sibling.previousAriaHidden === null) sibling.element.removeAttribute('aria-hidden')
        else sibling.element.setAttribute('aria-hidden', sibling.previousAriaHidden)
      }
      document.body.style.overflow = previousOverflow
      if (previousFocus && previousFocus !== document.body && previousFocus.isConnected) {
        previousFocus.focus()
      }
    }
  }, [panelRef, labelledBy])
}
