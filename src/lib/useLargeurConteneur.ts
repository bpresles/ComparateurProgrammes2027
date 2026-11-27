import { useEffect, useRef, useState, type RefObject } from 'react'

/** Largeur en pixels du conteneur observé via ResizeObserver pour adapter les graphiques SVG. */
export function useLargeurConteneur<T extends HTMLElement>(defaut = 560): [RefObject<T | null>, number] {
  const ref = useRef<T | null>(null)
  const [largeur, setLargeur] = useState(defaut)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const obs = new ResizeObserver((entries) => {
      const w = Math.floor(entries[0].contentRect.width)
      if (w > 0) setLargeur(w)
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return [ref, largeur]
}
