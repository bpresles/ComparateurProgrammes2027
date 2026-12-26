import { createElement, useEffect, useState, type ComponentType } from 'react'
import type { PageMethode as TypePageMethode } from './components/methodologie/PageMethode'
import type { PageSources as TypePageSources } from './components/methodologie/PageSources'
import type { PageMonCandidat as TypePageMonCandidat } from './components/monCandidat/PageMonCandidat'
import type { VueApplication } from './state/useComparateurState'

type PropsMethode = Parameters<typeof TypePageMethode>[0]
type PropsSources = Parameters<typeof TypePageSources>[0]
type PropsMonCandidat = Parameters<typeof TypePageMonCandidat>[0]

export interface RegistreVuesLourdes {
  PageMethode: ComponentType<PropsMethode> | null
  PageSources: ComponentType<PropsSources> | null
  PageMonCandidat: ComponentType<PropsMonCandidat> | null
}

const registre: RegistreVuesLourdes = {
  PageMethode: null,
  PageSources: null,
  PageMonCandidat: null,
}

const chargementsEnCours: Partial<Record<'methode' | 'sources' | 'mon-candidat', Promise<void>>> = {}

/**
 * Enregistre de façon synchrone les vues lourdes côté SSR (`entry-server.tsx`),
 * afin de rendre toutes les routes en une passe sans `Suspense`.
 */
export function enregistrerVuesSync(vues: {
  PageMethode: ComponentType<PropsMethode>
  PageSources: ComponentType<PropsSources>
  PageMonCandidat: ComponentType<PropsMonCandidat>
}): void {
  registre.PageMethode = vues.PageMethode
  registre.PageSources = vues.PageSources
  registre.PageMonCandidat = vues.PageMonCandidat
}

export function obtenirVueChargee(vue: 'methode'): ComponentType<PropsMethode> | null
export function obtenirVueChargee(vue: 'sources'): ComponentType<PropsSources> | null
export function obtenirVueChargee(vue: 'mon-candidat'): ComponentType<PropsMonCandidat> | null
export function obtenirVueChargee(
  vue: 'methode' | 'sources' | 'mon-candidat',
): ComponentType<PropsMethode> | ComponentType<PropsSources> | ComponentType<PropsMonCandidat> | null {
  if (vue === 'methode') return registre.PageMethode
  if (vue === 'sources') return registre.PageSources
  return registre.PageMonCandidat
}

/**
 * Charge à la demande le chunk d'une vue lourde avant hydratation ou lors d'une navigation SPA.
 * Les autres routes n'importent jamais `dictionnairePropositions.json`, `PageMethode` ni `PageSources`.
 */
export async function chargerVueSiNecessaire(vue: VueApplication): Promise<void> {
  if (vue === 'mon-candidat') {
    if (registre.PageMonCandidat) return
    if (!chargementsEnCours['mon-candidat']) {
      chargementsEnCours['mon-candidat'] = import('./components/monCandidat/PageMonCandidat').then(
        (mod) => {
          registre.PageMonCandidat = mod.PageMonCandidat
        },
      )
    }
    return chargementsEnCours['mon-candidat']
  }

  if (vue === 'methode') {
    if (registre.PageMethode) return
    if (!chargementsEnCours.methode) {
      chargementsEnCours.methode = import('./components/methodologie/PageMethode').then((mod) => {
        registre.PageMethode = mod.PageMethode
      })
    }
    return chargementsEnCours.methode
  }

  if (vue === 'sources') {
    if (registre.PageSources) return
    if (!chargementsEnCours.sources) {
      chargementsEnCours.sources = import('./components/methodologie/PageSources').then((mod) => {
        registre.PageSources = mod.PageSources
      })
    }
    return chargementsEnCours.sources
  }
}

export function VueMethodeLazy(props: PropsMethode) {
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (registre.PageMethode) return
    let actif = true
    void chargerVueSiNecessaire('methode').then(() => {
      if (actif) setVersion((v) => v + 1)
    })
    return () => {
      actif = false
    }
  }, [])

  if (!registre.PageMethode) {
    return createElement(
      'p',
      { role: 'status', className: 'py-12 text-center text-sm text-ink-soft' },
      'Chargement…',
    )
  }
  return createElement(registre.PageMethode, props)
}

export function VueSourcesLazy(props: PropsSources) {
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (registre.PageSources) return
    let actif = true
    void chargerVueSiNecessaire('sources').then(() => {
      if (actif) setVersion((v) => v + 1)
    })
    return () => {
      actif = false
    }
  }, [])

  if (!registre.PageSources) {
    return createElement(
      'p',
      { role: 'status', className: 'py-12 text-center text-sm text-ink-soft' },
      'Chargement…',
    )
  }
  return createElement(registre.PageSources, props)
}

export function VueMonCandidatLazy(props: PropsMonCandidat) {
  const [, setVersion] = useState(0)

  useEffect(() => {
    if (registre.PageMonCandidat) return
    let actif = true
    void chargerVueSiNecessaire('mon-candidat').then(() => {
      if (actif) setVersion((v) => v + 1)
    })
    return () => {
      actif = false
    }
  }, [])

  if (!registre.PageMonCandidat) {
    return createElement(
      'p',
      { role: 'status', className: 'py-12 text-center text-sm text-ink-soft' },
      'Chargement…',
    )
  }
  return createElement(registre.PageMonCandidat, props)
}
