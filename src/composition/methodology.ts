/** Sous-composition lazy pour les pages Méthode et Registre des sources. */
import type {
  AppContainer,
  MethodologyContainer,
} from '../adapters/primary/web/context/AppContainerContext'
import { createStaticSourceRepository } from '../adapters/secondary/static/staticSourceRepository'
import {
  GetMethodology,
  GetSourceRegistry,
} from '../application/use-cases/programs/programs'

export function createMethodologyContainer(base: AppContainer): MethodologyContainer {
  const sources = createStaticSourceRepository()
  const getSourceRegistry = new GetSourceRegistry({
    sources,
    candidates: base.repositories.candidates,
  })
  return {
    getMethodology: new GetMethodology({
      macro: base.repositories.macro,
      programs: base.repositories.programs,
      candidates: base.repositories.candidates,
      sourceRegistry: getSourceRegistry,
    }),
    getSourceRegistry,
  }
}
