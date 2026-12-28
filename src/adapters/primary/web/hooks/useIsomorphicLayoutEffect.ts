import { useEffect, useLayoutEffect } from 'react'

/** `useLayoutEffect` côté navigateur, `useEffect` pendant le pré-rendu SSR (sans avertissement). */
export const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect
