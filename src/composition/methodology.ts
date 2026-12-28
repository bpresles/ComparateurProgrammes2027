/** Sous-composition lazy pour les pages Méthode et Registre des sources. */
import type {
  AppContainer,
  MethodologyContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import { createStaticSectoralPrecedentsRepository } from '../adapters/secondary/static/staticSectoralPrecedentsRepository'
import {
  createMethodologyContainer as createMethodologyFromBase,
  type MethodologyContainerBase,
} from './container'

/**
 * Reçoit une base munie du dépôt de sources complet (SSR, ou base enrichie par
 * `lazyViews`) et réutilise ce dépôt au lieu d’en recréer un.
 */
export function createMethodologyContainer(base: AppContainer): MethodologyContainer {
  return createMethodologyFromBase(
    base as unknown as MethodologyContainerBase,
    createStaticSectoralPrecedentsRepository(),
  )
}
