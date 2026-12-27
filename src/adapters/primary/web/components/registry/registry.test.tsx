import * as React from 'react'
import { afterEach, describe, expect, it, mock, spyOn } from 'bun:test'
import { isValidElement, type ReactElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as appContext from '../../context/AppContainerContext'
import * as asyncLoadModule from '../../hooks/useAsyncLoad'
import { MeasuresDialog } from './MeasuresDialog'
import { MeasureList } from './MeasureList'
import { RecordedMeasures } from './RecordedMeasures'
import { CoverageRate, CoverageText } from './CoverageRate'

afterEach(() => mock.restore())

const { useAsyncLoad: runAsyncLoad } = asyncLoadModule

const composition = {
  countAxisMeasures: { execute: async () => 0 },
  measureCoverage: { execute: async () => null as never },
  queryAxisMeasures: { execute: async () => [] as never[] },
}

function mockContainer() {
  spyOn(appContext, 'useAppContainer').mockReturnValue(composition as never)
}

const mesure = {
  measure: 'Rétablir X',
  quote: 'Nous rétablirons X',
  source: 'https://www.exemple.fr/programme',
  date: '01/12/2026',
  location: 'p. 4',
  otherSources: ['https://autre.fr/b'],
}

type ReactElementNode = ReactElement<Record<string, unknown> & { children?: ReactNode }>

function elements(noeud: ReactNode): ReactElementNode[] {
  if (Array.isArray(noeud)) return noeud.flatMap(elements)
  if (!isValidElement(noeud)) return []
  const element = noeud as ReactElementNode
  return [element, ...elements(element.props.children)]
}

describe('useAsyncLoad', () => {
  function monter(charger: () => Promise<number>, memoire: unknown) {
    const publier = mock<(etat: unknown) => void>(() => {})
    let nettoyer: () => void = () => {}
    spyOn(React, 'useState').mockImplementation((() => [memoire, publier]) as never)
    spyOn(React, 'useEffect').mockImplementation(((effet: () => () => void) => {
      nettoyer = effet()
    }) as never)
    const etat = runAsyncLoad(charger)
    return { state: etat, publier, nettoyer: () => nettoyer() }
  }

  it.each([
    ['la valeur reçue', () => Promise.resolve(2), { status: 'pret', value: 2 }],
    ['l’échec', () => Promise.reject(new Error('x')), { status: 'erreur' }],
  ] as const)('publie %s', async (_, charger, attendu) => {
    const { state, publier } = monter(charger, null)
    await Bun.sleep(0)
    expect(state).toEqual({ status: 'chargement' })
    expect(publier).toHaveBeenCalledTimes(1)
    expect(publier).toHaveBeenCalledWith({ load: charger, state: attendu })
  })

  it('ne publie rien après démontage', async () => {
    const { publier, nettoyer } = monter(() => Promise.resolve(1), null)
    nettoyer()
    await Bun.sleep(0)
    expect(publier).not.toHaveBeenCalled()
  })

  it.each([
    ['rend l’état de la demande en cours', true, { status: 'pret', value: 5 }],
    ['ignore l’état d’une demande précédente', false, { status: 'chargement' }],
  ] as const)('%s', (_, meme, attendu) => {
    const charger = () => Promise.resolve(5)
    const autre = meme ? charger : () => Promise.resolve(0)
    expect(monter(charger, { load: autre, state: { status: 'pret', value: 5 } }).state).toEqual(attendu)
  })
})

describe('TexteCouverture', () => {
  it.each([
    [{ status: 'chargement' }, 'Chargement du registre'],
    [{ status: 'erreur' }, 'Registre des mesures indisponible'],
  ] as const)('signale l’état %o', (etat, texte) => {
    expect(renderToStaticMarkup(<CoverageText state={etat} />)).toContain(texte)
  })

  it('affiche le taux, sa définition et ses limites', () => {
    const html = renderToStaticMarkup(
      <CoverageText state={{ status: 'pret', value: { rate: 75, backedEntries: 3, documentedEntries: 4 } }} />,
    )
    expect(html).toContain('75 %')
    expect(html).toContain('3 des 4 fiches')
    expect(html).toContain('n’est pas exhaustif')
    expect(html).toContain('n’est pas comparable')
  })
})

describe('ListeMesures', () => {
  it.each([
    [{ status: 'chargement' }, 'Chargement des mesures'],
    [{ status: 'erreur' }, 'n’ont pas pu être chargées'],
  ] as const)('signale l’état %o', (etat, texte) => {
    expect(renderToStaticMarkup(<MeasureList state={etat} />)).toContain(texte)
  })

  it('cite chaque mesure avec ses sources et repères', () => {
    const html = renderToStaticMarkup(<MeasureList state={{ status: 'pret', value: [mesure] }} />)
    for (const texte of ['Rétablir X', 'Nous rétablirons X', 'Source : exemple.fr', 'Aussi : autre.fr', 'p. 4 · 01/12/2026', mesure.source]) {
      expect(html).toContain(texte)
    }
  })

  it('omet les repères absents', () => {
    const valeur = [{ ...mesure, date: '', location: '', otherSources: [] }]
    const html = renderToStaticMarkup(<MeasureList state={{ status: 'pret', value: valeur }} />)
    expect(html).not.toContain('·')
    expect(html).not.toContain('Aussi')
  })
})

const demande = { candidateId: 'lepen', categoryId: 'sante', axisId: 'san-1' } as const
const props = { ...demande, candidateName: 'Nom', axisLabel: 'Thème' }

/** Exécute le composant hors rendu : les hooks sont remplacés, le chargeur est capturé. */
function preparer(etat: asyncLoadModule.AsyncLoadState<unknown>, ouvert = false) {
  const chargeurs: (() => Promise<unknown>)[] = []
  const setOuvert = mock<(ouvert: boolean) => void>(() => {})
  const effets: (() => () => void)[] = []
  spyOn(React, 'useCallback').mockImplementation(((f: unknown) => f) as never)
  spyOn(React, 'useState').mockImplementation((() => [ouvert, setOuvert]) as never)
  spyOn(React, 'useEffect').mockImplementation(((effet: () => () => void) => {
    effets.push(effet)
  }) as never)
  spyOn(asyncLoadModule, 'useAsyncLoad').mockImplementation(((charger: () => Promise<unknown>) => {
    chargeurs.push(charger)
    return etat
  }) as never)
  return { chargeurs, setOuvert, effets }
}

describe('MesuresRecensees', () => {
  it.each([
    [{ status: 'erreur' }, 'indisponible'],
    [{ status: 'pret', value: 0 }, 'Aucune mesure recensée'],
  ] as const)('informe quand il n’y a rien à ouvrir (%o)', (etat, texte) => {
    mockContainer()
    preparer(etat)
    expect(renderToStaticMarkup(RecordedMeasures(props) as ReactElementNode)).toContain(texte)
  })

  it('n’affiche rien pendant le chargement', () => {
    mockContainer()
    preparer({ status: 'chargement' })
    expect(RecordedMeasures(props)).toBeNull()
  })

  it('compte les mesures et ouvre puis ferme la liste', async () => {
    mockContainer()
    const compter = spyOn(composition.countAxisMeasures, 'execute').mockResolvedValue(3)
    const { chargeurs, setOuvert } = preparer({ status: 'pret', value: 3 }, true)
    const [, bouton, dialogue] = elements(RecordedMeasures(props))

    expect(await chargeurs[0]()).toBe(3)
    expect(compter).toHaveBeenCalledTimes(1)
    expect(compter).toHaveBeenCalledWith({ candidateId: 'lepen', axisId: 'san-1' })
    expect(bouton.props.children).toEqual(['Voir les mesures recensées (', 3, ')'])
    expect(dialogue.type).toBe(MeasuresDialog)
    ;(bouton.props.onClick as () => void)()
    ;(dialogue.props.onClose as () => void)()
    expect(setOuvert.mock.calls).toEqual([[true], [false]])
  })
})

describe('TauxCouverture', () => {
  it('mesure la couverture du candidat', async () => {
    mockContainer()
    const mesurer = spyOn(composition.measureCoverage, 'execute').mockResolvedValue(null as never)
    const { chargeurs } = preparer({ status: 'chargement' })
    const rendu = CoverageRate({ candidateId: 'polony' })
    await chargeurs[0]()
    expect(rendu.type).toBe(CoverageText)
    expect(mesurer).toHaveBeenCalledTimes(1)
    expect(mesurer).toHaveBeenCalledWith('polony')
  })
})

describe('DialogueMesures', () => {
  it('consulte les mesures et se ferme au bouton, au fond et à la touche Échap', async () => {
    mockContainer()
    const consulter = spyOn(composition.queryAxisMeasures, 'execute').mockResolvedValue([])
    const { chargeurs, effets } = preparer({ status: 'chargement' })
    const onFermer = mock(() => {})
    const ecouteurs = new Map<string, (e: { key: string }) => void>()
    const retirer = mock(() => {})
    const fenetre = globalThis.window
    globalThis.window = {
      addEventListener: (type: string, f: (e: { key: string }) => void) => ecouteurs.set(type, f),
      removeEventListener: retirer,
    } as never
    try {
      const [fond, ...reste] = elements(MeasuresDialog({ ...props, onClose: onFermer }))
      await chargeurs[0]()
      expect(consulter).toHaveBeenCalledTimes(1)
      expect(consulter).toHaveBeenCalledWith(demande)

      const nettoyer = effets[0]()
      const touche = ecouteurs.get('keydown')!
      touche({ key: 'a' })
      expect(onFermer).toHaveBeenCalledTimes(0)
      touche({ key: 'Escape' })
      const clic = fond.props.onClick as (e: unknown) => void
      clic({ target: 1, currentTarget: 2 })
      clic({ target: 1, currentTarget: 1 })
      ;(reste.find((e) => e.type === 'button')!.props.onClick as () => void)()
      expect(onFermer).toHaveBeenCalledTimes(3)
      nettoyer()
      expect(retirer).toHaveBeenCalledWith('keydown', touche)
    } finally {
      globalThis.window = fenetre
    }
  })
})
